import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { VehiclePicture } from "@/components/vehicle/vehicle-picture";

const PREFERRED = ["Front", "Side", "Back"];

/**
 * The vehicle's own uploaded photo (front first), so the picture always
 * matches the record. Falls back to a reference picture of the model when no
 * photo has been uploaded yet.
 */
export function VehiclePhoto({
  vehicleId, type, make, model, color, className,
}: { vehicleId: string; type: string | null; make?: string | null; model?: string | null; color?: string | null; className?: string }) {
  const { data: url } = useQuery({
    queryKey: ["vehicle-photo", vehicleId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vehicle_images")
        .select("image_type, file_url, uploaded_at")
        .eq("vehicle_id", vehicleId)
        .eq("active", true)
        .order("uploaded_at", { ascending: false });
      if (error || !data?.length) return null;
      const best = [...data].sort((a, b) => rank(a.image_type) - rank(b.image_type))[0];
      const { data: signed } = await supabase.storage.from("vehicle-files").createSignedUrl(best.file_url, 3600);
      return signed?.signedUrl ?? null;
    },
    staleTime: 30 * 60 * 1000,
  });

  if (url) {
    return (
      <img src={url} alt={[color, model, type].filter(Boolean).join(" ")}
        className={`rounded-lg border border-border object-cover shadow-sm ${className ?? ""}`} />
    );
  }
  return <VehiclePicture type={type} make={make} model={model} color={color} className={className} />;
}

function rank(type: string) {
  const i = PREFERRED.indexOf(type);
  return i === -1 ? PREFERRED.length : i;
}
