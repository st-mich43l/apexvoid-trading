# Changelog

All notable changes to the Trading Knowledge Base are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

### Fixed
- `KeyTakeaways` rendered empty on 154 lesson usages (`items=`, `points=`, `takeaways=`) because the component only read `children`. It now declares `items: ReactNode[]` (children still accepted) and every usage is migrated to `items=`.
- `CompareTable` (28 usages with `headers`/`rows`/`leftItems`/`rightItems`) and `StepFlow` (`steps=`) rendered nothing for the same reason; both now declare those props. `AnnotatedChart` now honours `isBull` and `description`.
- Invalid `Callout` types (`info`, `warning`, `danger`, `important`) normalised to the declared set.
- `KillzoneClock` showed bare-EST times and drew the London killzone at a negative offset. It now shows UTC with a US/UK daylight-saving toggle.
- `GoldVsDXY` presented a hand-drawn schematic as "historical" data; it is now labelled as an illustration.
- `OTECalculator` uses 61.8 / 70.5 / 78.6 (was rounded 62 / 79) and shows prices in 2 decimals for gold.
- README now matches the source tree (`src/shared/lib/` does not exist; widget count corrected).

### Changed (content, EN + VI)
- Glossary rewritten as the canonical source: operational definitions, XAU pip convention (1 pip = 0.10), session windows in UTC with DST, tick-volume note, and explicit "framework claim" labels.
- `strategies/breakout-retest`, `risk-management/scaling-into-a-zone`, `ict/killzones-sessions`, `price-action/bos`, `ict/ote`, `scalping-masterclass/indicator-confluence-system`, `gold-context/dxy-and-real-yields`: corrected per the corrections table in the PR description.
