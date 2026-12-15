import { PLAY_TEXT } from "@/lib/messages";

interface ProgressSummaryProps {
  mine: number;
  rivalSolved: number;
  rival: string;
}

export function ProgressSummary({ mine, rivalSolved, rival }: ProgressSummaryProps) {
  return (
    <ul aria-label={PLAY_TEXT.progressLabel} className="flex justify-between text-sm text-muted">
      <li>
        {PLAY_TEXT.you}: {PLAY_TEXT.progress(mine)}
      </li>
      <li>
        {rival}: {PLAY_TEXT.progress(rivalSolved)}
      </li>
    </ul>
  );
}
