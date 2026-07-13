import mongoose, { Schema } from "mongoose";

const PaymentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    instituteId: { type: Schema.Types.ObjectId, ref: "Institute", required: true, index: true },
    copyIds: [{ type: Schema.Types.ObjectId, ref: "Copy" }],
    amount: { type: Number, required: true },
    paymentDate: { type: Date, default: Date.now, index: true },
    paymentMethod: { type: String, default: "Bank Transfer" },
    referenceNumber: String,
    notes: String,
  },
  { timestamps: true },
);

export const Payment = mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);
