export type CopyStatus = "Assigned" | "In Progress" | "Completed" | "Submitted" | "Archived";
export type PaymentStatus = "Not Applicable" | "Not Invoiced" | "Pending" | "Partially Paid" | "Paid";
export type RateType = "Per copy" | "Per question" | "Fixed amount" | "Custom";
export type QuestionStatus = "Not Started" | "Draft" | "Evaluated" | "Review Needed";

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string; fields?: Record<string, string[]> } };

export type DashboardStats = {
  pendingCopies: number;
  inProgressCopies: number;
  completedThisMonth: number;
  checkedToday: number;
  earnedAmount: number;
  receivedAmount: number;
  outstandingAmount: number;
  potentialEarnings: number;
  expectedFinalEarnings: number;
};
