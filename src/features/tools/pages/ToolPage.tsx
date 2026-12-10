import { lazy, Suspense, type ComponentType } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { ToolSlug } from '../catalog';
import { useCopy } from '../components/copy';

const tools: Record<ToolSlug, ComponentType> = {
  'position-size': lazy(() => import('../tools/PositionSizeTool')),
  'entry-zone': lazy(() => import('../tools/EntryZoneTool')),
  'atr-stop': lazy(() => import('../tools/AtrStopTool')),
  'risk-reward': lazy(() => import('../tools/RiskRewardTool')),
  'session-clock': lazy(() => import('../tools/SessionClockTool')),
  expectancy: lazy(() => import('../tools/ExpectancyTool')),
  'pip-value': lazy(() => import('../tools/PipValueTool')),
  drawdown: lazy(() => import('../tools/DrawdownTool')),
};

export default function ToolPage() {
  const { tool = '' } = useParams();
  const { t } = useCopy();
  const Tool = Object.hasOwn(tools, tool) ? tools[tool as ToolSlug] : null;
  if (!Tool) return <main className="site-container py-24 text-center">
    <p className="font-mono text-sm text-accent">404 / NOT FOUND</p>
    <h1 className="mt-4 text-3xl font-semibold">{t('That tool does not exist', 'Không có công cụ này')}</h1>
    <Link className="mt-6 inline-flex min-h-11 items-center text-accent underline" to="/tools">{t('See all trading tools', 'Xem tất cả công cụ')}</Link>
  </main>;
  return <Suspense fallback={<main className="grid min-h-[60vh] place-items-center text-text-muted" role="status">{t('Loading tool…', 'Đang tải công cụ…')}</main>}><Tool key={tool} /></Suspense>;
}
