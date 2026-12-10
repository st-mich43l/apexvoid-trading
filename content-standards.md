# Content, research and visualization standards

Hard requirements for every lesson in `src/features/kb/content/`. Automated checks (`tests/content.test.mjs`) cover part of this; they do not replace editorial review and cannot judge whether a discretionary interpretation is true.

## 1. Evidence categories

Every important claim belongs to one of these, and the reader must be able to tell which. Label it with `<Evidence kind="…">` where the distinction matters; do not badge every paragraph.

| Kind | Use for | Rule |
|---|---|---|
| `mechanics` | Order types, contract specifications, arithmetic, execution | State the assumption (contract size, currency) |
| `research` | Findings from a published study | Name the instruments, period and limits. Currency results do not validate a gold setup |
| `framework` | ICT, SMC, Wyckoff, Elliott, Fibonacci and similar | Present as the framework's interpretation. `<FrameworkClaim>` separates observation from claim |
| `convention` | ApexVoid thresholds, definitions and rules | Say it is a choice, and what would test it |

## 2. Sources

- Lessons cite only ids from `src/shared/research/sources.ts`, with `<Sources ids={[…]} />`.
- `checked: 'content'` means the page or abstract was read and supports the note. `checked: 'record'` means only the citation was confirmed: use it for attribution, never for a claim, figure or page number.
- No citations from memory, invented page numbers, prices, win rates or back-test figures.

## 3. Never claim

- that a stop guarantees a maximum loss;
- that a positive expectancy guarantees profit;
- that a wick proves manipulation, or that every gap fills;
- that one example shows how often something works.

## 4. Lesson content

A core lesson covers: plain definition, why it matters, origin, observable mechanics, identification rules, alternative readings, market-regime context, application, invalidation, annotated visuals, common mistakes, knowledge checks, references, related lessons and tools. No padding to reach a length.

## 5. Worked examples

At least six for a core technique: bullish, bearish, success or continuation, failure, ambiguous, and no-trade. For mathematics, adapt the set but keep failure, ambiguous and no-trade cases. Each states what was known beforehand, what is observable, the reading applied, what invalidates it and what happened next in the illustration. Use synthetic data, labeled as such, unless the source and redistribution rights of historical data are established.

## 6. Visuals

- Coordinates come from prices (`RiskGeometry`, `AnnotatedChart`).
- Mark each as historical, synthetic or schematic.
- Meaning must not depend on color alone: add labels and line styles. Semantic colors: bull `#3B82F6`, bear `#F97316`, EMA 200 `#EF4444`, warning `#F59E0B`, ok `#22C55E`.
- Legible at 320 px, light and dark, with no clipped labels.

## 7. English and Vietnamese

Both change together, with the same numbers, formulas, evidence labels, diagrams, quizzes, source ids and conclusions. Numbers use the calculators' format in both languages (`2,340.50`, `$10,000`). Keep BOS, CHoCH, FVG, iFVG, ATR and liquidity, and explain them in natural Vietnamese. Interactive widgets must follow the language switch.

## 8. Quizzes

Test identification, comparison, arithmetic, failure or no-trade decisions, never a guess at future direction. Explain every wrong option. `<Quiz>` allows retry.

## 9. Review status

`content-audit/inventory.json` records every lesson pair. A lesson is `reviewed` only when its English and Vietnamese files were both read and corrected against this document. After editing it, run `node scripts/audit-matrix.mjs`.
