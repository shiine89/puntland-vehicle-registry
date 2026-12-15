import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { friendlyDbError } from "@/lib/db-errors";
import { Field, inputClass } from "@/components/form-field";

const optional = z.string().trim().max(160).optional().or(z.literal(""));

const schema = z.object({
  full_name: z.string().trim().min(2, "Required").max(120),
  phone: z.string().trim().min(6, "Phone required").max(30),
  national_id: optional,
  alt_phone: optional,
  email: z.string().trim().email("Invalid email").optional().or(z.literal("")),
  occupation: optional,
  district: optional,
  city: optional,
  address: optional,
});
type OwnerForm = z.infer<typeof schema>;

export type EditableOwner = { id: string } & { [K in keyof OwnerForm]?: string | null };

const blankToNull = (v: string | undefined) => (v && v.trim() ? v.trim() : null);

export function OwnerEditForm({ owner, onDone }: { owner: EditableOwner; onDone: (saved: boolean) => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm<OwnerForm>({
    resolver: zodResolver(schema) as never,
    defaultValues: {
      full_name: owner.full_name ?? "",
      phone: owner.phone ?? "",
      national_id: owner.national_id ?? "",
      alt_phone: owner.alt_phone ?? "",
      email: owner.email ?? "",
      occupation: owner.occupation ?? "",
      district: owner.district ?? "",
      city: owner.city ?? "",
      address: owner.address ?? "",
    },
  });

  async function onSubmit(v: OwnerForm) {
    const { error } = await supabase.from("owners").update({
      full_name: v.full_name,
      phone: v.phone,
      national_id: blankToNull(v.national_id),
      alt_phone: blankToNull(v.alt_phone),
      email: blankToNull(v.email),
      occupation: blankToNull(v.occupation),
      district: blankToNull(v.district),
      city: blankToNull(v.city),
      address: blankToNull(v.address),
    }).eq("id", owner.id);
    if (error) {
      toast.error(friendlyDbError(error, "Could not save owner"));
      return;
    }
    toast.success("Owner updated");
    onDone(true);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <Field label="Full name *" error={errors.full_name?.message}><input {...register("full_name")} className={inputClass}/></Field>
      <Field label="Phone *" error={errors.phone?.message}><input {...register("phone")} inputMode="tel" className={`${inputClass} font-mono`}/></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="National ID"><input {...register("national_id")} className={inputClass}/></Field>
        <Field label="Alt. phone"><input {...register("alt_phone")} inputMode="tel" className={`${inputClass} font-mono`}/></Field>
        <Field label="Email" error={errors.email?.message}><input type="email" {...register("email")} className={inputClass}/></Field>
        <Field label="Occupation"><input {...register("occupation")} className={inputClass}/></Field>
        <Field label="District"><input {...register("district")} className={inputClass}/></Field>
        <Field label="City"><input {...register("city")} className={inputClass}/></Field>
      </div>
      <Field label="Address"><input {...register("address")} className={inputClass}/></Field>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={() => onDone(false)} className="h-10 rounded-md border border-border px-4 text-sm hover:bg-muted">Cancel</button>
        <button type="submit" disabled={isSubmitting || !isDirty}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin"/> : <Save className="h-4 w-4"/>} Save
        </button>
      </div>
    </form>
  );
}
