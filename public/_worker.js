/**
 * Cloudflare Pages 边缘 Worker。静态导出没有服务端，下面这些只能在这一层完成：
 *
 * 1. 公开接口转发：模型目录与状态页请求同源 `/api/pricing`、`/api/status-data/*`，
 *    这里按固定上游白名单转发（主站与状态站接口不带 CORS 头，浏览器跨域取不到）。
 *    dev 下由 src/proxy.ts 转发。成功响应统一缓存 60 秒，上游失败统一 502 JSON，
 *    上游响应头只放行 Content-Type，Set-Cookie、cf-*、Content-Encoding 等一律不回传。
 * 2. 旧地址兼容（只在生产环境生效）：旧域名 doc.fishxcode.com 308 转到正式域名
 *    （/.well-known/ 除外，留给证书签发的 HTTP 校验）；旧文档站（VitePress）的订阅地址
 *    /feed.xml、/feed.atom 永久转到 /rss.xml；已下架的订阅套餐页
 *    （/subscription-plans 及其子页）永久转到同语言的计费规则页。
 * 3. Markdown 内容协商——页面的 HTML 与 Markdown 副本是两份独立静态文件，
 *    「同一 URL 按 Accept 返回不同表示」：
 *    - 客户端更偏好 Markdown（Accept 协商）→ 改取 `/llms.mdx/<页面路径>/content.md`
 *    - 首页没有源文件，映射到保留 slug：`/llms.mdx/<lang>/index/content.md`
 *    - `.md` 便捷后缀（/start.md）→ 同一副本，不看 Accept
 *    - 未翻译的回退页没有自己语言的副本 → 取默认语言的副本（与页面渲染的内容一致）
 *    - Markdown 副本本体 → 补回静态导出丢失的 Content-Language / Link 头
 *
 * 协商的映射规则与判定必须与 src/proxy.ts（dev 生效）保持一致，两处需同步修改：
 * 只处理读请求、忽略路径结尾的斜杠、带扩展名的文件不参与协商（`.md` 后缀除外）。
 * LOCALES 与 src/lib/i18n.ts 的非默认语言保持一致，HOME_SLUG、PRICING_PATH 与
 * src/lib/shared.ts 保持一致（本文件不经打包，无法 import）。
 *
 * 正式域名 docs.fishxcode.com 由 Cloudflare Pages 承接。Vercel 是备用部署，不运行本文件，
 * 也不读 _headers、_routes.json，对应的规则在仓库根目录的 vercel.json：接口转发、旧地址跳转、
 * `.md` 后缀、副本的 Content-Language 与 Link 都有等价规则（Link 同样用相对引用，首页副本
 * 同样还原成首页地址），改这里时同步那边。已知差异：旧地址跳转在 Vercel 上不带一天的缓存
 * （Vercel 的跳转响应是 max-age=0，同样不会被浏览器无限期缓存）；接口在 Vercel 上原样转发，
 * 上游失败时回传的是上游状态与响应体，不是这里的 502 JSON，HEAD 也会拿到主站的 404
 * （浏览器只发 GET）。
 * Accept 协商与未翻译页面的副本回退在 Vercel 上做不到：Vercel 先查静态文件再应用 rewrites，
 * 已存在的页面地址无法按请求头改写。
 */

const PRICING_PATH = '/api/pricing';
const PRICING_UPSTREAM = 'https://fishxcode.com/api/pricing';
const STATUS_DATA_PREFIX = '/api/status-data';
/** 旧域名 → 正式域名。两个域名都绑在本 Pages 项目上时，旧域名在这里 308 过去 */
const LEGACY_HOST = 'doc.fishxcode.com';
const CANONICAL_HOST = 'docs.fishxcode.com';
/** 状态页代理的上游白名单：路径后缀 → 完整上游地址。查询串只允许白名单参数 */
const STATUS_UPSTREAMS = new Map([
  ['status', 'https://status.fishxcode.com/api/v1/status'],
  ['perf-summary', 'https://fishxcode.com/api/perf-metrics/summary'],
  ['perf-model', 'https://fishxcode.com/api/perf-metrics'],
  ['pricing', 'https://fishxcode.com/api/pricing'],
]);
/**
 * 公开接口成功响应的缓存：与 vercel.json、src/proxy.ts 一致。价格与状态数据
 * 60 秒内复用，过期后先回旧值再后台刷新；页面组件本身用 cache: 'no-store'
 * 请求，这里挡的是 CDN 与重复访客对上游的直达流量。
 */
