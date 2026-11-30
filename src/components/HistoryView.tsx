import { Check } from 'lucide-react';
import type { PoseItem, RoundPick } from '../types/pose';
import { TOTAL_ROUNDS } from '../types/pose';
import { PoseImage } from './PoseImage';

interface HistoryViewProps {
  history: RoundPick[];
  currentRound: number;
  isComplete: boolean;
  onOpenFullscreen: (poses: PoseItem[], index: number) => void;
  onGoToSpinner: () => void;
}

export function HistoryView({
  history,
  currentRound,
  isComplete,
  onOpenFullscreen,
  onGoToSpinner,
}: HistoryViewProps) {
  const historyAsPoses: PoseItem[] = history.map((h) => ({
    id: h.poseId,
    title: h.poseTitle,
    cue: h.poseCue,
    category: 'Portrait',
    src: h.poseSrc,
  }));

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E2DC] pb-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#121316]">
            Round Picks
          </h1>
          <p className="text-sm text-[#62656E]">
            <span className="font-mono-num font-semibold text-[#121316]">
              {history.length} of {TOTAL_ROUNDS}
            </span>{' '}
            rounds locked · Picked poses are removed from the pool automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToSpinner}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#121316] hover:bg-[#2A2C32] text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          Back to Spinner
        </button>
      </section>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => {
          const roundNumber = idx + 1;
          const pick = history.find((h) => h.round === roundNumber);
          const isCurrent = !isComplete && roundNumber === currentRound;

          if (pick) {
            const pickIndex = history.findIndex((h) => h.round === roundNumber);
            return (
              <button
                key={roundNumber}
                type="button"
                onClick={() => onOpenFullscreen(historyAsPoses, Math.max(0, pickIndex))}
                className="group bg-white rounded-2xl border border-[#E2E2DC] overflow-hidden text-left shadow-xs hover:border-[#121316]/35 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E5392B]"
              >
                <div className="relative aspect-[3/4] bg-[#EAEAE4] overflow-hidden">
                  <PoseImage
                    src={pick.poseSrc}
                    alt={pick.poseTitle}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                  />
                  <span className="font-mono-num absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#108A4F] text-white text-[11px] font-semibold inline-flex items-center gap-1">
                    <Check className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />
                    Round {roundNumber}
                  </span>
                </div>
                <div className="p-3">
                  <h2 className="font-display text-sm font-bold text-[#121316] truncate">
                    {pick.poseTitle}
                  </h2>
                  <p className="text-xs text-[#62656E] truncate mt-0.5">{pick.poseCue}</p>
                </div>
              </button>
            );
          }

          return (
            <div
              key={roundNumber}
              className={`aspect-[3/4] rounded-2xl border border-dashed flex flex-col items-center justify-center p-4 text-center ${
                isCurrent
                  ? 'border-[#E5392B] bg-[#FFF8F7]'
                  : 'border-[#D4D4CC] bg-[#F1F1EC]'
              }`}
            >
              <span
                className={`font-mono-num text-xs font-semibold ${
                  isCurrent ? 'text-[#E5392B]' : 'text-[#8B8E96]'
                }`}
              >
                Round {roundNumber}
              </span>
              <span className="text-xs text-[#62656E] mt-1">
                {isCurrent ? 'Up next' : 'Waiting'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
