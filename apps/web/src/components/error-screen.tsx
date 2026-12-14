import Link from "next/link";
import { ERROR_MESSAGES, TEXT, type AppErrorCode } from "@/lib/messages";
import { Card } from "./ui/card";

export function ErrorScreen({ code }: { code: AppErrorCode }) {
  const { title, detail } = ERROR_MESSAGES[code];
  return (
    <Card title={title}>
      <div role="alert" className="flex flex-col gap-4">
        <p className="text-muted">{detail}</p>
        <Link href="/" className="font-medium text-accent underline underline-offset-4">
          {TEXT.backHome}
        </Link>
      </div>
    </Card>
  );
}
