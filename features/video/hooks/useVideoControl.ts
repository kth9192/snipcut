import { useUploadClip } from "@/features/video/api/video";
import { useVideoStore } from "@/features/video/stores/use-video-store";
import { Video, createVideoResponse } from "@/features/video/types/video";

export function useVideoControl() {
  const { mutateAsync: uploadClip } = useUploadClip();

  const {
    currentMin,
    currentMax,
    videoUrl,
    videoId,
    setVideoUrl,
    setVideoId,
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

  const saveClip = async (name: string) => {
    await uploadClip(
      createVideoResponse({
        name,
        startAt: currentMin,
        endAt: currentMax,
        videoUrl,
      }),
    );
  };

  return { setVideo, handleDuration, loadClip, saveClip };
}
