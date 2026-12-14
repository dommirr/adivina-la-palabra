import { Suspense } from "react";
import { GameScreen } from "@/components/game-screen";
import { Screen } from "@/components/ui/card";
import { LoadingScreen } from "@/components/ui/spinner";

interface PageProps {
  params: Promise<{ code: string }>;
}

async function GameRoute({ params }: PageProps) {
  const { code } = await params;
  return <GameScreen code={code} />;
}

export default function Page({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <Screen>
          <LoadingScreen />
        </Screen>
      }
    >
      <GameRoute params={params} />
    </Suspense>
  );
}
