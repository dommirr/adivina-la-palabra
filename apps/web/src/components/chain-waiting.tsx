import { CHAIN_TEXT } from "@/lib/messages";
import { Card } from "./ui/card";
import { WordList } from "./word-list";

export function ChainWaiting({ words, rival }: { words: string[]; rival: string }) {
  return (
    <Card title={CHAIN_TEXT.waitingTitle}>
      <WordList label={CHAIN_TEXT.myWords} words={words} />
      <p className="mt-4 text-center text-muted">{CHAIN_TEXT.waiting(rival)}</p>
    </Card>
  );
}
