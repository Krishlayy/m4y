'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { gsap } from 'gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Reveals every `[data-reveal]` descendant (and each child of a
 * `[data-reveal-group]`, staggered) as it scrolls into view.
 *
 * Uses IntersectionObserver rather than measured scroll positions, so layout
 * shifts after mount cannot strand content hidden. Anything scrolled past in a
 * single jump is shown immediately. With reduced motion nothing is hidden.
 */
export function useScrollReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;

    const nodes = Array.from(
      el.querySelectorAll<HTMLElement>('[data-reveal],[data-reveal-group]')
    );
    const targetsOf = (node: HTMLElement) =>
      node.hasAttribute('data-reveal-group') ? Array.from(node.children) : [node];

    const tweens: gsap.core.Tween[] = [];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const node = entry.target as HTMLElement;
          const passed = entry.boundingClientRect.bottom < 0;
          if (!entry.isIntersecting && !passed) continue;
          io.unobserve(node);

          const targets = targetsOf(node);
          if (passed) {
            gsap.set(targets, { clearProps: 'opacity,transform' });
            continue;
          }
          tweens.push(
            gsap.to(targets, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.75,
              stagger: node.hasAttribute('data-reveal-group') ? 0.09 : 0,
              ease: 'power3.out',
              clearProps: 'opacity,transform',
            })
          );
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    );

    nodes.forEach((node) => {
      const group = node.hasAttribute('data-reveal-group');
      gsap.set(targetsOf(node), {
        opacity: 0,
        y: group ? 40 : 32,
        scale: group ? 0.97 : 1,
      });
      io.observe(node);
    });

    return () => {
      io.disconnect();
      tweens.forEach((t) => t.kill());
      nodes.forEach((n) =>
        gsap.set(targetsOf(n), { clearProps: 'opacity,transform' })
      );
    };
  }, [root]);
}

/** Counts up to `value` the first time it scrolls into view. */
export function CountUp({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.textContent = String(value);
    if (prefersReducedMotion() || value <= 0) return;

    let tween: gsap.core.Tween | undefined;
    const state = { n: 0 };
    el.textContent = '0';
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && entry.boundingClientRect.bottom >= 0) return;
      io.disconnect();
      tween = gsap.to(state, {
        n: value,
        duration: 1.4,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = String(Math.round(state.n));
        },
      });
    });
    io.observe(el);

    return () => {
      io.disconnect();
      tween?.kill();
      el.textContent = String(value);
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}

/**
 * Page heading whose words rise into view on mount. Words listed in
 * `highlight` use the brand colour. Plain, fully visible text when motion is
 * reduced.
 */
export function AnimatedHeadline({
  text,
  highlight = [],
  className,
}: {
  text: string;
  highlight?: string[];
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-w]', {
        yPercent: 110,
        opacity: 0,
        duration: 0.7,
        stagger: 0.05,
        ease: 'power3.out',
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <h1 ref={ref} aria-label={text} className={className}>
      {text.split(' ').map((word, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="mr-[0.25em] inline-block overflow-hidden pb-1 align-bottom"
        >
          <span
            data-w
            className={`inline-block ${
              highlight.includes(word.replace(/[.,]/g, ''))
                ? 'text-[var(--color-brand)]'
                : ''
            }`}
          >
            {word}
          </span>
        </span>
      ))}
    </h1>
  );
}
