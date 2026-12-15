import { WordList } from "./word-list";

interface ChainsRevealProps {
  chains: { title: string; words: string[] }[];
}

export function ChainsReveal({ chains }: ChainsRevealProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {chains.map(({ title, words }) => (
        <div key={title} className="min-w-0">
          <h3 className="mb-2 text-center font-display">{title}</h3>
          <WordList label={title} words={words} />
        </div>
      ))}
    </div>
  );
}
