import mongoose, { Schema, Model } from "mongoose";
import { IActivity } from "@/types";

const ActivitySchema = new Schema<IActivity>(
  {
    leadId: { type: Schema.Types.ObjectId, ref: "Lead", required: true, index: true },
    performedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    action: {
      type: String,
      enum: [
        "created",
        "status_updated",
        "assigned",
        "reassigned",
        "note_added",
        "followup_set",
        "updated",
        "deleted",
      ],
      required: true,
    },
    details: { type: String, required: true },
  },
  { timestamps: true }
);

const Activity: Model<IActivity> =
  mongoose.models.Activity || mongoose.model<IActivity>("Activity", ActivitySchema);

export default Activity;
