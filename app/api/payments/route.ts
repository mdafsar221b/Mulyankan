import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { escapeRegex } from "@/lib/utils";
import { paymentSchema } from "@/lib/validations/schemas";
import { Copy } from "@/models/Copy";
import { Institute } from "@/models/Institute";
import { Payment } from "@/models/Payment";

export async function GET(request: Request) {
  try {
    const user = await getDemoUser();
    const url = new URL(request.url);
    const instituteId = url.searchParams.get("instituteId");
    const search = url.searchParams.get("search");
    const filter: Record<string, unknown> = { userId: user._id };
    if (instituteId) filter.instituteId = instituteId;
    if (search) filter.referenceNumber = new RegExp(escapeRegex(search), "i");
    const [payments, institutes, completedCopies] = await Promise.all([
      Payment.find(filter).sort({ paymentDate: -1 }).lean(),
      Institute.find({ userId: user._id }).lean(),
      Copy.find({ userId: user._id, status: { $in: ["Completed", "Submitted", "Archived"] } }).lean(),
    ]);
    return ok({ payments, institutes, completedCopies });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getDemoUser();
    const input = paymentSchema.parse(await request.json());
    const payment = await Payment.create({ ...input, userId: user._id });
    if (input.copyIds.length) {
      await Copy.updateMany({ _id: { $in: input.copyIds }, userId: user._id }, { $inc: { amountReceived: input.amount / input.copyIds.length } });
    }
    return ok(payment, 201);
  } catch (error) {
    return handleError(error);
  }
}
