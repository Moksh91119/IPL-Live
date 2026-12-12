import mongoose, { Schema, Document } from "mongoose";
import { TEAM_FIELDS } from "./Team.js";

const allowedFields = ["*", ...TEAM_FIELDS];

export interface ISubscription extends Document {
  userId: mongoose.Types.ObjectId;
  teamId: mongoose.Types.ObjectId;
  fields: string[];
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    teamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    fields: {
      type: [String],
      enum: allowedFields,
      default: ["*"],
      validate: {
        validator: (fields: string[]) =>
          fields.length > 0 &&
          (fields.includes("*") ? fields.length === 1 : true),
        message: "'*' cannot be combined with individual fields",
      },
    },
  },
  { timestamps: true },
);

subscriptionSchema.index({ userId: 1, teamId: 1 }, { unique: true });

subscriptionSchema.index({ teamId: 1 });

export const Subscription = mongoose.model<ISubscription>(
  "Subscription",
  subscriptionSchema,
);
