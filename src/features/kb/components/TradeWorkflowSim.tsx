import { useState } from 'react';

type Step = 'bias' | 'poi' | 'entry';

interface WorkflowState {
  currentStep: Step;
  score: number;
  message: string;
}

export function TradeWorkflowSim() {
  const [state, setState] = useState<WorkflowState>({
    currentStep: 'bias',
    score: 0,
    message: ''
  });

  const handleSelection = (timeframe: string, expectedStep: Step, correctTf: string, explanation: string) => {
    if (timeframe === correctTf) {
      setState(prev => ({
        currentStep: expectedStep === 'bias' ? 'poi' : expectedStep === 'poi' ? 'entry' : 'bias',
        score: prev.score + (prev.currentStep === 'bias' && expectedStep === 'bias' ? 0 : 1),
        message: `✅ Correct! ${explanation}`
      }));
      
      if (expectedStep === 'entry') {
        setState({
          currentStep: 'bias',
          score: 0,
          message: `🎉 Workflow Complete! ${explanation} Returning to Bias step.`
        });
      }
    } else {
      setState(prev => ({
        ...prev,
        message: `❌ Incorrect timeframe for ${expectedStep.toUpperCase()}. ${explanation}`
      }));
    }
  };

  return (
    <div className="bg-bg-elevated border border-border rounded-lg p-6 my-8">
      <h3 className="text-xl font-bold text-text mb-2 mt-0">Top-Down Analysis Simulator</h3>
      <p className="text-text-muted mb-6 text-sm">Select the timeframe role for each step of the KB's top-down workflow (D1/H4 bias, H1/M15 setup, M5 trigger, M1 execution).</p>
      
      <div className="flex flex-col gap-6">
        
        {/* Progress Tracker */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className={`flex flex-col items-center flex-1 ${state.currentStep === 'bias' ? 'text-accent' : 'text-text-muted'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-1 ${state.currentStep === 'bias' ? 'bg-accent text-bg-base' : 'bg-bg-base border border-border'}`}>1</div>
            <span className="text-xs uppercase tracking-wider font-semibold">Bias (HTF)</span>
          </div>
          <div className="w-8 h-px bg-border"></div>
          <div className={`flex flex-col items-center flex-1 ${state.currentStep === 'poi' ? 'text-accent' : 'text-text-muted'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-1 ${state.currentStep === 'poi' ? 'bg-accent text-bg-base' : 'bg-bg-base border border-border'}`}>2</div>
            <span className="text-xs uppercase tracking-wider font-semibold">POI (ITF)</span>
          </div>
          <div className="w-8 h-px bg-border"></div>
          <div className={`flex flex-col items-center flex-1 ${state.currentStep === 'entry' ? 'text-accent' : 'text-text-muted'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-1 ${state.currentStep === 'entry' ? 'bg-accent text-bg-base' : 'bg-bg-base border border-border'}`}>3</div>
            <span className="text-xs uppercase tracking-wider font-semibold">Entry (LTF)</span>
          </div>
        </div>

        {/* Challenge Area */}
        <div className="bg-bg-base p-6 rounded-md border border-border text-center min-h-[180px] flex flex-col justify-center">
          {state.currentStep === 'bias' && (
            <>
              <h4 className="text-lg text-text mb-4 mt-0">Step 1: Determine Directional Bias</h4>
              <p className="text-text-muted text-sm mb-6">Which timeframe should you use to determine the directional bias and the next major liquidity pool?</p>
              <div className="flex flex-wrap gap-3 justify-center">
                <button type="button" onClick={() => handleSelection('1m', 'bias', 'Daily', 'M1 is too noisy to set bias; it is for execution only.')} className="px-4 py-2 bg-bg-elevated border border-border rounded-md hover:border-accent hover:text-accent transition-colors">1 Minute</button>
                <button type="button" onClick={() => handleSelection('1H', 'bias', 'Daily', 'H1 is for locating zones, not for setting bias.')} className="px-4 py-2 bg-bg-elevated border border-border rounded-md hover:border-accent hover:text-accent transition-colors">1 Hour</button>
                <button type="button" onClick={() => handleSelection('Daily', 'bias', 'Daily', 'In the KB method, D1 and H4 set the directional bias.')} className="px-4 py-2 bg-bg-elevated border border-border rounded-md hover:border-accent hover:text-accent transition-colors">Daily / 4H</button>
              </div>
            </>
          )}

          {state.currentStep === 'poi' && (
            <>
              <h4 className="text-lg text-text mb-4 mt-0">Step 2: Locate Point of Interest (POI)</h4>
              <p className="text-text-muted text-sm mb-6">You are bullish on the Daily chart. Which timeframe should you use to find the specific zone (for example an order block or FVG) you want to trade from?</p>
              <div className="flex flex-wrap gap-3 justify-center">
                <button type="button" onClick={() => handleSelection('5m', 'poi', '1H', 'M5 confirms reactions. A zone found only on M5 has no HTF backing.')} className="px-4 py-2 bg-bg-elevated border border-border rounded-md hover:border-accent hover:text-accent transition-colors">5 Minute</button>
                <button type="button" onClick={() => handleSelection('1H', 'poi', '1H', 'H1 (or M15) is where the KB looks for zones that align with the D1/H4 bias.')} className="px-4 py-2 bg-bg-elevated border border-border rounded-md hover:border-accent hover:text-accent transition-colors">1 Hour / 15m</button>
                <button type="button" onClick={() => handleSelection('Weekly', 'poi', '1H', 'Weekly is too large for intraday zones.')} className="px-4 py-2 bg-bg-elevated border border-border rounded-md hover:border-accent hover:text-accent transition-colors">Weekly</button>
              </div>
            </>
          )}

          {state.currentStep === 'entry' && (
            <>
              <h4 className="text-lg text-text mb-4 mt-0">Step 3: Execute the Entry</h4>
              <p className="text-text-muted text-sm mb-6">Price has entered your H1 bullish zone during the London session. Which timeframe do you drop to once the M5 reaction (sweep, then CHoCH) has been confirmed?</p>
              <div className="flex flex-wrap gap-3 justify-center">
                <button type="button" onClick={() => handleSelection('1m', 'entry', '1m', 'M5 confirms the reaction and M1 is used only to execute. The stop still comes from structure plus an ATR buffer, not from the M1 chart.')} className="px-4 py-2 bg-bg-elevated border border-border rounded-md hover:border-accent hover:text-accent transition-colors">1m / 5m</button>
                <button type="button" onClick={() => handleSelection('4H', 'entry', '1m', 'H4 is a bias timeframe. Executing on it would need a stop far too wide for most targets.')} className="px-4 py-2 bg-bg-elevated border border-border rounded-md hover:border-accent hover:text-accent transition-colors">4 Hour</button>
                <button type="button" onClick={() => handleSelection('Tick', 'entry', '1m', 'Tick charts are generally too noisy and erratic for structured entries.')} className="px-4 py-2 bg-bg-elevated border border-border rounded-md hover:border-accent hover:text-accent transition-colors">Tick Chart</button>
              </div>
            </>
          )}
        </div>
        
        {/* Feedback Message */}
        {state.message && (
          <div role="status" aria-live="polite" className={`p-4 rounded-md text-sm border font-medium ${state.message.includes('❌') ? 'bg-bear/10 border-bear/30 text-bear' : 'bg-ok/10 border-ok/30 text-ok'}`}>
            {state.message}
          </div>
        )}
      </div>
    </div>
  );
}
