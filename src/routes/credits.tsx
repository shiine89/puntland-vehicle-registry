import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { MODEL_PHOTOS, TYPE_PHOTOS } from "@/lib/vehicle-photos";

export const Route = createFileRoute("/credits")({
  component: CreditsPage,
  head: () => ({ meta: [{ title: "Photo credits — Puntland Vehicle Registry" }] }),
});

const PHOTOS = [...MODEL_PHOTOS, ...Object.values(TYPE_PHOTOS)];

function CreditsPage() {
  const { t } = useI18n();
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6">
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> {t("nav.home")}
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">{t("credits.title")}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{t("credits.about")}</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PHOTOS.map((p) => (
          <li key={p.src} className="overflow-hidden rounded-xl border border-border bg-card">
            <img src={p.src} alt="" loading="lazy" className="aspect-video w-full object-cover" />
            <div className="p-3 text-sm">
              <a href={p.source} target="_blank" rel="noreferrer" className="break-words font-medium underline underline-offset-2">{fileTitle(p.source)}</a>
              <div className="mt-1 text-muted-foreground">
                {p.author} · {p.licenseUrl
                  ? <a href={p.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{p.license}</a>
                  : p.license}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

/** Original file name, taken from its Wikimedia Commons address. */
function fileTitle(source: string) {
  return decodeURIComponent(source.split("File:")[1] ?? source).replace(/_/g, " ").replace(/\.jpe?g$/i, "");
}
