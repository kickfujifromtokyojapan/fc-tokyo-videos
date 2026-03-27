"use client";

import Image from "next/image";
import { YouTubeVideo } from "@/app/api/videos/route";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatViewCount(count?: string): string {
  if (!count) return "";
  const n = parseInt(count, 10);
  if (n >= 10000) {
    return `${Math.floor(n / 10000)}万回視聴`;
  }
  return `${n.toLocaleString("ja-JP")}回視聴`;
}

export default function VideoCard({
  video,
  clickCount,
  onCardClick,
}: {
  video: YouTubeVideo;
  clickCount?: number;
  onCardClick?: (id: string) => void;
}) {
  const youtubeUrl = `https://www.youtube.com/watch?v=${video.id}`;

  const handleClick = () => {
    onCardClick?.(video.id);
    window.open(youtubeUrl, "fc-tokyo-youtube");
  };

  return (
    <div
      onClick={handleClick}
      className="group block bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-1 cursor-pointer"
    >
      <div className="relative aspect-video overflow-hidden bg-gray-200">
        {video.thumbnailUrl ? (
          <Image
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-300">
            <span className="text-gray-500 text-sm">サムネイルなし</span>
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="bg-black bg-opacity-60 rounded-full p-3">
            <svg
              className="w-8 h-8 text-white fill-current"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="p-3">
        <h3 className="font-semibold text-sm leading-snug line-clamp-2 text-gray-900 group-hover:text-blue-700 transition-colors duration-150 mb-2">
          {video.title}
        </h3>
        <p className="text-xs text-gray-500 truncate mb-1">{video.channelTitle}</p>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>{formatDate(video.publishedAt)}</span>
          {video.viewCount && (
            <>
              <span>·</span>
              <span>{formatViewCount(video.viewCount)}</span>
            </>
          )}
          {clickCount != null && clickCount > 0 && (
            <>
              <span>·</span>
              <span className="text-blue-500 font-medium">クリック {clickCount}回</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
