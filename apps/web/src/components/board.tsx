import type { BoardView } from "@adivina/shared";
import { PLAY_TEXT } from "@/lib/messages";
import { toUpper } from "@/lib/utils";
import { LetterBoxes } from "./letter-boxes";

export function Board({ board }: { board: BoardView }) {
  const { revealed, current } = board;
  return (
    <ol aria-label={PLAY_TEXT.boardLabel} className="flex flex-col gap-2">
      {revealed.map((word) => (
        <li key={word} className="rounded-xl bg-accent-soft px-4 py-2 text-center font-medium tracking-widest wrap-anywhere">
          {toUpper(word)}
        </li>
      ))}
      {current ? (
        <li className="py-1">
          <span className="sr-only">
            {PLAY_TEXT.currentWord(current.number, toUpper(current.visible), current.length)}
          </span>
          <LetterBoxes visible={current.visible} length={current.length} />
        </li>
      ) : null}
    </ol>
  );
}
