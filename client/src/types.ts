export type CurrentUser = {
  userId: string;
  email: string;
  name: string;
};

export type Note = {
  _id: string;
  title: string;
  body: string;
  owner: string;
  notebook: string;
  correctedBody: string;
  correctionFailed: boolean;
  language: string;
  tag?: 'life' | 'school' | 'work' | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type NoteBook = {
  _id: string;
  name: string;
};

export type SpellLanguage = {
  code: string;
  name: string;
};
