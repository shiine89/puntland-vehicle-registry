-- Phase 1 security hardening
-- 1. Only users with a role can read registry data.
-- 2. Public search: exact match only, no owner PII, masked chassis.
-- 3. Atomic RPCs for registration and ownership transfer.
-- 4. Audit log written by the database, not by the browser.
-- 5. Deleting a user no longer fails on audit/history foreign keys.

-- ---------------------------------------------------------------------------
-- 1. Role-gated reads
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.has_any_role(_user_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id)
$$;
REVOKE EXECUTE ON FUNCTION public.has_any_role(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_any_role(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "owners auth read" ON public.owners;
CREATE POLICY "owners role read" ON public.owners
  FOR SELECT TO authenticated USING (public.has_any_role(auth.uid()));

DROP POLICY IF EXISTS "vehicles auth read" ON public.vehicles;
CREATE POLICY "vehicles role read" ON public.vehicles
  FOR SELECT TO authenticated USING (public.has_any_role(auth.uid()));

DROP POLICY IF EXISTS "hist auth read" ON public.ownership_history;
CREATE POLICY "hist role read" ON public.ownership_history
  FOR SELECT TO authenticated USING (public.has_any_role(auth.uid()));

DROP POLICY IF EXISTS "inc auth read" ON public.incidents;
CREATE POLICY "inc role read" ON public.incidents
  FOR SELECT TO authenticated USING (public.has_any_role(auth.uid()));

DROP POLICY IF EXISTS "docs auth read" ON public.vehicle_documents;
CREATE POLICY "docs role read" ON public.vehicle_documents
  FOR SELECT TO authenticated USING (public.has_any_role(auth.uid()));

DROP POLICY IF EXISTS "imgs auth read" ON public.vehicle_images;
CREATE POLICY "imgs role read" ON public.vehicle_images
  FOR SELECT TO authenticated USING (public.has_any_role(auth.uid()));

DROP POLICY IF EXISTS "vehicle-files auth read" ON storage.objects;
CREATE POLICY "vehicle-files role read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'vehicle-files' AND public.has_any_role(auth.uid()));

-- ---------------------------------------------------------------------------
-- 2. Public verification search
-- Exact identifier match only, so the endpoint cannot be used to enumerate
-- owners or browse the registry. Owner name/phone are never returned.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.normalize_identifier(value text)
RETURNS text
LANGUAGE sql IMMUTABLE AS $$
  SELECT upper(regexp_replace(coalesce(value, ''), '[\s\-]', '', 'g'))
$$;

CREATE INDEX IF NOT EXISTS vehicles_plate_norm_idx   ON public.vehicles (public.normalize_identifier(plate_number));
CREATE INDEX IF NOT EXISTS vehicles_chassis_norm_idx ON public.vehicles (public.normalize_identifier(chassis_number));
CREATE INDEX IF NOT EXISTS vehicles_vin_norm_idx     ON public.vehicles (public.normalize_identifier(vin));

DROP FUNCTION IF EXISTS public.public_search_vehicles(text);

CREATE FUNCTION public.public_search_vehicles(q text)
RETURNS TABLE(
  id uuid,
  plate_number text,
  vehicle_type text,
  manufacturer text,
  model text,
  year integer,
  color text,
  chassis_masked text,
  registration_date date,
  expiry_date date,
  status text,
  blacklisted boolean,
  stolen boolean,
  wanted boolean,
  recovered boolean
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH term AS (SELECT public.normalize_identifier(q) AS t)
  SELECT v.id, v.plate_number, v.vehicle_type, v.manufacturer, v.model, v.year, v.color,
         '••••' || right(v.chassis_number, 4) AS chassis_masked,
         v.registration_date, v.expiry_date, v.status,
         v.blacklisted, v.stolen, v.wanted, v.recovered
  FROM public.vehicles v, term
  WHERE length(term.t) >= 3 AND (
       public.normalize_identifier(v.plate_number)   = term.t
    OR public.normalize_identifier(v.chassis_number) = term.t
    OR public.normalize_identifier(v.vin)            = term.t
  )
  ORDER BY v.registration_date DESC
  LIMIT 5
$$;
GRANT EXECUTE ON FUNCTION public.public_search_vehicles(text) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Atomic write RPCs (SECURITY INVOKER: RLS still applies)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.assert_staff()
RETURNS void
LANGUAGE plpgsql STABLE SET search_path = public AS $$
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'officer')) THEN
    RAISE EXCEPTION 'Forbidden: staff only' USING ERRCODE = '42501';
  END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.assert_staff() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.assert_staff() TO authenticated;

CREATE OR REPLACE FUNCTION public.insert_owner(p_owner jsonb)
RETURNS uuid
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  r public.owners;
  v_id uuid;
BEGIN
  r := jsonb_populate_record(NULL::public.owners, p_owner);
  IF coalesce(trim(r.full_name), '') = '' OR coalesce(trim(r.phone), '') = '' THEN
    RAISE EXCEPTION 'Owner full name and phone are required' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.owners (
    full_name, national_id, driving_license_number, gender, date_of_birth, phone, alt_phone,
    email, occupation, address, district, city, emergency_contact_name, emergency_contact_phone
  ) VALUES (
    trim(r.full_name), nullif(trim(r.national_id), ''), nullif(trim(r.driving_license_number), ''),
    nullif(r.gender, ''), r.date_of_birth, trim(r.phone), nullif(trim(r.alt_phone), ''),
    nullif(trim(r.email), ''), nullif(trim(r.occupation), ''), nullif(trim(r.address), ''),
    nullif(trim(r.district), ''), nullif(trim(r.city), ''),
    nullif(trim(r.emergency_contact_name), ''), nullif(trim(r.emergency_contact_phone), '')
  ) RETURNING id INTO v_id;
  RETURN v_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.insert_owner(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.insert_owner(jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.register_vehicle(p_owner jsonb, p_vehicle jsonb, p_incident text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  r public.vehicles;
  v_owner uuid;
  v_vehicle uuid;
  v_reg_date date;
BEGIN
  PERFORM public.assert_staff();
  v_owner := public.insert_owner(p_owner);
  r := jsonb_populate_record(NULL::public.vehicles, p_vehicle);
  v_reg_date := coalesce(r.registration_date, current_date);

  INSERT INTO public.vehicles (
    plate_number, chassis_number, engine_number, vehicle_type, manufacturer, model, year, color,
    fuel_type, transmission, drive_type, engine_capacity, horsepower, vin, odometer,
    import_country, purchase_date, purchase_price, insurance_provider, inspection_date,
    expiry_date, roadworthy, tax_paid, police_clearance, customs_clearance,
    blacklisted, stolen, recovered, wanted,
    current_owner_id, status, registration_date
  ) VALUES (
    upper(trim(r.plate_number)), upper(trim(r.chassis_number)), upper(nullif(trim(r.engine_number), '')),
    r.vehicle_type, r.manufacturer, r.model, r.year, r.color,
    nullif(r.fuel_type, ''), nullif(r.transmission, ''), nullif(r.drive_type, ''),
    nullif(r.engine_capacity, ''), nullif(r.horsepower, ''), upper(nullif(trim(r.vin), '')), r.odometer,
    nullif(r.import_country, ''), r.purchase_date, r.purchase_price, nullif(r.insurance_provider, ''),
    r.inspection_date, r.expiry_date,
    coalesce(r.roadworthy, false), coalesce(r.tax_paid, false),
    coalesce(r.police_clearance, false), coalesce(r.customs_clearance, false),
    coalesce(r.blacklisted, false), coalesce(r.stolen, false),
    coalesce(r.recovered, false), coalesce(r.wanted, false),
    v_owner, 'active', v_reg_date
  ) RETURNING id INTO v_vehicle;

  INSERT INTO public.ownership_history (vehicle_id, owner_id, transferred_by, reason, transfer_date)
  VALUES (v_vehicle, v_owner, auth.uid(), 'Initial registration', v_reg_date);

  IF coalesce(trim(p_incident), '') <> '' THEN
    INSERT INTO public.incidents (vehicle_id, incident_type, description, status)
    VALUES (v_vehicle, 'Reported at registration', trim(p_incident), 'open');
  END IF;

  RETURN v_vehicle;
END $$;
REVOKE EXECUTE ON FUNCTION public.register_vehicle(jsonb, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.register_vehicle(jsonb, jsonb, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.transfer_vehicle(
  p_vehicle_id uuid, p_owner jsonb, p_reason text, p_transfer_date date
)
RETURNS uuid
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_owner uuid;
BEGIN
  PERFORM public.assert_staff();
  -- Lock the row so two concurrent transfers cannot interleave.
  PERFORM 1 FROM public.vehicles WHERE id = p_vehicle_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Vehicle not found' USING ERRCODE = 'P0002';
  END IF;

  v_owner := public.insert_owner(p_owner);
  UPDATE public.vehicles SET current_owner_id = v_owner WHERE id = p_vehicle_id;
  INSERT INTO public.ownership_history (vehicle_id, owner_id, transferred_by, reason, transfer_date)
  VALUES (p_vehicle_id, v_owner, auth.uid(), nullif(trim(p_reason), ''), coalesce(p_transfer_date, current_date));
  RETURN v_owner;
END $$;
REVOKE EXECUTE ON FUNCTION public.transfer_vehicle(uuid, jsonb, text, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.transfer_vehicle(uuid, jsonb, text, date) TO authenticated;

-- ---------------------------------------------------------------------------
-- 4. Database-written audit log
-- ---------------------------------------------------------------------------
-- Deleting a staff account must not be blocked by their audit trail.
ALTER TABLE public.audit_logs DROP CONSTRAINT IF EXISTS audit_logs_user_id_fkey;
ALTER TABLE public.audit_logs
  ADD CONSTRAINT audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.ownership_history DROP CONSTRAINT IF EXISTS ownership_history_transferred_by_fkey;
ALTER TABLE public.ownership_history
  ADD CONSTRAINT ownership_history_transferred_by_fkey FOREIGN KEY (transferred_by) REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS audit_logs_created_at_idx ON public.audit_logs (created_at DESC);

-- The browser can no longer write arbitrary audit rows.
DROP POLICY IF EXISTS "audit auth insert" ON public.audit_logs;
REVOKE INSERT ON public.audit_logs FROM authenticated;

CREATE OR REPLACE FUNCTION public.audit_row_change()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_email text;
  v_record text;
BEGIN
  IF v_uid IS NOT NULL THEN
    SELECT email INTO v_email FROM auth.users WHERE id = v_uid;
  END IF;
  IF TG_OP = 'DELETE' THEN v_record := OLD.id::text; ELSE v_record := NEW.id::text; END IF;

  INSERT INTO public.audit_logs (user_id, user_email, action, table_name, record_id, old_data, new_data)
  VALUES (
    v_uid, v_email, lower(TG_OP), TG_TABLE_NAME, v_record,
    CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) END,
    CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) END
  );
  RETURN NULL;
END $$;
REVOKE EXECUTE ON FUNCTION public.audit_row_change() FROM PUBLIC, anon, authenticated;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['vehicles','owners','ownership_history','incidents','vehicle_documents','vehicle_images','user_roles']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS audit_%1$s ON public.%1$I', t);
    EXECUTE format(
      'CREATE TRIGGER audit_%1$s AFTER INSERT OR UPDATE OR DELETE ON public.%1$I FOR EACH ROW EXECUTE FUNCTION public.audit_row_change()',
      t
    );
  END LOOP;
END $$;

-- Events that are not row changes (certificate printed, report exported).
CREATE OR REPLACE FUNCTION public.log_event(p_action text, p_table text DEFAULT NULL, p_record_id text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL OR NOT public.has_any_role(v_uid) THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = '42501';
  END IF;
  IF p_action NOT IN ('certificate_issued', 'report_exported') THEN
    RAISE EXCEPTION 'Unknown audit action: %', p_action USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.audit_logs (user_id, user_email, action, table_name, record_id)
  SELECT v_uid, u.email, p_action, left(p_table, 64), left(p_record_id, 128)
  FROM auth.users u WHERE u.id = v_uid;
END $$;
REVOKE EXECUTE ON FUNCTION public.log_event(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.log_event(text, text, text) TO authenticated;
