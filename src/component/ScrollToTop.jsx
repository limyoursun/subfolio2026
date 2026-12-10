import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// 페이지를 떠나기 직전의 스크롤 위치를 기억해 두었다가, 뒤로가기(POP)로 돌아오면 그 자리로 복원
const KEY = 'scrollPositions';
const read = () => {
  try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { return {}; }
};
const write = (map) => {
  try { sessionStorage.setItem(KEY, JSON.stringify(map)); } catch { /* 저장 불가 시 무시 */ }
};

const jump = (y) => {
  if (window.lenis) window.lenis.scrollTo(y, { immediate: true, force: true });
  window.scrollTo(0, y);
};

const ScrollToTop = () => {
  const { pathname, state, key } = useLocation();
  const navType = useNavigationType();
  const keyRef = useRef(key);
  keyRef.current = key;

  useEffect(() => {
    // 브라우저 기본 복원은 레이아웃이 늦게 잡혀 엉뚱한 곳으로 가므로 직접 처리
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    // 링크를 누르는 순간(페이지가 바뀌기 전)의 위치를 저장
    const save = (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      const map = read();
      map[keyRef.current] = window.scrollY;
      write(map);
    };
    document.addEventListener('click', save, true);
    return () => document.removeEventListener('click', save, true);
  }, []);

  useEffect(() => {
    // 뒤로가기/앞으로가기: 저장된 위치로 복원 (페이지 높이가 충분히 잡힐 때까지 기다림)
    if (navType === 'POP') {
      const y = read()[key];
      if (typeof y === 'number') {
        // 이미지·영상이 늦게 로드되며 페이지 높이가 바뀌어도 자리를 지키도록
        // 목표 위치에 닿은 뒤에도 잠시 계속 맞춰 줌 (사용자가 직접 스크롤하면 즉시 중단)
        let raf = 0;
        let stop = false;
        const t0 = performance.now();
        let settledAt = 0;
        const cancel = () => { stop = true; };
        const opts = { passive: true, once: true };
        window.addEventListener('wheel', cancel, opts);
        window.addEventListener('touchstart', cancel, opts);
        window.addEventListener('keydown', cancel, opts);
        const tryRestore = () => {
          if (stop) return;
          const now = performance.now();
          const enough = document.documentElement.scrollHeight >= y + window.innerHeight - 2;
          if (enough) {
            if (Math.abs(window.scrollY - y) > 2) {
              if (window.lenis) window.lenis.resize();
              jump(y);
              settledAt = now;
            } else if (!settledAt) settledAt = now;
            if (now - settledAt > 1200) return; // 1.2초간 자리 유지되면 종료
          } else if (now - t0 > 4000) {
            jump(y); // 끝내 높이가 모자라면 갈 수 있는 곳까지
            return;
          }
          if (now - t0 > 6000) return;
          raf = requestAnimationFrame(tryRestore);
        };
        tryRestore();
        return () => {
          cancelAnimationFrame(raf);
          window.removeEventListener('wheel', cancel);
          window.removeEventListener('touchstart', cancel);
          window.removeEventListener('keydown', cancel);
        };
      }
    }

    jump(0);
    // 상단바에서 다른 페이지의 섹션으로 이동한 경우, 렌더 후 해당 섹션으로 스크롤
    const target = state && state.scrollTo;
    if (!target) return;
    const t = setTimeout(() => {
      const el = document.getElementById(target);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'auto' });
    }, 80);
    return () => clearTimeout(t);
  }, [pathname, state, key, navType]);
  return null;
};

export default ScrollToTop;
