import mongoose, { Schema } from "mongoose";

const InstituteSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    shortName: String,
    contactPerson: String,
    contactNumber: String,
    email: String,
    defaultRateType: { type: String, default: "Per copy" },
    defaultRateAmount: { type: Number, default: 0 },
    paymentCycle: { type: String, default: "Per Copy" },
    notes: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

InstituteSchema.index({ userId: 1, name: 1 }, { unique: true });

export const Institute = mongoose.models.Institute || mongoose.model("Institute", InstituteSchema);
