import { useEffect, useMemo, useRef, useState } from 'react';
import type { GamePhase, PoseItem } from '../types/pose';
import { playSlotLock, playTick } from '../utils/sound';
import { PoseImage } from './PoseImage';

interface RouletteWheelProps {
  poses: PoseItem[]; // up to 8 poses shown on the wheel wedges
  winnerId: string | null;
  phase: GamePhase;
  soundEnabled: boolean;
  disabled?: boolean;
  onSpin: () => void;
  onSpinDone: () => void;
  onWedgeClick?: (index: number) => void;
}

const WHEEL_SIZE = 400;
const CENTER = 200;
const OUTER_RIM_R = 190;
const POCKET_OUTER_R = 174;
const POCKET_INNER_R = 54;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeWedge(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startDeg: number,
  endDeg: number
) {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p3 = polarToCartesian(cx, cy, rInner, endDeg);
  const p4 = polarToCartesian(cx, cy, rInner, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function RouletteWheel({
  poses,
  winnerId,
  phase,
  soundEnabled,
  disabled = false,
  onSpin,
  onSpinDone,
  onWedgeClick,
}: RouletteWheelProps) {
  const sliceCount = Math.max(1, poses.length);
  const sliceAngle = 360 / sliceCount;

  const winnerIndex = useMemo(() => {
    if (!winnerId) return -1;
    return poses.findIndex((p) => p.id === winnerId);
  }, [poses, winnerId]);

  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [ballRotation, setBallRotation] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  const rotationRef = useRef<number>(0);
  const ballRotationRef = useRef<number>(0);
  const lastSpinKeyRef = useRef<string>('');

  // Align wheel on reload when already in RESULTS phase
  useEffect(() => {
    if (phase === 'RESULTS' && !isAnimating && winnerIndex >= 0 && lastSpinKeyRef.current === '') {
      const targetCenter = winnerIndex * sliceAngle + sliceAngle / 2;
      const aligned = (360 - targetCenter) % 360;
      rotationRef.current = aligned;
      setWheelRotation(aligned);
      setBallRotation(0);
    }
  }, [phase, isAnimating, winnerIndex, sliceAngle]);

  // Trigger casino spin animation when entering SPINNING
  useEffect(() => {
    if (phase !== 'SPINNING' || winnerIndex < 0) return;

    const spinKey = `${poses.map((p) => p.id).join(',')}-${winnerIndex}-${Date.now()}`;
    lastSpinKeyRef.current = spinKey;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const targetCenter = winnerIndex * sliceAngle + sliceAngle / 2;
    const jitter = prefersReducedMotion ? 0 : (Math.random() - 0.5) * Math.min(14, sliceAngle * 0.35);
    const desiredMod = (360 - targetCenter + jitter + 360) % 360;

    const currentMod = ((rotationRef.current % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const fullSpins = prefersReducedMotion ? 0 : 5 * 360;
    const nextWheelRot = rotationRef.current + fullSpins + deltaMod;

    // Counter-rotating casino ball lands at 12 o'clock (0 deg mod 360)
    const currentBallMod = ((ballRotationRef.current % 360) + 360) % 360;
    const nextBallRot =
      ballRotationRef.current - (prefersReducedMotion ? 0 : 6 * 360) - currentBallMod;

    const durationMs = prefersReducedMotion ? 260 : 2350;

    setIsAnimating(true);

    // Double RAF ensures CSS transition triggers cleanly from current transform
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        rotationRef.current = nextWheelRot;
        ballRotationRef.current = nextBallRot;
        setWheelRotation(nextWheelRot);
        setBallRotation(nextBallRot);
      });
    });

    // Realistic decelerating casino peg ticks
    const tickTimers: number[] = [];
    if (!prefersReducedMotion) {
      const tickCount = 26;
      for (let i = 0; i < tickCount; i++) {
        // Ease-out spacing: rapid early ticks, slower final ticks
        const t = i / tickCount;
        const when = Math.round(Math.pow(t, 1.65) * (durationMs - 140));
        const timer = window.setTimeout(() => {
          playTick(soundEnabled, i % 6);
        }, when);
        tickTimers.push(timer);
      }
    }

    const doneTimer = window.setTimeout(() => {
      setIsAnimating(false);
      playSlotLock(soundEnabled, winnerIndex);
      onSpinDone();
    }, durationMs + 60);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      tickTimers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(doneTimer);
    };
  }, [phase, winnerIndex, poses, sliceAngle, soundEnabled, onSpinDone]);

  const showWinnerHighlight = phase === 'RESULTS' && !isAnimating && winnerIndex >= 0;

  return (
    <div className="relative w-full max-w-[340px] sm:max-w-[420px] aspect-square mx-auto select-none">
      {/* Top 12-o'clock Casino Pointer / Clapper */}
      <div
        className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-30 pointer-events-none drop-shadow-md"
        aria-hidden="true"
      >
        <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
          <path
            d="M17 31 L5 7 C4.2 5.4 5.4 3.5 7.2 3.5 H26.8 C28.6 3.5 29.8 5.4 29 7 Z"
            fill="#E5392B"
            stroke="#D4AF37"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="17" cy="9" r="3" fill="#FFFDF5" />
        </svg>
      </div>

      {/* Subtle Outer Shadow Ring */}
      <div className="w-full h-full rounded-full shadow-[0_20px_50px_-12px_rgba(18,19,22,0.45)] relative">
        {/* Rotating Wheel Rotor */}
        <div
          className="w-full h-full rounded-full relative will-change-transform"
          style={{
            transform: `rotate(${wheelRotation}deg)`,
            transition: isAnimating
              ? 'transform 2350ms cubic-bezier(0.12, 0.88, 0.16, 1)'
              : 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* SVG Casino Rim, Wedges & Brass Frets */}
          <svg
            viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
            className="w-full h-full block"
            aria-hidden="true"
          >
            {/* Outer Dark Mahogany / Obsidian Casino Bowl */}
            <circle cx={CENTER} cy={CENTER} r={198} fill="#141519" stroke="#D4AF37" strokeWidth="3" />
            <circle cx={CENTER} cy={CENTER} r={OUTER_RIM_R} fill="#1E2028" stroke="#8C6D1F" strokeWidth="1.5" />

            {/* Ball Track Groove */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={181}
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.1"
              strokeWidth="1.5"
            />

            {/* Casino Pocket Wedges */}
            {poses.map((pose, idx) => {
              const startDeg = idx * sliceAngle;
              const endDeg = (idx + 1) * sliceAngle;
              const isWinner = showWinnerHighlight && idx === winnerIndex;
              const isEven = idx % 2 === 0;
              const fillColor = isWinner
                ? '#D92D20'
                : isEven
                  ? '#991B1B'
                  : '#181A20';

              return (
                <g key={`${pose.id}-${idx}`}>
                  {sliceCount === 1 ? (
                    <circle
                      cx={CENTER}
                      cy={CENTER}
                      r={(POCKET_OUTER_R + POCKET_INNER_R) / 2}
                      fill="none"
                      stroke={fillColor}
                      strokeWidth={POCKET_OUTER_R - POCKET_INNER_R}
                    />
                  ) : (
                    <path
                      d={describeWedge(
                        CENTER,
                        CENTER,
                        POCKET_OUTER_R,
                        POCKET_INNER_R,
                        startDeg,
                        endDeg
                      )}
                      fill={fillColor}
                      stroke="#D4AF37"
                      strokeWidth={isWinner ? 2.8 : 1.5}
                    />
                  )}
                  {/* Outer pocket number arc label */}
                  {(() => {
                    const labelPos = polarToCartesian(
                      CENTER,
                      CENTER,
                      160,
                      startDeg + sliceAngle / 2
                    );
                    const angle = startDeg + sliceAngle / 2;
                    return (
                      <text
                        x={labelPos.x}
                        y={labelPos.y}
                        fill={isWinner ? '#FFFDF5' : '#E7D59C'}
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                        textAnchor="middle"
                        dominantBaseline="central"
                        transform={`rotate(${angle}, ${labelPos.x}, ${labelPos.y})`}
                      >
                        {idx + 1}
                      </text>
                    );
                  })()}
                </g>
              );
            })}

            {/* Gold Rim Studs / Brass Deflector Pegs */}
            {Array.from({ length: sliceCount * 2 }).map((_, idx) => {
              const deg = idx * (sliceAngle / 2);
              const pos = polarToCartesian(CENTER, CENTER, 189, deg);
              return (
                <circle
                  key={idx}
                  cx={pos.x}
                  cy={pos.y}
                  r={idx % 2 === 0 ? 3.2 : 2}
                  fill={idx % 2 === 0 ? '#F3D778' : '#A9872C'}
                />
              );
            })}

            {/* Inner Gold Ring around Hub */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={POCKET_INNER_R}
              fill="#141519"
              stroke="#D4AF37"
              strokeWidth="3"
            />
          </svg>

          {/* Pose Reference Medallions inside each Wedge */}
          {poses.map((pose, idx) => {
            const midAngle = idx * sliceAngle + sliceAngle / 2;
            const rad = ((midAngle - 90) * Math.PI) / 180;
            // Radius ~ 111 / 400 = 27.75% from center
            const leftPct = 50 + Math.cos(rad) * 28;
            const topPct = 50 + Math.sin(rad) * 28;
            const isWinner = showWinnerHighlight && idx === winnerIndex;

            return (
              <button
                key={`${pose.id}-thumb-${idx}`}
                type="button"
                disabled={phase === 'SPINNING' || !onWedgeClick}
                onClick={() => onWedgeClick?.(idx)}
                aria-label={`Wedge ${idx + 1}: ${pose.title}`}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  transform: `translate(-50%, -50%) rotate(${midAngle}deg)`,
                }}
                className={`absolute w-[18.5%] aspect-square rounded-full overflow-hidden border-2 transition-all cursor-pointer disabled:cursor-default ${
                  isWinner
                    ? 'border-[#FFFDF5] ring-3 ring-[#F3D778] scale-110 z-10 shadow-lg'
                    : 'border-[#D4AF37]/85 hover:scale-105'
                }`}
              >
                <PoseImage
                  src={pose.src}
                  alt={pose.title}
                  priority
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>

        {/* Counter-Orbiting Ivory Casino Ball */}
        <div
          className="absolute inset-0 pointer-events-none will-change-transform"
          style={{
            transform: `rotate(${ballRotation}deg)`,
            transition: isAnimating
              ? 'transform 2350ms cubic-bezier(0.14, 0.86, 0.2, 1)'
              : 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          aria-hidden="true"
        >
          <div
            className="absolute left-1/2 -translate-x-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-gradient-to-br from-white via-[#F5F2E8] to-[#BDB8A8] shadow-[0_2px_6px_rgba(0,0,0,0.65)] border border-white/80"
            style={{
              top: phase === 'SPINNING' ? '3.5%' : '5.2%',
              transition: 'top 500ms ease-out',
            }}
          />
        </div>

        {/* Center Hub SPIN Button */}
        <button
          type="button"
          disabled={disabled || phase === 'SPINNING'}
          onClick={onSpin}
          aria-label={
            phase === 'SPINNING'
              ? 'Wheel is spinning'
              : phase === 'RESULTS'
                ? 'Spin wheel again'
                : 'Spin the roulette wheel'
          }
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[26%] aspect-square rounded-full bg-gradient-to-b from-[#EE4638] to-[#C6281C] hover:from-[#F25446] hover:to-[#D42F22] active:scale-95 disabled:from-[#3B3E47] disabled:to-[#282A30] disabled:text-white/60 text-white border-[3px] border-[#E7C96B] shadow-[0_6px_20px_rgba(0,0,0,0.55),inset_0_2px_4px_rgba(255,255,255,0.3)] flex flex-col items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#E5392B]"
        >
          <span className="font-display text-base sm:text-xl font-bold tracking-wider uppercase leading-none">
            {phase === 'SPINNING' ? '…' : phase === 'RESULTS' ? 'Re-Spin' : 'Spin'}
          </span>
          {phase !== 'SPINNING' && (
            <span className="font-mono-num text-[10px] sm:text-[11px] text-white/85 mt-0.5 leading-none">
              {poses.length} poses
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
