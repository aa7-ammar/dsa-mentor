import { getSession } from "@/lib/auth";
import { Landing } from "@/components/marketing/landing";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getSession();
  return <Landing authed={Boolean(user)} />;
}
