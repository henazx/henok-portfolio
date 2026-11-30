import amharic from "@/locales/am.json";
import english from "@/locales/en.json";

export type Language = "en" | "am";

export const languages: Language[] = ["en", "am"];

interface EditorTranslation {
  source?: string;
  value?: string;
}

declare global {
  // Injected by the root layout so client translations can use editor-authored
  // overrides without sending the entire editable content JSON to every route.
  var __EDITOR_AMHARIC__: EditorTranslation[] | undefined;
}

let editorAmharic: Map<string, string> | null = null;

/** Editor-authored translations, keyed by their exact English source text. */
function getEditorAmharic(): Map<string, string> {
  if (editorAmharic) return editorAmharic;

  editorAmharic = new Map<string, string>();
  for (const entry of globalThis.__EDITOR_AMHARIC__ ?? []) {
    if (entry?.source && entry.value) {
      editorAmharic.set(entry.source, entry.value);
    }
  }
  return editorAmharic;
}

/** True when a string already has a maintained translation in locales/am.json. */
export function hasBuiltInTranslation(text: string): boolean {
  return (
    Object.prototype.hasOwnProperty.call(english, text) ||
    Object.prototype.hasOwnProperty.call(amharic, text)
  );
}

const missingAmharicWarnings = new Set<string>();

function warnMissingAmharic(text: string) {
  if (process.env.NODE_ENV !== "development") return;
  if (missingAmharicWarnings.has(text)) return;
  missingAmharicWarnings.add(text);
  console.warn("Missing Amharic translation:", text);
}

/**
 * Amharic copy for the public portfolio. Keys are the exact English source
 * strings, so any editor-provided text that is not listed here safely falls
 * back to English. Brand names, technologies and URLs are intentionally kept
 * unchanged.
 *
 * Copy lives in `locales/en.json` and `locales/am.json` so it can be reviewed
 * and maintained separately from the components. Editor translations are
 * injected as a small global by the server layout; the full content JSON is
 * never shipped to routes that do not render the editor.
 */
export function translate(text: string, language: Language): string {
  if (language === "en") {
    return (english as Record<string, string>)[text] ?? text;
  }
  const editorTranslation = getEditorAmharic().get(text);
  if (editorTranslation) return editorTranslation;

  const amharicTranslation = (amharic as Record<string, string>)[text];
  if (amharicTranslation) return amharicTranslation;

  warnMissingAmharic(text);
  return (english as Record<string, string>)[text] ?? text;
}

export function isLanguage(value: string | null | undefined): value is Language {
  return value === "en" || value === "am";
}