const PUBLIC_API_CACHE_CONTROL = 'public, max-age=60, stale-while-revalidate=60';
/** 上游超时：状态页客户端 15 秒超时，这里先于它失败，好返回 502 JSON 而不是挂住 */
const UPSTREAM_TIMEOUT_MS = 10_000;
/**
 * 主站用 sandbox iframe 嵌入文档站，且没有 allow-same-origin：iframe 内
 * window.origin 为 "null"，连请求文档站自己的公开接口也按跨域处理。
 * 这里补上公开只读接口所需的 CORS 头；不带凭据，* 即可覆盖任意嵌入来源。
 */
const PUBLIC_API_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Accept',
};

/** 非默认语言的 URL 前缀 */
const LOCALES = new Set(['en', 'fr', 'es', 'pt', 'ru', 'ja', 'vi', 'zh-TW']);

/** 旧站订阅地址 → 新地址（永久） */
const LEGACY_REDIRECTS = new Map([
  ['/feed.xml', '/rss.xml'],
  ['/feed.atom', '/rss.xml'],
]);
/** 计费规则页（各语言同一路径，前面加语言段） */
const BILLING_PATH = '/billing-groups';
/**
 * 已下架的订阅套餐页：/<语言?>/subscription-plans 及其任意子页，可带 .html 后缀与结尾斜杠。
 * 整个目录都已下架，统一跳到计费规则页。
 */
const RETIRED_PLAN_RE = new RegExp(
  `^(/(?:${[...LOCALES].join('|')}))?/subscription-plans(?:/.*)?(?:\\.html)?/*$`,
);
/**
 * 旧地址跳转的浏览器缓存时长（秒）。不带缓存头的 301 会被浏览器无限期缓存，
 * 下架的页面万一重新上线，老访客最多一天后就能看到新页面。
 */
const LEGACY_REDIRECT_MAX_AGE = 86400;

const CONTENT_ROUTE = '/llms.mdx';
/**
 * 首页副本的保留 slug。首页是 React 组件而不是 .mdx 文档，副本由
 * src/lib/discovery.ts 生成，挂在 /llms.mdx/<lang?>/index/content.md。
 */
const HOME_SLUG = 'index';
/** 匹配副本路径开头的语言段：/llms.mdx/<lang>/... */
const LOCALE_PREFIX_RE = new RegExp(`^${CONTENT_ROUTE}/(?:${[...LOCALES].join('|')})/`);
/** 默认语言（URL 无前缀）的 BCP 47 标签 */
const DEFAULT_CONTENT_LANGUAGE = 'zh-CN';
/**
 * BCP 47 标签与 URL 前缀不同的语言（与 src/lib/i18n.ts 的 HTML_LANG 一致）；
 * 不在这里的语言，标签就是前缀本身。
 */
const CONTENT_LANGUAGE_TAGS = new Map([['pt', 'pt-BR']]);
/** 与 fumadocs-core/negotiation 的默认 Markdown 媒体类型一致 */
const MARKDOWN_MEDIA_TYPES = new Set(['text/plain', 'text/markdown', 'text/x-markdown']);

/**
 * 与 fumadocs-core/negotiation 的 isMarkdownPreferred 同一套判定：
 * 取 Markdown 类与 HTML 类各自的最高 q 值，Markdown 不低于 HTML 即视为偏好。
 */
function acceptsMarkdown(request) {
  const header = request.headers.get('Accept');
  if (!header) return false;

  let markdown = 0;
  let html = 0;
  for (const part of header.split(',')) {
    const [rawMediaType, ...parameters] = part.split(';');
    const mediaType = rawMediaType.trim().toLowerCase();
    if (!mediaType) continue;

    let quality = 1;
    for (const parameter of parameters) {
      const separator = parameter.indexOf('=');
      if (separator === -1 || parameter.slice(0, separator).trim().toLowerCase() !== 'q') continue;
      const parsed = Number.parseFloat(parameter.slice(separator + 1));
      if (!Number.isNaN(parsed)) quality = parsed;
    }
    if (quality <= 0) continue;

    if (MARKDOWN_MEDIA_TYPES.has(mediaType)) markdown = Math.max(markdown, quality);
    else if (mediaType === 'text/html' || mediaType === 'text/*' || mediaType === '*/*') {
      html = Math.max(html, quality);
    }
  }
  return markdown > 0 && markdown >= html;
}

