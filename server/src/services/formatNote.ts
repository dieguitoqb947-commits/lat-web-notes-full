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

export async function formatNote(draft: string): Promise<FormattedNote> {
  const body = typeof draft === 'string' ? draft : '';
  if (!body.trim()) {
    return { title: 'Sin título', correctedBody: '', correctionFailed: false };
  }

  let text = body;
  let correctionFailed = false;

  try {
    text = await correctSpelling(body);
  } catch {
    text = body;
    correctionFailed = true;
  }

  const correctedBody = capitalizeFirstLetter(text);
  return {
    title: titleFromFirstLine(correctedBody),
    correctedBody,
    correctionFailed,
  };
}

async function correctSpelling(text: string): Promise<string> {
  const url = process.env.LANGUAGETOOL_URL || DEFAULT_URL;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ text, language: 'es' }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error('LanguageTool no respondió');
  }

  const data = (await response.json()) as { matches?: LanguageToolMatch[] };
  return applyMatches(text, data.matches ?? []);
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

function capitalizeFirstLetter(text: string): string {
  const index = text.search(/\p{L}/u);
  if (index === -1) return text;
  const letter = text[index].toLocaleUpperCase('es');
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
