import mongoose, { Schema } from "mongoose";

const ActivitySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    copyId: { type: Schema.Types.ObjectId, ref: "Copy", index: true },
    action: { type: String, required: true },
    description: String,
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const Activity = mongoose.models.Activity || mongoose.model("Activity", ActivitySchema);
