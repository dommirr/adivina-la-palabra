import type { GameView } from "@adivina/shared";
import { buildInviteLink } from "@/lib/utils";
import { CopyLinkButton } from "./copy-link-button";
import { Card } from "./ui/card";

export function WaitingRoom({ game, origin }: { game: GameView; origin: string }) {
  return (
    <Card title="Esperando a tu rival">
      <p className="text-muted">Comparte este código o el enlace con tu rival.</p>
      <p className="my-5 text-center font-display text-5xl tracking-widest text-accent">
        <span className="sr-only">Código de la partida: {game.code.split("").join(" ")}</span>
        <span aria-hidden>{game.code}</span>
      </p>
      <CopyLinkButton link={buildInviteLink(origin, game.code)} />
      <p className="mt-4 text-center text-sm text-muted">
        {game.me.nickname}, te avisaremos cuando se una.
      </p>
    </Card>
  );
}
