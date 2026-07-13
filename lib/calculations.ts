import type { CopyStatus, RateType } from "@/types";

export function calculateExpectedAmount(rateType: RateType, rateAmount: number, payableQuestionCount: number, customAmount?: number) {
  if (rateAmount < 0 || payableQuestionCount < 0) return 0;
  if (rateType === "Per question") return rateAmount * payableQuestionCount;
  if (rateType === "Custom") return Math.max(0, customAmount ?? rateAmount);
  return rateAmount;
}

export function isEarnedStatus(status: CopyStatus) {
  return ["Completed", "Submitted", "Archived"].includes(status);
}

export function isPotentialStatus(status: CopyStatus) {
  return ["Assigned", "In Progress"].includes(status);
}

export function calculateOutstanding(earnedAmount: number, receivedAmount: number) {
  return Math.max(0, earnedAmount - receivedAmount);
}

export function calculateProgress(evaluatedQuestions: number, totalQuestions: number) {
  if (totalQuestions <= 0) return 0;
  return Math.round((evaluatedQuestions / totalQuestions) * 100);
}

export function calculatePotentialEarnings(copies: Array<{ status: CopyStatus; expectedAmount: number }>) {
  return copies.filter((copy) => isPotentialStatus(copy.status)).reduce((sum, copy) => sum + copy.expectedAmount, 0);
}
