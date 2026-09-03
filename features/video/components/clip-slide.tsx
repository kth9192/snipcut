import { PublicClip } from "../types/video";
import ClipActions from "./clip-actions";
import ClipMeasureBar from "./clip-measure-bar";
import ClipStage from "./clip-stage";

interface ClipSlideProps {
  clip: PublicClip;
  isMuted: boolean;
  volume: number;
  isLoggedIn: boolean;
  isActive: boolean;
  isNear: boolean;
  handleToggleMute: () => void;
  handleVolumeChange: (v: number) => void;
}

function ClipSlide({
  clip,
  isMuted,
  volume,
  isLoggedIn,
  isActive,
  isNear,
  handleToggleMute,
  handleVolumeChange,
}: ClipSlideProps) {
  return (
    <div className="flex h-full flex-col">
      <ClipStage
        clip={clip}
        isMuted={isMuted}
        volume={volume}
        isActive={isActive}
        isNear={isNear}
        handleToggleMute={handleToggleMute}
        handleVolumeChange={handleVolumeChange}
        actions={<ClipActions clip={clip} isLoggedIn={isLoggedIn} />}
      />

      {clip.duration && (
        <div className="flex flex-col max-w-120 my-4 mx-auto">
          <ClipMeasureBar
            duration={clip.duration}
            startAt={clip.startAt}
            endAt={clip.endAt}
          />
        </div>
      )}
    </div>
  );
}

export default ClipSlide;
