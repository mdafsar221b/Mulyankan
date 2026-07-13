import mongoose, { Schema } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    preferredCurrency: { type: String, default: "INR" },
    timezone: { type: String, default: "Asia/Kolkata" },
    settings: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

export const User = mongoose.models.User || mongoose.model("User", UserSchema);
