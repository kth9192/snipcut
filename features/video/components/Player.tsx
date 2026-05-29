import { useEffect, useRef } from "react";
import ReactPlayer from "react-player";

interface PlayerProps {
  videoUrl: string;
  currentMin: number;
  currentMax: number;
  onDurationChange: (duration: number) => void;
}

const Player = ({ videoUrl, currentMin, currentMax, onDurationChange }: PlayerProps) => {
  const playerRef = useRef<ReactPlayer>(null);

  useEffect(() => {
    playerRef.current?.seekTo(currentMin ?? 0);
  }, [currentMin]);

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
        onDuration={onDurationChange}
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
