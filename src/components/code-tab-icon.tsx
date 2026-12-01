import type { ReactNode } from 'react';
import { Terminal } from 'lucide-react';

/**
 * 代码 Tab 的语义图标：按 Tab 文字匹配真实品牌 SVG，兜底用终端图标。
 * 图标来自 simple-icons（Claude / curl / Apple / Homebrew / npm / pnpm / yarn / bun），
 * Windows 用官方四格几何 SVG。全部放在 public/img/icons/，两种主题下都作小尺寸展示。
 */
type IconDef = { src: string; invertInDark?: boolean };

const BRAND_ICONS: Array<{ match: RegExp; icon: IconDef }> = [
  { match: /claude/i, icon: { src: '/img/icons/claude.svg' } },
  { match: /codex|openai/i, icon: { src: '/img/clients/codex.png' } },
  { match: /curl/i, icon: { src: '/img/icons/curl.svg' } },
  // 更具体的规则放前面：Homebrew 也是 macOS 上的，须先于 macos/apple 命中
  { match: /homebrew|\bbrew\b/i, icon: { src: '/img/icons/homebrew.svg', invertInDark: true } },
  { match: /macos|mac os|apple|^\s*mac\b/i, icon: { src: '/img/icons/apple.svg', invertInDark: true } },
  { match: /windows|cmd|powershell/i, icon: { src: '/img/icons/windows.svg' } },
  { match: /pnpm/i, icon: { src: '/img/icons/pnpm.svg' } },
  { match: /yarn/i, icon: { src: '/img/icons/yarn.svg' } },
  { match: /\bnpm\b/i, icon: { src: '/img/icons/npm.svg' } },
  { match: /\bbun\b/i, icon: { src: '/img/icons/bun.svg' } },
];

/** 按 Tab 文字返回语义图标节点；无匹配时返回黑白终端图标（用 currentColor 自适应主题） */
export function codeTabIcon(label: string, className = 'size-3.5'): ReactNode {
  const hit = BRAND_ICONS.find(({ match }) => match.test(label));
  if (!hit) return <Terminal className={className} aria-hidden />;
  const { src, invertInDark } = hit.icon;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden
      data-invert-in-dark={invertInDark ? '' : undefined}
      className={`${className} shrink-0 object-contain`}
    />
  );
}
