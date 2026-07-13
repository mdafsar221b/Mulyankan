import { config } from "dotenv";
config({ path: ".env.local" });
import bcrypt from "bcryptjs";
import { addDays, subDays } from "date-fns";
import { connectDb } from "@/lib/db/connect";
import { DEMO_EMAIL, remarkCategories } from "@/lib/constants";
import { User } from "@/models/User";
import { Institute } from "@/models/Institute";
import { Copy } from "@/models/Copy";
import { QuestionEvaluation } from "@/models/QuestionEvaluation";
import { RemarkTemplate } from "@/models/RemarkTemplate";
import { Payment } from "@/models/Payment";
import { Activity } from "@/models/Activity";
import { calculateExpectedAmount } from "@/lib/calculations";

async function main() {
  await connectDb();
  const user = await User.findOneAndUpdate(
    { email: DEMO_EMAIL },
    { name: "Sudipa", email: DEMO_EMAIL, passwordHash: await bcrypt.hash("demo-password", 10), preferredCurrency: "INR", timezone: "Asia/Kolkata" },
    { upsert: true, new: true },
  );
  await Promise.all([
    Institute.deleteMany({ userId: user._id }),
    Copy.deleteMany({ userId: user._id }),
    QuestionEvaluation.deleteMany({ userId: user._id }),
    RemarkTemplate.deleteMany({ userId: user._id }),
    Payment.deleteMany({ userId: user._id }),
    Activity.deleteMany({ userId: user._id }),
  ]);
  const institutes = await Institute.insertMany([
    { userId: user._id, name: "Vision IAS", shortName: "Vision", defaultRateType: "Per copy", defaultRateAmount: 500, paymentCycle: "Monthly", isActive: true },
    { userId: user._id, name: "ForumIAS", shortName: "Forum", defaultRateType: "Per question", defaultRateAmount: 45, paymentCycle: "Weekly", isActive: true },
    { userId: user._id, name: "Next IAS", shortName: "Next", defaultRateType: "Per copy", defaultRateAmount: 600, paymentCycle: "Per Batch", isActive: true },
  ]);
  const titles = [
    ["GS Paper 2 Mock Test 08", "GS Paper 2", "Polity"],
    ["GS Paper 3 Economy Sectional Test", "GS Paper 3", "Economy"],
    ["Ethics Case Study Test 04", "GS Paper 4", "Ethics"],
    ["Essay Test: Technology and Society", "Essay", "Essay"],
    ["Optional Paper 1 Test 03", "Optional Paper 1", "Sociology"],
    ["GS Paper 1 Society Test", "GS Paper 1", "Society"],
    ["Governance Sectional Test", "GS Paper 2", "Governance"],
    ["Environment Current Affairs Test", "GS Paper 3", "Environment"],
    ["Ethics Theory Test 02", "GS Paper 4", "Ethics"],
    ["Indian History Mock Test", "GS Paper 1", "History"],
    ["Security Issues Sectional", "GS Paper 3", "Security"],
    ["Essay Test: Federalism", "Essay", "Essay"],
  ];
  const statuses = ["Assigned", "In Progress", "Completed", "Submitted"];
  const copies = [];
  for (let i = 0; i < titles.length; i++) {
    const status = statuses[i % statuses.length];
    const institute = institutes[i % institutes.length];
    const totalQuestions = i % 3 === 0 ? 8 : 10;
    const rateType = institute.defaultRateType;
    const rateAmount = institute.defaultRateAmount;
    const expectedAmount = calculateExpectedAmount(rateType as any, rateAmount, totalQuestions);
    const copy = await Copy.create({
      userId: user._id,
      instituteId: institute._id,
      testTitle: titles[i][0],
      paper: titles[i][1],
      subject: titles[i][2],
      assignedDate: subDays(new Date(), i + 1),
      dueDate: addDays(new Date(), (i % 6) + 1),
      studentName: `Candidate ${i + 1}`,
      rollNumber: `UPSC${String(1000 + i)}`,
      evaluationType: "Full copy",
      totalQuestions,
      maximumMarks: 125,
      status,
      paymentStatus: status === "Completed" ? "Pending" : status === "Submitted" ? "Partially Paid" : "Not Invoiced",
      rateType,
      rateAmount,
      expectedAmount,
      amountReceived: status === "Submitted" ? Math.floor(expectedAmount / 2) : 0,
      completedAt: ["Completed", "Submitted"].includes(status) ? subDays(new Date(), i % 7) : undefined,
    });
    copies.push(copy);
    await QuestionEvaluation.insertMany(Array.from({ length: totalQuestions }, (_, q) => {
      const evaluated = status === "Completed" || status === "Submitted" || (status === "In Progress" && q < Math.ceil(totalQuestions / 2));
      return {
        userId: user._id,
        copyId: copy._id,
        questionNumber: q + 1,
        questionLabel: `Question ${q + 1}`,
        maximumMarks: 12.5,
        marksAwarded: evaluated ? 6 + (q % 4) : undefined,
        status: evaluated ? "Evaluated" : "Not Started",
        shortRemark: evaluated ? "Relevant answer. Add more examples and clearer structure." : "",
        evaluatedAt: evaluated ? subDays(new Date(), q % 7) : undefined,
      };
    }));
    await Activity.create({ userId: user._id, copyId: copy._id, action: "copy.seeded", description: "Seed copy created" });
  }
  const baseRemarks = [
    "The introduction is too generic.",
    "Start with a definition or current context.",
    "Use clear headings and subheadings.",
    "Add more dimensions to the answer.",
    "The answer is descriptive rather than analytical.",
    "Include a relevant government scheme.",
    "Add a balanced and forward-looking conclusion.",
    "Improve spacing and readability.",
  ];
  await RemarkTemplate.insertMany(Array.from({ length: 45 }, (_, i) => ({
    userId: user._id,
    text: `${baseRemarks[i % baseRemarks.length]} ${i + 1}`,
    category: remarkCategories[i % remarkCategories.length],
    tags: ["upsc", remarkCategories[i % remarkCategories.length].toLowerCase()],
    isFavorite: i % 6 === 0,
    isActive: true,
    usageCount: i % 9,
    lastUsedAt: subDays(new Date(), i % 10),
  })));
  const payableCopies = copies.filter((copy) => ["Completed", "Submitted"].includes(copy.status));
  await Payment.insertMany([
    { userId: user._id, instituteId: institutes[0]._id, copyIds: payableCopies.slice(0, 2).map((copy) => copy._id), amount: 1200, paymentDate: subDays(new Date(), 3), paymentMethod: "UPI", referenceNumber: "UPI-1001" },
    { userId: user._id, instituteId: institutes[1]._id, copyIds: payableCopies.slice(2, 4).map((copy) => copy._id), amount: 900, paymentDate: subDays(new Date(), 8), paymentMethod: "Bank Transfer", referenceNumber: "NEFT-204" },
  ]);
  console.log("Seeded Mulyankan demo data.");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
