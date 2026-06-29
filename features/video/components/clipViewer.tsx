"use client";
import { Video } from "../types/video";
import Player from "./player";

interface ClipViewerProps {
  clip: Video;
}

function ClipViewer({ clip }: ClipViewerProps) {
  return (
    <main className="w-full min-h-screen max-w-3xl mx-auto px-4 py-16">
      <h1>{clip.name}</h1>
      <Player
        videoUrl={clip.videoUrl}
        currentMin={clip.startAt}
        currentMax={clip.endAt}
        onDurationChange={() => {}}
      />
    </main>
  );
}

export default ClipViewer;
