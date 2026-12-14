import type { GameView } from "@adivina/shared";
import { Card } from "./ui/card";

export function PreparationScreen({ game }: { game: GameView }) {
  return (
    <Card title="¡Partida lista!">
      <ul className="mb-4 flex flex-col gap-2" aria-label="Jugadores">
        {game.players.map((player) => (
          <li key={player.role} className="flex justify-between rounded-xl bg-paper px-4 py-3">
            <span>{player.nickname}</span>
            <span className="text-sm text-muted">
              {player.role === "creator" ? "Creador" : "Invitado"}
              {player.role === game.me.role ? " (tú)" : ""}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-center text-muted">Fase de preparación. Pronto podrás escribir tus palabras.</p>
    </Card>
  );
}
