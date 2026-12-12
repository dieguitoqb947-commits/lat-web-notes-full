import { Schema, model } from 'mongoose';

const noteSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, default: '' },
    correctedBody: { type: String, default: '' },
    correctionFailed: { type: Boolean, default: false },
    language: { type: String, default: 'es' },
    tag: { type: String, default: null },
    deletedAt: { type: Date, default: null },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    notebook: {
      type: Schema.Types.ObjectId,
      ref: 'Notebook',
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

export default model('Note', noteSchema);
