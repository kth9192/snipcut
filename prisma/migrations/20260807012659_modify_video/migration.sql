ALTER TABLE "Video" RENAME COLUMN "videoId" TO "youtubeId";
ALTER INDEX "Video_videoId_idx" RENAME TO "Video_youtubeId_idx";

