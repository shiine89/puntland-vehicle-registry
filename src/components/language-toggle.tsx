import { useI18n } from "@/lib/i18n/context";
import { LANGS } from "@/lib/i18n/messages";

const names = { so: "Soomaali", en: "English" } as const;

/** Two-option segmented switch; each option is a real button for keyboard and screen readers. */
export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t("lang.label")} className={`inline-flex rounded-md border border-border bg-background/60 p-0.5 ${className ?? ""}`}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          title={names[l]}
          onClick={() => setLang(l)}
          className={`min-h-9 min-w-10 rounded px-2 text-xs font-semibold uppercase transition-colors duration-150 ${
            lang === l ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
