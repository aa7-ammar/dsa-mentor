import mongoose, { Schema, model, models } from "mongoose";
import {
  DIFFICULTIES,
  MISTAKE_TAGS,
  PLATFORMS,
  STATUSES,
  TOPICS,
} from "@/lib/types";

export interface ProblemDoc {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  topic: string;
  difficulty: string;
  status: string;
  platform: string;
  confidence: number;
  timeSpentMin?: number;
  mistakeTags: string[];
  notes?: string;
  url?: string;
  solvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProblemSchema = new Schema<ProblemDoc>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    topic: { type: String, enum: TOPICS as unknown as string[], required: true },
    difficulty: {
      type: String,
      enum: DIFFICULTIES as unknown as string[],
      required: true,
    },
    status: {
      type: String,
      enum: STATUSES as unknown as string[],
      default: "solved",
    },
    platform: {
      type: String,
      enum: PLATFORMS as unknown as string[],
      default: "LeetCode",
    },
    confidence: { type: Number, min: 1, max: 5, default: 3 },
    timeSpentMin: { type: Number, min: 0 },
    mistakeTags: {
      type: [String],
      enum: MISTAKE_TAGS as unknown as string[],
      default: [],
    },
    notes: { type: String },
    url: { type: String },
    solvedAt: { type: Date },
  },
  { timestamps: true }
);

export const Problem =
  models.Problem || model<ProblemDoc>("Problem", ProblemSchema);
