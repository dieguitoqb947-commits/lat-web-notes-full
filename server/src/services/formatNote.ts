import { PREFERRED_LANGUAGES, sameLanguage } from './languages.js';

export type FormattedNote = {
  title: string;
  correctedBody: string;
  correctionFailed: boolean;
};

const DEFAULT_URL = 'https://api.languagetool.org/v2/check';
const TIMEOUT_MS = 4000;

type LanguageToolMatch = {
  offset: number;
  length: number;
  replacements?: { value: string }[];
};

export async function formatNote(draft: string, language = 'es'): Promise<FormattedNote> {
  const body = typeof draft === 'string' ? draft : '';
  if (!body.trim()) {
    return { title: 'Sin título', correctedBody: '', correctionFailed: false };
  }

  let text = body;
  let correctionFailed = false;

  try {
    text = await correctSpelling(body, language);
  } catch {
    text = body;
    correctionFailed = true;
  }

  const correctedBody = capitalizeFirstLetter(text, language);
  return {
    title: titleFromFirstLine(correctedBody),
    correctedBody,
    correctionFailed,
  };
}

async function correctSpelling(text: string, language: string): Promise<string> {
  const matches = await fetchMatches(text, language);
  const kept = await dropForeignTerms(text, matches, language);
  return applyMatches(text, kept);
}

async function fetchMatches(text: string, language: string): Promise<LanguageToolMatch[]> {
  const url = process.env.LANGUAGETOOL_URL || DEFAULT_URL;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ text, language }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error('LanguageTool no respondió');
  }

  const data = (await response.json()) as { matches?: LanguageToolMatch[] };
  return data.matches ?? [];
}

async function dropForeignTerms(
  text: string,
  matches: LanguageToolMatch[],
  language: string,
): Promise<LanguageToolMatch[]> {
  const words = matches
    .map((match) => text.slice(match.offset, match.offset + match.length))
    .filter((slice) => isPlainWord(slice) && !shouldLeaveUntouched(slice));
  const foreign = await validForeignWords(words, language);

  return matches.filter((match) => {
    const slice = text.slice(match.offset, match.offset + match.length);
    if (shouldLeaveUntouched(slice)) return false;
    const replacement = match.replacements?.[0]?.value ?? '';
    if (onlyAccentsChanged(slice, replacement)) return true;
    if (isCaseOnlyChange(slice, replacement)) return false;
    if (isPlainWord(slice) && foreign.has(slice.toLocaleLowerCase(language))) return false;
    if (replacement && !isCloseSpelling(slice, replacement)) return false;
    return true;
  });
}

async function validForeignWords(words: string[], language: string): Promise<Set<string>> {
  const unique = [...new Set(words)];
  if (unique.length === 0) return new Set();

  const others = PREFERRED_LANGUAGES.filter((code) => !sameLanguage(code, language));
  const found = new Set<string>();

  await Promise.all(
    others.map(async (code) => {
      const eligible = unique.filter((word) => usesSameScript(word, code));
      const valid = await wordsAcceptedBy(eligible, code);
      for (const word of valid) found.add(word.toLocaleLowerCase(language));
    }),
  );

  return found;
}

async function wordsAcceptedBy(words: string[], language: string): Promise<string[]> {
  if (words.length === 0) return [];
  try {
    const matches = await fetchMatches(words.join('\n'), language);
    const invalid = new Set<string>();
    let cursor = 0;

    for (const word of words) {
      const start = cursor;
      const end = start + word.length;
      cursor = end + 1;
      const flagged = matches.some(
        (match) => match.offset < end && match.offset + match.length > start,
      );
      if (flagged) invalid.add(word);
    }

    return words.filter((word) => !invalid.has(word));
  } catch {
    return [];
  }
}

function usesSameScript(word: string, language: string): boolean {
  const cyrillic = /\p{Script=Cyrillic}/u.test(word);
  const russian = language.toLowerCase().startsWith('ru');
  return cyrillic === russian;
}

function isPlainWord(slice: string): boolean {
  return /^[\p{L}'-]+$/u.test(slice);
}

function isCloseSpelling(original: string, replacement: string): boolean {
  const distance = levenshtein(original.toLocaleLowerCase('en'), replacement.toLocaleLowerCase('en'));
  const longest = Math.max(original.length, replacement.length);
  return distance <= 2 || distance / longest <= 0.34;
}

function levenshtein(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, index) => index);
  const row = [...prev];

  for (let i = 1; i <= a.length; i += 1) {
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j < row.length; j += 1) prev[j] = row[j];
  }

  return row[b.length];
}

function isCaseOnlyChange(original: string, replacement: string): boolean {
  if (!original || !replacement || original === replacement) return false;
  return original.toLocaleLowerCase('en') === replacement.toLocaleLowerCase('en');
}

function onlyAccentsChanged(original: string, replacement: string): boolean {
  if (!original || !replacement || original === replacement) return false;
  const strip = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '');
  return strip(original) === strip(replacement);
}

function shouldLeaveUntouched(slice: string): boolean {
  if (/[_\d]/.test(slice)) return true;
  if (/[a-z]/.test(slice) && /[A-Z]/.test(slice)) return true;
  if (/^[A-Z]{2,}$/.test(slice)) return true;
  return false;
}

function applyMatches(text: string, matches: LanguageToolMatch[]): string {
  const ordered = [...matches].sort((a, b) => b.offset - a.offset);
  let result = text;

  for (const match of ordered) {
    const replacement = match.replacements?.[0]?.value;
    if (typeof replacement !== 'string' || replacement.length === 0) continue;
    if (match.offset < 0 || match.length < 0) continue;
    if (match.offset + match.length > result.length) continue;
    result =
      result.slice(0, match.offset) + replacement + result.slice(match.offset + match.length);
  }

  return result;
}

function capitalizeFirstLetter(text: string, language: string): string {
  const firstWord = text.match(/[\p{L}\d_'-]+/u)?.[0] ?? '';
  if (shouldLeaveUntouched(firstWord)) return text;

  const index = text.search(/\p{L}/u);
  if (index === -1) return text;
  const letter = text[index].toLocaleUpperCase(language);
  return text.slice(0, index) + letter + text.slice(index + 1);
}

function titleFromFirstLine(text: string): string {
  const line = text
    .split(/\r?\n/)
    .map((item) => item.trim())
    .find((item) => item.length > 0);

  if (!line) return 'Sin título';

  const withoutMarker = line.replace(/^-+\s+/, '').trim();
  return withoutMarker || line;
}
