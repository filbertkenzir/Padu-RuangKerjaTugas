import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

export function useMotion(route: object, ready: boolean) {
  useLayoutEffect(() => {
    if (!ready) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const scroll = new Lenis({ lerp: .22, prevent: el => !!el.closest('dialog, textarea, select') });
      const frame = (time: number) => scroll.raf(time * 1000);
      gsap.ticker.add(frame);
      scroll.on('scroll', ScrollTrigger.update);
      const observer = new ResizeObserver(() => { scroll.resize(); ScrollTrigger.refresh(); });
      observer.observe(document.body);
      const intro = gsap.timeline({ defaults: { ease: 'power3.out', duration: .45 } });
      if (document.querySelector('.hero')) {
        intro.from('#greeting span', { y: 12, opacity: .7, stagger: .055 })
          .from('.hero-mark', { rotation: -26, scale: .88 }, 0)
          .from('.focus-task, .stats', { y: 9, stagger: .06 }, .08);
      } else if (document.querySelector('.view h1')) intro.from('.view h1', { x: -9 });
      return () => {
        observer.disconnect();
        gsap.ticker.remove(frame);
        scroll.destroy();
      };
    });
    return () => media.revert();
  }, [route, ready]);
}