/**
 * 页面 URL → Markdown 副本路径。副本与页面路径一一镜像，只是挂到 /llms.mdx
 * 下并以 content.md 结尾，语言前缀原样保留：
 *   /start             → /llms.mdx/start/content.md
 *   /en/start          → /llms.mdx/en/start/content.md
 * 首页没有对应的源文件，映射到保留 slug：
 *   /                  → /llms.mdx/index/content.md
 *   /en                → /llms.mdx/en/index/content.md
 *
 * 返回 null 表示该路径不参与协商（副本本体、带扩展名的静态文件）。
 */
function markdownPath(pathname) {
  if (pathname === CONTENT_ROUTE || pathname.startsWith(`${CONTENT_ROUTE}/`)) return null;

  // 便捷后缀：/start.md、/en/start.md、/index.md
  if (pathname.endsWith('.md')) return `${CONTENT_ROUTE}${pathname.slice(0, -3)}/content.md`;

  const segments = pathname.split('/').filter(Boolean);
  const [first] = segments;
  // 首页：/ 与各语言首页
  if (!first) return `${CONTENT_ROUTE}/${HOME_SLUG}/content.md`;
  if (segments.length === 1 && LOCALES.has(first)) {
    return `${CONTENT_ROUTE}/${first}/${HOME_SLUG}/content.md`;
  }

  // Next 可能以 .html 后缀直出同一页面，按无后缀处理；其余带扩展名的是静态文件/路由产物
  const last = segments[segments.length - 1];
  if (last.includes('.')) {
    if (!/\.html?$/i.test(last)) return null;
    segments[segments.length - 1] = last.replace(/\.html?$/i, '');
  }

  return `${CONTENT_ROUTE}/${segments.join('/')}/content.md`;
}

/**
 * Markdown 副本的源路径 → 所在语言与对应 HTML 页面。
 *
 * 语义与 src/app/llms.mdx/[[...slug]]/route.ts 输出的 Link / Content-Language 一致，
 * 但 Link 的写法不同：route.ts 用 siteConfig.url 拼绝对地址，这里用相对引用
 * （RFC 8288 允许），免得在 worker 里再抄一份站点地址。
 */
function describeMarkdown(markdownPathname) {
  const segments = markdownPathname.slice(CONTENT_ROUTE.length + 1, -'/content.md'.length).split('/');
  const [first] = segments;
  const locale = LOCALES.has(first) ? first : undefined;
  const slugs = locale ? segments.slice(1) : segments;
  // 首页副本还原成首页地址：canonical 不能是不存在的 /index、/en/index
  const isHome = slugs.length === 1 && slugs[0] === HOME_SLUG;

  return {
    contentLanguage: locale ? (CONTENT_LANGUAGE_TAGS.get(locale) ?? locale) : DEFAULT_CONTENT_LANGUAGE,
    htmlPath: isHome ? (locale ? `/${locale}` : '/') : `/${segments.join('/')}`,
    llmsPath: locale ? `/${locale}/llms.txt` : '/llms.txt',
  };
}

/** 公开接口的统一响应头：CORS + 按 Origin 区分缓存 */
function publicApiHeaders(cacheControl) {
  return { ...PUBLIC_API_HEADERS, 'Cache-Control': cacheControl, Vary: 'Origin' };
}

function publicApiError(status, message) {
  return Response.json(
    { success: false, error: message },
    { status, headers: publicApiHeaders('no-store') },
  );
}

/**
 * 只保留公开接口需要的查询串，避免把任意参数转发到上游。
 * hours 必须是 1–720 的整数（页面只用 24），不合法时按 24 处理；
 * model 是单模型性能查询的模型名，限长防滥用。
 */
