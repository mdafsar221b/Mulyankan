import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { calculateExpectedAmount } from "@/lib/calculations";
import { copyFilter, hydrateCopies } from "@/lib/queries/copies";
import { copySchema } from "@/lib/validations/schemas";
import { Activity } from "@/models/Activity";
import { Copy } from "@/models/Copy";
import { QuestionEvaluation } from "@/models/QuestionEvaluation";

export async function GET(request: Request) {
  try {
    const user = await getDemoUser();
    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") || 20)));
    const filter = copyFilter(String(user._id), url.searchParams);
    const [items, total] = await Promise.all([
      Copy.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Copy.countDocuments(filter),
    ]);
    return ok({ items: await hydrateCopies(items), total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getDemoUser();
    const input = copySchema.parse(await request.json());
    const expectedAmount = calculateExpectedAmount(
      input.rateType as any,
      input.rateAmount,
      input.totalQuestions,
      input.expectedAmount,
    );
    const copy = await Copy.create({
      ...input,
      userId: user._id,
      status: input.action === "start" ? "In Progress" : input.status,
      startedAt: input.action === "start" ? new Date() : undefined,
      expectedAmount,
    });
    if (input.totalQuestions > 0) {
      await QuestionEvaluation.insertMany(
        Array.from({ length: input.totalQuestions }, (_, index) => ({
          userId: user._id,
          copyId: copy._id,
          questionNumber: index + 1,
          questionLabel: `Question ${index + 1}`,
          maximumMarks: input.maximumMarks ? input.maximumMarks / input.totalQuestions : 0,
          status: "Not Started",
        })),
      );
    }
    await Activity.create({ userId: user._id, copyId: copy._id, action: "copy.created", description: "Copy created" });
    return ok(copy, 201);
  } catch (error) {
    return handleError(error);
  }
}
