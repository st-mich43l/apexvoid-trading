# Changelog

All notable changes to the ApexVoid Trading platform are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

### Trading Bot architecture diagram
- The card-and-arrow diagram is replaced by a routed SVG drawing with numbered steps, a line key and separate wide and narrow layouts, matching the one on apexvoid.net.
- The drawing shows the service names used in the source, and both directions between the analysis engine and Redis.

### AVT-4A: audit inventory, sources and risk management
- Audit inventory for all 89 lesson pairs (`content-audit/`); the nine risk management pairs are reviewed.
- Research source registry (`src/shared/research/sources.ts`) distinguishing pages that were read from citations only confirmed.
- Rewrote `content-standards.md` around evidence categories, verified sources and worked-example rules.
- Content tests for lesson pairs, links, chart geometry, source ids, audit coverage, EN/VI figures and risk example arithmetic.

#### Corrected
- A ladder stop beyond every leg is normally hit only after all legs fill; the lesson, ladder widget and Entry Zone Planner note presented smaller partial losses as typical.
- Position sizing no longer says a stop-out loses exactly the budget, or that risking over 1% guarantees failing a funded-account challenge.
- Drawdown recovery is not exponential, and the escalation example compounds to 44.1%, not 50%.
- Expectancy no longer says long-run profit is certain; breakeven now includes costs.
- Risk lesson widgets follow the language switch; quizzes can be retried and are bilingual.
- Step lists no longer draw the step number over the text, and mobile tables scroll instead of splitting prices mid-number (all lessons).

## 0.3.0 - 2026-12-10

### Added (AVT-3.1 Trading Toolkit)
- `/tools` landing page and eight calculators: position size, entry zone planner, ATR and structural stop, risk-to-reward, session clock, expectancy lab, pip and tick value, and drawdown simulator. English and Vietnamese, light and dark.
- Entry zone planner with equal-volume, equal-risk and custom volume or risk weights, per-order and aggregate lot limits, partial-fill scenarios, and an optional ApexVoid XAU/USD profile that reports pass or fail without changing the plan.
- Session clock computed from IANA time zones, with separate daylight-saving rules per centre. It is not broker trading availability.
- Toolkit showcase on the homepage; Trading Tools links in the header, footer, Knowledge Base sidebar and related lessons; sitemap and page metadata.
- Playwright browser tests (`npm run test:e2e`) and calculation tests for the new engine functions.

### Fixed
- Volume rounding lost one broker step when the budget bought an exact number of steps (a $141 budget at a $3 gold stop gave 0.46 lot instead of 0.47). It never exceeded the budget.
- Lesson calculators now use the shared engine. The position sizer, ATR stop sizer and ladder planner round lots down, so the displayed loss no longer exceeds the risk cap through rounding. The ATR lesson example changes from 0.31 to 0.30 lot.

## 0.2.4 and earlier

### Changed (AVT-2.4)
- Refined the responsive shell around a compact 64px mobile header, fluid homepage hero, consistent phone-sized actions, safe-area-aware page padding, and a two-column mobile footer with compact repository links.
- Improved keyboard behavior for the mobile navigation and Knowledge Base curriculum drawer, including initial focus, Escape-to-close, focus return, and drawer focus containment.
- Tightened Knowledge Base mobile reading typography and category cards, preserved chart sizing, and kept wide tables scrollable within the article column; compacted Trading Bot cards and architecture presentation.
- Release version advanced to 0.2.4.

### Fixed (AVT-2.3)
- Rebuilt the Trading Bot architecture diagram as responsive HTML service cards and dedicated connector tracks with wrapping localized text, container-aware layout, a clear execution return path and aligned supporting services.
- Removed fixed SVG text coordinates and clipping; preserved the documented data and execution flow. Advanced version to 0.2.3.