function statusUpstreamUrl(upstream, url) {
  const target = new URL(upstream);
  const model = url.searchParams.get('model');
  if (model && model.length <= 200) target.searchParams.set('model', model);
  if (target.pathname.startsWith('/api/perf-metrics')) {
    const hours = Number.parseInt(url.searchParams.get('hours') ?? '', 10);
    target.searchParams.set('hours', String(hours >= 1 && hours <= 720 ? hours : 24));
  }
  return target;
}

function withHeaders(response, mutate) {
  const headers = new Headers(response.headers);
  mutate(headers);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/** 两种表示共用同一 URL，缓存必须按 Accept 区分 */
function withVaryAccept(response) {
  return withHeaders(response, (headers) => {
    const vary = headers.get('Vary');
    if (!vary) headers.set('Vary', 'Accept');
    else if (!vary.split(',').some((value) => value.trim().toLowerCase() === 'accept')) {
      headers.set('Vary', `${vary}, Accept`);
    }
  });
}

/** 静态导出不保留 route handler 设置的响应头，这里补回 */
function asMarkdownResponse(response, markdownPathname) {
  const { contentLanguage, htmlPath, llmsPath } = describeMarkdown(markdownPathname);

  return withHeaders(withVaryAccept(response), (headers) => {
    headers.set('Content-Type', 'text/markdown; charset=utf-8');
    headers.set('Content-Language', contentLanguage);
    headers.set('Link', `<${htmlPath}>; rel="canonical", <${llmsPath}>; rel="describedby"`);
  });
}

/**
 * 取 Markdown 副本。未翻译的回退页没有自己语言的副本，但页面渲染的就是默认语言
 * 的内容（loader 的 fallbackLanguage），副本同样回退到默认语言那一份——
 * describeMarkdown 以实际取到的路径为准，canonical/Content-Language 自然指向
 * 默认语言页面，与该页 HTML 的 canonical 一致。
 */
async function fetchMarkdown(env, request, url, target) {
  const tryFetch = async (pathname) => {
    if (!pathname) return null;
    const assetUrl = new URL(pathname, url);
    assetUrl.search = url.search;
    // 只带上必要的信息：面向 HTML 实体的条件请求头（If-None-Match 等）不应作用到副本上
    const asset = await env.ASSETS.fetch(
      new Request(assetUrl, { method: request.method, headers: { Accept: '*/*' } }),
    );
    return asset.ok ? { asset, pathname } : null;
  };

  return (
    (await tryFetch(target)) ??
    // 语言副本不存在时去掉语言段，改取默认语言的副本
    (await tryFetch(target.replace(LOCALE_PREFIX_RE, `${CONTENT_ROUTE}/`)))
  );
}

/**
 * 公开接口转发（定价 + 状态数据共用）：只允许读请求，上游地址固定白名单。
 * 上游连不上、超时或返回非 2xx 时统一回 502 JSON，让页面显示「加载失败 / 重试」，
 * 而不是拿到上游的 HTML 错误页；上游响应头只放行 Content-Type，Set-Cookie、cf-*、
 * Content-Encoding/Length（fetch 已解压，回传会让浏览器解码失败）一律不带。
 */
async function proxyPublicApi(request, target) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { ...PUBLIC_API_HEADERS, 'Access-Control-Max-Age': '86400', Vary: 'Origin' },
    });
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, {
      status: 405,
      headers: { Allow: 'GET, HEAD, OPTIONS', ...PUBLIC_API_HEADERS },
    });
  }

  let upstream;
  try {
    // 主站接口只接受 GET（HEAD 会得到 404）；HEAD 照样向上游发 GET，回给浏览器时去掉响应体
    upstream = await fetch(target, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return publicApiError(502, 'upstream unavailable');
  }
  if (!upstream.ok) {
    await upstream.body?.cancel();
    return publicApiError(502, 'upstream unavailable');
  }

  const headers = new Headers(publicApiHeaders(PUBLIC_API_CACHE_CONTROL));
  headers.set(
    'Content-Type',
    upstream.headers.get('content-type') ?? 'application/json; charset=utf-8',
  );
  if (request.method === 'HEAD') {
    await upstream.body?.cancel();
    return new Response(null, { status: 200, headers });
  }
  return new Response(upstream.body, { status: 200, headers });
}

/** 定价接口：查询串原样带上（主站按参数返回同一份公开数据） */
function proxyPricing(request, url) {
  const target = new URL(PRICING_UPSTREAM);
  target.search = url.search;
  return proxyPublicApi(request, target);
}

