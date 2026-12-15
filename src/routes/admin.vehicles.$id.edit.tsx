import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ChevronLeft, Loader2, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { friendlyDbError } from "@/lib/db-errors";
import { Field, CheckField, inputClass } from "@/components/form-field";
import { isValidPlate, normalizePlate, PLATE_FORMAT_HINT } from "@/lib/plate";
import { driveTypes, fuelTypes, transmissions, vehicleStatuses, vehicleTypes } from "@/lib/vehicle-options";

export const Route = createFileRoute("/admin/vehicles/$id/edit")({ component: EditVehicle });

const optional = z.string().trim().max(120).optional().or(z.literal(""));

const schema = z.object({
  plate_number: z.string().trim().min(2, "Required").max(20),
  chassis_number: z.string().trim().min(4, "Required").max(40),
  engine_number: optional,
  vin: optional,
  vehicle_type: z.string().trim().min(1, "Required").max(40),
  manufacturer: optional,
  model: optional,
  year: z.coerce.number().int().min(1950, "Too old").max(new Date().getFullYear() + 1, "Invalid year"),
  color: optional,
  fuel_type: optional,
  transmission: optional,
  drive_type: optional,
  engine_capacity: optional,
  insurance_provider: optional,
  inspection_date: optional,
  expiry_date: optional,
  status: z.enum(vehicleStatuses),
  roadworthy: z.boolean(),
  tax_paid: z.boolean(),
  police_clearance: z.boolean(),
  customs_clearance: z.boolean(),
  blacklisted: z.boolean(),
  stolen: z.boolean(),
  recovered: z.boolean(),
  wanted: z.boolean(),
});
type FormData = z.infer<typeof schema>;

const flagFields = [
  ["roadworthy", "Roadworthy"], ["tax_paid", "Tax paid"],
  ["police_clearance", "Police clearance"], ["customs_clearance", "Customs clearance"],
  ["blacklisted", "Blacklisted"], ["stolen", "Stolen"],
  ["recovered", "Recovered"], ["wanted", "Wanted"],
] as const;

const blankToNull = (v: string | undefined) => (v && v.trim() ? v.trim() : null);

