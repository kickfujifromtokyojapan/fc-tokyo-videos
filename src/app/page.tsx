"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { YouTubeVideo } from "@/app/api/videos/route";
import VideoCard from "@/components/VideoCard";
import SearchBar from "@/components/SearchBar";
import SortBar, { SortKey } from "@/components/SortBar";
import PeriodFilter, { PeriodKey, periodToPublishedAfter } from "@/components/PeriodFilter";

interface ApiResponse {
  videos: YouTubeVideo[];
  nextPageToken: string | null;
  prevPageToken: string | null;
  totalResults: number;
  fetchedAll?: boolean;
  error?: string;
}

// ソートがAPIネイティブ対応か（ページネーション継続可能）
function getApiOrder(sortKey: SortKey): { apiOrder: string; fetchAll: boolean } {
  switch (sortKey) {
    case "date_desc":  return { apiOrder: "date",      fetchAll: false };
    case "date_asc":   return { apiOrder: "date",      fetchAll: true  };
    case "views_desc": return { apiOrder: "viewCount", fetchAll: false };
    case "views_asc":  return { apiOrder: "viewCount", fetchAll: true  };
    default:           return { apiOrder: "date",      fetchAll: false };
  }
}

function sortVideos(videos: YouTubeVideo[], sortKey: SortKey): YouTubeVideo[] {
  const sorted = [...videos];
  switch (sortKey) {
    case "date_desc":
      return sorted.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    case "date_asc":
      return sorted.sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime());
    case "views_desc":
      return sorted.sort((a, b) => parseInt(b.viewCount || "0") - parseInt(a.viewCount || "0"));
    case "views_asc":
      return sorted.sort((a, b) => parseInt(a.viewCount || "0") - parseInt(b.viewCount || "0"));
    default:
      return sorted;
  }
}

