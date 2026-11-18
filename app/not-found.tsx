import EmptyState from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Compass } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import React from "react";

// 주소가 틀렸을 때뿐 아니라 없는 큐레이터(`/curator/[id]`)도 이 화면으로 온다.
export const metadata: Metadata = { title: "페이지를 찾을 수 없어요" };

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
