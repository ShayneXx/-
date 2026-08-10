type RawHotItem = { word?: string; hotindex?: number };

export async function GET() {
  try {
    const response = await fetch("https://api.qqsuu.cn/api/dm-douyinhot", {
      headers: { Accept: "application/json", "User-Agent": "gaodian-video-hot-radar/1.0" },
      cf: { cacheTtl: 300, cacheEverything: true },
    } as RequestInit & { cf: { cacheTtl: number; cacheEverything: boolean } });
    if (!response.ok) throw new Error("upstream unavailable");
    const payload = await response.json() as { data?: { list?: RawHotItem[] } };
    const items = (payload.data?.list ?? []).slice(0, 30).map((item, index) => ({
      rank: index + 1,
      title: item.word ?? "未命名热点",
      hot: Number(item.hotindex ?? 0),
    }));
    const musicWords = /歌|曲|音乐|舞|唱|旋律|演唱|专辑|单曲|乐队|歌手|音综/;
    const beautyWords = /穿搭|妆|美|颜|氛围|写真|造型|女神|男神|明星|红毯|时尚/;
    const makeList = (pattern: RegExp, fallback: typeof items) => {
      const preferred = items.filter(item => pattern.test(item.title));
      return [...preferred, ...fallback.filter(item => !preferred.includes(item))].slice(0, 12).map((item, index) => ({ ...item, rank: index + 1 }));
    };
    const musicItems = makeList(musicWords, items);
    const beautyItems = makeList(beautyWords, [...items].reverse());
    return Response.json({ musicItems, beautyItems, updatedAt: new Date().toISOString() }, { headers: { "Cache-Control": "public, max-age=120, s-maxage=300" } });
  } catch {
    return Response.json({ musicItems: [], beautyItems: [], error: "热点服务暂不可用" }, { status: 502 });
  }
}
