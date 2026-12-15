-- Plate format: 1-3 letters followed by exactly 3 digits (e.g. AB123).
-- Checked on insert and whenever the plate itself changes, so existing
-- older plates (e.g. PL14987) can still be renewed or edited otherwise.
CREATE OR REPLACE FUNCTION public.enforce_plate_format()
RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.plate_number IS DISTINCT FROM OLD.plate_number THEN
    IF NEW.plate_number !~ '^[A-Z]{1,3}[0-9]{3}$' THEN
      RAISE EXCEPTION 'Plate number must be 1-3 letters followed by 3 digits (e.g. AB123)'
        USING ERRCODE = '23514';
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.enforce_plate_format() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS enforce_plate_format ON public.vehicles;
CREATE TRIGGER enforce_plate_format
  BEFORE INSERT OR UPDATE OF plate_number ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_plate_format();