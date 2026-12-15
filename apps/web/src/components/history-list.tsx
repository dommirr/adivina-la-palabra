import type { HistoryEntry, HistoryKind } from "@adivina/shared";
import { HISTORY_LABELS, PLAY_TEXT } from "@/lib/messages";
import { toUpper } from "@/lib/utils";

const STYLES: Record<HistoryKind, string> = {
  hit: "text-success",
  miss: "text-danger",
  hint: "text-muted",
};

export function HistoryList({ entries }: { entries: HistoryEntry[] }) {
  return (
    <section className="w-full" aria-labelledby="history-title">
      <h3 id="history-title" className="mb-2 font-display">
        {PLAY_TEXT.historyTitle}
      </h3>
      {entries.length === 0 ? (
        <p className="text-sm text-muted">{PLAY_TEXT.historyEmpty}</p>
      ) : (
        <ol className="flex flex-col gap-1">
          {entries.map((entry, index) => (
            <li key={index} className="flex items-center gap-2 rounded-lg bg-paper px-3 py-2">
              <span aria-hidden className={`w-4 text-center font-bold ${STYLES[entry.kind]}`}>
                {HISTORY_LABELS[entry.kind].icon}
              </span>
              <span className={`text-sm font-medium ${STYLES[entry.kind]}`}>{HISTORY_LABELS[entry.kind].label}</span>
              <span className="min-w-0 break-all tracking-widest">{toUpper(entry.text)}</span>
              <span className="ml-auto text-sm text-muted">{PLAY_TEXT.historyWord(entry.wordNumber)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
