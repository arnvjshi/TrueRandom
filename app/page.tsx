"use client";

import Link from "next/link";
import EntropyVisualization from "../components/EntropyVisualization";
import { useEffect, useState, useRef } from "react";
import { gsap } from "gsap";
import { useEntropy } from "../hooks/useEntropy";
import {
  Dices, BookOpen, Atom, Lock, Zap, TrendingUp, ArrowRight
} from 'lucide-react';


export default function Home() {
  const [liveEntropy, setLiveEntropy] = useState("");
  const [miniSlotValues, setMiniSlotValues] = useState(['?','?','?','?','?']);
  const heroRef = useRef<HTMLDivElement>(null);

  // Throttled to 1.5s
  useEntropy((hex) => setLiveEntropy(hex.slice(0, 8)), 1500);

  // Animate mini slot values from entropy
  useEffect(() => {
    if (liveEntropy) {
      const chars = liveEntropy.split('').slice(0, 5);
      setMiniSlotValues(chars.length >= 5 ? chars : [...chars, ...Array(5 - chars.length).fill('0')]);
    }
  }, [liveEntropy]);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.from('.hero-title', { opacity: 0, y: 40, duration: 1 })
      .from('.hero-subtitle', { opacity: 0, y: 20, duration: 0.8 }, '-=0.5')
      .from('.hero-actions', { opacity: 0, y: 20, duration: 0.6 }, '-=0.3')
      .from('.mini-slot', { opacity: 0, scale: 0.8, duration: 0.8, ease: 'back.out(1.7)' }, '-=0.3')
      .from('.feature-item', { opacity: 0, y: 30, stagger: 0.15, duration: 0.7 }, '-=0.3')
      .from('.meter-section', { opacity: 0, y: 30, duration: 0.7 }, '-=0.3');
  }, []);

  return (
    <section className="max-w-6xl mx-auto py-8 relative min-h-screen" ref={heroRef}>
      {/* Ambient glow */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="hero-glow" style={{ top: '-10%', left: '20%', background: 'radial-gradient(circle, rgba(0,229,255,0.1), transparent)' }} />
        <div className="hero-glow" style={{ bottom: '-5%', right: '10%', background: 'radial-gradient(circle, rgba(139,92,246,0.08), transparent)' }} />
        <div className="hero-glow" style={{ top: '40%', right: '30%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(255,215,0,0.03), transparent)' }} />
      </div>

      {/* Hero */}
      <header className="pt-12 pb-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.06] mb-6">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-white/50 font-medium tracking-wide">Live System — Generating Entropy</span>
        </div>

        <h1 className="hero-title text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1]">
          <span className="bg-gradient-to-r from-white via-cyan-100 to-white bg-clip-text text-transparent">True Randomness</span>
          <br />
          <span className="bg-gradient-to-r from-cyan-300 via-purple-300 to-cyan-300 bg-clip-text text-transparent">Powered by Chaos</span>
        </h1>

        <p className="hero-subtitle mt-5 max-w-xl mx-auto text-base text-white/45 leading-relaxed">
          EntropyX combines device sensors, quantum noise, and weather data to produce
          cryptographically strong random values — delivered through a beautiful slot machine interface.
        </p>

        {/* Mini slot preview */}
        <div className="mt-8 flex justify-center">
          <div className="mini-slot">
            {miniSlotValues.map((v, i) => (
              <div key={i} className="mini-slot-cell" style={{ animationDelay: `${i * 0.1}s` }}>
                {v.toUpperCase()}
              </div>
            ))}
          </div>
        </div>

        <div className="hero-actions mt-8 flex flex-wrap gap-4 justify-center">
          <Link href="/dashboard" className="cta-btn">
            <Dices size={18} />
            <span>Open Slot Machine</span>
          </Link>
          <a href="/api" className="cta-btn-outline">
            <BookOpen size={18} />
            <span>API Docs</span>
          </a>
        </div>
      </header>

      {/* Feature grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-16">
        <div className="feature-item">
          <div className="mb-3 flex items-center justify-center w-10 h-10 rounded-xl bg-cyan-400/10"><Atom size={22} className="text-cyan-400" /></div>
          <h3 className="text-lg font-semibold text-white/90 mb-2">Quantum Entropy</h3>
          <p className="text-sm text-white/45 leading-relaxed">
            Source randomness from the ANU Quantum Random Number Generator — true quantum mechanical noise.
          </p>
        </div>
        <div className="feature-item">
          <div className="mb-3 flex items-center justify-center w-10 h-10 rounded-xl bg-purple-400/10"><Dices size={22} className="text-purple-400" /></div>
          <h3 className="text-lg font-semibold text-white/90 mb-2">Slot Machine UX</h3>
          <p className="text-sm text-white/45 leading-relaxed">
            Pull the lever and watch the reels spin — a tactile, gamified way to generate truly random values.
          </p>
        </div>
        <div className="feature-item">
          <div className="mb-3 flex items-center justify-center w-10 h-10 rounded-xl bg-yellow-400/10"><Lock size={22} className="text-yellow-400" /></div>
          <h3 className="text-lg font-semibold text-white/90 mb-2">SHA-256 Hashed</h3>
          <p className="text-sm text-white/45 leading-relaxed">
            Every entropy sample is hashed with SHA-256 using the Web Crypto API for cryptographic integrity.
          </p>
        </div>
      </div>

      {/* Live entropy section */}
      <div className="meter-section grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
        <div className="glass-card p-6 rounded-2xl">
          <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Zap size={16} className="text-cyan-400" />
            Live Entropy Meter
          </h3>
          <div className="h-28 flex flex-col items-center justify-center rounded-xl bg-black/20 border border-white/5">
            <div className="font-mono text-2xl tracking-[0.15em] text-cyan-200 neon-text">
              {liveEntropy || '--------'}
            </div>
            <div className="mt-2 text-[0.65rem] text-white/35 uppercase tracking-wider">Updating every ~1.5s</div>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl md:col-span-2">
          <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-purple-400" />
            Entropy Visualization
          </h3>
          <EntropyVisualization entropy={liveEntropy} />
        </div>
      </div>

      {/* API Preview */}
      <section id="api" className="glass-card p-8 rounded-2xl mt-8">
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
              Simple HTTP API
            </h2>
            <p className="mt-2 text-sm text-white/45 max-w-md leading-relaxed">
              Integrate true randomness into any project. Supports integers, alphabetic, alphanumeric, and quantum endpoints.
            </p>
          </div>
          <Link href="/dashboard" className="cta-btn mt-2">
            <Dices size={16} /> Try the Slot Machine
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { path: '/api/random', desc: 'Random integers with optional range' },
            { path: '/api/random-alpha', desc: 'Random alphabetic characters' },
            { path: '/api/random-alphanum', desc: 'Alphanumeric with optional symbols' },
            { path: '/api/truerandom', desc: 'Quantum random from ANU QRNG' },
          ].map(ep => (
            <div key={ep.path} className="rounded-xl bg-black/20 border border-white/5 p-4 hover:border-white/10 transition">
              <code className="text-xs font-mono text-cyan-300/80">{ep.path}</code>
              <div className="mt-1 text-xs text-white/40">{ep.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer spacer */}
      <div className="h-16" />
    </section>
  );
}
