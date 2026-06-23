import { uploadVideoClip, VIDEO_CLIP_LIST_KEY } from "@/features/video/api/video";
import { videoStore } from "@/features/video/stores/videoStore";
import { Video, createVideoResponse } from "@/features/video/types/video";
import { useQueryClient } from "@tanstack/react-query";

export function useVideoControl() {
  const queryClient = useQueryClient();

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
  } = videoStore((state) => state);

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
    await uploadVideoClip(
      createVideoResponse({ name, startAt: currentMin, endAt: currentMax, videoUrl }),
    );
    queryClient.invalidateQueries({ queryKey: VIDEO_CLIP_LIST_KEY });
  };

  return { setVideo, handleDuration, loadClip, saveClip };
}
