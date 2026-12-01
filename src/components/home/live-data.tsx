'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, MousePointer2 } from 'lucide-react';
import Link from '@/components/app-link';
import type { HomeRedesignCopy } from '@/lib/home-redesign-copy';
import { localePath, type Locale } from '@/lib/i18n';
import { statusFamilyLabel } from '@/lib/status-copy';
import { FAMILY_ORDER, STATUS_DATA_ROUTES, toSnapshot, type StatusModel } from '@/lib/status';
import { container, Eyebrow, narrowHeadingClass, Phrases, TextLink } from './primitives';

interface PricingResponse {
  data?: unknown[] | Record<string, unknown>;
  vendors?: Array<{ id: number; name?: string }>;
}

interface PerfResponse {
  data?: {
    summary?: {
      avg_latency_ms?: number;
      success_rate?: number;
      avg_tps?: number;
    };
  };
}

interface LiveData {
  modelCount: number | null;
  vendorCount: number | null;
  successRate: number | null;
  avgLatencyMs: number | null;
  avgTps: number | null;
  models: StatusModel[];
}

const EMPTY: LiveData = {
  modelCount: null,
  vendorCount: null,
  successRate: null,
  avgLatencyMs: null,
  avgTps: null,
  models: [],
};

const STATE_ORDER = ['ok', 'warn', 'bad', 'unknown'] as const;
type ModelState = (typeof STATE_ORDER)[number];

const STATE_COLOR: Record<ModelState, string> = {
  ok: 'bg-[#22C55E]',
  warn: 'bg-[#F59E0B]',
  bad: 'bg-[#EF4444]',
  unknown: 'bg-zinc-600',
};

/** 文案里的链接已带 →，组件也会补图标箭头，这里去掉尾部箭头避免「→ →」 */
function linkLabel(text: string): string {
  return text.replace(/[\s→➜]+$/, '');
}

function countStates(models: StatusModel[]): Record<ModelState, number> {
  const counts: Record<ModelState, number> = { ok: 0, warn: 0, bad: 0, unknown: 0 };
  for (const model of models) counts[model.state in counts ? model.state : 'unknown'] += 1;
  return counts;
}

async function readJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store', signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

function formatLatency(ms: number | null, lang: Locale): string {
  if (ms === null || !Number.isFinite(ms)) return '—';
  if (ms >= 1000) return `${new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(ms / 1000)}s`;
  return `${Math.round(ms)}ms`;
}

