import type { CopyStatus, PaymentStatus, QuestionStatus, RateType } from "@/types";

export const APP_NAME = "Mulyankan";
export const DEMO_EMAIL = process.env.DEMO_USER_EMAIL || "demo@mulyankan.local";

export const copyStatuses: CopyStatus[] = ["Assigned", "In Progress", "Completed", "Submitted", "Archived"];
export const paymentStatuses: PaymentStatus[] = ["Not Applicable", "Not Invoiced", "Pending", "Partially Paid", "Paid"];
export const rateTypes: RateType[] = ["Per copy", "Per question", "Fixed amount", "Custom"];
export const questionStatuses: QuestionStatus[] = ["Not Started", "Draft", "Evaluated", "Review Needed"];

export const paperOptions = [
  "Essay",
  "GS Paper 1",
  "GS Paper 2",
  "GS Paper 3",
  "GS Paper 4",
  "Optional Paper 1",
  "Optional Paper 2",
  "Other",
];

export const remarkCategories = [
  "Introduction",
  "Structure",
  "Content",
  "Analysis",
  "Examples",
  "Data and Facts",
  "Constitutional Provisions",
  "Case Studies",
  "Diagrams",
  "Conclusion",
  "Presentation",
  "Language",
  "Relevance",
  "Time Management",
  "Overall",
];
