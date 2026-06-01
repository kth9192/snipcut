"use client";

import { Video } from "@/features/video/types/video";
import { useVideoClipList, removeVideoClip } from "@/features/video/api/video";
import { useVideoControl } from "@/features/video/hooks/useVideoControl";
import { systemStore } from "@/stores/systemStore";
import { convertIndicatorFormat } from "@/features/video/utils/time";
import {
  TrashIcon,
  PlayIcon,
  ClipboardDocumentIcon,
} from "@heroicons/react/24/outline";
import React from "react";
import ClipLoader from "react-spinners/ClipLoader";
import { Button } from "@/components/ui/button";

function ClipList() {
  const {
    data: videoClipList,
    mutate: mutateVideoClips,
    isLoading: videoClipsLoading,
    isValidating: videoValidating,
  } = useVideoClipList();

  const { loadClip } = useVideoControl();
  const { setToastVisible } = systemStore((state) => state);

  const handleCopyVideoLink = async (coppedLink: string) => {
    try {
      await navigator.clipboard.writeText(coppedLink);
      setToastVisible(true);
    } catch (error) {
      console.log(error);
    }
  };

  const handleRemoveVideo = async (id: number) => {
    const tmp = videoClipList
      ? videoClipList.filter((clip) => clip.id !== id)
      : [];

    const res = await removeVideoClip(id).then((res) => {
      mutateVideoClips({ data: tmp });

      return res;
    });
  };

  return (
    <>
      {videoClipsLoading || videoValidating ? (
        <div className="font-bold">
          <ClipLoader color="#36d7b7" />
        </div>
      ) : videoClipList && videoClipList.length > 0 ? (
        <ol className="flex flex-col gap-4">
          {videoClipList &&
            videoClipList.map((video) => (
              <li
                key={video.id}
                className="flex w-96 justify-between items-center border border-none bg-white rounded-lg p-2 "
              >
                <Button
                  variant={"ghost"}
                  className="flex items-center gap-1 cursor-pointer pl-2"
                  onClick={() => loadClip(video)}
                >
                  <PlayIcon className="size-5" />
                  <div className="w-18.75 font-bold truncate ">{`${video.name}`}</div>

                  <div className="ml-4">{`${convertIndicatorFormat(
                    video.startAt,
                  )} ~ ${convertIndicatorFormat(video.endAt)}`}</div>
                </Button>

                <div className="flex gap-4 font-light text-sm ">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleCopyVideoLink(
                        `${video.videoUrl}?t=${video.startAt}`,
                      );
                    }}
                  >
                    <ClipboardDocumentIcon className="w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleRemoveVideo(video.id);
                    }}
                  >
                    <TrashIcon className="w-4 " />
                  </button>
                </div>
              </li>
            ))}
        </ol>
      ) : (
        <p className="text-gray-300">클립이 없습니다.</p>
      )}
    </>
  );
}

export default ClipList;
