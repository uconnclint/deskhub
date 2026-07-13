import Parser from "rss-parser";
import type { DashboardSettings, NewsItem, NewsPayload } from "../../shared/types.js";

type RssParserLike = Pick<Parser, "parseURL">;

export async function getNews(settings: DashboardSettings, parser: RssParserLike = new Parser()): Promise<NewsPayload> {
  const items: NewsItem[] = [];
  const failures: string[] = [];

  await Promise.all(
    settings.news.feeds.map(async (feed) => {
      try {
        const parsed = await parser.parseURL(feed.url);
        for (const [index, item] of (parsed.items ?? []).entries()) {
          if (!item.title) continue;
          items.push({
            id: `${feed.label}-${item.guid ?? item.link ?? index}`,
            source: feed.label,
            title: item.title,
            link: item.link,
            publishedAt: item.isoDate ?? item.pubDate
          });
        }
      } catch (error) {
        failures.push(`${feed.label}: ${error instanceof Error ? error.message : "feed unavailable"}`);
      }
    })
  );

  items.sort((a, b) => {
    const aDate = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const bDate = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return bDate - aDate;
  });

  return {
    ok: failures.length < settings.news.feeds.length,
    message: failures.length ? failures.join("; ") : undefined,
    updatedAt: new Date().toISOString(),
    items: items.slice(0, settings.news.maxItems)
  };
}
