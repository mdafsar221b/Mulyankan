import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { objectId } from "@/lib/queries/copies";
import { paymentSchema } from "@/lib/validations/schemas";
import { Payment } from "@/models/Payment";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getDemoUser();
    const { id } = await params;
    const input = paymentSchema.partial().parse(await request.json());
    const payment = await Payment.findOneAndUpdate({ _id: objectId(id), userId: user._id }, input, { new: true });
    if (!payment) throw new Error("NOT_FOUND");
    return ok(payment);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getDemoUser();
    const { id } = await params;
    const payment = await Payment.findOneAndDelete({ _id: objectId(id), userId: user._id });
    if (!payment) throw new Error("NOT_FOUND");
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
