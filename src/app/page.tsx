import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LandingHero } from "@/components/LandingHero";
import { FeatureList } from "@/components/FeatureList";

export default async function Home() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/app");
  }

  return (
    <main className="mesh-bg min-h-screen p-6 sm:p-10">
      <div className="mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-center gap-6">
        <LandingHero />
        <FeatureList />
      </div>
    </main>
  );
}