### Fixed (AVT-2.2)
- Synchronized the exact reference-shaped black-hole vectors from the parent ApexVoid website, replacing the unrelated simplified paths introduced by AVT-2.1.
- Preserved the original wide mark aspect ratio in the shared brand lockup; refreshed SVG favicon URLs and removed references to obsolete raster icons.
- Added regression coverage for source geometry, theme gradients, and favicon references. Advanced release version to 0.2.2.

### Changed (AVT-2.1)
- Replaced the temporary trading mark and AV favicon with the official ApexVoid black-hole symbol from the parent brand, including its theme-specific purple variants.
- Added a shared ApexVoid logo component for the navigation, footer, Knowledge Base sidebar, and loading states; added official favicon sizes and brand social image metadata.
- Release version advanced to 0.2.1.

### Changed (AVT-2)
- Replaced the AVT-1 documentation-portal presentation with the ApexVoid Quantum visual system: Be Vietnam Pro typography with Vietnamese subsets, JetBrains Mono for chart/technical data, semantic light/dark tokens, and a stronger branded responsive header and footer.
- Recomposed the homepage, Knowledge Base academy landing page, and Trading Bot introduction with original chart illustrations, clearer discovery paths, verified capability descriptions, and a responsive service architecture diagram.
- Refined the Knowledge Base shell and lesson reading typography while retaining its routes, lesson content, search, bilingual behavior, theme persistence, widgets, Nginx SPA fallback, and deployment configuration.

### Changed
- Release version advanced to 0.2.0.

### Added (AVT-1)
- Independent public homepage, `/knowledge-base` learning hub and `/trading-bot` technical introduction, each localized in English and Vietnamese.
- Shared responsive platform navigation, persistent light/dark themes, global metadata updates and a platform footer with repository links and trading risk disclosures.
- Knowledge paths, curated lessons, topic counts and interactive-tool references derived from the existing KB navigation and component registries.
- Canonical lesson routes under `/knowledge-base/:category/:lesson`; legacy `/:category/:lesson` URLs replace to canonical locations while preserving search and hash. Existing MDX links now use canonical paths.
- Public architecture overview based on the bot repository's Go, Python and .NET service boundaries and its Redis, Kafka, PostgreSQL and Telegram integrations.

### Changed
- Feature routes use distinct platform and Knowledge Base layouts. The Nginx SPA fallback and health check remain unchanged.
- Release version advanced to 0.1.0.

### Added
- `FrameworkClaim` component: a two-part box separating what a chart shows (observable/documented) from the ICT/SMC explanation (framework claim, not established fact). Used on the OB, FVG, sweep, liquidity, Judas swing, PD-array, Wyckoff and Dow pages.

### Added (KB2)
- `strategies/` module rewritten to the 11-part strategy template, EN + VI: thesis, market condition, HTF context, setup, trigger, entry, stop (with the skip rule: never tighten a stop to fit a target), targets and management, invalidation, bullish/bearish/failed worked examples (idealized XAU, 1 pip = $0.10, arithmetic checkable), pre-trade checklist, FAQ, trap callout and references. Pages are now 1,100 to 2,100 words each.
- `InlineText` renders `[label](/path)` links, so table cells and `items=[...]` props can link to lessons.
- Thin modules brought up to `content-standards.md`, EN + VI, one commit per module: `support-resistance` (4 pages), `liquidity` (6), `volatility` (5), `wyckoff` (5), `divergence` (3), `gold-context` (5), `dow-theory` (5), `risk-management` (9), `confluence` (3), `scalping-masterclass` (4), `together` (`how-frameworks-relate`, `htf-ltf-workflow`) and `start-here/introduction`. Each page now has an operational definition, a how-to-see-it section, at least two worked examples including a counter-example (idealized XAU/USD prices with checkable arithmetic), a trap callout, a FAQ of three or more questions, 3-5 key takeaways and references flagged "verify before relying on them". Pages are 950 to 2,100 words.
- Exact tables replace prose claims where arithmetic is possible: risk-of-ruin streak probabilities, drawdown recovery, R by fill level for scale-ins, real yield as nominal minus breakeven, ATR stops (structure + ATR buffer, skip when too wide).
- `HTF -> LTF` workflow aligned with the glossary roles (D1/H4 bias, H1/M15/M5 setup, M1 execution); the unsupported "1:10 to 1:20 R:R from a 5-pip stop" claim was removed.

