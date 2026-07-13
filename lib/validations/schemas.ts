import { z } from "zod";
import { copyStatuses, paymentStatuses, questionStatuses, rateTypes } from "@/lib/constants";

const optionalDate = z
  .string()
  .optional()
  .nullable()
  .transform((value) => (value ? new Date(value) : undefined));

export const instituteSchema = z.object({
  name: z.string().trim().min(1, "Institute is required."),
  shortName: z.string().trim().optional(),
  contactPerson: z.string().trim().optional(),
  contactNumber: z.string().trim().optional(),
  email: z.string().email("Enter a valid email.").optional().or(z.literal("")),
  defaultRateType: z.enum(rateTypes as [string, ...string[]]).default("Per copy"),
  defaultRateAmount: z.coerce.number().min(0, "Rate cannot be negative.").default(0),
  paymentCycle: z.string().default("Per Copy"),
  notes: z.string().optional(),
  isActive: z.boolean().default(true),
});

const copyBaseSchema = z.object({
  instituteId: z.string().min(1, "Institute is required."),
  testTitle: z.string().trim().min(1, "Test title is required."),
  testSeries: z.string().optional(),
  paper: z.string().trim().min(1, "Paper is required."),
  subject: z.string().optional(),
  testDate: optionalDate,
  assignedDate: optionalDate,
  dueDate: optionalDate,
  studentName: z.string().optional(),
  rollNumber: z.string().optional(),
  copyReference: z.string().optional(),
  batchName: z.string().optional(),
  evaluationType: z.string().default("Full copy"),
  totalQuestions: z.coerce.number().int().min(0, "Total questions cannot be negative.").default(0),
  maximumMarks: z.coerce.number().min(0, "Maximum marks cannot be negative.").default(0),
  finalMarks: z.coerce.number().min(0).optional(),
  status: z.enum(copyStatuses as [string, ...string[]]).default("Assigned"),
  paymentStatus: z.enum(paymentStatuses as [string, ...string[]]).default("Not Invoiced"),
  rateType: z.enum(rateTypes as [string, ...string[]]).default("Per copy"),
  rateAmount: z.coerce.number().min(0, "Rate amount cannot be negative.").default(0),
  expectedAmount: z.coerce.number().min(0).optional(),
  amountReceived: z.coerce.number().min(0, "Received amount cannot be negative.").default(0),
  generalNotes: z.string().optional(),
  instituteInstructions: z.string().optional(),
  privateNotes: z.string().optional(),
  overallStrengths: z.string().optional(),
  overallWeaknesses: z.string().optional(),
  improvementSuggestions: z.string().optional(),
  overallRemark: z.string().optional(),
  action: z.enum(["pending", "start"]).optional(),
});

export const copySchema = copyBaseSchema.refine((data) => !data.assignedDate || !data.dueDate || data.dueDate >= data.assignedDate, {
  message: "Due date cannot be earlier than assigned date.",
  path: ["dueDate"],
});

export const copyUpdateSchema = copyBaseSchema.partial().refine((data) => !data.assignedDate || !data.dueDate || data.dueDate >= data.assignedDate, {
  message: "Due date cannot be earlier than assigned date.",
  path: ["dueDate"],
});

export const questionSchema = z.object({
  questionNumber: z.coerce.number().int().min(1),
  questionLabel: z.string().optional(),
  questionTitle: z.string().optional(),
  questionText: z.string().optional(),
  maximumMarks: z.coerce.number().min(0, "Maximum marks cannot be negative.").default(0),
  marksAwarded: z.coerce.number().min(0, "Marks cannot be negative.").optional(),
  status: z.enum(questionStatuses as [string, ...string[]]).default("Draft"),
  shortRemark: z.string().optional(),
  detailedRemark: z.string().optional(),
  strengths: z.string().optional(),
  weaknesses: z.string().optional(),
  missingPoints: z.string().optional(),
  improvementSuggestion: z.string().optional(),
  privateNote: z.string().optional(),
  isMarkedForReview: z.boolean().default(false),
});

export const remarkSchema = z.object({
  text: z.string().trim().min(1, "Remark text is required."),
  category: z.string().trim().min(1, "Category is required."),
  tags: z.array(z.string()).default([]),
  isFavorite: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const paymentSchema = z.object({
  instituteId: z.string().min(1, "Institute is required."),
  copyIds: z.array(z.string()).default([]),
  amount: z.coerce.number().min(0, "Payment amount cannot be negative."),
  paymentDate: optionalDate,
  paymentMethod: z.string().default("Bank Transfer"),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});
