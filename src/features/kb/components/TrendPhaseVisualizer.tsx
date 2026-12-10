import { useState } from 'react';

type Phase = 'accumulation' | 'public' | 'distribution' | 'panic';

interface PhaseData {
  id: Phase;
  title: string;
  description: string;
  participants: string;
  volume: string;
  news: string;
  color: string;
  priceClass: string;
}

const phases: Record<Phase, PhaseData> = {
  accumulation: {
    id: 'accumulation',
    title: 'Phase 1: Accumulation',
    description: 'The market has been beaten down and sentiment is poor. In the later Wyckoff/SMC retelling, "smart money" (a framework claim, not observable from public data) quietly buys at discount prices. What you can observe is a base: price stops making lower lows and ranges.',
    participants: 'Framework claim: "smart money" buying',
    volume: 'Tradition: quiet, rising on up moves. On spot gold use displacement, not tick volume.',
    news: 'Typically described as negative.',
    color: 'bg-accent',
    priceClass: 'border-b-4 border-accent w-1/4 h-12 flex items-end justify-center pb-2 relative top-[80px]'
  },
  public: {
    id: 'public',
    title: 'Phase 2: Public Participation',
    description: 'The asset trends upward and trend-followers join. Observable shape: higher highs and higher lows with close-based breaks of structure (BOS).',
    participants: 'Trend-followers, then a wider public (as described)',
    volume: 'Tradition: expanding on up moves.',
    news: 'Typically described as improving.',
    color: 'bg-ok',
    priceClass: 'border-b-4 border-ok w-1/4 h-32 flex items-start pt-2 justify-center relative -rotate-12 top-[30px]'
  },
  distribution: {
    id: 'distribution',
    title: 'Phase 3: Distribution',
    description: 'The asset has advanced a long way and sentiment is euphoric. In the later retelling, "smart money" sells into that demand (a framework claim). Observable shape: a late range or exhaustion where new highs stop holding.',
    participants: 'Framework claim: "smart money" selling to late buyers',
    volume: 'Tradition: high but erratic, heavier on down moves.',
    news: 'Typically described as euphoric.',
    color: 'bg-warn',
    priceClass: 'border-t-4 border-warn w-1/4 h-12 flex items-start pt-2 justify-center relative -top-[20px]'
  },
  panic: {
    id: 'panic',
    title: 'After Phase 3: Markdown (illustrative, not a Dow phase)',
    description: 'The market turns down. Observable shape: lower highs and lower lows with a close-based CHoCH then BOS to the downside. Descriptions of who is selling are retelling, not data.',
    participants: 'Not observable from price data',
    volume: 'Tradition: heavy on down moves.',
    news: 'Typically described as fearful.',
    color: 'bg-bear',
    priceClass: 'border-t-4 border-bear w-1/4 h-32 flex items-end pb-2 justify-center relative rotate-[25deg] top-[35px]'
  }
};

export function TrendPhaseVisualizer() {
  const [active, setActive] = useState<Phase>('accumulation');
  const p = phases[active];

  return (
    <div className="bg-bg-elevated border border-border rounded-lg p-6 my-8 overflow-hidden">
      <h3 className="text-xl font-bold text-text mb-2 mt-0">Market Phases (Dow tradition, with later retelling)</h3>
      <p className="text-text-muted mb-6 text-sm">Select a phase to see how the tradition describes it and what shape you can actually observe. Participant labels are framework claims.</p>
      
      {/* Abstract Price Chart Representation */}
      <div role="group" aria-label="Select a market phase" className="relative h-48 bg-bg-base border border-border rounded-md mb-8 flex items-center px-4 overflow-hidden">
        {/* Grid lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        <div className="w-full flex justify-between items-center z-10 relative">
          {(Object.keys(phases) as Phase[]).map((key) => {
            const isSelected = active === key;
            return (
              <button 
                key={key}
                onClick={() => setActive(key)}
                aria-pressed={isSelected}
                className={`transition-all duration-300 font-bold text-sm tracking-wide ${phases[key].priceClass} ${isSelected ? 'opacity-100 text-text drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]' : 'opacity-40 hover:opacity-70 text-text-muted'}`}
              >
                {key === 'panic' ? 'MARKDOWN' : key.toUpperCase()}
              </button>
            )
          })}
        </div>
      </div>

      {/* Info Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" role="status" aria-live="polite">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-3 h-3 rounded-full ${p.color}`}></div>
            <h4 className="m-0 text-lg text-text">{p.title}</h4>
          </div>
          <p className="text-text-muted leading-relaxed m-0 text-sm">{p.description}</p>
        </div>
        
        <div className="bg-bg-base rounded-md p-4 border border-border text-sm flex flex-col justify-center gap-3">
          <div>
            <span className="text-text-muted text-xs uppercase font-bold block mb-1">Participants (as described)</span>
            <span className="text-text font-medium">{p.participants}</span>
          </div>
          <div>
            <span className="text-text-muted text-xs uppercase font-bold block mb-1">Volume (tradition)</span>
            <span className="text-text font-medium">{p.volume}</span>
          </div>
          <div>
            <span className="text-text-muted text-xs uppercase font-bold block mb-1">Sentiment (as described)</span>
            <span className="text-text font-medium italic">{p.news}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
