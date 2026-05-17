import mongoose, { HydratedDocument, Schema } from "mongoose";
import { LeadSource, LeadStatus } from "../types";

export interface ILead {
  name: string;
  email: string;
  status: LeadStatus;
  source: LeadSource;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const leadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    status: {
      type: String,
      enum: ["New", "Contacted", "Qualified", "Lost"],
      required: true,
      default: "New"
    },
    source: {
      type: String,
      enum: ["Website", "Instagram", "Referral"],
      required: true
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

leadSchema.index({ name: "text", email: "text" });

export type LeadDocument = HydratedDocument<ILead>;
export const Lead = mongoose.model<ILead>("Lead", leadSchema);
