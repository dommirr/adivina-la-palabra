import type { PlayView } from "@adivina/shared";
import { PLAY_TEXT } from "@/lib/messages";
import { Button } from "./ui/button";

interface HintButtonProps {
  canHint: boolean;
  blockedReason: PlayView["hintBlockedReason"];
  pending: boolean;
  onAsk: () => void;
}

export function HintButton({ canHint, blockedReason, pending, onAsk }: HintButtonProps) {
  return (
    <div className="flex flex-col items-center gap-1">
      <Button type="button" variant="secondary" aria-disabled={!canHint || pending} onClick={onAsk} aria-describedby="hint-help">
        {PLAY_TEXT.hint}
      </Button>
      <p id="hint-help" className="text-sm text-muted">
        {blockedReason ? PLAY_TEXT.hintBlocked[blockedReason] : PLAY_TEXT.hintCost}
      </p>
    </div>
  );
}
