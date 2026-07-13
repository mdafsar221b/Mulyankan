import { handleError, ok } from "@/lib/api";
import { getDemoUser } from "@/lib/auth/demo-user";
import { escapeRegex } from "@/lib/utils";
import { remarkSchema } from "@/lib/validations/schemas";
import { RemarkTemplate } from "@/models/RemarkTemplate";

export async function GET(request: Request) {
  try {
    const user = await getDemoUser();
    const url = new URL(request.url);
    const search = url.searchParams.get("search");
    const category = url.searchParams.get("category");
    const filter: Record<string, unknown> = { userId: user._id, isActive: true };
    if (category) filter.category = category;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ text: rx }, { category: rx }, { tags: rx }];
    }
    const remarks = await RemarkTemplate.find(filter).sort({ isFavorite: -1, lastUsedAt: -1, usageCount: -1, text: 1 }).lean();
    return ok(remarks);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getDemoUser();
    const input = remarkSchema.parse(await request.json());
    const remark = await RemarkTemplate.create({ ...input, userId: user._id });
    return ok(remark, 201);
  } catch (error) {
    return handleError(error);
  }
}
