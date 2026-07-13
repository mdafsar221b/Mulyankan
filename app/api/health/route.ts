import { ok, fail } from "@/lib/api";
import { connectDb } from "@/lib/db/connect";

export async function GET() {
  try {
    await connectDb();
    return ok({ status: "ok", database: "connected" });
  } catch (error) {
    console.error(error);
    return fail("DATABASE_UNAVAILABLE", "Database connection is not available.", 503);
  }
}
