import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { Copy } from "@/models/Copy";
import { Payment } from "@/models/Payment";

export async function GET() {
  try {
    const user = await getDemoUser();
    const [copies, payments] = await Promise.all([Copy.find({ userId: user._id }).lean(), Payment.find({ userId: user._id }).lean()]);
    return ok({ copies, payments });
  } catch (error) {
    return handleError(error);
  }
}
