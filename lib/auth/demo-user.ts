import bcrypt from "bcryptjs";
import { DEMO_EMAIL } from "@/lib/constants";
import { connectDb } from "@/lib/db/connect";
import { User } from "@/models/User";

export async function getDemoUser() {
  await connectDb();
  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    user = await User.create({
      name: "Sudipa",
      email: DEMO_EMAIL,
      passwordHash: await bcrypt.hash("demo-password", 10),
      preferredCurrency: "INR",
      timezone: "Asia/Kolkata",
      settings: {
        autosave: true,
        defaultQuickEntryMode: true,
        showFavoritesFirst: true,
      },
    });
  }
  return user;
}