/** 首屏数据带与可靠性区块：全部从公开接口读取，失败时显示占位符而不写死假数据 */
export function LiveMetricsSections({ lang, redesign }: { lang: Locale; redesign: HomeRedesignCopy }) {
  const [data, setData] = useState<LiveData>(EMPTY);
  const [active, setActive] = useState<StatusModel | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoadState('loading');

    Promise.all([
      readJson<PricingResponse>(STATUS_DATA_ROUTES.pricing, signal),
      readJson<unknown>(STATUS_DATA_ROUTES.overview, signal),
      readJson<PerfResponse>(`${STATUS_DATA_ROUTES.perfSummary}?hours=24`, signal),
    ])
      .then(([pricing, statusPayload, perf]) => {
        const models = Array.isArray(pricing.data)
          ? pricing.data
          : pricing.data && typeof pricing.data === 'object'
            ? Object.values(pricing.data)
            : [];
        const vendorIds = new Set(
          models
            .map((model) => (model as { vendor_id?: number }).vendor_id)
            .filter((id): id is number => typeof id === 'number'),
        );
        const snapshot = toSnapshot(statusPayload, Date.now());
        const liveModels = snapshot?.models ?? [];
        setData({
          modelCount: models.length || null,
          vendorCount: pricing.vendors?.length || vendorIds.size || null,
          successRate: perf.data?.summary?.success_rate ?? null,
          avgLatencyMs: perf.data?.summary?.avg_latency_ms ?? null,
          avgTps: perf.data?.summary?.avg_tps ?? null,
          models: liveModels,
        });
        setActive(liveModels[0] ?? null);
        setLoadState('ready');
      })
      .catch(() => {
        if (!signal.aborted) {
          setData(EMPTY);
          setActive(null);
          setLoadState('error');
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  const counts = useMemo(() => countStates(data.models), [data.models]);
  const families = useMemo(
    () =>
      FAMILY_ORDER.map((family) => ({
        family,
        models: data.models.filter((model) => model.family === family),
      })).filter((entry) => entry.models.length > 0),
    [data.models],
  );

  const { stats, reliability, status } = redesign;
  const values = [
    data.modelCount === null ? '—' : new Intl.NumberFormat(lang).format(data.modelCount),
    data.vendorCount === null ? '—' : new Intl.NumberFormat(lang).format(data.vendorCount),
    data.successRate === null ? '—' : `${data.successRate.toFixed(2)}%`,
    formatLatency(data.avgLatencyMs, lang),
  ];

  const activeIndex = active ? STATE_ORDER.indexOf(active.state as ModelState) : -1;
  const activeLabel = activeIndex >= 0 ? status.legend[activeIndex] : '';
  const activeDetail =
    loadState === 'loading'
      ? status.loading
      : loadState === 'error'
        ? status.error
        : active
          ? `${active.model} · ${activeLabel} · 24h ${active.successRate === null ? '—' : `${active.successRate.toFixed(0)}%`} · ${formatLatency(active.latency, lang)}`
          : status.note;

  return (
    <>
      <section className={container}>
        <div className="grid grid-cols-2 divide-x divide-y divide-fd-border overflow-hidden rounded-xl border border-fd-border bg-paper md:grid-cols-4 md:divide-y-0">
          {stats.map((stat, index) => (
            <div key={stat.label} className="px-6 py-6">
              <p className="text-xs text-fd-muted-foreground">{stat.label}</p>
              {loadState === 'loading' ? (
                <span aria-hidden="true" className="mt-4 block h-8 w-16 animate-pulse rounded bg-fd-muted" />
              ) : (
                <p className="mt-2 text-3xl font-bold tracking-tight text-fd-foreground">{values[index]}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className={`${container} grid items-center gap-12 lg:grid-cols-12 lg:gap-16`}>
          <div className="lg:col-span-5">
            <Eyebrow>{reliability.eyebrow}</Eyebrow>
            <h2 className={narrowHeadingClass}>
              <Phrases text={reliability.title} />
            </h2>
            <p className="mt-5 text-pretty text-fd-muted-foreground md:text-lg">{reliability.description}</p>
            <div className="mt-8">
              <TextLink href={localePath(lang, '/status')}>{linkLabel(reliability.linkLabel)}</TextLink>
            </div>
            <p className="mt-6 inline-flex items-center gap-2 text-xs text-fd-muted-foreground">
              <MousePointer2 aria-hidden="true" className="size-3.5 shrink-0" />
              {status.note}
            </p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 text-zinc-700 shadow-xl shadow-zinc-200/40 sm:p-6 lg:col-span-7 dark:border-[#3f3f46] dark:bg-[#141418] dark:text-zinc-200 dark:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.95),0_0_0_1px_rgb(255_255_255/4%)]">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-zinc-300 to-transparent dark:via-zinc-600"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                </span>
                <h3 className="font-mono text-sm font-semibold tracking-wide text-zinc-900 dark:text-zinc-100">
                  {status.title}
                </h3>
                <span className="rounded border border-zinc-300 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-zinc-400 dark:border-zinc-700 dark:text-zinc-500">
                  LIVE
                </span>
              </div>
              <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                {status.legend.map((item, index) => {
                  const key = STATE_ORDER[index];
                  return (
                    <li key={item} className="inline-flex items-center gap-1.5">
                      <span aria-hidden="true" className={`size-1.5 rounded-full ${STATE_COLOR[key]}`} />
                      {item}
                      <span className="font-mono text-zinc-800 dark:text-zinc-300">
                        {loadState === 'ready' ? new Intl.NumberFormat(lang).format(counts[key]) : '—'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-5 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-[#2a2d36] dark:bg-[#0b0b0e]">
              {loadState === 'loading' ? (
                <div className="space-y-3" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, row) => (
                    <div key={row} className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-3">
                      <span className="h-2.5 w-14 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                      <div className="flex gap-1">
                        {Array.from({ length: 14 }, (_, cell) => (
                          <span key={cell} className="size-2.5 animate-pulse rounded-[3px] bg-zinc-200 dark:bg-zinc-800" />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : loadState === 'error' ? (
                <div className="rounded-lg border border-zinc-200 bg-white/60 p-5 text-center dark:border-zinc-800 dark:bg-zinc-950/60">
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{status.error}</p>
                  <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    className="mt-3 cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 font-mono text-xs text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:outline-none dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white dark:focus-visible:ring-zinc-500"
                  >
                    {status.retry}
                  </button>
                </div>
              ) : families.length > 0 ? (
                <div className="space-y-2.5">
                  {families.map(({ family, models: list }) => {
                    const familyHref = localePath(lang, `/status/${family}`);
                    return (
                      <div key={family} className="grid grid-cols-[6rem_minmax(0,1fr)_auto] items-center gap-3">
                        <Link
                          href={familyHref}
                          className="truncate rounded-sm font-mono text-[11px] text-zinc-500 transition-colors hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:outline-none dark:text-zinc-400 dark:hover:text-white dark:focus-visible:ring-zinc-500"
                        >
                          {statusFamilyLabel(lang, family)}
                        </Link>
                        <div className="flex flex-wrap gap-1">
                          {list.map((model) => {
                            const index = STATE_ORDER.indexOf(model.state as ModelState);
                            const label = index >= 0 ? status.legend[index] : '';
                            const title = `${model.model} · ${label} · ${formatLatency(model.latency, lang)}`;
                            const modelHref = localePath(lang, `/status/model/${encodeURIComponent(model.model)}`);
                            return (
                              <Link
                                key={model.model}
                                href={modelHref}
                                title={title}
                                aria-label={title}
                                onMouseEnter={() => setActive(model)}
                                onFocus={() => setActive(model)}
                                className={`block size-2.5 cursor-pointer rounded-[3px] ring-1 ring-zinc-400/40 transition-all hover:z-10 hover:scale-125 hover:ring-zinc-600 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:outline-none dark:ring-white/10 dark:hover:ring-white/40 dark:focus-visible:ring-white ${STATE_COLOR[model.state as ModelState] ?? STATE_COLOR.unknown} ${active?.model === model.model ? 'scale-110 ring-2 ring-zinc-800 dark:ring-white' : ''}`}
                              />
                            );
                          })}
                        </div>
                        <span className="font-mono text-[10px] tabular-nums text-zinc-400 dark:text-zinc-600">{list.length}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="h-24 rounded-lg border border-zinc-200 bg-white/60 dark:border-zinc-800 dark:bg-zinc-950/60" />
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-zinc-200 pt-4 dark:border-[#2a2d36]">
              <div className="flex min-w-0 items-center gap-2">
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-500" />
                <p className="truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">{activeDetail}</p>
                {data.avgTps !== null ? (
                  <span className="shrink-0 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                    {new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(data.avgTps)} TPS
                  </span>
                ) : null}
              </div>
              <Link
                href={localePath(lang, '/status')}
                className="group inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-zinc-700 transition-colors hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:outline-none dark:text-zinc-200 dark:hover:text-white dark:focus-visible:ring-zinc-500"
              >
                {linkLabel(reliability.linkLabel)}
                <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
