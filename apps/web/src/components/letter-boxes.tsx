import { toUpper } from "@/lib/utils";

/** Casillas decorativas: letras conocidas y huecos. El texto accesible lo pone quien las usa. */
export function LetterBoxes({ visible, length }: { visible: string; length: number }) {
  return (
    <span aria-hidden className="flex flex-wrap justify-center gap-1">
      {Array.from({ length }, (_, index) => (
        <span
          key={index}
          className="flex h-9 w-7 items-center justify-center rounded-md border-b-2 border-accent bg-paper font-medium"
        >
          {toUpper(visible.charAt(index))}
        </span>
      ))}
    </span>
  );
}
