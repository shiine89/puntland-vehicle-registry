import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { VehicleIllustration } from "@/components/brand/vehicle-illustration";
import { useI18n } from "@/lib/i18n/context";
import { referencePhoto } from "@/lib/vehicle-photos";

/**
 * Real photo of the same make and model (or specialised type), labelled as a
 * reference so nobody takes it for the registered vehicle itself. Falls back to
 * the illustration when no photo matches or the image fails to load.
 */
export function VehiclePicture({
  type, make, model, color, className, illustrationClassName, showCredit = true,
}: {
  type: string | null; make?: string | null; model?: string | null; color?: string | null;
  className?: string; illustrationClassName?: string; showCredit?: boolean;
}) {
  const { t } = useI18n();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const photo = referencePhoto(type, make, model);

  if (!photo || photo.src === failedSrc) {
    return <VehicleIllustration type={type} model={model} color={color} className={illustrationClassName ?? className} />;
  }
  const caption = photo.caption ?? type ?? "";
  return (
    <figure className="w-fit">
      <img src={photo.src} alt={t("photo.alt", { name: caption })} loading="lazy"
        onError={() => setFailedSrc(photo.src)}
        className={`rounded-lg border border-border object-cover shadow-sm ${className ?? ""}`} />
      <figcaption className="mt-1 max-w-60 text-xs text-muted-foreground">
        {t("photo.reference", { name: caption })}
        {showCredit && <> · <Link to="/credits" className="underline underline-offset-2 hover:text-foreground">{t("photo.credits")}</Link></>}
      </figcaption>
    </figure>
  );
}
