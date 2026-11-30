'use client';

import { AlertTriangle, Download, KeyRound, Link2, Play, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { CLIENT_GUIDE_COPY } from '@/lib/client-guide-copy';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/lib/i18n';
import { siteConfig } from '@/lib/site';

interface ClientGuideProps {
  name: string;
  icon: string;
  protocol: 'openai' | 'anthropic';
  baseUrl: string;
}

type ClientProfile = {
  status: 'verified';
  install: string;
  configuration: string;
  authentication: string;
  launch: string;
  source: string;
};

const CLIENT_PROFILES: Record<string, ClientProfile> = {
  Cline: {
    status: 'verified',
    install: 'Install the Cline extension from the VS Code, Cursor, Windsurf, or VSCodium marketplace.',
    configuration: 'Open Settings → API Provider → OpenAI Compatible. Set Base URL to https://api.fishxcode.com/v1, enter the API Key, and set the Model ID.',
    authentication: 'Use the API key in the provider settings. The Cline settings page provides the Verify action for the configured provider.',
    launch: 'Open a project, select the configured provider, click Verify, then send a test prompt.',
    source: 'https://docs.cline.bot/provider-config/openai-compatible',
  },
  'Claude Code': {
    status: 'verified',
    install: 'macOS, Linux, or WSL: run `curl -fsSL https://claude.ai/install.sh | bash`. Windows PowerShell: run `irm https://claude.ai/install.ps1 | iex`.',
    configuration: 'Use the Anthropic-compatible root URL https://api.fishxcode.com. Set ANTHROPIC_BASE_URL and use /v1/messages when the client requires a full path.',
    authentication: 'Sign in through the browser on first launch, or set ANTHROPIC_API_KEY to use an approved API key.',
    launch: 'Run `cd your-project && claude`, then send a test prompt after the first-run setup completes.',
    source: 'https://code.claude.com/docs/en/setup',
  },
  'Codex CLI': {
    status: 'verified',
    install: 'Install Codex CLI with your package manager, for example `npm install -g @openai/codex`.',
    configuration: 'Create ~/.codex/config.toml with a FishXCode provider using base_url https://api.fishxcode.com/v1 and wire_api = "responses".',
    authentication: 'Create ~/.codex/auth.json with OPENAI_API_KEY set to your FishXCode key. The gpt-6.2-sol model requires a Codex-family key.',
    launch: 'Run `cd your-project && codex`, choose the configured model, and send a test prompt.',
    source: 'https://github.com/openai/codex',
  },
  Goose: {
    status: 'verified',
    install: 'macOS or Linux: run `curl -fsSL https://github.com/aaif-goose/goose/releases/download/stable/download_cli.sh | bash`. Desktop builds are available from the official Goose site.',
    configuration: 'CLI: run `goose configure` and add a Custom Provider with OpenAI Compatible, API URL https://api.fishxcode.com/v1, API Key, and model gpt-6.2-sol. Custom providers are stored under ~/.config/goose/custom_providers/.',
    authentication: 'Use the API Key field in the custom provider. The main config is ~/.config/goose/config.yaml, or %APPDATA%\\Block\\goose\\config\\config.yaml on Windows.',
    launch: 'Run `goose`, select the custom provider and model, then send a test message.',
    source: 'https://goose-docs.ai/docs/getting-started/providers/',
  },
  'Hermes Agent': {
    status: 'verified',
    install: 'macOS, Linux, or WSL: run `curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash`, then reload your shell.',
    configuration: 'Run `hermes model`, choose Custom Endpoint, and enter the FishXCode OpenAI-compatible endpoint. The provider can also be configured through ~/.hermes/.env.',
    authentication: 'Set OPENAI_API_KEY to your FishXCode key and OPENAI_BASE_URL to https://api.fishxcode.com/v1 when using the OpenAI provider.',
    launch: 'Run `hermes`, choose the configured model, and send a test prompt.',
    source: 'https://github.com/NousResearch/hermes-agent',
  },
  Warp: {
    status: 'verified',
    install: 'Install Warp from the official desktop distribution for your operating system, then open Warp Terminal.',
    configuration: 'Open Settings → AI → Add custom inference endpoint. Use a public HTTPS endpoint implementing OpenAI Chat Completions, then enter the endpoint URL, API key, and model ID.',
    authentication: 'Use your FishXCode API key for the custom endpoint. Warp stores personal endpoint keys in secure local storage.',
    launch: 'Select the custom endpoint model in Warp Agent and send a test request. Cloud runs require a team-managed endpoint.',
    source: 'https://docs.warp.dev/agents/inference/custom-inference-endpoint/',
  },
  Pi: {
    status: 'verified',
    install: 'macOS or Linux: run `curl -fsSL https://pi.dev/install.sh | sh`. Windows PowerShell and npm installation are also documented by Pi.',
    configuration: 'Create ~/.pi/agent/models.json and add a fishxcode provider with baseUrl https://api.fishxcode.com/v1, api openai-completions, and model id gpt-6.2-sol.',
    authentication: 'Set FISHXCODE_API_KEY and reference it as apiKey: "$FISHXCODE_API_KEY" in models.json.',
    launch: 'Run `pi`, use `/model` to select the FishXCode model, and send a test prompt.',
    source: 'https://github.com/earendil-works/pi',
  },
  Kilo: {
    status: 'verified',
    install: 'Install the VS Code Marketplace extension, JetBrains plugin, or CLI with `npm install -g @kilocode/cli` or the official Kilo installer.',
    configuration: 'Open Settings → Providers, select an OpenAI-compatible provider, and enter the FishXCode base URL, key, and model.',
    authentication: 'The CLI supports `kilo auth login` and `kilo auth list`. The extension prompts for browser-based sign-in.',
    launch: 'Run `kilo` in a project directory or open the Kilo Code extension after authentication.',
    source: 'https://kilo.ai/docs/getting-started/setup-authentication',
  },
  'Kilo CLI': {
    status: 'verified',
    install: 'Install the CLI with `npm install -g @kilocode/cli`, `pnpm add -g @kilocode/cli`, or the official installer.',
    configuration: 'Use the CLI provider configuration for an OpenAI-compatible provider and enter the FishXCode base URL, key, and model.',
    authentication: 'Run `kilo auth login` and verify with `kilo auth list`.',
    launch: 'Run `kilo` in a project directory after authentication.',
    source: 'https://kilo.ai/docs/getting-started/setup-authentication',
  },
  Crush: {
    status: 'verified',
    install: 'Install with Homebrew `brew install charmbracelet/tap/crush`, npm `npm install -g @charmland/crush`, or the official Windows package.',
    configuration: 'Open the model picker with Ctrl+L, or add an OpenAI-compatible provider in .crushrc, ./crushrc, or ~/.config/crush/crushrc. Set the FishXCode base URL and model ID.',
    authentication: 'Paste the FishXCode key in the provider picker or use the provider-specific API key environment variable.',
    launch: 'Run `crush` in a project directory, select the FishXCode provider, and send a test prompt.',
    source: 'https://github.com/charmbracelet/crush',
  },
  'Zed Agent': {
    status: 'verified',
    install: 'Install Zed from the official download channel for your operating system.',
    configuration: 'Open Agent Settings → `agent: open settings` → LLM Providers. Add an OpenAI-compatible provider with the FishXCode endpoint and model.',
    authentication: 'Zed stores provider keys in the system keychain. For provider ID fishxcode, use FISHXCODE_API_KEY.',
    launch: 'Open the Agent Panel, select the FishXCode provider and model, then send a test request.',
    source: 'https://zed.dev/docs/ai/use-api-access',
  },
  Qoder: {
    status: 'verified',
    install: 'Download the Qoder IDE from https://qoder.com/en/download#ide, install it, and open a project.',
    configuration: 'Open Settings → Models → Add model → OpenAI Compatible, then enter the FishXCode base URL, API key, and model ID.',
    authentication: 'Sign in through the Qoder account flow after installation.',
    launch: 'Open the project in Qoder and start the coding agent from the IDE.',
    source: 'https://docs.qoder.com/desktop/overview',
  },
  Copilot: {
    status: 'verified',
    install: 'Install Copilot CLI with `curl -fsSL https://gh.io/copilot-install | bash`, Homebrew, winget, or npm according to the official guide.',
    configuration: 'Open the client’s Model Providers settings and add an OpenAI-compatible provider with the FishXCode endpoint, key, and model.',
    authentication: 'Run `/login` for GitHub OAuth, or provide a fine-grained token with Copilot Requests permission through GH_TOKEN or GITHUB_TOKEN.',
    launch: 'Run `copilot` in a code directory and use `/model` to choose an available Copilot model.',
    source: 'https://github.com/github/copilot-cli#readme',
  },
  Amp: {
    status: 'verified',
    install: 'macOS, Linux, or WSL: run `curl -fsSL https://ampcode.com/install.sh | bash`. Windows PowerShell: use the official install.ps1 script.',
    configuration: 'Open the AI provider settings and add the FishXCode OpenAI-compatible endpoint, API key, and model. Availability depends on the Amp plan and feature flag.',
    authentication: 'Run `amp login`, or set AMP_API_KEY for API-key authentication.',
    launch: 'Run `amp` and create a new thread after authentication.',
    source: 'https://ampcode.com/docs/markdown/cli',
  },
};

const PROFILE_COPY: Record<Locale, { title: string; verified: string; source: string; install: string; configuration: string; authentication: string; launch: string }> = {
  zh: { title: '客户端专属配置', verified: '已根据官方文档核实', source: '官方来源' , install: '安装', configuration: '配置', authentication: '认证', launch: '启动与验证' },
  en: { title: 'Client-specific setup', verified: 'Verified against official documentation', source: 'Official source' , install: 'Install', configuration: 'Configuration', authentication: 'Authentication', launch: 'Launch and verify' },
  fr: { title: 'Configuration propre au client', verified: 'Vérifié selon la documentation officielle', source: 'Source officielle' , install: 'Installation', configuration: 'Configuration', authentication: 'Authentification', launch: 'Lancement et vérification' },
  es: { title: 'Configuración específica del cliente', verified: 'Verificado con la documentación oficial', source: 'Fuente oficial' , install: 'Instalación', configuration: 'Configuración', authentication: 'Autenticación', launch: 'Inicio y verificación' },
  pt: { title: 'Configuração específica do cliente', verified: 'Verificado na documentação oficial', source: 'Fonte oficial' , install: 'Instalação', configuration: 'Configuração', authentication: 'Autenticação', launch: 'Início e verificação' },
  ru: { title: 'Настройка конкретного клиента', verified: 'Проверено по официальной документации', source: 'Официальный источник' , install: 'Установка', configuration: 'Настройка', authentication: 'Авторизация', launch: 'Запуск и проверка' },
  ja: { title: 'クライアント固有の設定', verified: '公式ドキュメントで確認済み', source: '公式ソース' , install: 'インストール', configuration: '設定', authentication: '認証', launch: '起動と確認' },
  vi: { title: 'Cấu hình riêng của client', verified: 'Đã đối chiếu tài liệu chính thức', source: 'Nguồn chính thức' , install: 'Cài đặt', configuration: 'Cấu hình', authentication: 'Xác thực', launch: 'Khởi động và kiểm tra' },
  'zh-TW': { title: '用戶端專屬設定', verified: '已依官方文件核實', source: '官方來源' , install: '安裝', configuration: '設定', authentication: '驗證', launch: '啟動與驗證' },
};

export function ClientGuide({ name, icon, protocol, baseUrl }: ClientGuideProps) {
  const { locale } = useI18n();
  const lang: Locale = isLocale(locale ?? '') ? (locale as Locale) : DEFAULT_LOCALE;
  const copy = CLIENT_GUIDE_COPY[lang];
  const protocolLabel = protocol === 'openai' ? 'OpenAI' : 'Anthropic';
  const exampleModel = protocol === 'openai' ? 'gpt-6.2-sol' : 'claude-fable-5-2';
  const note = protocol === 'anthropic' ? copy.anthropicNote : copy.openaiNote;
  const noteUrl = baseUrl;
  const noteHint = protocol === 'anthropic' ? '/v1/messages' : '/v1';
  const protocolDescription = `${name} · ${protocolLabel}${copy.protocolSuffix}`;
  const profile = CLIENT_PROFILES[name];
  const profileCopy = PROFILE_COPY[lang];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-fd-border p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Download aria-hidden="true" className="size-5" />
          <Image src={icon} alt="" width={24} height={24} className="size-6 rounded-md" />
          {copy.installTitle}
        </h2>
        <p className="mt-3 text-sm font-medium text-fd-muted-foreground">{protocolDescription}</p>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-7 text-fd-muted-foreground">
          {copy.installSteps.map((step) => <li key={step}>{step.replace('{{name}}', name).replace('{{protocol}}', protocolLabel)}</li>)}
        </ol>
      </section>

      {profile && (
        <section className="rounded-xl border border-fd-border p-5">
          <h2 className="text-lg font-semibold">{profileCopy.title}</h2>
          <p className="mt-3 text-sm leading-7 text-fd-muted-foreground">
            {profileCopy.verified}
          </p>
          <dl className="mt-4 space-y-3 text-sm leading-7">
            <div><dt className="font-medium">{profileCopy.install}</dt><dd className="text-fd-muted-foreground">{profile.install}</dd></div>
            <div><dt className="font-medium">{profileCopy.configuration}</dt><dd className="text-fd-muted-foreground">{profile.configuration}</dd></div>
            <div><dt className="font-medium">{profileCopy.authentication}</dt><dd className="text-fd-muted-foreground">{profile.authentication}</dd></div>
            <div><dt className="font-medium">{profileCopy.launch}</dt><dd className="text-fd-muted-foreground">{profile.launch}</dd></div>
          </dl>
          <p className="mt-4 text-xs text-fd-muted-foreground">
            {profileCopy.source} <a href={profile.source} target="_blank" rel="noreferrer">{profile.source}</a>
          </p>
        </section>
      )}

      <section className="rounded-xl border border-fd-border p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <KeyRound aria-hidden="true" className="size-5" />
          {copy.keyTitle}
        </h2>
        <p className="mt-3 text-sm leading-7 text-fd-muted-foreground">{copy.keyIntro}</p>
        <p className="mt-2 text-sm">
          {copy.consoleLabel}：<a href={siteConfig.links.console} target="_blank" rel="noreferrer">fishxcode.com/console</a>
        </p>
      </section>

      <section className="rounded-xl border border-fd-border p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Link2 aria-hidden="true" className="size-5" />
          {copy.configTitle}
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-fd-border text-fd-muted-foreground">
                <th className="py-2 pr-4 font-medium">{copy.configHeader}</th>
                <th className="py-2 font-medium">{copy.valueHeader}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-fd-border/60">
                <td className="py-3 pr-4">{copy.keyField}</td>
                <td className="py-3">{copy.keyValue}</td>
              </tr>
              <tr className="border-b border-fd-border/60">
                <td className="py-3 pr-4">{copy.baseField}</td>
                <td className="py-3"><code>{baseUrl}</code></td>
              </tr>
              <tr>
                <td className="py-3 pr-4">{copy.modelField}</td>
                <td className="py-3"><code>{exampleModel}</code>{copy.modelValue}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-fd-muted-foreground">
          {note} <code>{noteUrl}</code>
          {protocol === 'anthropic' ? copy.hintFullPrefix : copy.hintShortPrefix} <code>{noteHint}</code>
          {protocol === 'anthropic' ? copy.hintFullSuffix : copy.hintShortSuffix}
        </p>
      </section>

      <section className="rounded-xl border border-fd-border p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Play aria-hidden="true" className="size-5" />
          {copy.launchTitle}
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-7 text-fd-muted-foreground">
          {copy.launchSteps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>

      <section className="rounded-xl border border-fd-border p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Sparkles aria-hidden="true" className="size-5" />
          {copy.verifyTitle}
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-7 text-fd-muted-foreground">
          {copy.verifySteps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>

      <section className="rounded-xl border border-fd-border p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <AlertTriangle aria-hidden="true" className="size-5" />
          {copy.troubleshootTitle}
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-7 text-fd-muted-foreground">
          {copy.troubleshootSteps.map((step) => <li key={step}>{step.replace('{{baseUrl}}', baseUrl).replace('{{protocolPath}}', noteHint)}</li>)}
        </ol>
      </section>
    </div>
  );
}
