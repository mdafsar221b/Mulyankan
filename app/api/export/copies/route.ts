import { getDemoUser } from "@/lib/auth/demo-user";
import { formatDate } from "@/lib/utils";
import { Copy } from "@/models/Copy";
import { Institute } from "@/models/Institute";

export async function GET() {
  const user = await getDemoUser();
  const [copies, institutes] = await Promise.all([Copy.find({ userId: user._id }).lean(), Institute.find({ userId: user._id }).lean()]);
  const instituteMap = new Map(institutes.map((item: any) => [String(item._id), item.name]));
  const rows = [["Institute", "Test title", "Paper", "Status", "Payment status", "Assigned date", "Due date", "Expected amount", "Received amount"]];
  for (const copy of copies as any[]) {
    rows.push([
      instituteMap.get(String(copy.instituteId)) || "",
      copy.testTitle,
      copy.paper,
      copy.status,
      copy.paymentStatus,
      formatDate(copy.assignedDate),
      formatDate(copy.dueDate),
      String(copy.expectedAmount || 0),
      String(copy.amountReceived || 0),
    ]);
  }
  return new Response(rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n"), {
    headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=mulyankan-copies.csv" },
  });
}
