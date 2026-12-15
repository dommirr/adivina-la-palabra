import { toUpper } from "@/lib/utils";

export function WordList({ label, words }: { label: string; words: string[] }) {
  return (
    <ol aria-label={label} className="flex flex-col gap-2">
      {words.map((word) => (
        <li key={word} className="rounded-xl bg-paper px-4 py-2 text-center font-medium tracking-widest wrap-anywhere">
          {toUpper(word)}
        </li>
      ))}
    </ol>
  );
}
