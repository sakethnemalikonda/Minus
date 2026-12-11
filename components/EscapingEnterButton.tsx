'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';

interface EscapingEnterButtonProps {
  onStart: () => void;
}

const SLIDES = [
  { id: 'slide-1', title: 'The Economy' },
  { id: 'slide-2', title: 'The Quiet Crisis.' },
  { id: 'slide-3', title: 'Time × Interest' },
  { id: 'slide-4', title: 'Enter The Doctor' },
  { id: 'slide-5', title: 'The DNA' },
  { id: 'slide-6', title: 'How It Actually Works' },
  { id: 'slide-7', title: 'Where Minus Was Born' },
  { id: 'slide-8', title: 'A Movement, Not Magic.' },
  { id: 'slide-9', title: 'Economic Hygiene' },
  { id: 'slide-10', title: 'This Is Order.' },
] as const;

const LAST_SLIDE_INDEX = SLIDES.length - 1;

const EscapingEnterButton = ({ onStart }: EscapingEnterButtonProps) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [dipKey, setDipKey] = useState(0);
  const [isDipping, setIsDipping] = useState(false);

  const lastStepAtRef = useRef(0);
  const lastProgrammaticScrollAtRef = useRef(0);
  const arrivedAtLastAtRef = useRef(0);
  const lastPointerPosRef = useRef<{ x: number; y: number } | null>(null);
  const dipTimerRef = useRef<number | null>(null);

  const isFinalSlide = slideIndex >= LAST_SLIDE_INDEX;

  useEffect(() => {
    return () => {
      if (dipTimerRef.current !== null) {
        window.clearTimeout(dipTimerRef.current);
      }
    };
  }, []);

  const triggerArrowDip = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    if (dipTimerRef.current !== null) {
      window.clearTimeout(dipTimerRef.current);
    }

    setDipKey((prev) => prev + 1);
    setIsDipping(true);
    dipTimerRef.current = window.setTimeout(() => {
      setIsDipping(false);
      dipTimerRef.current = null;
    }, 540);
  }, []);

  const scrollToSlide = useCallback((index: number) => {
    if (typeof window === 'undefined') return;
    const target = document.getElementById(SLIDES[index].id);
    if (!target) return;

    lastProgrammaticScrollAtRef.current = Date.now();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, []);

  const advanceSlide = useCallback(
    (cooldownMs: number) => {
      const now = Date.now();
      if (now - lastStepAtRef.current < cooldownMs) return;
      if (slideIndex >= LAST_SLIDE_INDEX) return;

      lastStepAtRef.current = now;
      const nextIndex = slideIndex + 1;
      if (nextIndex === LAST_SLIDE_INDEX) {
        arrivedAtLastAtRef.current = now;
      }
      triggerArrowDip();
      setSlideIndex(nextIndex);
      scrollToSlide(nextIndex);
    },
    [slideIndex, scrollToSlide, triggerArrowDip]
  );

  // Sync active slide if the user scrolls manually
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleScroll = () => {
      if (Date.now() - lastProgrammaticScrollAtRef.current < 850) return;

      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom <= 24) {
        setSlideIndex((prev) => {
          if (prev !== LAST_SLIDE_INDEX) {
            arrivedAtLastAtRef.current = Date.now();
          }
          return LAST_SLIDE_INDEX;
        });
        return;
      }

      const probeY = window.innerHeight * 0.35;
      let matchedIndex = 0;
      for (let i = 0; i < SLIDES.length; i++) {
        const el = document.getElementById(SLIDES[i].id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          matchedIndex = i;
        }
      }

      setSlideIndex((prev) => {
        if (matchedIndex === LAST_SLIDE_INDEX && prev !== LAST_SLIDE_INDEX) {
          arrivedAtLastAtRef.current = Date.now();
        }
        return matchedIndex;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHoverCapable = () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || !isHoverCapable()) return;
    lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
    if (!isFinalSlide) {
      advanceSlide(650);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || !isHoverCapable() || isFinalSlide) return;

    const prev = lastPointerPosRef.current;
    if (prev) {
      const moved = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
      if (moved < 4) return;
    }
    lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
    advanceSlide(750);
  };

  const handleClick = () => {
    if (isFinalSlide) {
      // Prevent accidental double-click carry-over right as slide 10 settles
      if (Date.now() - arrivedAtLastAtRef.current < 300) return;
      onStart();
      return;
    }

    advanceSlide(300);
  };

  const currentLabel = SLIDES[slideIndex]?.title ?? SLIDES[0].title;
  const nextLabel = SLIDES[Math.min(slideIndex + 1, LAST_SLIDE_INDEX)].title;

  return (
    <button
      type="button"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onClick={handleClick}
      aria-label={
        isFinalSlide
          ? `Slide 10 of 10 (${currentLabel}): Open financial assessment`
          : `Slide ${slideIndex + 1} of 10 (${currentLabel}): Advance to ${nextLabel}`
      }
      className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-40 overflow-hidden border-4 border-black px-3.5 py-2 sm:px-5 sm:py-3 min-h-[44px] flex items-center gap-2 sm:gap-2.5 font-heading font-black text-sm sm:text-base md:text-lg uppercase tracking-wider sm:tracking-widest transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-neo-yellow ${
        isFinalSlide
          ? 'bg-neo-mint text-black shadow-[4px_4px_0px_0px_white] sm:shadow-[6px_6px_0px_0px_white] hover:-translate-y-0.5 active:translate-y-0'
          : 'bg-neo-yellow text-black shadow-[4px_4px_0px_0px_black] sm:shadow-[6px_6px_0px_0px_black]'
      }`}
    >
      <span>ENTER</span>
      <span className="relative inline-flex h-6 w-6 items-center justify-center overflow-hidden">
        {isFinalSlide ? (
          <ArrowRight className="w-5 h-5" />
        ) : (
          <span
            key={isDipping ? `dip-${dipKey}` : 'idle'}
            onAnimationEnd={() => {
              if (isDipping) setIsDipping(false);
            }}
            className={`inline-flex items-center justify-center ${
              isDipping ? 'motion-safe:animate-arrow-dip' : 'motion-safe:animate-arrow-idle'
            }`}
          >
            <ArrowDown className="w-5 h-5" />
          </span>
        )}
      </span>
    </button>
  );
};

export default EscapingEnterButton;
