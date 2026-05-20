"use client";
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { Dices, Loader2 } from 'lucide-react';

interface SlotMachineProps {
  onSpin: () => Promise<string>;
  spinning: boolean;
  setSpinning: (v: boolean) => void;
  result: string;
}

const SYMBOLS = ['0','1','2','3','4','5','6','7','8','9','A','B','C','D','E','F'];
const CELL_HEIGHT = 72;
const VISIBLE_CELLS = 3;
const REEL_COUNT = 5;

function buildReelData(): string[] {
  // Create a long strip of random symbols for visual spin effect
  const data: string[] = [];
  for (let i = 0; i < 200; i++) {
    data.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
  }
  return data;
}

function buildDeterministicReelData(): string[][] {
  // Deterministic data for SSR — avoids hydration mismatch
  return Array.from({ length: REEL_COUNT }, () =>
    Array.from({ length: 200 }, (_, i) => SYMBOLS[i % SYMBOLS.length])
  );
}

export default function SlotMachine({ onSpin, spinning, setSpinning, result }: SlotMachineProps) {
  const reelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leverRef = useRef<HTMLDivElement>(null);
  const [leverPulled, setLeverPulled] = useState(false);
  const [reelData, setReelData] = useState<string[][]>(buildDeterministicReelData);
  const [displayValues, setDisplayValues] = useState<string[]>(Array(REEL_COUNT).fill('?'));
  const [landed, setLanded] = useState(false);
  const machineRef = useRef<HTMLDivElement>(null);

  // Generate random reel data on client only to prevent hydration mismatch
  useEffect(() => {
    setReelData(Array.from({ length: REEL_COUNT }, () => buildReelData()));
  }, []);

  const pullLever = useCallback(async () => {
    if (spinning) return;
    setLanded(false);
    setSpinning(true);
    setLeverPulled(true);

    // Lever pull animation
    if (leverRef.current) {
      gsap.to(leverRef.current, {
        top: 132,
        duration: 0.15,
        ease: 'power2.in',
        onComplete: () => {
          gsap.to(leverRef.current, {
            top: 0,
            duration: 0.5,
            ease: 'back.out(1.7)',
          });
        }
      });
    }

    // Start spinning all reels visually
    reelRefs.current.forEach((reel) => {
      if (reel) {
        reel.classList.add('spinning');
      }
    });

    // Call the API to get real random values
    try {
      const value = await onSpin();
      const chars = value.split('').slice(0, REEL_COUNT);
      while (chars.length < REEL_COUNT) chars.push('0');

      // Stop each reel with staggered timing
      for (let i = 0; i < REEL_COUNT; i++) {
        await new Promise<void>((resolve) => {
          setTimeout(() => {
            const reel = reelRefs.current[i];
            if (reel) {
              reel.classList.remove('spinning');

              // Find index of the target symbol in our reel data and animate to it
              const targetSymbol = chars[i].toUpperCase();
              const targetIndex = reelData[i].findIndex((s, idx) => idx > 50 && s === targetSymbol) || 60;

              // Calculate final position to center the target in the viewport
              const finalY = -(targetIndex * CELL_HEIGHT) + CELL_HEIGHT; // offset to center row

              gsap.fromTo(reel,
                { y: -(50 * CELL_HEIGHT) },
                {
                  y: finalY,
                  duration: 0.8,
                  ease: 'back.out(1.2)',
                  onComplete: () => {
                    setDisplayValues(prev => {
                      const next = [...prev];
                      next[i] = targetSymbol;
                      return next;
                    });
                    resolve();
                  }
                }
              );
            } else {
              resolve();
            }
          }, 300 + (i * 400)); // Stagger each reel stop
        });
      }

      // All reels landed
      setLanded(true);
      setSpinning(false);
      setLeverPulled(false);

      // Flash effect on land
      if (machineRef.current) {
        gsap.fromTo(machineRef.current,
          { boxShadow: '0 0 60px rgba(0,229,255,0.05)' },
          {
            boxShadow: '0 0 80px rgba(0,229,255,0.2), 0 0 120px rgba(0,229,255,0.1)',
            duration: 0.3,
            yoyo: true,
            repeat: 2,
            ease: 'power2.inOut'
          }
        );
      }
    } catch {
      setSpinning(false);
      setLeverPulled(false);
      reelRefs.current.forEach(reel => {
        if (reel) reel.classList.remove('spinning');
      });
    }
  }, [spinning, onSpin, setSpinning, reelData]);

  return (
    <div className="slot-machine" ref={machineRef}>
      {/* Top decorative bar */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/20">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xs font-semibold tracking-[0.15em] uppercase text-cyan-300/80">EntropyX Quantum Slots</span>
          <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
        </div>
      </div>

      {/* Main reel area + lever */}
      <div className="flex items-center gap-6 justify-center">
        {/* Reels */}
        <div className="flex gap-3">
          {Array.from({ length: REEL_COUNT }).map((_, i) => (
            <div key={i} className="reel-window" style={{ width: 72, height: CELL_HEIGHT * VISIBLE_CELLS }}>
              <div className="payline" />
              <div
                ref={(el) => { reelRefs.current[i] = el; }}
                className="reel-strip"
              >
                {reelData[i].map((symbol, j) => (
                  <div
                    key={j}
                    className={`reel-cell ${landed && displayValues[i] === symbol && j > 50 ? 'landed' : ''}`}
                  >
                    {symbol}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Lever */}
        <div
          className="lever-container"
          onClick={pullLever}
          title="Pull the lever!"
        >
          <div className="text-[0.6rem] uppercase tracking-wider text-white/40 mb-2 text-center font-semibold">Pull</div>
          <div className="lever-track">
            <div
              ref={leverRef}
              className={`lever-handle ${leverPulled ? 'pulled' : ''}`}
            />
          </div>
          <div className="lever-base" />
        </div>
      </div>

      {/* Result display */}
      <div className="mt-6 text-center">
        <div className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-black/40 border border-white/5">
          {displayValues.map((v, i) => (
            <span
              key={i}
              className={`inline-block w-10 h-10 rounded-lg flex items-center justify-center font-mono text-xl font-bold ${
                landed
                  ? 'bg-cyan-400/10 text-cyan-300 neon-text'
                  : 'bg-white/5 text-white/40'
              } transition-all duration-300`}
            >
              {v}
            </span>
          ))}
        </div>
        {result && landed && (
          <div className="mt-3 text-sm text-white/50">
            Full value: <span className="font-mono text-cyan-200/70">{result}</span>
          </div>
        )}
      </div>

      {/* Spin button (alternative to lever) */}
      <div className="mt-5 text-center">
        <button
          className="spin-btn"
          onClick={pullLever}
          disabled={spinning}
        >
          {spinning ? (
            <span className="flex items-center gap-2">
              <Loader2 size={16} className="animate-spin" />
              Spinning...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Dices size={16} />
              SPIN
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
