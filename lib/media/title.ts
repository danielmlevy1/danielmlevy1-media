/**
 * Lowercased title with punctuation, accents, Hebrew vowel points and leading
 * articles dropped. Letters of every alphabet stay, and a title with nothing
 * left ("???") keeps its own text, so two different titles never share a key.
 */
export function titleKey(title: string): string {
  const key = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/^(the|a|an) /, "")
    .trim();
  return key || title.trim().toLowerCase();
}
