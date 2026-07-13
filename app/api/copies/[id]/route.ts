import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { calculateExpectedAmount } from "@/lib/calculations";
import { objectId } from "@/lib/queries/copies";
import { copyUpdateSchema } from "@/lib/validations/schemas";
import { Activity } from "@/models/Activity";
import { Copy } from "@/models/Copy";
import { Institute } from "@/models/Institute";
import { Payment } from "@/models/Payment";
import { QuestionEvaluation } from "@/models/QuestionEvaluation";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getDemoUser();
    const { id } = await params;
    const copy: any = await Copy.findOne({ _id: objectId(id), userId: user._id }).lean();
    if (!copy) throw new Error("NOT_FOUND");
    const [institute, questions, payments, activity] = await Promise.all([
      Institute.findById(copy.instituteId).lean(),
      QuestionEvaluation.find({ copyId: copy._id }).sort({ questionNumber: 1 }).lean(),
      Payment.find({ copyIds: copy._id }).sort({ paymentDate: -1 }).lean(),
      Activity.find({ copyId: copy._id }).sort({ createdAt: -1 }).limit(20).lean(),
    ]);
    return ok({ copy, institute, questions, payments, activity });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getDemoUser();
    const { id } = await params;
    const input = copyUpdateSchema.parse(await request.json());
    const update: Record<string, unknown> = { ...input };
    if (input.rateType || input.rateAmount !== undefined || input.totalQuestions !== undefined || input.expectedAmount !== undefined) {
      const current: any = await Copy.findOne({ _id: objectId(id), userId: user._id });
      if (!current) throw new Error("NOT_FOUND");
      update.expectedAmount = calculateExpectedAmount(
        (input.rateType || current.rateType) as any,
        Number(input.rateAmount ?? current.rateAmount),
        Number(input.totalQuestions ?? current.totalQuestions),
        input.expectedAmount,
      );
    }
    if (input.status === "Completed") update.completedAt = new Date();
    if (input.status === "Submitted") update.submittedAt = new Date();
    const copy = await Copy.findOneAndUpdate({ _id: objectId(id), userId: user._id }, update, { new: true });
    if (!copy) throw new Error("NOT_FOUND");
    await Activity.create({ userId: user._id, copyId: copy._id, action: "copy.updated", description: "Copy updated" });
    return ok(copy);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getDemoUser();
    const { id } = await params;
    const copy = await Copy.findOneAndDelete({ _id: objectId(id), userId: user._id });
    if (!copy) throw new Error("NOT_FOUND");
    await QuestionEvaluation.deleteMany({ copyId: copy._id, userId: user._id });
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
