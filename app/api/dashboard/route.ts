import { startOfDay, startOfMonth } from "date-fns";
import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { calculateOutstanding } from "@/lib/calculations";
import { hydrateCopies } from "@/lib/queries/copies";
import { Copy } from "@/models/Copy";
import { Payment } from "@/models/Payment";
import { QuestionEvaluation } from "@/models/QuestionEvaluation";

export async function GET() {
  try {
    const user = await getDemoUser();
    const today = startOfDay(new Date());
    const month = startOfMonth(new Date());
    const [copies, receivedAgg, checkedToday, recent] = await Promise.all([
      Copy.find({ userId: user._id }).lean(),
      Payment.aggregate([{ $match: { userId: user._id } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
      QuestionEvaluation.countDocuments({ userId: user._id, status: "Evaluated", evaluatedAt: { $gte: today } }),
      Copy.find({ userId: user._id }).sort({ updatedAt: -1 }).limit(6).lean(),
    ]);
    const earnedAmount = copies.filter((copy: any) => ["Completed", "Submitted", "Archived"].includes(copy.status)).reduce((sum: number, copy: any) => sum + (copy.expectedAmount || 0), 0);
    const receivedAmount = receivedAgg[0]?.total || 0;
    const potentialEarnings = copies.filter((copy: any) => ["Assigned", "In Progress"].includes(copy.status)).reduce((sum: number, copy: any) => sum + (copy.expectedAmount || 0), 0);
    const completedThisMonth = copies.filter((copy: any) => copy.completedAt && new Date(copy.completedAt) >= month).length;
    const stats = {
      pendingCopies: copies.filter((copy: any) => copy.status === "Assigned").length,
      inProgressCopies: copies.filter((copy: any) => copy.status === "In Progress").length,
      completedThisMonth,
      checkedToday,
      earnedAmount,
      receivedAmount,
      outstandingAmount: calculateOutstanding(earnedAmount, receivedAmount),
      potentialEarnings,
      expectedFinalEarnings: earnedAmount + potentialEarnings,
    };
    return ok({ stats, recent: await hydrateCopies(recent) });
  } catch (error) {
    return handleError(error);
  }
}
