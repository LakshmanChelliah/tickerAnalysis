"use client";

import { useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import type { TickerActionState } from "@/app/actions/ticker-state";
import { SourceChip } from "@/components/SourceChip";
import { StockChart } from "@/components/StockChart";

type ResultCardProps = {
  state: TickerActionState;
};

const AUTO_SCROLL_LOOP_SEC = 45;
const PAUSE_AFTER_MANUAL_MS = 1800;

function normalizeOffset(value: number, half: number) {
  if (half <= 0) return 0;
  let next = value % half;
  if (next < 0) next += half;
  return next;
}

export function ResultCard({ state }: ResultCardProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const pauseUntilRef = useRef(0);
  const offsetRef = useRef(0);
  const isHoveredRef = useRef(false);
  const dragRef = useRef<{ startX: number; startOffset: number } | null>(null);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || !state.sources?.length) return;
    let raf = 0;
    offsetRef.current = 0;
    strip.style.transform = "translateX(0px)";

    const tick = () => {
      if (isHoveredRef.current || Date.now() < pauseUntilRef.current) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const half = strip.scrollWidth / 2;
      if (half > 0) {
        const speed = half / (AUTO_SCROLL_LOOP_SEC * 60);
        offsetRef.current = normalizeOffset(offsetRef.current + speed, half);
        strip.style.transform = `translateX(${-offsetRef.current}px)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state.sources?.length]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    const strip = stripRef.current;
    if (!strip || !isHoveredRef.current) return;
    e.preventDefault();
    const half = strip.scrollWidth / 2;
    offsetRef.current = normalizeOffset(offsetRef.current + e.deltaY, half);
    strip.style.transform = `translateX(${-offsetRef.current}px)`;
    pauseUntilRef.current = Date.now() + PAUSE_AFTER_MANUAL_MS;
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!isHoveredRef.current) return;
    if (e.button !== 0) return;
    dragRef.current = { startX: e.clientX, startOffset: offsetRef.current };
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const strip = stripRef.current;
    if (dragRef.current && strip) {
      const dx = e.clientX - dragRef.current.startX;
      const half = strip.scrollWidth / 2;
      offsetRef.current = normalizeOffset(dragRef.current.startOffset - dx, half);
      strip.style.transform = `translateX(${-offsetRef.current}px)`;
      pauseUntilRef.current = Date.now() + PAUSE_AFTER_MANUAL_MS;
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  if (!state.summary || !state.verb || typeof state.confidence !== "number") {
    if (!state.message) {
      return null;
    }
    return (
      <div className="glass-panel subtle-panel">
        <p className="text-sm text-white/70">{state.message}</p>
      </div>
    );
  }

  return (
    <motion.section
      className="glass-panel"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 180, damping: 22 }}
    >
      <div className="verb-row">
        <span className={`verb verb-${state.verb.toLowerCase()}`}>{state.verb}</span>
        <span className="confidence-row">
          <span className="confidence">{state.confidence}% AI Confidence</span>
          <span
            className="confidence-info"
            title="AI Confidence increases when price, RSI, and news agree, and drops when signals conflict or are weak."
          >
            i
          </span>
        </span>
      </div>
      <p className="summary-text">{state.summary}</p>
      {state.ticker ? <StockChart symbol={state.ticker} /> : null}
      {state.sources && state.sources.length > 0 ? (
        <div className="references-glass">
          <div className="references-fade references-fade-left" aria-hidden="true" />
          <div className="references-fade references-fade-right" aria-hidden="true" />
          <div
            className="references-scroll"
            onMouseEnter={() => {
              isHoveredRef.current = true;
            }}
            onMouseLeave={() => {
              isHoveredRef.current = false;
            }}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
          >
            <div ref={stripRef} className="references-strip">
              {[...state.sources, ...state.sources].map((source, idx) => (
                <SourceChip
                  key={`${source.url}-${idx}`}
                  title={source.title}
                  url={source.url}
                />
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </motion.section>
  );
}
