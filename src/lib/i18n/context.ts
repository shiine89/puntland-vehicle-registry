import { createContext, useContext } from "react";
import { DEFAULT_LANG, messages, type Lang, type MessageKey } from "./messages";

export type Translate = (key: MessageKey, vars?: Record<string, string | number>) => string;

export type I18nState = { lang: Lang; setLang: (lang: Lang) => void; t: Translate };

export const LANG_STORAGE_KEY = "pvr-lang";

export function makeT(lang: Lang): Translate {
  const dict = messages[lang];
  return (key, vars) => {
    let s: string = dict[key] ?? messages.en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
}

// Default lets components render (in the default language) even outside the provider.
export const I18nContext = createContext<I18nState>({
  lang: DEFAULT_LANG,
  setLang: () => {},
  t: makeT(DEFAULT_LANG),
});

export function useI18n(): I18nState {
  return useContext(I18nContext);
}
