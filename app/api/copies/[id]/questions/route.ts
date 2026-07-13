import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { objectId } from "@/lib/queries/copies";
import { questionSchema } from "@/lib/validations/schemas";
import { Copy } from "@/models/Copy";
import { QuestionEvaluation } from "@/models/QuestionEvaluation";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getDemoUser();
    const { id } = await params;
    const copy = await Copy.findOne({ _id: objectId(id), userId: user._id });
    if (!copy) throw new Error("NOT_FOUND");
    const questions = await QuestionEvaluation.find({ copyId: copy._id, userId: user._id }).sort({ questionNumber: 1 }).lean();
    return ok(questions);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getDemoUser();
    const { id } = await params;
    const copy = await Copy.findOne({ _id: objectId(id), userId: user._id });
    if (!copy) throw new Error("NOT_FOUND");
    const input = questionSchema.parse(await request.json());
    const question = await QuestionEvaluation.create({ ...input, userId: user._id, copyId: copy._id });
    return ok(question, 201);
  } catch (error) {
    return handleError(error);
  }
}
