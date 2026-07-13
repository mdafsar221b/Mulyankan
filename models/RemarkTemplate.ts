import mongoose, { Schema } from "mongoose";

const RemarkTemplateSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    text: { type: String, required: true },
    category: { type: String, required: true, index: true },
    tags: [{ type: String }],
    isFavorite: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true },
    usageCount: { type: Number, default: 0 },
    lastUsedAt: Date,
  },
  { timestamps: true },
);

RemarkTemplateSchema.index({ userId: 1, text: "text", category: "text", tags: "text" });

export const RemarkTemplate = mongoose.models.RemarkTemplate || mongoose.model("RemarkTemplate", RemarkTemplateSchema);