export default function Home() {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [query, setQuery] = useState("FC東京");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [prevPageToken, setPrevPageToken] = useState<string | null>(null);
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("date_desc");
  const [clickCounts, setClickCounts] = useState<Record<string, number>>({});
  const [period, setPeriod] = useState<PeriodKey>("all");
  const [fetchedAll, setFetchedAll] = useState(false);

  const fetchVideos = useCallback(async (
    q: string,
    pageToken = "",
    p: PeriodKey = "all",
    sk: SortKey = "date_desc"
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const { apiOrder, fetchAll } = getApiOrder(sk);
      const params = new URLSearchParams({ q, apiOrder });
      if (fetchAll) {
        params.set("fetchAll", "true");
      } else if (pageToken) {
        params.set("pageToken", pageToken);
      }
      const publishedAfter = periodToPublishedAfter(p);
      if (publishedAfter) params.set("publishedAfter", publishedAfter);

      const res = await fetch(`/api/videos?${params.toString()}`);
      const data: ApiResponse = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "動画の取得に失敗しました");
      }
      setVideos(data.videos);
      setNextPageToken(data.nextPageToken);
      setPrevPageToken(data.prevPageToken);
      setTotalResults(data.totalResults);
      setFetchedAll(data.fetchedAll ?? false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
      setVideos([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos(query, "", period, sortKey);
  }, []);

  const handleSearch = (newQuery: string) => {
    setQuery(newQuery);
    setCurrentPage(1);
    fetchVideos(newQuery, "", period, sortKey);
  };

  const handlePeriodChange = (newPeriod: PeriodKey) => {
    setPeriod(newPeriod);
    setCurrentPage(1);
    fetchVideos(query, "", newPeriod, sortKey);
  };

  const handleSortChange = (newSort: SortKey) => {
    setSortKey(newSort);
    setCurrentPage(1);
    fetchVideos(query, "", period, newSort);
  };

  const handleNextPage = () => {
    if (nextPageToken) {
      setCurrentPage((p) => p + 1);
      fetchVideos(query, nextPageToken, period, sortKey);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevPage = () => {
    if (prevPageToken) {
      setCurrentPage((p) => p - 1);
      fetchVideos(query, prevPageToken, period, sortKey);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleCardClick = useCallback((id: string) => {
    setClickCounts((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  }, []);

  const sortedVideos = useMemo(
    () => sortVideos(videos, sortKey),
    [videos, sortKey]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* ヘッダー */}
      <header className="bg-[#003087] text-white shadow-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-full bg-[#E60012] flex items-center justify-center font-bold text-white text-sm leading-none">
              FC
            </div>
            <h1 className="text-lg font-bold tracking-tight hidden sm:block">
              FC東京 動画まとめ
            </h1>
            <h1 className="text-lg font-bold tracking-tight sm:hidden">
              FC東京
            </h1>
          </div>
          <div className="flex-1" />
          <a
            href="https://www.fctokyo.co.jp/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-200 hover:text-white transition-colors duration-150"
          >
            公式サイト ↗
          </a>
        </div>
      </header>

      {/* 検索エリア */}
      <div className="bg-white border-b border-gray-200 py-5 px-4">
        <SearchBar
          defaultQuery={query}
          onSearch={handleSearch}
          isLoading={isLoading}
        />
        <div className="mt-4">
          <PeriodFilter current={period} onChange={handlePeriodChange} disabled={isLoading} />
        </div>
        {!isLoading && !error && totalResults > 0 && (
          <p className="text-center text-xs text-gray-400 mt-3">
            {fetchedAll
              ? `${totalResults.toLocaleString("ja-JP")} 件を全件取得済み`
              : `約 ${totalResults.toLocaleString("ja-JP")} 件の動画`}
          </p>
        )}
      </div>

      {/* メインコンテンツ */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {/* エラー */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6 text-sm">
            <p className="font-semibold mb-1">エラーが発生しました</p>
            <p>{error}</p>
            {error.includes("API キー") && (
              <p className="mt-2 text-xs text-red-500">
                Vercel の環境変数に <code className="bg-red-100 px-1 rounded">YOUTUBE_API_KEY</code> を設定してください。
              </p>
            )}
          </div>
        )}

        {/* 並び替えバー */}
        {!isLoading && videos.length > 0 && (
          <div className="mb-4">
            <SortBar current={sortKey} onChange={handleSortChange} />
            {fetchedAll && (
              <p className="text-xs text-gray-400 mt-2">
                ※ 古い順・視聴回数少ない順は最大200件を一括取得してソートしています
              </p>
            )}
          </div>
        )}

        {/* ローディング */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden shadow-sm animate-pulse">
                <div className="aspect-video bg-gray-200" />
                <div className="p-3 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 動画グリッド */}
        {!isLoading && sortedVideos.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {sortedVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  clickCount={clickCounts[video.id]}
                  onCardClick={handleCardClick}
                />
              ))}
            </div>

            {/* ページネーション（全件取得モード時は非表示） */}
            {!fetchedAll && (
              <div className="flex items-center justify-center gap-4 mt-8">
                <button
                  onClick={handlePrevPage}
                  disabled={!prevPageToken || isLoading}
                  className="px-5 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150"
                >
                  ← 前のページ
                </button>
                <span className="text-sm text-gray-500">{currentPage} ページ目</span>
                <button
                  onClick={handleNextPage}
                  disabled={!nextPageToken || isLoading}
                  className="px-5 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150"
                >
                  次のページ →
                </button>
              </div>
            )}
          </>
        )}

        {/* 結果なし */}
        {!isLoading && !error && videos.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <svg className="w-16 h-16 mx-auto mb-4 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <p className="text-lg font-medium">動画が見つかりませんでした</p>
            <p className="text-sm mt-1">別のキーワードで検索してみてください</p>
          </div>
        )}
      </main>

      {/* フッター */}
      <footer className="bg-[#003087] text-blue-200 text-xs text-center py-4 px-4 mt-8">
        <p>
          このサイトはYouTube Data API v3を使用しています。動画の著作権は各権利者に帰属します。
        </p>
        <p className="mt-1">
          FC東京の公式情報は{" "}
          <a
            href="https://www.fctokyo.co.jp/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:underline"
          >
            FC東京公式サイト
          </a>{" "}
          をご確認ください。
        </p>
      </footer>
    </div>
  );
}
