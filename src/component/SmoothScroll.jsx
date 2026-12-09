import { useEffect } from "react";
import Lenis from "lenis";

/* 마우스 휠 스크롤을 부드럽게 (터치 기기와 '움직임 줄이기' 설정에서는 기본 스크롤 유지) */
function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    window.lenis = lenis;
    let raf = 0;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      delete window.lenis;
    };
  }, []);
  return null;
}

export default SmoothScroll;
