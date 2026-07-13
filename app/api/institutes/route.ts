import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { instituteSchema } from "@/lib/validations/schemas";
import { Institute } from "@/models/Institute";

export async function GET() {
  try {
    const user = await getDemoUser();
    const institutes = await Institute.find({ userId: user._id, isActive: true }).sort({ name: 1 }).lean();
    return ok(institutes);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getDemoUser();
    const input = instituteSchema.parse(await request.json());
    const institute = await Institute.create({ ...input, userId: user._id });
    return ok(institute, 201);
  } catch (error) {
    return handleError(error);
  }
}
