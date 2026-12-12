export const NOTE_TAGS = [
  { id: 'life', label: 'Life', src: '/Frame%2048.svg' },
  { id: 'school', label: 'School', src: '/Frame%2063.svg' },
  { id: 'work', label: 'Work', src: '/Frame%2064.svg' },
] as const;

export type NoteTagId = (typeof NOTE_TAGS)[number]['id'];

export function noteTag(id: string | null | undefined) {
  return NOTE_TAGS.find((item) => item.id === id) ?? null;
}
