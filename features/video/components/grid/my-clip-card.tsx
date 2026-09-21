"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { convertIndicatorFormat } from "@/features/video/utils/time";
import { thumbnailUrl } from "@/lib/youtube";
import { MoreHorizontalIcon, ThumbsUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRemoveClip, useToggleClipPublic } from "../../api/clip-list";
import { useCopyToast } from "../../hooks/use-copy-toast";
import { Video } from "../../types/video";
import ClipThumbnailFallback from "../clip-thumbnail-fallback";

interface MyClipProps {
  clip: Video;
}

function MyClipCard({ clip }: MyClipProps) {
  const thumbnail = thumbnailUrl(clip.youtubeId);
  const { mutate: togglePublic } = useToggleClipPublic();
  const { mutate: removeClip } = useRemoveClip();
  const { copyWithToast } = useCopyToast();

  // 다이얼로그를 메뉴 **바깥**에 두고 카드가 `open`을 쥔다 — 메뉴 항목 안에
  // 트리거를 중첩하면 메뉴가 닫히며 트리거가 같이 사라져 다이얼로그가 안 열린다.
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  /**
   * 비공개 클립은 **공개로 바꾼 뒤** 복사한다(publish-on-share). 이 전환을 실행
   * 전에 알리는 건 메뉴 항목 문구고(`product.md` A), 토스트는 결과를 같은 말로
   * 확인해준다 — 기본 문구 「링크 복사됨」은 공개된 걸 숨긴다.
   */
  const handleShare = () => {
    const link = `${window.location.origin}/clip/${clip.id}`;

    if (clip.isPublic) {
      copyWithToast(link);
    } else {
      togglePublic(
        { id: clip.id, isPublic: true },
        { onSuccess: () => copyWithToast(link, "공개로 바꾸고 링크 복사됨") },
      );
    }
  };

  return (
    <li className="group">
      <div className="flex flex-col overflow-hidden rounded-md bg-stage">
        {/* 상단 — 조작. `checked`를 서버 상태에 묶어야 낙관적 갱신이 화면에 보인다
        (`clip-list.ts`의 `useToggleClipPublic` 주석). 스위치 하나가 공개 여부를
        표시하고 조작한다 — 자물쇠 표식을 따로 두지 않는다(research.md 「시각적 선택과 적용 범위」). */}
        <div className="flex items-center justify-between px-3 py-3 text-sm font-medium tabular-nums text-on-media">
          <span>{convertIndicatorFormat(clip.endAt - clip.startAt)}</span>

          <div className="flex items-center gap-2">
            {/* 라벨은 **대상**을, 스위치는 **상태**를 말한다 — 역할이 안 겹치므로
            「이진 상태를 기물 둘로」에 걸리지 않는다. 라벨이 「공개/비공개」로
            변하면 그때는 걸린다. `aria-label`이 접근명을 덮는 건 의도다 —
            목록에 스위치가 여럿이라 「공개」만으로는 서로 구별되지 않는다
            (보이는 「공개」를 접근명이 포함하므로 WCAG 2.5.3은 지켜진다). */}
            <label
              htmlFor={`clip-public-${clip.id}`}
              className="cursor-pointer select-none"
            >
              공개
            </label>
            <Switch
              id={`clip-public-${clip.id}`}
              checked={clip.isPublic}
              size="sm"
              onCheckedChange={(isPublic) =>
                togglePublic({ id: clip.id, isPublic })
              }
              aria-label={`${clip.name} 공개`}
            />
          </div>
        </div>

        <Link
          href={`/me/clips/${String(clip.id)}`}
          className="block size-full"
          tabIndex={-1}
          aria-hidden="true"
        >
          <div className="relative aspect-video w-full">
            {thumbnail ? (
              <Image
                src={thumbnail}
                alt={clip.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <ClipThumbnailFallback />
            )}
          </div>
        </Link>

        {/* 하단 — 정보. 썸네일 **위**가 아니라 옆이라 `scrim` 그라디언트를 쓰지 않는다.
        이 줄의 flex 항목은 제목이 아니라 **제목 링크**라 `min-w-0`·`truncate`도 링크에 둔다 —
        `min-w-0`이 없으면 링크가 내용 너비 아래로 안 줄어들어 긴 제목이 좋아요 수와 `⋯`를
        카드 밖으로 밀어내고, 카드가 `overflow-hidden`이라 메뉴가 사라진다. */}
        <div className="flex items-center justify-between gap-2 px-3 py-3 text-on-media">
          <Link
            href={`/me/clips/${String(clip.id)}`}
            className="min-w-0 flex-1 truncate"
          >
            <span className="text-sm font-medium">{clip.name}</span>
          </Link>

          <div className="flex items-center gap-1">
            <div className="flex shrink-0 items-center gap-1 text-sm tabular-nums">
              <ThumbsUp className="size-4" />
              <span>{clip.likeCount}</span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={"ghost"}
                  size="icon-xs"
                  aria-label={`${clip.name} 관리 메뉴`}
                >
                  <MoreHorizontalIcon />
                </Button>
              </DropdownMenuTrigger>
              {/* 「편집」 항목은 두지 않는다 — 카드를 누르면 편집기가 아니라 미리보기로 가고,
            「새로 자르기」 진입은 그 화면 안에 모은다(2026-09-17). 범위는 `product.md`
            「재편집은 열지 않는다」. */}
              <DropdownMenuContent align="end">
                {/* 문구가 **누르기 전에** 공개 전환을 예고한다 — 아이콘엔 이 말을
                걸 자리가 없어서 공유가 메뉴 안에 있는 것이다(`docs/done/2026-09.md` 「공유를 메뉴 안으로」). */}
                <DropdownMenuItem onSelect={handleShare}>
                  {clip.isPublic ? "링크 복사" : "공개하고 링크 복사"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setIsDeleteOpen(true)}
                >
                  삭제
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>클립 삭제</AlertDialogTitle>
                  <AlertDialogDescription>
                    {clip.isPublic
                      ? "삭제하면 되돌릴 수 없고, 공유 링크도 함께 끊깁니다."
                      : "삭제하면 되돌릴 수 없습니다."}{" "}
                    정말 삭제하시겠습니까?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel variant={"ghost"}>취소</AlertDialogCancel>
                  <AlertDialogAction
                    variant={"destructive"}
                    onClick={() => removeClip(clip.id)}
                  >
                    삭제
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </li>
  );
}

export default MyClipCard;
