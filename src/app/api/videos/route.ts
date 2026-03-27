import { NextRequest, NextResponse } from "next/server";

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
  channelTitle: string;
  viewCount?: string;
}

interface YouTubeSearchItem {
  id: { videoId: string };
  snippet: {
    title: string;
    description: string;
    thumbnails: {
      high?: { url: string };
      medium?: { url: string };
      default?: { url: string };
    };
    publishedAt: string;
    channelTitle: string;
  };
}

interface YouTubeVideoItem {
  id: string;
  statistics?: {
    viewCount?: string;
  };
}

async function fetchSearchPage(
  query: string,
  apiKey: string,
  order: string,
  publishedAfter: string,
  pageToken: string,
  maxResults: number
) {
  const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
  searchUrl.searchParams.set("part", "snippet");
  searchUrl.searchParams.set("q", query);
  searchUrl.searchParams.set("type", "video");
  searchUrl.searchParams.set("order", order);
  searchUrl.searchParams.set("maxResults", String(maxResults));
  searchUrl.searchParams.set("regionCode", "JP");
  searchUrl.searchParams.set("relevanceLanguage", "ja");
  searchUrl.searchParams.set("key", apiKey);
  if (publishedAfter) searchUrl.searchParams.set("publishedAfter", publishedAfter);
  if (pageToken) searchUrl.searchParams.set("pageToken", pageToken);

  const res = await fetch(searchUrl.toString(), { next: { revalidate: 300 } });
  return res;
}

async function fetchViewCounts(
  videoIds: string,
  apiKey: string
): Promise<Record<string, string>> {
  if (!videoIds) return {};
  const statsUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
  statsUrl.searchParams.set("part", "statistics");
  statsUrl.searchParams.set("id", videoIds);
  statsUrl.searchParams.set("key", apiKey);
  const res = await fetch(statsUrl.toString(), { next: { revalidate: 300 } });
  if (!res.ok) return {};
  const data = await res.json();
  return Object.fromEntries(
    (data.items || []).map((item: YouTubeVideoItem) => [
      item.id,
      item.statistics?.viewCount || "0",
    ])
  );
}

function itemsToVideos(
  items: YouTubeSearchItem[],
  viewCounts: Record<string, string>
): YouTubeVideo[] {
  return items
    .filter((item) => item.id?.videoId)
    .map((item) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnailUrl:
        item.snippet.thumbnails.high?.url ||
        item.snippet.thumbnails.medium?.url ||
        item.snippet.thumbnails.default?.url ||
        "",
      publishedAt: item.snippet.publishedAt,
      channelTitle: item.snippet.channelTitle,
      viewCount: viewCounts[item.id.videoId],
    }));
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "YouTube API キーが設定されていません。" },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const pageToken = searchParams.get("pageToken") || "";
  const query = searchParams.get("q") || "FC東京";
  const publishedAfter = searchParams.get("publishedAfter") || "";
  // fetchAll=true のとき全ページ取得（古い順・視聴回数少ない順用）
  const fetchAll = searchParams.get("fetchAll") === "true";
  // YouTube API の order パラメータ（date or viewCount）
  const apiOrder = searchParams.get("apiOrder") || "date";

  try {
    if (fetchAll) {
      // 全ページ一括取得（最大200件 = 4ページ分）
      const MAX_PAGES = 4;
      let allItems: YouTubeSearchItem[] = [];
      let token = "";

      for (let i = 0; i < MAX_PAGES; i++) {
        const res = await fetchSearchPage(query, apiKey, apiOrder, publishedAfter, token, 50);
        if (!res.ok) break;
        const data = await res.json();
        allItems = allItems.concat(data.items || []);
        token = data.nextPageToken || "";
        if (!token) break;
      }

      const videoIds = allItems.map((item) => item.id?.videoId).filter(Boolean).join(",");
      const viewCounts = await fetchViewCounts(videoIds, apiKey);
      const videos = itemsToVideos(allItems, viewCounts);

      return NextResponse.json({
        videos,
        nextPageToken: null,
        prevPageToken: null,
        totalResults: videos.length,
        fetchedAll: true,
      });
    }

    // 通常の1ページ取得
    const searchRes = await fetchSearchPage(query, apiKey, apiOrder, publishedAfter, pageToken, 24);

    if (!searchRes.ok) {
      const errorData = await searchRes.json();
      console.error("YouTube API error:", errorData);
      const reason = errorData?.error?.errors?.[0]?.reason || "";
      const message = errorData?.error?.message || "";
      let userMessage = `YouTube APIの呼び出しに失敗しました。(${searchRes.status})`;
      if (reason === "keyInvalid" || searchRes.status === 400) {
        userMessage = "APIキーが無効です。.env.local の YOUTUBE_API_KEY を確認してください。";
      } else if (reason === "quotaExceeded" || searchRes.status === 403) {
        userMessage = "APIの利用上限（クォータ）を超えました。明日リセットされるまでお待ちください。";
      } else if (message) {
        userMessage = `YouTube APIエラー: ${message}`;
      }
      return NextResponse.json({ error: userMessage }, { status: searchRes.status });
    }

    const searchData = await searchRes.json();
    const items: YouTubeSearchItem[] = searchData.items || [];
    const videoIds = items.map((item) => item.id?.videoId).filter(Boolean).join(",");
    const viewCounts = await fetchViewCounts(videoIds, apiKey);
    const videos = itemsToVideos(items, viewCounts);

    return NextResponse.json({
      videos,
      nextPageToken: searchData.nextPageToken || null,
      prevPageToken: searchData.prevPageToken || null,
      totalResults: searchData.pageInfo?.totalResults || 0,
    });
  } catch (error) {
    console.error("Error fetching YouTube videos:", error);
    return NextResponse.json(
      { error: "動画の取得中にエラーが発生しました。" },
      { status: 500 }
    );
  }
}
