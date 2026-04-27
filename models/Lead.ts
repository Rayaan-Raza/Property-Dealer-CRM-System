import mongoose, { Schema, Model } from "mongoose";
import { ILead } from "@/types";
import { calculateLeadScore } from "@/lib/scoring";

const LeadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    propertyInterest: { type: String, required: true, trim: true },
    budget: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["New", "Contacted", "In Progress", "Qualified", "Closed Won", "Closed Lost"],
      default: "New",
    },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Low" },
    score: { type: Number, default: 0 },
    source: {
      type: String,
      enum: ["Facebook Ads", "Walk-in", "Website", "Referral"],
      default: "Website",
    },
    notes: { type: String, default: "" },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User", default: null },
    followUpDate: { type: Date, default: null },
  },
  { timestamps: true }
);

LeadSchema.pre("save", function (next) {
  const { score, priority } = calculateLeadScore(this.budget);
  this.score = score;
  this.priority = priority;
  next();
});

const Lead: Model<ILead> =
  mongoose.models.Lead || mongoose.model<ILead>("Lead", LeadSchema);

export default Lead;
