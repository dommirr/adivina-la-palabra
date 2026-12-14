import Link from "next/link";
import { TEXT } from "@/lib/messages";
import { Card } from "./ui/card";

interface GameEndedScreenProps {
  endedBy?: "me" | "rival" | null;
}

export function GameEndedScreen({ endedBy = "rival" }: GameEndedScreenProps) {
  return (
    <Card title="La partida terminó">
      <div role="alert" className="flex flex-col gap-4">
        <p className="text-muted">{endedBy === "me" ? "Saliste de la partida." : "Tu rival se fue de la partida."}</p>
        <Link href="/" className="font-medium text-accent underline underline-offset-4">
          {TEXT.backHome}
        </Link>
      </div>
    </Card>
  );
}
