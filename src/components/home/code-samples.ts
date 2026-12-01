import { highlight } from 'fumadocs-core/highlight';
import { HOME_CODE_SAMPLES } from '@/lib/home-copy';
import type { CodeTab } from './code-window';

/** 九种语言的首页共用同一组示例：构建时只高亮一次 */
let cached: Promise<CodeTab[]> | undefined;

/**
 * 首屏代码窗口的 Tab：在服务端（静态导出时即构建期）用 Shiki 高亮，浏览器不加载高亮器。
 * 使用 Fumadocs 默认的双主题（github-light / github-dark），token 带 --shiki-light / --shiki-dark
 * 变量，由 CSS 按 html.light / html.dark 切换，代码窗随主题明暗。图标按 Tab 文字语义匹配。
 */
export function getHeroCodeTabs(): Promise<CodeTab[]> {
  cached ??= Promise.all(
    HOME_CODE_SAMPLES.map(async (sample) => ({
      label: sample.label,
      code: sample.code,
      node: await highlight(sample.code, { lang: sample.lang }),
    })),
  ).catch((error: unknown) => {
    // 失败不缓存，下一次渲染重新高亮
    cached = undefined;
    throw error;
  });
  return cached;
}