/** 状态页公开接口：路径后缀查白名单，未知路径回 JSON 404，不落到静态资源 */
function proxyStatusData(request, url, pathname) {
  const route = pathname.slice(STATUS_DATA_PREFIX.length).replace(/^\//, '');
  const upstream = STATUS_UPSTREAMS.get(route);
  if (!upstream) return publicApiError(404, 'unknown status route');
  return proxyPublicApi(request, statusUpstreamUrl(upstream, url));
}

/** 旧地址 → 新路径；已下架的套餐页转到同语言的套餐总览页。不属于旧地址时返回 null */
function legacyTarget(pathname) {
  const redirect = LEGACY_REDIRECTS.get(pathname);
  if (redirect) return redirect;

  const retiredPlan = RETIRED_PLAN_RE.exec(pathname);
  return retiredPlan ? `${retiredPlan[1] ?? ''}${BILLING_PATH}` : null;
}

/** 旧地址的永久跳转（保留查询串）；不属于旧地址时返回 null */
function legacyRedirect(url, pathname) {
  const target = legacyTarget(pathname);
  if (!target) return null;

  return new Response(null, {
    status: 301,
    headers: {
      Location: new URL(`${target}${url.search}`, url).toString(),
      'Cache-Control': `public, max-age=${LEGACY_REDIRECT_MAX_AGE}`,
    },
  });
}

/**
 * 旧域名整体 308 到正式域名（保留路径与查询串，方法不变）。
 * /.well-known/ 不跳：证书签发的 HTTP 校验要在这个域名下取文件。
 * _routes.json 排除的静态文件（rss、llms.txt、auth.md 等）不经过 Worker，
 * 在旧域名下会直接返回文件本身，内容里的 canonical 仍指向正式域名。
 * 与 vercel.json 里 doc 域名的规则对应，两个域名都绑到本项目时才生效。
 */
function legacyHostRedirect(url) {
  if (url.hostname !== LEGACY_HOST) return null;
  if (url.pathname === '/.well-known' || url.pathname.startsWith('/.well-known/')) return null;

  const target = new URL(url);
  target.hostname = CANONICAL_HOST;
  target.protocol = 'https:';
  target.port = '';
  return new Response(null, { status: 308, headers: { Location: target.toString() } });
}

async function handle(request, env) {
  const url = new URL(request.url);

  const hostRedirect = legacyHostRedirect(url);
  if (hostRedirect) return hostRedirect;

  // 判定统一忽略结尾斜杠（与 src/proxy.ts 一致）：/api/pricing/ 与 /api/pricing 同一接口，
  // 不能落到静态资源变成 HTML 404；交给静态资源的仍是原始请求
  const pathname = url.pathname.replace(/\/+$/, '') || '/';

  if (pathname === PRICING_PATH) return proxyPricing(request, url);
  if (pathname === STATUS_DATA_PREFIX || pathname.startsWith(`${STATUS_DATA_PREFIX}/`)) {
    return proxyStatusData(request, url, pathname);
  }

  const redirect = legacyRedirect(url, pathname);
  if (redirect) return redirect;

  // Markdown 副本本体：直出，仅补回静态导出丢失的响应头
  if (pathname === CONTENT_ROUTE || pathname.startsWith(`${CONTENT_ROUTE}/`)) {
    const asset = await env.ASSETS.fetch(request);
    return asset.ok ? asMarkdownResponse(asset, pathname) : asset;
  }

  const target = markdownPath(pathname);
  // 协商只对读请求有意义；不参与协商的路径直接交给静态资源
  const isRead = request.method === 'GET' || request.method === 'HEAD';
  if (!target || !isRead) return env.ASSETS.fetch(request);

  // `.md` 便捷后缀不看 Accept：浏览器直接打开后缀地址时 Accept 仍是 HTML
  if (pathname.endsWith('.md') || acceptsMarkdown(request)) {
    const markdown = await fetchMarkdown(env, request, url, target);
    if (markdown) return asMarkdownResponse(markdown.asset, markdown.pathname);
  }

  // 客户端更偏好 HTML：返回页面本身
  return withVaryAccept(await env.ASSETS.fetch(request));
}

export default {
  fetch: handle,
};
