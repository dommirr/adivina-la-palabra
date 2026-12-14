import { TEXT } from "@/lib/messages";

export function LoadingScreen() {
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-3 text-muted">
      <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-line border-t-accent" />
      <span>{TEXT.loading}</span>
    </div>
  );
}
