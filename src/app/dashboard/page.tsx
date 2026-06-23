import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getLearnerContext } from "@/lib/ai-context";
import { isAiConfigured } from "@/lib/gemini";
import { Dashboard } from "@/components/dashboard/dashboard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login?next=/dashboard");

  // Initial data is fetched on the server so the dashboard renders fully
  // formed (no loading flash). Mutations afterward refresh from the client.
  const { problems, analytics } = await getLearnerContext(user.id);

  return (
    <Dashboard
      user={user}
      initialProblems={problems}
      initialAnalytics={analytics}
      aiEnabled={isAiConfigured()}
    />
  );
}
