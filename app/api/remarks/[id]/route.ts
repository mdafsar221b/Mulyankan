import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { objectId } from "@/lib/queries/copies";
import { remarkSchema } from "@/lib/validations/schemas";
import { RemarkTemplate } from "@/models/RemarkTemplate";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getDemoUser();
    const { id } = await params;
    const body = await request.json();
    const input = body.use ? { $inc: { usageCount: 1 }, lastUsedAt: new Date() } : remarkSchema.partial().parse(body);
    const remark = await RemarkTemplate.findOneAndUpdate({ _id: objectId(id), userId: user._id }, input, { new: true });
    if (!remark) throw new Error("NOT_FOUND");
    return ok(remark);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getDemoUser();
    const { id } = await params;
    const remark = await RemarkTemplate.findOneAndUpdate({ _id: objectId(id), userId: user._id }, { isActive: false }, { new: true });
    if (!remark) throw new Error("NOT_FOUND");
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
