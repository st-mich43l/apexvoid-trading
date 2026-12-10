# Changelog

All notable changes to the Trading Knowledge Base are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

### Added
- `FrameworkClaim` component: a two-part box separating what a chart shows (observable/documented) from the ICT/SMC explanation (framework claim, not established fact). Used on the OB, FVG, sweep, liquidity, Judas swing, PD-array, Wyckoff and Dow pages.

### Added (KB2)
- `strategies/` module rewritten to the 11-part strategy template, EN + VI: thesis, market condition, HTF context, setup, trigger, entry, stop (with the skip rule: never tighten a stop to fit a target), targets and management, invalidation, bullish/bearish/failed worked examples (idealized XAU, 1 pip = $0.10, arithmetic checkable), pre-trade checklist, FAQ, trap callout and references. Pages are now 1,100 to 2,100 words each.
- `InlineText` renders `[label](/path)` links, so table cells and `items=[...]` props can link to lessons.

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
