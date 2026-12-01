import type { Locale } from './i18n';

/**
 * 页脚「文档」列的入口。
 *
 * ⚠️ 不要改回从 `@/lib/source` 取页树：`src/app/not-found.tsx` 是客户端组件，
 * 它导入 SiteFooter；而 source 会把全部语言、全部页面编译后的 MDX 一起带进
 * 客户端 chunk（Cloudflare Pages 单文件上限 25 MiB，曾因此达到 41.9 MiB）。
 *
 * 标签与 `content/docs/<lang>/(getting-started|tools|clients|reference|help|services)/meta.json`
 * 的 title 保持一致，链接是该分组第一个页面；分组标题调整时请同步修改本表。
 */
export type FooterLink = {
  label: string;
  href: string;
  /** `staticFile`：TXT / XML 等静态文件或站外链接，必须走浏览器原生导航 */
  staticFile?: boolean;
};

type FooterDocLinks = readonly [
  FooterLink,
  FooterLink,
  FooterLink,
  FooterLink,
  FooterLink,
  FooterLink,
];

const docLink = (label: string, href: string): FooterLink => ({ label, href });
const serviceLink = (label: string): FooterLink => ({
  label,
  href: 'https://api-key-tool.fishxcode.com',
  staticFile: true,
});

/** 顺序与根目录 meta.json 的分组顺序一致 */
export const FOOTER_DOC_LINKS = {
  zh: [
    docLink('快速开始', '/account'),
    docLink('工具接入', '/codex'),
    docLink('客户端接入', '/amp'),
    docLink('平台与计费', '/platform'),
    docLink('帮助与政策', '/faq'),
    serviceLink('更多服务'),
  ],
  en: [
    docLink('Get started', '/account'),
    docLink('Tool integrations', '/codex'),
    docLink('Client integrations', '/amp'),
    docLink('Platform & billing', '/platform'),
    docLink('Help & policies', '/faq'),
    serviceLink('More services'),
  ],
  fr: [
    docLink('Démarrage', '/account'),
    docLink('Intégrations d’outils', '/codex'),
    docLink('Intégrations clientes', '/amp'),
    docLink('Plateforme et facturation', '/platform'),
    docLink('Aide et politiques', '/faq'),
    serviceLink('Plus de services'),
  ],
  es: [
    docLink('Inicio', '/account'),
    docLink('Integraciones de herramientas', '/codex'),
    docLink('Integraciones de clientes', '/amp'),
    docLink('Plataforma y facturación', '/platform'),
    docLink('Ayuda y políticas', '/faq'),
    serviceLink('Más servicios'),
  ],
  pt: [
    docLink('Início', '/account'),
    docLink('Integrações de ferramentas', '/codex'),
    docLink('Integrações de clientes', '/amp'),
    docLink('Plataforma e cobrança', '/platform'),
    docLink('Ajuda e políticas', '/faq'),
    serviceLink('Mais serviços'),
  ],
  ru: [
    docLink('Начало работы', '/account'),
    docLink('Интеграции инструментов', '/codex'),
    docLink('Интеграции клиентов', '/amp'),
    docLink('Платформа и оплата', '/platform'),
    docLink('Помощь и политика', '/faq'),
    serviceLink('Другие сервисы'),
  ],
  ja: [
    docLink('はじめに', '/account'),
    docLink('ツール連携', '/codex'),
    docLink('クライアント連携', '/amp'),
    docLink('プラットフォームと課金', '/platform'),
    docLink('ヘルプとポリシー', '/faq'),
    serviceLink('その他のサービス'),
  ],
  vi: [
    docLink('Bắt đầu', '/account'),
    docLink('Tích hợp công cụ', '/codex'),
    docLink('Tích hợp khách hàng', '/amp'),
    docLink('Nền tảng và thanh toán', '/platform'),
    docLink('Trợ giúp và chính sách', '/faq'),
    serviceLink('Dịch vụ khác'),
  ],
  'zh-TW': [
    docLink('快速開始', '/account'),
    docLink('工具接入', '/codex'),
    docLink('用戶端接入', '/amp'),
    docLink('平臺與計費', '/platform'),
    docLink('説明與政策', '/faq'),
    serviceLink('更多服務'),
  ],
} as const satisfies Record<Locale, FooterDocLinks>;
