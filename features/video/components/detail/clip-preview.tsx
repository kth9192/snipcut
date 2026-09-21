"use client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ClipboardIcon, Scissors } from "lucide-react";
import { useState } from "react";
import { useToggleClipPublic } from "../../api/clip-list";
import { useCopyToast } from "../../hooks/use-copy-toast";
import { ClipAuthor, Video } from "../../types/video";
import ClipMeasureBar from "./clip-measure-bar";
import ClipStage from "./clip-stage";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface ClipPreviewProps {
  clip: Video & { user: ClipAuthor };
}

function ClipPreview({ clip }: ClipPreviewProps) {
  const router = useRouter();
  const [volume, setVolume] = useState<number>(0.7);

  const [isMuted, setIsMuted] = useState<boolean>(true);

  const [isPublic, setIsPublic] = useState<boolean>(clip.isPublic);

  const { mutate: togglePublic } = useToggleClipPublic();

  const { copyWithToast } = useCopyToast();

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    if (v > 0) setIsMuted(false);
  };

  const handleMute = () => {
    if (isMuted && volume === 0) setVolume(0.5);

    setIsMuted((prev) => !prev);
  };

  const handleShare = () => {
    const link = `${window.location.origin}/clip/${clip.id}`;

    if (isPublic) {
      copyWithToast(link);
    } else {
      setIsPublic(true);
      togglePublic(
        { id: clip.id, isPublic: true },
        {
          onSuccess: () => {
            copyWithToast(link, "공개로 바꾸고 링크 복사됨");
            router.refresh();
          },

          onError: () => setIsPublic(false),
        },
      );
    }
  };

  return (
    // 무대·구간 막대·소유자 줄을 무대 폭(`max-w-120`) 한 칼럼에 세운다. 높이는 내용에
    // 맡긴다 — 공개 상세처럼 `100dvh`를 채우려면 `/me` 레이아웃의 여백을 빼는 계산이
    // 붙는다. 그러면 `ClipStage`의 `1fr` 행이 내용 높이로 접히는데, 1280×800·375×812
    // 렌더에서 화면이 무너지지 않았다(2026-09-17).
    <div className="mx-auto flex w-full max-w-120 flex-col gap-4">
      <ClipStage
        clip={clip}
        volume={volume}
        isMuted={isMuted}
        handleToggleMute={handleMute}
        handleVolumeChange={handleVolumeChange}
      />

      <ClipMeasureBar
        duration={clip.duration}
        startAt={clip.startAt}
        endAt={clip.endAt}
      />

      {/* 소유자 줄 — 무대 밖이다. 무대 안은 「공개되면 이렇게 보인다」라 관리 기물을 두지 않는다. */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <label
            htmlFor={`clip-public-${clip.id}`}
            className="cursor-pointer select-none"
          >
            공개
          </label>
          <Switch
            id={`clip-public-${clip.id}`}
            checked={isPublic}
            size="sm"
            onCheckedChange={(isPublic) => {
              setIsPublic(isPublic);
              togglePublic(
                {
                  id: clip.id,
                  isPublic,
                },
                {
                  onSuccess: () => router.refresh(),
                  onError: () => setIsPublic(!isPublic),
                },
              );
            }}
            aria-label={`${clip.name} 공개`}
          />
        </div>

        <div className="flex items-center gap-1">
          <Button variant={"ghost"} size="sm" asChild>
            <Link href={`/me/clips/${String(clip.id)}/recut`}>
              <Scissors />
              새로 자르기
            </Link>
          </Button>
          <Button variant={"ghost"} size="sm" onClick={handleShare}>
            <ClipboardIcon /> {isPublic ? "링크 복사" : "공개하고 링크 복사"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ClipPreview;
