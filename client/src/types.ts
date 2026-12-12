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
  createdAt: string;
  updatedAt: string;
};

export type NoteBook = {
  _id: string;
  name: string;
};
