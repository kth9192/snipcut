import { PublicClip } from "../types/video";
import { thumbnailUrl } from "@/lib/youtube";
import Image from "next/image";
import Link from "next/link";
import { convertIndicatorFormat } from "../utils/time";
import CuratorAvatar from "@/components/curatorAvatar";
import ClipThumbnailFallback from "./clipThumbnailFallback";
import { ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToggleLike } from "../api/video";
import useSession from "@/hooks/useSession";
import { useSystemStore } from "@/stores/systemStore";

interface ClipCardProps {
  publicClip: PublicClip;
  showAuthor?: boolean;
}

function ClipCard({ publicClip, showAuthor = true }: ClipCardProps) {
  const thumbnail = thumbnailUrl(publicClip.youtubeId);

  const { mutate: toggleLike } = useToggleLike();
  const { session } = useSession();
  const showToast = useSystemStore((state) => state.showToast);

  const handleToggleLike = () => {
    // 비로그인 요청은 401이 되고, axios 인터셉터가 "세션이 만료되었습니다"라는
    // 엉뚱한 토스트를 띄우며 signOut까지 부른다. 보내기 전에 막는다.
    if (!session.isLoggedIn) {
      showToast("로그인 후 좋아요를 누를 수 있습니다");
      return;
    }

    toggleLike({
      id: publicClip.id,
      isLiked: !publicClip.isLiked,
    });
  };

  return (
    <li className="flex flex-col group gap-2">
      <Link
        href={`/clip/${publicClip.id}`}
        className="block overflow-hidden rounded-md transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-[1.02]"
      >
        <div className="relative aspect-video w-full overflow-hidden rounded-md bg-black">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={publicClip.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <ClipThumbnailFallback />
          )}
          <span className="absolute top-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-xs font-medium text-white">
            {convertIndicatorFormat(publicClip.endAt - publicClip.startAt)}
          </span>
          <div className="w-full bg-linear-to-t from-black/70 to-transparent backdrop-blur-md mask-[linear-gradient(to_top,black_40%,transparent)] absolute bottom-0 inset-x-0 pt-8 pb-2 px-3">
            <div className="text-sm font-semibold truncate text-white ">
              {publicClip.name}
            </div>
          </div>
        </div>
      </Link>
      <div className="flex justify-between items-center">
        {showAuthor && (
          <Link
            href={`/curator/${publicClip.user.id}`}
            className="flex w-fit items-center gap-2"
          >
            <CuratorAvatar
              name={publicClip.user.name}
              seed={publicClip.user.id}
            />
            <span className="font-medium text-sm">{publicClip.user.name}</span>
          </Link>
        )}
        <div className="flex items-center gap-1">
          <Button
            asChild
            variant={"ghost"}
            className="p-0 cursor-pointer"
            onClick={handleToggleLike}
          >
            <ThumbsUp
              className={cn(
                "size-5",
                publicClip.isLiked ? "text-red-500" : "bg-transparent",
              )}
            />
          </Button>
          <span>{publicClip.likeCount}</span>
        </div>
      </div>
    </li>
  );
}

export default ClipCard;
