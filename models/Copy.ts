import mongoose, { Schema } from "mongoose";

const CopySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    instituteId: { type: Schema.Types.ObjectId, ref: "Institute", required: true, index: true },
    testTitle: { type: String, required: true, index: "text" },
    testSeries: String,
    paper: { type: String, required: true, index: true },
    subject: String,
    testDate: Date,
    assignedDate: { type: Date, default: Date.now, index: true },
    dueDate: { type: Date, index: true },
    studentName: String,
    rollNumber: { type: String, index: true },
    copyReference: String,
    batchName: String,
    evaluationType: { type: String, default: "Full copy" },
    totalQuestions: { type: Number, default: 0 },
    maximumMarks: { type: Number, default: 0 },
    finalMarks: Number,
    status: { type: String, default: "Assigned", index: true },
    paymentStatus: { type: String, default: "Not Invoiced", index: true },
    rateType: { type: String, default: "Per copy" },
    rateAmount: { type: Number, default: 0 },
    expectedAmount: { type: Number, default: 0 },
    amountReceived: { type: Number, default: 0 },
    generalNotes: String,
    instituteInstructions: String,
    privateNotes: String,
    overallStrengths: String,
    overallWeaknesses: String,
    improvementSuggestions: String,
    overallRemark: String,
    startedAt: Date,
    completedAt: { type: Date, index: true },
    submittedAt: Date,
    archivedAt: Date,
  },
  { timestamps: true },
);

CopySchema.index({ userId: 1, testTitle: "text", paper: "text", subject: "text", studentName: "text", rollNumber: "text" });

export const Copy = mongoose.models.Copy || mongoose.model("Copy", CopySchema);
