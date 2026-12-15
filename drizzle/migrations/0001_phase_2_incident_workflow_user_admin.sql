-- ---------------------------------------------------------------------------
-- 2. Incident workflow: report + flag the vehicle, resolve + optionally
--    mark recovered. One transaction each.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.report_incident(
  p_vehicle_id uuid, p_type text, p_description text, p_flag text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_id uuid;
BEGIN
  PERFORM public.assert_staff();
  IF coalesce(trim(p_type), '') = '' THEN
    RAISE EXCEPTION 'Incident type is required' USING ERRCODE = '22023';
  END IF;
  IF p_flag IS NOT NULL AND p_flag NOT IN ('stolen', 'wanted', 'blacklisted') THEN
    RAISE EXCEPTION 'Unknown flag: %', p_flag USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.incidents (vehicle_id, incident_type, description, status)
  VALUES (p_vehicle_id, trim(p_type), nullif(trim(p_description), ''), 'open')
  RETURNING id INTO v_id;

  IF p_flag = 'stolen' THEN
    UPDATE public.vehicles SET stolen = true, recovered = false WHERE id = p_vehicle_id;
  ELSIF p_flag = 'wanted' THEN
    UPDATE public.vehicles SET wanted = true WHERE id = p_vehicle_id;
  ELSIF p_flag = 'blacklisted' THEN
    UPDATE public.vehicles SET blacklisted = true WHERE id = p_vehicle_id;
  END IF;
  RETURN v_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.report_incident(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.report_incident(uuid, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.resolve_incident(p_incident_id uuid, p_mark_recovered boolean DEFAULT false)
RETURNS void
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_vehicle uuid;
BEGIN
  PERFORM public.assert_staff();
  UPDATE public.incidents SET status = 'resolved'
  WHERE id = p_incident_id
  RETURNING vehicle_id INTO v_vehicle;
  IF v_vehicle IS NULL THEN
    RAISE EXCEPTION 'Incident not found' USING ERRCODE = 'P0002';
  END IF;
  IF p_mark_recovered THEN
    UPDATE public.vehicles SET stolen = false, recovered = true WHERE id = v_vehicle;
  END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.resolve_incident(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.resolve_incident(uuid, boolean) TO authenticated;

-- ---------------------------------------------------------------------------
-- 3. User administration that works without the service-role key.
--    Listing and role changes run as SECURITY DEFINER behind an admin check;
--    creating/deleting accounts still needs the auth admin API.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_list_users()
RETURNS TABLE(
  id uuid, email text, full_name text, roles public.app_role[],
  created_at timestamptz, last_sign_in_at timestamptz
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Forbidden: admin only' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT u.id, u.email::text,
         coalesce(p.full_name, u.raw_user_meta_data->>'full_name'),
         coalesce(array_agg(r.role) FILTER (WHERE r.role IS NOT NULL), '{}'::public.app_role[]),
         u.created_at, u.last_sign_in_at
  FROM auth.users u
  LEFT JOIN public.profiles p ON p.id = u.id
  LEFT JOIN public.user_roles r ON r.user_id = u.id
  GROUP BY u.id, u.email, p.full_name, u.raw_user_meta_data, u.created_at, u.last_sign_in_at
  ORDER BY u.created_at;
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_list_users() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_users() TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_role(p_user_id uuid, p_role public.app_role)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Forbidden: admin only' USING ERRCODE = '42501';
  END IF;
  -- Serialize role changes so two admins can't demote each other at once.
  LOCK TABLE public.user_roles IN SHARE ROW EXCLUSIVE MODE;
  IF p_role <> 'admin'
     AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_user_id AND role = 'admin')
     AND (SELECT count(*) FROM public.user_roles WHERE role = 'admin') <= 1 THEN
    RAISE EXCEPTION 'At least one administrator must remain' USING ERRCODE = '22023';
  END IF;
  -- Add the new role before removing the old ones: never zero roles.
  INSERT INTO public.user_roles (user_id, role) VALUES (p_user_id, p_role)
  ON CONFLICT (user_id, role) DO NOTHING;
  DELETE FROM public.user_roles WHERE user_id = p_user_id AND role <> p_role;
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_role(uuid, public.app_role) TO authenticated;