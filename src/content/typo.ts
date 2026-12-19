// French typography. Content is written with plain spaces and straight apostrophes for readability and normalised
// once here: no-break space (U+00A0) before `:` and inside « », narrow no-break space (U+202F) before `; ! ?`,
// typographic apostrophe.
export const NBSP = '\u00a0';
export const NNBSP = '\u202f';

export function typo(text: string): string {
  return text
    .replace(/ :/g, `${NBSP}:`)
    .replace(/ ([;!?])/g, `${NNBSP}$1`)
    .replace(/« /g, `«${NBSP}`)
    .replace(/ »/g, `${NBSP}»`)
    .replace(/'/g, '\u2019');
}

export function typoAll<T extends Record<string, string>>(map: T): { [K in keyof T]: string } {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(map)) out[k] = typo(v);
  return out as { [K in keyof T]: string };
}

// What is wrong with a French text, for the tests: plain or missing spaces where a no-break space is required.
export function typographyErrors(text: string): string[] {
  const errors: string[] = [];
  if (/ [:;!?»]/.test(text)) errors.push('plain space before : ; ! ? »');
  if (/« /.test(text)) errors.push('plain space after «');
  if (/[^\s\u00a0\u202f!?]([;!?])/.test(text)) errors.push('no space before ; ! ?');
  if (/[^\s\u00a0\u202f]:(\s|$)/.test(text)) errors.push('no space before :');
  if (/«[^\u00a0]/.test(text) || /[^\u00a0]»/.test(text)) errors.push('no no-break space inside « »');
  return errors;
}
