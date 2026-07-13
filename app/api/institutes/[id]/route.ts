import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { objectId } from "@/lib/queries/copies";
import { instituteSchema } from "@/lib/validations/schemas";
import { Institute } from "@/models/Institute";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getDemoUser();
    const { id } = await params;
    const input = instituteSchema.partial().parse(await request.json());
    const institute = await Institute.findOneAndUpdate({ _id: objectId(id), userId: user._id }, input, { new: true });
    if (!institute) throw new Error("NOT_FOUND");
    return ok(institute);
  } catch (error) {
    return handleError(error);
  }
}
