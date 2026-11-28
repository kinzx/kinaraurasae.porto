import gsap from 'gsap';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789*#/-';

/** Runs a one-shot GSAP character scramble reveal on hover without duplicating logic. */
export function scrambleElementText(el: HTMLElement, original: string, duration = 0.45) {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const state = { p: 0 };
  gsap.killTweensOf(el);
  gsap.to(state, {
    p: 1,
    duration,
    ease: 'power2.out',
    onUpdate: () => {
      const revealed = Math.floor(state.p * original.length);
      let text = '';
      for (let i = 0; i < original.length; i += 1) {
        if (original[i] === ' ') {
          text += ' ';
        } else {
          text +=
            i < revealed
              ? original[i]
              : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }
      el.textContent = text;
    },
    onComplete: () => {
      el.textContent = original;
    },
  });
}
