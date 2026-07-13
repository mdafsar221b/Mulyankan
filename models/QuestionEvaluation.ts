import mongoose, { Schema } from "mongoose";

const QuestionEvaluationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    copyId: { type: Schema.Types.ObjectId, ref: "Copy", required: true, index: true },
    questionNumber: { type: Number, required: true },
    questionLabel: String,
    questionTitle: String,
    questionText: String,
    maximumMarks: { type: Number, default: 0 },
    marksAwarded: Number,
    status: { type: String, default: "Not Started", index: true },
    shortRemark: String,
    detailedRemark: String,
    strengths: String,
    weaknesses: String,
    missingPoints: String,
    improvementSuggestion: String,
    privateNote: String,
    isMarkedForReview: { type: Boolean, default: false },
    evaluatedAt: Date,
  },
  { timestamps: true },
);

QuestionEvaluationSchema.index({ copyId: 1, questionNumber: 1 }, { unique: true });

export const QuestionEvaluation =
  mongoose.models.QuestionEvaluation || mongoose.model("QuestionEvaluation", QuestionEvaluationSchema);
