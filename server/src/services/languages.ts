export type SpellLanguage = {
  code: string;
  name: string;
};

export const PREFERRED_LANGUAGES = ['es', 'en-US', 'fr', 'pt-BR', 'de-DE', 'it', 'ru-RU'];

const FALLBACK: SpellLanguage[] = [
  { code: 'es', name: 'Spanish' },
  { code: 'en-US', name: 'English (US)' },
  { code: 'fr', name: 'French' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)' },
  { code: 'de-DE', name: 'German (Germany)' },
  { code: 'it', name: 'Italian' },
  { code: 'ru-RU', name: 'Russian' },
];

const DAY_MS = 24 * 60 * 60 * 1000;
const TIMEOUT_MS = 4000;

let cache: { at: number; languages: SpellLanguage[] } | null = null;

export async function getLanguages(): Promise<SpellLanguage[]> {
  if (cache && Date.now() - cache.at < DAY_MS) return cache.languages;

  try {
    const response = await fetch(languagesUrl(), { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error('LanguageTool no respondió');

    const data = (await response.json()) as {
      name?: string;
      code?: string;
      longCode?: string;
    }[];

    const languages = sortLanguages(
      data
        .map((item) => ({
          code: item.longCode || item.code || '',
          name: item.name || item.longCode || item.code || '',
        }))
        .filter((item) => item.code),
    );
    cache = { at: Date.now(), languages };
    return languages;
  } catch {
    return sortLanguages(FALLBACK);
  }
}

export async function resolveLanguage(value: unknown): Promise<string> {
  const code = typeof value === 'string' ? value.trim() : '';
  if (!code) return 'es';
  const languages = await getLanguages();
  return languages.some((item) => item.code === code) ? code : 'es';
}

export function sameLanguage(left: string, right: string) {
  return left.split('-')[0] === right.split('-')[0];
}

function languagesUrl() {
  const check = process.env.LANGUAGETOOL_URL || 'https://api.languagetool.org/v2/check';
  return check.replace(/\/v2\/check\/?$/, '/v2/languages');
}

function sortLanguages(languages: SpellLanguage[]): SpellLanguage[] {
  const seen = new Set<string>();
  const unique = languages.filter((item) => {
    if (seen.has(item.code)) return false;
    seen.add(item.code);
    return true;
  });

  const preferred = PREFERRED_LANGUAGES.map((code) => unique.find((item) => item.code === code)).filter(
    (item): item is SpellLanguage => Boolean(item),
  );
  const rest = unique
    .filter((item) => !PREFERRED_LANGUAGES.includes(item.code))
    .sort((a, b) => a.name.localeCompare(b.name));

  return [...preferred, ...rest];
}
