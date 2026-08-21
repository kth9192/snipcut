import EmptyState from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Compass } from "lucide-react";
import Link from "next/link";
import React from "react";

function NotFoundPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4">
      <EmptyState
        icon={<Compass className="size-10" />}
        title="페이지를 찾을 수 없어요"
        action={
          <div className="flex gap-2">
            <Button asChild>
              <Link href={"/"}>홈으로</Link>
            </Button>
          </div>
        }
      />
    </main>
  );
}

export default NotFoundPage;
