import { Schema, model } from 'mongoose';

const notebookSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true },
);

export default model('Notebook', notebookSchema);
