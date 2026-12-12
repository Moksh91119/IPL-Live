import mongoose, { Schema, Document } from "mongoose";

interface IChangeStreamState extends Document {
  name: string;
  resumeToken: Record<string, unknown>;
  updatedAt: Date;
}

const changeStreamStateSchema = new Schema<IChangeStreamState>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    resumeToken: {
      type: Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true },
);

export const ChangeStreamState = mongoose.model<IChangeStreamState>(
  "ChangeStreamState",
  changeStreamStateSchema,
);
