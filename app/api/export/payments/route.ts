import { getDemoUser } from "@/lib/auth/demo-user";
import { formatDate } from "@/lib/utils";
import { Copy } from "@/models/Copy";
import { Institute } from "@/models/Institute";
import { Payment } from "@/models/Payment";

export async function GET() {
  const user = await getDemoUser();
  const [payments, institutes, copies] = await Promise.all([
    Payment.find({ userId: user._id }).lean(),
    Institute.find({ userId: user._id }).lean(),
    Copy.find({ userId: user._id }).lean(),
  ]);
  const instituteMap = new Map(institutes.map((item: any) => [String(item._id), item.name]));
  const copyMap = new Map(copies.map((item: any) => [String(item._id), item]));
  const rows = [["Institute", "Copy title", "Completed date", "Rate", "Expected amount", "Received amount", "Payment status", "Payment date"]];
  for (const payment of payments as any[]) {
    for (const copyId of payment.copyIds.length ? payment.copyIds : [""]) {
      const copy = copyMap.get(String(copyId));
      rows.push([
        instituteMap.get(String(payment.instituteId)) || "",
        copy?.testTitle || "",
        formatDate(copy?.completedAt),
        String(copy?.rateAmount || ""),
        String(copy?.expectedAmount || ""),
        String(payment.amount || ""),
        copy?.paymentStatus || "",
        formatDate(payment.paymentDate),
      ]);
    }
  }
  return new Response(rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n"), {
    headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=mulyankan-payments.csv" },
  });
}
