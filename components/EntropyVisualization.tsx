"use client";
import React, { useRef, useEffect, useState } from 'react';

interface EntropyVisualizationProps {
  entropy: string;
}

export default function EntropyVisualization({ entropy }: EntropyVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [data, setData] = useState<number[]>([]);
  const animFrameRef = useRef<number>(0);
  const currentDataRef = useRef<number[]>([]);

  // Convert incoming hex entropy to a numeric value and keep a rolling history
  useEffect(() => {
    if (entropy) {
      // Take first two hex characters as a byte (0-255)
      const value = parseInt(entropy.slice(0, 2), 16);
      setData((prev) => {
        const next = [...prev, value];
        // Keep only the latest 50 points to avoid unbounded growth
        if (next.length > 50) next.shift();
        currentDataRef.current = next;
        return next;
      });
    }
  }, [entropy]);

  // Draw the smooth line chart on the canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas resolution for sharp rendering
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    ctx.clearRect(0, 0, width, height);

    if (data.length < 2) return;

    // Draw grid lines
    ctx.strokeStyle = 'rgba(0,229,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const y = (height / 5) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw fill gradient under the line
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(0,229,255,0.15)');
    gradient.addColorStop(0.5, 'rgba(0,229,255,0.05)');
    gradient.addColorStop(1, 'rgba(0,229,255,0)');

    ctx.beginPath();
    data.forEach((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - (value / 255) * (height * 0.85) - height * 0.075;
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        // Smooth curve using quadratic bezier
        const prevX = ((index - 1) / (data.length - 1)) * width;
        const prevY = height - (data[index - 1] / 255) * (height * 0.85) - height * 0.075;
        const cpx = (prevX + x) / 2;
        ctx.quadraticCurveTo(prevX + (x - prevX) * 0.5, prevY, cpx, (prevY + y) / 2);
      }
    });

    // Fill
    const lastX = width;
    const firstX = 0;
    ctx.lineTo(lastX, height);
    ctx.lineTo(firstX, height);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw the line on top
    ctx.beginPath();
    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(0,229,255,0.5)';
    ctx.shadowBlur = 8;
    data.forEach((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - (value / 255) * (height * 0.85) - height * 0.075;
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        const prevX = ((index - 1) / (data.length - 1)) * width;
        const prevY = height - (data[index - 1] / 255) * (height * 0.85) - height * 0.075;
        const cpx = (prevX + x) / 2;
        ctx.quadraticCurveTo(prevX + (x - prevX) * 0.5, prevY, cpx, (prevY + y) / 2);
      }
    });
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Draw dots at data points
    data.forEach((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - (value / 255) * (height * 0.85) - height * 0.075;

      // Only draw last few dots to avoid clutter
      if (index >= data.length - 5) {
        ctx.beginPath();
        ctx.arc(x, y, index === data.length - 1 ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = index === data.length - 1 ? '#00E5FF' : 'rgba(0,229,255,0.6)';
        ctx.fill();

        if (index === data.length - 1) {
          // Glow ring on latest point
          ctx.beginPath();
          ctx.arc(x, y, 8, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(0,229,255,0.3)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    });
  }, [data]);

  return (
    <div className="relative w-full" style={{ height: 140 }}>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%' }}
        className="rounded-xl bg-black/30"
      />
      {data.length > 0 && (
        <div className="absolute top-2 right-3 text-[0.65rem] font-mono text-cyan-400/50">
          {data.length} samples
        </div>
      )}
    </div>
  );
}
