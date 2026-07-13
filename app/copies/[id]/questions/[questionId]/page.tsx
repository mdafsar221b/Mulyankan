import { QuestionPage } from "@/components/questions/QuestionPage";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string; questionId: string }> }) {
  const { id, questionId } = await params;
  return <QuestionPage copyId={id} questionId={questionId} />;
}
