import EmptyState from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Unplug } from "lucide-react";
import Link from "next/link";
import React from "react";

function PreviewNotFoundPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4">
      <EmptyState
        icon={<Unplug className="size-10" />}
        title="클립을 찾을 수 없어요"
        action={
          <div className="flex gap-2">
            <Button asChild>
              <Link href={"/me/clips"}>내 클립으로</Link>
            </Button>
          </div>
        }
      />
    </main>
  );
}

export default PreviewNotFoundPage;