function EditVehicle() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { isStaff } = useAuth();

  const { data: vehicle, isLoading, error: loadError } = useQuery({
    queryKey: ["vehicle-edit", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("vehicles").select("*").eq("id", id).single();
      if (error) throw error;
      return data;
    },
  });

  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting, isDirty } } = useForm<FormData>({
    resolver: zodResolver(schema) as never,
  });

  useEffect(() => {
    if (!vehicle) return;
    reset({
      plate_number: vehicle.plate_number,
      chassis_number: vehicle.chassis_number,
      engine_number: vehicle.engine_number ?? "",
      vin: vehicle.vin ?? "",
      vehicle_type: vehicle.vehicle_type,
      manufacturer: vehicle.manufacturer ?? "",
      model: vehicle.model ?? "",
      year: vehicle.year ?? new Date().getFullYear(),
      color: vehicle.color ?? "",
      fuel_type: vehicle.fuel_type ?? "",
      transmission: vehicle.transmission ?? "",
      drive_type: vehicle.drive_type ?? "",
      engine_capacity: vehicle.engine_capacity ?? "",
      insurance_provider: vehicle.insurance_provider ?? "",
      inspection_date: vehicle.inspection_date ?? "",
      expiry_date: vehicle.expiry_date ?? "",
      status: (vehicleStatuses as readonly string[]).includes(vehicle.status) ? (vehicle.status as FormData["status"]) : "active",
      roadworthy: !!vehicle.roadworthy,
      tax_paid: !!vehicle.tax_paid,
      police_clearance: !!vehicle.police_clearance,
      customs_clearance: !!vehicle.customs_clearance,
      blacklisted: !!vehicle.blacklisted,
      stolen: !!vehicle.stolen,
      recovered: !!vehicle.recovered,
      wanted: !!vehicle.wanted,
    });
  }, [vehicle, reset]);

  async function onSubmit(v: FormData) {
    const plate = normalizePlate(v.plate_number);
    // Older records predate the 3-digit rule; only a changed plate must follow it.
    if (plate !== vehicle?.plate_number && !isValidPlate(plate)) {
      setError("plate_number", { message: PLATE_FORMAT_HINT });
      return;
    }
    const { error } = await supabase.from("vehicles").update({
      plate_number: plate,
      chassis_number: v.chassis_number.toUpperCase(),
      engine_number: blankToNull(v.engine_number)?.toUpperCase() ?? null,
      vin: blankToNull(v.vin)?.toUpperCase() ?? null,
      vehicle_type: v.vehicle_type,
      manufacturer: blankToNull(v.manufacturer),
      model: blankToNull(v.model),
      year: v.year,
      color: blankToNull(v.color),
      fuel_type: blankToNull(v.fuel_type),
      transmission: blankToNull(v.transmission),
      drive_type: blankToNull(v.drive_type),
      engine_capacity: blankToNull(v.engine_capacity),
      insurance_provider: blankToNull(v.insurance_provider),
      inspection_date: blankToNull(v.inspection_date),
      expiry_date: blankToNull(v.expiry_date),
      status: v.status,
      roadworthy: v.roadworthy, tax_paid: v.tax_paid,
      police_clearance: v.police_clearance, customs_clearance: v.customs_clearance,
      blacklisted: v.blacklisted, stolen: v.stolen, recovered: v.recovered, wanted: v.wanted,
    }).eq("id", id);
    if (error) {
      toast.error(friendlyDbError(error, "Could not save changes"));
      return;
    }
    await qc.invalidateQueries({ queryKey: ["vehicle", id] });
    toast.success("Vehicle updated");
    nav({ to: "/admin/vehicles/$id", params: { id } });
  }

  if (!isStaff) {
    return <div className="p-4 sm:p-6 lg:p-8"><div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm">Only officers and administrators can edit vehicles.</div></div>;
  }
  if (isLoading) {
    return <div className="p-4 sm:p-6 lg:p-8 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading"/></div>;
  }
  if (loadError || !vehicle) {
    return <div className="p-4 sm:p-6 lg:p-8"><div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm">Vehicle could not be loaded.</div></div>;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl">
      <Link to="/admin/vehicles/$id" params={{ id }} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="h-4 w-4"/> {vehicle.plate_number}
      </Link>
      <h1 className="mt-1 text-2xl font-bold">Edit vehicle</h1>
      <p className="text-sm text-muted-foreground">Every change is recorded in the audit log.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold mb-4">Identification</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Plate number *" error={errors.plate_number?.message}><input {...register("plate_number")} className={`${inputClass} font-mono uppercase`}/></Field>
            <Field label="Chassis number *" error={errors.chassis_number?.message}><input {...register("chassis_number")} className={`${inputClass} font-mono uppercase`}/></Field>
            <Field label="Engine number"><input {...register("engine_number")} className={`${inputClass} font-mono uppercase`}/></Field>
            <Field label="VIN"><input {...register("vin")} className={`${inputClass} font-mono uppercase`}/></Field>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold mb-4">Vehicle</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Type *" error={errors.vehicle_type?.message}>
              <select {...register("vehicle_type")} className={inputClass}>
                {[...vehicleTypes, "Other"].map((t) => <option key={t}>{t}</option>)}
                {!(vehicleTypes as readonly string[]).includes(vehicle.vehicle_type) && vehicle.vehicle_type !== "Other" && <option>{vehicle.vehicle_type}</option>}
              </select>
            </Field>
            <Field label="Manufacturer"><input {...register("manufacturer")} className={inputClass}/></Field>
            <Field label="Model"><input {...register("model")} className={inputClass}/></Field>
            <Field label="Year *" error={errors.year?.message}><input type="number" inputMode="numeric" {...register("year")} className={inputClass}/></Field>
            <Field label="Color"><input {...register("color")} className={inputClass}/></Field>
            <Field label="Fuel">
              <select {...register("fuel_type")} className={inputClass}><option value="">—</option>{fuelTypes.map((t) => <option key={t}>{t}</option>)}</select>
            </Field>
            <Field label="Transmission">
              <select {...register("transmission")} className={inputClass}><option value="">—</option>{transmissions.map((t) => <option key={t}>{t}</option>)}</select>
            </Field>
            <Field label="Drive">
              <select {...register("drive_type")} className={inputClass}><option value="">—</option>{driveTypes.map((t) => <option key={t}>{t}</option>)}</select>
            </Field>
            <Field label="Engine capacity"><input {...register("engine_capacity")} placeholder="2.0L" className={inputClass}/></Field>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold mb-4">Registration & legal</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Status">
              <select {...register("status")} className={inputClass}>{vehicleStatuses.map((s) => <option key={s} value={s}>{s}</option>)}</select>
            </Field>
            <Field label="Expiry date"><input type="date" {...register("expiry_date")} className={inputClass}/></Field>
            <Field label="Inspection date"><input type="date" {...register("inspection_date")} className={inputClass}/></Field>
            <Field label="Insurance provider"><input {...register("insurance_provider")} className={inputClass}/></Field>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {flagFields.map(([name, label]) => (
              <CheckField key={name} label={label}>
                <input type="checkbox" {...register(name)} className="h-4 w-4 accent-primary"/>
              </CheckField>
            ))}
          </div>
        </section>

        <div className="flex justify-end gap-2">
          <Link to="/admin/vehicles/$id" params={{ id }} className="inline-flex h-11 items-center rounded-md border border-border px-5 text-sm hover:bg-muted">Cancel</Link>
          <button type="submit" disabled={isSubmitting || !isDirty}
            className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin"/> : <Save className="h-4 w-4"/>} Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