### Changed (widgets, KB2)
- `ATRStopSizer`: structure + ATR buffer input, R to target, take/skip verdict that never tightens the stop; labelled inputs, `aria-pressed` direction buttons, semantic bull/bear colours.
- `TrendPhaseVisualizer`: keyboard-accessible controls (`aria-pressed`, group role, live status); smart-money text labelled as a framework claim; the fourth phase is labelled as illustrative, not a Dow phase.
- `ConfluenceMeter`: accessible controls and neutral wording (no probability claims).
- `TradeWorkflowSim`: neutral wording, timeframe roles match the glossary, live-region feedback.
- `ATRStopSizer` is now also used on the scalping-masterclass indicator page so that module has an interactive element.

### Fixed
- `KeyTakeaways` rendered empty on 154 lesson usages (`items=`, `points=`, `takeaways=`) because the component only read `children`. It now declares `items: ReactNode[]` (children still accepted) and every usage is migrated to `items=`.
- `CompareTable` (28 usages with `headers`/`rows`/`leftItems`/`rightItems`) and `StepFlow` (`steps=`) rendered nothing for the same reason; both now declare those props. `AnnotatedChart` now honours `isBull` and `description`.
- Invalid `Callout` types (`info`, `warning`, `danger`, `important`) normalized to the declared set.
- `KillzoneClock` showed bare-EST times and drew the London killzone at a negative offset. It now shows UTC with a US/UK daylight-saving toggle.
- `GoldVsDXY` presented a hand-drawn schematic as "historical" data; it is now labelled as an illustration.
- `OTECalculator` uses 61.8 / 70.5 / 78.6 (was rounded 62 / 79) and shows prices in 2 decimals for gold.
- README now matches the source tree (`src/shared/lib/` does not exist; widget count corrected).

### Changed (content, EN + VI)
- Glossary rewritten as the canonical source: operational definitions, XAU pip convention (1 pip = 0.10), session windows in UTC with DST, tick-volume note, and explicit "framework claim" labels.
- `strategies/breakout-retest`, `risk-management/scaling-into-a-zone`, `ict/killzones-sessions`, `price-action/bos`, `ict/ote`, `scalping-masterclass/indicator-confluence-system`, `gold-context/dxy-and-real-yields`: corrected per the corrections table in the PR description.
- CHoCH page and `chartRegistry` text reconciled to the glossary: close-based break of the protected swing, MSS = CHoCH, OB zone drawn proximal to distal (the chart zone now spans the open to the far wick), FVG wick-to-wick with invalidation on a close beyond the far edge, OTE 61.8-78.6, "mitigation" meaning only the return into a zone.
- ICT/SMC narrative ("institutions/banks/algorithms do X") relabelled as framework claims across the OB, SMC, liquidity, ICT, key-level, Wyckoff, Dow, confluence, scalping, momentum and strategy pages; supply/demand, zone-quality, EMA and economic-calendar pages rewritten to state what the chart shows versus what theory proposes.
- Invented or unsourced figures removed (for example 35% Turtle win rate, "50 CHoCHs a day", hedge-fund drawdown firing rules, 10-pip XAU stops, "100% fake" OB claims). Remaining example prices are labelled "(Idealized)"; the old "(Grounded)" label is reserved for sourced real data (none yet).
- Session times now carry UTC and the US/UK daylight-saving shift; the trading-day roll is 17:00 New York (22:00 UTC EST / 21:00 UTC EDT).
- Volume statements on spot-gold pages now carry the tick-volume caveat or were reworded to price-based evidence.
- Spelling normalized to US English across lessons, components, README and this file.
- Dow/Wyckoff pages no longer present a single swing break or the Composite Operator as established fact.
