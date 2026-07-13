import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { objectId } from "@/lib/queries/copies";
import { questionSchema } from "@/lib/validations/schemas";
import { Activity } from "@/models/Activity";
import { Copy } from "@/models/Copy";
import { QuestionEvaluation } from "@/models/QuestionEvaluation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getDemoUser();
    const { id } = await params;
    const input = questionSchema.partial().parse(await request.json());
    const current = await QuestionEvaluation.findOne({ _id: objectId(id), userId: user._id });
    if (!current) throw new Error("NOT_FOUND");
    const maximumMarks = Number(input.maximumMarks ?? current.maximumMarks ?? 0);
    if (input.marksAwarded !== undefined && input.marksAwarded > maximumMarks) {
      return Response.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: "Marks awarded cannot exceed maximum marks.", fields: { marksAwarded: ["Marks awarded cannot exceed maximum marks."] } } },
        { status: 422 },
      );
    }
    const update = { ...input, evaluatedAt: input.status === "Evaluated" ? new Date() : current.evaluatedAt };
    const question = await QuestionEvaluation.findOneAndUpdate({ _id: current._id, userId: user._id }, update, { new: true });
    await Copy.findByIdAndUpdate(current.copyId, { status: "In Progress", startedAt: new Date() });
    await Activity.create({ userId: user._id, copyId: current.copyId, action: "question.updated", description: `Question ${current.questionNumber} updated` });
    return ok(question);
  } catch (error) {
    return handleError(error);
  }
}
