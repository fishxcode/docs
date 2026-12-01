import { isValidElement, type ComponentProps, type ReactNode } from 'react';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import { FileCode2 } from 'lucide-react';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import type { MDXComponents } from 'mdx/types';
import { ModelCatalog } from '@/components/model-catalog-lazy';
import { ClientGuide } from '@/components/client-guide';
import { codeTabIcon } from '@/components/code-tab-icon';
import { GroupCount, GroupRatioTable, LiveRatio, RatioExampleTable } from '@/components/group-ratio-table';

/**
 * 代码块标题栏：按语言给出语义正确的图标 + 友好标题，对齐 Bun 官网那种
 * 「文件类型图标 + 文件名」的观感。bash 用 GNU Bash、json 用 JSON 官方 SVG；
 * toml 没有品牌图标，用通用的 FileCode2（语义正确，不是装饰方块）。
 */
function codeMeta(lang?: string): { title: string; icon: ReactNode } {
  const img = (src: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" aria-hidden className="size-3.5 shrink-0 object-contain" />
  );
  switch (lang) {
    case 'json':
      return { title: 'JSON', icon: img('/img/icons/json.svg') };
    case 'toml':
      return {
        title: 'TOML',
        icon: <FileCode2 className="size-3.5 shrink-0 text-sky-400" aria-hidden />,
      };
    case 'bash':
    case 'sh':
    case 'shell':
    case 'zsh':
    default:
      return { title: 'Terminal', icon: img('/img/icons/gnubash.svg') };
  }
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    // 命令行代码块统一加彩色图标与标题栏（对齐 Bun / Tailwind 文档范式）。
    // 语言从 rehype 写入 <code data-language> 的属性读取；Tabs 内的代码块由 CSS 隐藏标题栏。
    pre: (props: ComponentProps<'pre'>) => {
      // Fumadocs 的 pre 实际渲染 CodeBlock（接受 title/icon），但导出类型只声明了 HTML pre props
      const Base = defaultMdxComponents.pre as unknown as (
        p: ComponentProps<'pre'> & { title?: string; icon?: ReactNode },
      ) => React.ReactElement;
      const child = Array.isArray(props.children) ? props.children[0] : props.children;
      const lang = isValidElement(child)
        ? (child.props as { 'data-language'?: string })['data-language']
        : undefined;
      const meta = codeMeta(lang);
      return <Base {...props} title={meta.title} icon={meta.icon} />;
    },
    // Tab 代码块：按 Tab 文字注入真实品牌 SVG（macOS→Apple、Windows→四格、brew→Homebrew…）。
    // children 里那段 absolute 下划线由 CSS 隐藏，这里换回语义图标。
    CodeBlockTabsTrigger: (props: ComponentProps<typeof defaultMdxComponents.CodeBlockTabsTrigger>) => {
      const label = typeof props.children === 'string' ? props.children : '';
      return (
        <defaultMdxComponents.CodeBlockTabsTrigger {...props}>
          {codeTabIcon(label)}
          {props.children}
        </defaultMdxComponents.CodeBlockTabsTrigger>
      );
    },
    // 文档以截图为主，点击可放大查看（旧文档站用 medium-zoom 提供同样的能力）
    img: (props: ComponentProps<'img'>) => (
      <ImageZoom {...(props as ComponentProps<typeof ImageZoom>)} />
    ),
    Accordion,
    Accordions,
    ModelCatalog,
    ClientGuide,
    // 分组倍率表：构建时渲染基线、水合后从 /api/pricing 拉实时值（见 group-ratio-table.tsx）
    GroupRatioTable,
    RatioExampleTable,
    LiveRatio,
    GroupCount,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
