import mongoose from "mongoose";
import { escapeRegex } from "@/lib/utils";
import { Institute } from "@/models/Institute";
import { QuestionEvaluation } from "@/models/QuestionEvaluation";

export function objectId(value: string) {
  if (!mongoose.Types.ObjectId.isValid(value)) throw new Error("NOT_FOUND");
  return new mongoose.Types.ObjectId(value);
}

export function copyFilter(userId: string, params: URLSearchParams) {
  const filter: Record<string, unknown> = { userId };
  const status = params.get("status");
  const paymentStatus = params.get("paymentStatus");
  const instituteId = params.get("instituteId");
  const paper = params.get("paper");
  const search = params.get("search");
  if (status && status !== "All") filter.status = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (instituteId) filter.instituteId = instituteId;
  if (paper) filter.paper = paper;
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ testTitle: rx }, { paper: rx }, { subject: rx }, { studentName: rx }, { rollNumber: rx }];
  }
  return filter;
}

export async function hydrateCopies(copies: any[]) {
  const instituteIds = [...new Set(copies.map((copy) => String(copy.instituteId)))];
  const copyIds = copies.map((copy) => copy._id);
  const [institutes, questionStats] = await Promise.all([
    Institute.find({ _id: { $in: instituteIds } }).lean(),
    QuestionEvaluation.aggregate([
      { $match: { copyId: { $in: copyIds } } },
      { $group: { _id: "$copyId", evaluated: { $sum: { $cond: [{ $eq: ["$status", "Evaluated"] }, 1, 0] } }, total: { $sum: 1 } } },
    ]),
  ]);
  const instituteMap = new Map(institutes.map((item: any) => [String(item._id), item]));
  const statsMap = new Map(questionStats.map((item) => [String(item._id), item]));
  return copies.map((copy) => ({
    ...copy,
    institute: instituteMap.get(String(copy.instituteId)),
    questionStats: statsMap.get(String(copy._id)) || { evaluated: 0, total: 0 },
  }));
}
