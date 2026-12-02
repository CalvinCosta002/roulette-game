import { useMemo } from 'react';
import {
  Check,
  Maximize2,
  RefreshCw,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GamePhase, PoseItem, RoundPick } from '../types/pose';
import { SPIN_PICK_COUNT, TOTAL_ROUNDS } from '../types/pose';
import { PoseImage } from './PoseImage';
import { RouletteWheel } from './RouletteWheel';

interface SpinnerStageProps {
  round: number;
  phase: GamePhase;
  remainingPool: PoseItem[];
  spinPoses: PoseItem[];
  wheelWinnerId: string | null;
  history: RoundPick[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSpin: () => void;
  onSpinAnimationDone: () => void;
  onPickPose: (poseId: string) => void;
  onOpenFullscreen: (poses: PoseItem[], index: number, allowPick: boolean) => void;
  onOpenPool: () => void;
  onResetGame: () => void;
}

export function SpinnerStage({
  round,
  phase,
  remainingPool,
  spinPoses,
  wheelWinnerId,
  history,
  soundEnabled,
  onToggleSound,
  onSpin,
  onSpinAnimationDone,
  onPickPose,
  onOpenFullscreen,
  onOpenPool,
  onResetGame,
}: SpinnerStageProps) {
  const completedCount = history.length;

  // On IDLE, show up to 8 poses from remainingPool on the wheel wedges
  const wheelPoses = useMemo(() => {
    if (spinPoses.length > 0 && (phase === 'SPINNING' || phase === 'RESULTS')) {
      return spinPoses;
    }
    return remainingPool.slice(0, SPIN_PICK_COUNT);
  }, [spinPoses, phase, remainingPool]);

  const winnerIndex = useMemo(() => {
    if (!wheelWinnerId) return -1;
    return wheelPoses.findIndex((p) => p.id === wheelWinnerId);
  }, [wheelPoses, wheelWinnerId]);

  const winnerPose = winnerIndex >= 0 ? wheelPoses[winnerIndex] : null;

  return (
    <div className="space-y-6">
      {/* Unboxed Editorial Round Tracker & Sound Control */}
      <section aria-label="Round tracker" className="border-b border-[#E2E2DC] pb-4">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#121316]">
                {phase === 'COMPLETE'
                  ? 'Media Day Shoot Complete'
                  : `Round ${round} of ${TOTAL_ROUNDS}`}
              </span>
              <span className="text-sm text-[#62656E] font-mono-num">
                · {remainingPool.length} {remainingPool.length === 1 ? 'pose' : 'poses'} left in pool
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#52555E] hover:text-[#121316] hover:bg-[#ECECE8] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E5392B]"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#121316]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#8B8E96]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>
        </div>

        {/* 8-Round Progress Track */}
        <div
          className="mt-3 grid grid-cols-8 gap-1.5"
          role="progressbar"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={TOTAL_ROUNDS}
        >
          {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => {
            const roundNum = idx + 1;
            const isDone = idx < completedCount;
            const isCurrent = phase !== 'COMPLETE' && roundNum === round;
            return (
              <div key={roundNum} className="flex flex-col gap-1">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    isDone ? 'bg-[#108A4F]' : isCurrent ? 'bg-[#E5392B]' : 'bg-[#DCDCD4]'
                  }`}
                />
                <span
                  className={`font-mono-num text-[11px] leading-none text-center ${
                    isDone
                      ? 'text-[#108A4F] font-semibold'
                      : isCurrent
                        ? 'text-[#E5392B] font-semibold'
                        : 'text-[#8B8E96]'
                  }`}
                >
                  {roundNum}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ACTIVE CASINO ROULETTE STAGE (IDLE, SPINNING, RESULTS) */}
      {phase !== 'COMPLETE' && (
        <>
          {remainingPool.length === 0 && phase === 'IDLE' ? (
            <section className="bg-white rounded-3xl border border-[#E2E2DC] p-6 sm:p-10 text-center space-y-4">
              <h1 className="font-display text-2xl font-bold text-[#121316]">
                No unused poses remaining
              </h1>
              <p className="text-sm text-[#62656E] max-w-md mx-auto">
                Every pose in the active pool has already been picked. Add more poses in Pool or
                reset the game to start fresh.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenPool}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#121316] text-white text-sm font-semibold hover:bg-[#2A2C32] cursor-pointer"
                >
                  Manage Pool
                </button>
                <button
                  type="button"
                  onClick={onResetGame}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white border border-[#DCDCD4] text-sm font-semibold text-[#121316] hover:bg-[#ECECE8] cursor-pointer"
                >
                  Reset Game
                </button>
              </div>
            </section>
          ) : (
            <section className="bg-white rounded-3xl border border-[#E2E2DC] p-5 sm:p-8 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left / Top: Circular Casino Roulette Wheel */}
                <div className="lg:col-span-6 flex flex-col items-center justify-center py-2">
                  <RouletteWheel
                    poses={wheelPoses}
                    winnerId={wheelWinnerId}
                    phase={phase}
                    soundEnabled={soundEnabled}
                    disabled={remainingPool.length === 0}
                    onSpin={onSpin}
                    onSpinDone={onSpinAnimationDone}
                    onWedgeClick={
                      phase === 'RESULTS'
                        ? (idx) => onOpenFullscreen(wheelPoses, idx, true)
                        : undefined
                    }
                  />
                </div>

                {/* Right / Bottom: Casino Selection Readout & Action Panel */}
                <div className="lg:col-span-6 space-y-5">
                  {phase === 'IDLE' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-[#62656E]">
                          Player {round} turn · Zero repeats
                        </p>
                        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#121316] text-balance">
                          Tap Spin to roll the roulette wheel.
                        </h1>
                        <p className="text-sm sm:text-base text-[#52555E] leading-relaxed">
                          Each spin loads{' '}
                          <span className="font-mono-num font-semibold text-[#121316]">
                            {Math.min(SPIN_PICK_COUNT, remainingPool.length)}
                          </span>{' '}
                          random poses onto the wheel and lands on a winning pose—or you can pick
                          any of the 8 slices below.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={onSpin}
                          className="w-full sm:w-auto min-h-[52px] px-7 py-3.5 rounded-2xl bg-[#E5392B] hover:bg-[#CC2E21] active:scale-[0.98] text-white font-display text-base sm:text-lg font-bold tracking-tight inline-flex items-center justify-center gap-2.5 shadow-lg shadow-[#E5392B]/20 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5392B]"
                        >
                          <span>Spin Roulette Wheel</span>
                        </button>
                      </div>

                      {remainingPool.length < SPIN_PICK_COUNT && (
                        <p className="text-xs text-[#9A4315]">
                          Only {remainingPool.length} poses remain in the pool.{' '}
                          <button
                            type="button"
                            onClick={onOpenPool}
                            className="underline font-semibold hover:text-[#121316] cursor-pointer"
                          >
                            Add more in Pool
                          </button>
                        </p>
                      )}
                    </div>
                  )}

                  {phase === 'SPINNING' && (
                    <div className="space-y-3 py-4 text-center lg:text-left" aria-live="polite">
                      <p className="font-mono-num text-xs font-semibold tracking-wide text-[#E5392B] uppercase">
                        Wheel in motion
                      </p>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#121316]">
                        Spinning {wheelPoses.length} poses for Round {round}…
                      </h2>
                      <p className="text-sm text-[#62656E]">
                        Wait for the ball to settle under the top pointer.
                      </p>
                    </div>
                  )}

                  {phase === 'RESULTS' && winnerPose && (
                    <div className="space-y-4" aria-live="polite">
                      <div className="space-y-1">
                        <p className="font-mono-num text-xs font-semibold text-[#E5392B]">
                          Wheel landed on pocket #{winnerIndex + 1}
                        </p>
                        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#121316] text-balance">
                          {winnerPose.title}
                        </h2>
                        <p className="text-sm text-[#62656E]">{winnerPose.cue}</p>
                      </div>

                      {/* Spotlight Preview Card of the Casino Winner */}
                      <div className="flex items-stretch gap-4 p-3 rounded-2xl bg-[#F7F7F5] border border-[#E2E2DC]">
                        <button
                          type="button"
                          onClick={() => onOpenFullscreen(wheelPoses, winnerIndex, true)}
                          className="relative w-24 sm:w-28 aspect-[3/4] rounded-xl overflow-hidden bg-[#EAEAE4] shrink-0 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#E5392B]"
                          aria-label={`View ${winnerPose.title} full screen`}
                        >
                          <PoseImage
                            src={winnerPose.src}
                            alt={winnerPose.title}
                            priority
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                          <span
                            className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center"
                            aria-hidden="true"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </span>
                        </button>

                        <div className="flex-1 flex flex-col justify-between gap-2.5 min-w-0">
                          <div className="text-xs text-[#52555E] leading-relaxed">
                            Accept this wheel pick to lock Round {round} and remove it from the
                            pool, or inspect all {wheelPoses.length} slices below.
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2">
                            <button
                              type="button"
                              onClick={() => onPickPose(winnerPose.id)}
                              className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#E5392B] hover:bg-[#CC2E21] active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all focus-visible:outline-2 focus-visible:outline-[#E5392B]"
                            >
                              <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                              <span>Pick This Pose</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onOpenFullscreen(wheelPoses, winnerIndex, true)}
                              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white border border-[#DCDCD4] hover:bg-[#ECECE8] text-sm font-semibold text-[#121316] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <Maximize2 className="w-4 h-4" aria-hidden="true" />
                              <span>Full Screen</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-xs text-[#62656E]">
                          Want another spin? Re-spinning keeps all {wheelPoses.length} poses in the pool.
                        </span>
                        <button
                          type="button"
                          onClick={onSpin}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DCDCD4] hover:bg-[#ECECE8] text-xs font-semibold text-[#121316] cursor-pointer whitespace-nowrap"
                        >
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Re-spin Wheel</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* 8 CHOSEN POSES GRID ON RESULTS */}
          {phase === 'RESULTS' && wheelPoses.length > 0 && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#121316]">
                  All {wheelPoses.length} poses on this spin
                </h3>
                <span className="text-xs text-[#62656E]">
                  Tap any image to swipe full-screen · Pocket #{winnerIndex + 1} was selected by the wheel
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {wheelPoses.map((pose, slotIdx) => {
                  const isWinner = slotIdx === winnerIndex;
                  return (
                    <article
                      key={`${pose.id}-${slotIdx}`}
                      className={`group bg-white rounded-2xl overflow-hidden flex flex-col transition-all ${
                        isWinner
                          ? 'border-2 border-[#E5392B] shadow-md'
                          : 'border border-[#E2E2DC] shadow-xs'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenFullscreen(wheelPoses, slotIdx, true)}
                        className="relative aspect-[3/4] w-full bg-[#EAEAE4] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#E5392B]"
                        aria-label={`View ${pose.title} full screen`}
                      >
                        <PoseImage
                          src={pose.src}
                          alt={pose.title}
                          priority
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        />

                        <span
                          className={`font-mono-num absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[11px] font-semibold backdrop-blur-xs ${
                            isWinner
                              ? 'bg-[#E5392B] text-white'
                              : 'bg-black/65 text-white'
                          }`}
                        >
                          {isWinner ? `#${slotIdx + 1} · Wheel Pick` : `#${slotIdx + 1}`}
                        </span>

                        <span
                          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center backdrop-blur-xs opacity-90 group-hover:opacity-100 transition-opacity"
                          aria-hidden="true"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </span>
                      </button>

                      <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
                        <div>
                          <h4 className="font-display text-sm sm:text-base font-bold text-[#121316] leading-snug line-clamp-1">
                            {pose.title}
                          </h4>
                          <p className="text-xs text-[#62656E] line-clamp-1 mt-0.5">{pose.cue}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onPickPose(pose.id)}
                          className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5392B] ${
                            isWinner
                              ? 'bg-[#E5392B] hover:bg-[#CC2E21] text-white'
                              : 'bg-[#121316] hover:bg-[#E5392B] text-white'
                          }`}
                        >
                          <Check className="w-4 h-4 stroke-[2.3]" aria-hidden="true" />
                          <span>Pick Pose</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      {/* COMPLETE STATE: All 8 Rounds Finished */}
      {phase === 'COMPLETE' && (
        <section className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#E2E2DC] p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-[#108A4F] flex items-center gap-1.5">
                <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                <span>8 of 8 poses picked · Zero repeats</span>
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#121316] text-balance">
                That’s a wrap on all 8 rounds.
              </h1>
              <p className="text-sm text-[#62656E]">
                Tap any pose below to pull it up full-screen on set, or start a fresh 8-round session.
              </p>
            </div>

            <button
              type="button"
              onClick={onResetGame}
              className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#E5392B] hover:bg-[#CC2E21] active:scale-[0.98] text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 shadow-md shadow-[#E5392B]/20 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5392B]"
            >
              <RotateCcw className="w-4 h-4 stroke-[2.4]" aria-hidden="true" />
              <span>Start New Game</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {history.map((item, idx) => {
              const historyAsPoses: PoseItem[] = history.map((h) => ({
                id: h.poseId,
                title: h.poseTitle,
                cue: h.poseCue,
                category: 'Portrait',
                src: h.poseSrc,
              }));

              return (
                <button
                  key={`${item.round}-${item.poseId}`}
                  type="button"
                  onClick={() => onOpenFullscreen(historyAsPoses, idx, false)}
                  className="group bg-white rounded-2xl border border-[#E2E2DC] overflow-hidden text-left shadow-xs hover:border-[#121316]/30 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E5392B]"
                >
                  <div className="relative aspect-[3/4] w-full bg-[#EAEAE4] overflow-hidden">
                    <PoseImage
                      src={item.poseSrc}
                      alt={item.poseTitle}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <span className="font-mono-num absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/70 text-white text-[11px] font-semibold">
                      Round {item.round}
                    </span>
                  </div>
                  <div className="p-3">
                    <h3 className="font-display text-sm font-bold text-[#121316] truncate">
                      {item.poseTitle}
                    </h3>
                    <p className="text-xs text-[#62656E] truncate mt-0.5">{item.poseCue}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
