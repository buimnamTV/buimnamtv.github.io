// 하루 한 번 GitHub Actions에서 실행되어 유튜브 정보를 data.json으로 저장합니다.
// 필요한 값: 환경변수 YT_API_KEY (GitHub Secrets에 저장)
// 선택 값: 환경변수 CHANNEL_ID (없으면 아래 핸들로 채널을 찾습니다)
import { writeFile, readFile } from 'node:fs/promises';

const KEY = process.env.YT_API_KEY;
const HANDLE = '@부임남TV';
const SHORTS_MAX_SECONDS = 180; // 이보다 짧은 영상은 쇼츠로 보고 목록에서 뺍니다
if (!KEY) { console.error('YT_API_KEY가 없습니다.'); process.exit(1); }

const API = 'https://www.googleapis.com/youtube/v3/';
async function get(path, params) {
  const url = new URL(API + path);
  for (const [k, v] of Object.entries({ ...params, key: KEY })) url.searchParams.set(k, v);
  const res = await fetch(url);
  const body = await res.json();
  if (!res.ok) throw new Error(`${path} ${res.status}: ${JSON.stringify(body.error?.message ?? body)}`);
  return body;
}

function seconds(iso) {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '') || [];
  return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
}

const chParams = { part: 'statistics,contentDetails' };
if (process.env.CHANNEL_ID) chParams.id = process.env.CHANNEL_ID; else chParams.forHandle = HANDLE;
const ch = (await get('channels', chParams)).items?.[0];
if (!ch) throw new Error('채널을 찾지 못했습니다. CHANNEL_ID를 설정해 주세요.');
const uploads = ch.contentDetails.relatedPlaylists.uploads;

// 업로드 목록 전체(영상 ID)
const ids = [];
let pageToken = '';
do {
  const page = await get('playlistItems', { part: 'contentDetails', playlistId: uploads, maxResults: 50, ...(pageToken && { pageToken }) });
  for (const it of page.items) ids.push(it.contentDetails.videoId);
  pageToken = page.nextPageToken || '';
} while (pageToken);

// 영상별 조회수·길이
const videos = [];
for (let i = 0; i < ids.length; i += 50) {
  const res = await get('videos', { part: 'snippet,statistics,contentDetails', id: ids.slice(i, i + 50).join(',') });
  for (const v of res.items) {
    const th = v.snippet.thumbnails;
    videos.push({
      id: v.id,
      title: v.snippet.title,
      publishedAt: v.snippet.publishedAt,
      viewCount: Number(v.statistics.viewCount || 0),
      seconds: seconds(v.contentDetails.duration),
      thumbnail: (th.medium || th.high || th.default).url,
    });
  }
}

const longform = videos.filter(v => v.seconds > SHORTS_MAX_SECONDS);
const pool = longform.length ? longform : videos;
const pick = v => ({ id: v.id, title: v.title, publishedAt: v.publishedAt, viewCount: v.viewCount, thumbnail: v.thumbnail });

const data = {
  updatedAt: new Date().toISOString(),
  subscriberCount: Number(ch.statistics.subscriberCount || 0),
  videoCount: Number(ch.statistics.videoCount || 0),
  topViewCount: Math.max(0, ...videos.map(v => v.viewCount)),
  totalViewCount: Number(ch.statistics.viewCount || 0),
  popular: [...pool].sort((a, b) => b.viewCount - a.viewCount).slice(0, 3).map(pick),
  latest: [...pool].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3).map(pick),
};

await writeFile('data.json', JSON.stringify(data, null, 2) + '\n');
console.log(`완료: 구독자 ${data.subscriberCount}, 영상 ${data.videoCount}, 최고 조회수 ${data.topViewCount}`);

// ── 검색 노출용: index.html 본문에 숫자·영상 목록을 직접 써 넣습니다 ──
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const man = n => n >= 100000 ? Math.floor(n / 10000) + '만' : n >= 10000 ? String(Math.floor(n / 1000) / 10).replace(/\.0$/, '') + '만' : n.toLocaleString('ko-KR');
const kst = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

let html = await readFile('index.html', 'utf8');
const between = (h, name, inner) => h.replace(new RegExp(`(<!--${name}:START-->)[\\s\\S]*?(<!--${name}:END-->)`), `$1${inner}$2`);
const items = data.popular.map(v =>
  `\n<a class="vid" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">` +
  `<div class="thumb" style="background-image:url('${esc(v.thumbnail)}')"></div>` +
  `<div><div class="vt">${esc(v.title)}</div><div class="vm">조회수 ${man(v.viewCount)}</div></div></a>`).join('') + '\n';
html = between(html, 'VIDEOS', items);
html = between(html, 'UPDATED', `유튜브 정보 ${kst.replace(/-/g, '.')} 기준 자동 갱신`);
const setStat = (id, text) => { html = html.replace(new RegExp(`(id="${id}">)[^<]*`), `$1${text}`); };
if (data.subscriberCount) setStat('stat-subs', (Math.floor(data.subscriberCount / 100) * 100).toLocaleString('ko-KR') + '+');
if (data.videoCount) setStat('stat-videos', (Math.floor(data.videoCount / 10) * 10).toLocaleString('ko-KR') + '+');
if (data.totalViewCount) setStat('stat-views', (Math.floor(data.totalViewCount / 1000) / 10).toFixed(1) + '만+');
await writeFile('index.html', html);

let sitemap = await readFile('sitemap.xml', 'utf8').catch(() => '');
if (sitemap) {
  sitemap = sitemap.includes('<lastmod>')
    ? sitemap.replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${kst}</lastmod>`)
    : sitemap.replace('</loc>', `</loc>\n    <lastmod>${kst}</lastmod>`);
  await writeFile('sitemap.xml', sitemap);
}
console.log('index.html, sitemap.xml 갱신 완료');
