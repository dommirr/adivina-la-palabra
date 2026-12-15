import Link from "next/link";
import type { EndReason } from "@adivina/shared";
import { ENDED_TEXT, TEXT } from "@/lib/messages";
import { Card } from "./ui/card";

interface GameEndedScreenProps {
  endReason?: EndReason | null;
  endedBy?: "me" | "rival" | null;
}

export function GameEndedScreen({ endReason, endedBy }: GameEndedScreenProps) {
  return (
    <Card title="La partida terminó">
      <div role="alert" className="flex flex-col gap-4">
        <p className="text-muted">{ENDED_TEXT[endReason ?? "player_left"][endedBy ?? "rival"]}</p>
        <Link href="/" className="font-medium text-accent underline underline-offset-4">
          {TEXT.backHome}
        </Link>
      </div>
    </Card>
  );
}
