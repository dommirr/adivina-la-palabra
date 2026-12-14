import { TEXT } from "@/lib/messages";
import { CreateGameCard } from "./create-game-card";
import { JoinGameCard } from "./join-game-card";
import { Screen } from "./ui/card";

export function HomeScreen() {
  return (
    <Screen>
      <header className="text-center">
        <h1 className="font-display text-4xl text-ink">{TEXT.appName}</h1>
        <p className="mt-2 text-muted">{TEXT.tagline}</p>
      </header>
      <CreateGameCard />
      <JoinGameCard />
    </Screen>
  );
}
