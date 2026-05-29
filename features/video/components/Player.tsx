import { TimeRangeStore } from "@/features/video/stores/timeRangeStore";
import { videoStore } from "@/features/video/stores/videoStore";
import { useEffect, useRef } from "react";
import ReactPlayer from "react-player";

interface PlayerProps {
  videoUrl: string;
  currentMin: number;
  currentMax: number;
}

const Player = ({ videoUrl, currentMin, currentMax }: PlayerProps) => {
  const { setCurrentMin, setCurrentMax, videoId } = videoStore(
    (state) => state,
  );

  const { setRangeMin, setRangeMax, setFullLeng } = TimeRangeStore(
    (state) => state,
  );

  const playerRef = useRef<ReactPlayer>(null);

  useEffect(() => {
    playerRef.current?.seekTo(currentMin ?? 0);
  }, [currentMin]);

  useEffect(() => {
    setRangeMin(currentMin);
    setRangeMax(currentMax);
  }, [videoUrl]); // videoUrl 변경 시에만 range 초기화 (의도적 deps 축소)

  return (
    <div className="aspect-video relative pt-[56.25%] ">
      <ReactPlayer
        className="absolute top-0 left-0"
        width="100%"
        height="100%"
        ref={playerRef}
        url={videoUrl}
        playing={true}
        muted={true}
        config={{
          youtube: {
            playerVars: {
              start: currentMin,
            },
          },
        }}
        controls={true}
        onDuration={(duration) => {
          setFullLeng(duration);

          const url = new URL(videoUrl);
          const searchParams = url.searchParams;

          if (searchParams.get("t")) {
            setCurrentMin(parseInt(searchParams.get("t")!));
            if (!videoId) setCurrentMax(duration);
          } else if (searchParams.get("start") || searchParams.get("end")) {
            setCurrentMin(Number(searchParams.get("start") ?? 0));
            setCurrentMax(Number(searchParams.get("end") ?? duration));
            playerRef.current?.seekTo(Number(searchParams.get("start") ?? 0));
          } else {
            setCurrentMin(currentMin);
            setCurrentMax(currentMax > 0 ? currentMax : duration);
          }
        }}
        onProgress={({ playedSeconds }) => {
          if (currentMax > 0 && playedSeconds >= currentMax) {
            playerRef.current?.seekTo(currentMin);
          }
        }}
      />
    </div>
  );
};

export default Player;
