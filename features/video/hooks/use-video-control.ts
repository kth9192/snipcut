import { useUploadClip } from "@/features/video/api/clip-list";
import { useVideoStore } from "@/features/video/stores/use-video-store";
import { Video, VideoRequestSchema } from "@/features/video/types/video";
import { useSystemStore } from "@/stores/systemStore";

export function useVideoControl() {
  const { mutate: uploadClip } = useUploadClip();

  const {
    currentMin,
    currentMax,
    videoUrl,
    clipId: videoId,
    setVideoUrl,
    setClipId: setVideoId,
    setVideoTitle,
    setCurrentMin,
    setCurrentMax,
    setFullLeng,
    reset: resetVideoState,
  } = useVideoStore((state) => state);

  const setVideo = (url: string) => {
    resetVideoState();
    setVideoUrl(url);
  };

  const handleDuration = (duration: number) => {
    setFullLeng(duration);

    const url = new URL(videoUrl);
    const searchParams = url.searchParams;

    if (searchParams.get("t")) {
      setCurrentMin(parseInt(searchParams.get("t")!));
      if (!videoId) setCurrentMax(duration);
    } else if (searchParams.get("start") || searchParams.get("end")) {
      setCurrentMin(Number(searchParams.get("start") ?? 0));
      setCurrentMax(Number(searchParams.get("end") ?? duration));
    } else {
      setCurrentMin(currentMin);
      setCurrentMax(currentMax > 0 ? currentMax : duration);
    }
  };

  const loadClip = (clip: Video) => {
    setVideoUrl(clip.videoUrl);
    setCurrentMin(clip.startAt);
    setCurrentMax(clip.endAt);
    setVideoId(clip.id);
    setVideoTitle(clip.name);
  };

  const saveClip = (name: string) => {
    // 네트워크 전 선검증 — 흔한 케이스(빈 이름 등)는 왕복 없이 즉시 피드백
    const parsed = VideoRequestSchema.safeParse({
      name,
      startAt: currentMin,
      endAt: currentMax,
      videoUrl,
    });

    if (!parsed.success) {
      const field = String(parsed.error.issues[0]?.path[0] ?? "");
      const messages: Record<string, string> = {
        name: "클립 이름을 입력해주세요",
        startAt: "클립 구간을 다시 설정해주세요",
        endAt: "클립 구간을 다시 설정해주세요",
      };

      useSystemStore
        .getState()
        .showToast(messages[field] ?? parsed.error.issues[0].message);
      return;
    }

    // 서버 검증 실패(중복·경합 등)는 useUploadClip onError가 담당
    uploadClip(parsed.data);
  };

  return { setVideo, handleDuration, loadClip, saveClip };
}
