import React, { useEffect, useRef, useState } from "react";
import style from "./Main.module.css";

const clamp = (v, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// 스크롤 타임라인 (단위: vh)
const HOLD = 0; // 처음부터 꽉 찬 영상으로 시작
const GROW = 80; // 작은 카드에서 풀스크린으로 커지는 구간 (영상도 같이 재생)
const PLAY = HOLD + 180; // 영상 재생이 끝나는 지점
const SHRINK = 100; // 영상이 끝난 뒤 흰 화면 위에서 작아지는 구간

const EMAIL = "limyoursun@naver.com";

function Main() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const snsRef = useRef(null);
  const cursorRef = useRef(null);
  const basePath = import.meta.env.BASE_URL;
  const [copied, setCopied] = useState(false);
  // 모바일(세로 화면)에서는 세로 영상, 그 외에는 가로 영상
  const [portrait, setPortrait] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setPortrait(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // 메일 아이콘: 이메일 주소를 클립보드에 복사
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = EMAIL;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    clearTimeout(copyEmail.t);
    copyEmail.t = setTimeout(() => setCopied(false), 1800);
  };

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    video.pause();
    video.currentTime = 0;

    // iOS 사파리 등은 재생 전까지 영상을 받지 않음: 음소거 재생을 잠깐 걸었다 멈춰서 로딩을 깨움
    const unlock = () => {
      const p = video.play();
      if (p && p.then) p.then(() => video.pause()).catch(() => {});
    };
    if (window.matchMedia("(pointer: coarse)").matches) unlock();
    const onFirstTouch = () => {
      unlock();
      window.removeEventListener("touchstart", onFirstTouch);
    };
    window.addEventListener("touchstart", onFirstTouch, { passive: true });

    // 움직임 줄이기 설정: 스크롤 연동 애니메이션 대신 정적인 레이아웃을 보여줌
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let wasReduced = false;

    // 풀영상일 때 마우스를 따라다니는 "SCROLL" 커서 (마우스 기기 전용)
    const cur = cursorRef.current;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const mouse = { x: -200, y: -200, cx: -200, cy: -200, inside: false, onSns: false };
    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.inside = true;
      mouse.onSns = !!(e.target.closest && e.target.closest("a, button"));
    };
    const onLeave = () => { mouse.inside = false; };
    if (finePointer && stage && cur) {
      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("pointerleave", onLeave);
    }

    let target = 0;
    let current = 0;
    let raf;
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let startW = 0;
    let startH = 0;

    const measure = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      // 처음 보이는 작은 영상 카드 (16:9)
      startW = Math.min(vw <= 1024 ? vw * 0.9 : vw * 0.5, 960, vh * 0.56 * (16 / 9));
      startH = (startW * 9) / 16;
    };

    const calcTarget = () => {
      const rect = section.getBoundingClientRect();
      target = Math.max(-rect.top, 0) / (vh / 100); // vh 단위 스크롤량
    };

    const resetInline = () => {
      [frame, video, snsRef.current].forEach((el) => el && (el.style.cssText = ""));
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);

      if (reduceMq.matches) {
        if (!wasReduced) {
          resetInline();
          if (video.duration) {
            video.currentTime = video.duration * 0.05; // SUN 로고가 온전히 서 있는 프레임에서 정지
            wasReduced = true;
          }
        }
        return;
      }
      wasReduced = false;

      current += (target - current) * 0.12;

      // SCROLL 커서: 영상이 꽉 찬 구간에서만 보이고, 줄어들기 시작하면 사라짐
      if (finePointer && cur) {
        mouse.cx += (mouse.x - mouse.cx) * 0.2;
        mouse.cy += (mouse.y - mouse.cy) * 0.2;
        cur.style.transform = `translate3d(${mouse.cx}px, ${mouse.cy}px, 0)`;
        const show = mouse.inside && !mouse.onSns && current < PLAY * 0.98;
        cur.classList.toggle(style.cursorOn, show);
      }

      // 1) 영상 재생
      const playT = clamp((current - HOLD) / (PLAY - HOLD));
      if (video.duration && Math.abs(video.currentTime - playT * video.duration) > 0.001) {
        video.currentTime = playT * video.duration;
      }

      // 2-a) 작은 카드 → 풀스크린으로 커짐
      const g = 1; // 처음부터 풀스크린
      const baseW = lerp(startW, vw, g);
      const baseH = lerp(startH, vh, g);

      // 2-b) 영상이 끝나면 흰 화면 위에서 다시 작은 카드로 줄어듦
      const t = easeInOut(clamp((current - PLAY) / SHRINK));
      frame.style.width = `${lerp(baseW, startW, t)}px`;
      frame.style.height = `${lerp(baseH, startH, t)}px`;
      frame.style.top = "50%";
      frame.style.borderRadius = `${lerp(lerp(14, 0, g), 28, t)}px`;

      // GitHub / 메일 버튼: 영상이 다 커졌을 때 나타났다가, 줄어들기 시작하면 사라짐
      const sns = snsRef.current;
      if (sns) {
        const a = clamp((g - 0.9) / 0.1) * (1 - clamp(t / 0.3));
        sns.style.opacity = a;
        sns.style.transform = `translate(0, ${-(1 - a) * 18}px)`;
        sns.style.visibility = a > 0.02 ? "visible" : "hidden";
        sns.style.pointerEvents = a > 0.5 ? "auto" : "none";
      }
    };

    const onResize = () => {
      measure();
      calcTarget();
    };

    measure();
    calcTarget();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
    raf = requestAnimationFrame(tick);
    window.addEventListener("scroll", calcTarget, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("touchstart", onFirstTouch);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", calcTarget);
      window.removeEventListener("resize", onResize);
      if (stage) {
        stage.removeEventListener("pointermove", onMove);
        stage.removeEventListener("pointerleave", onLeave);
      }
    };
  }, []);

  return (
    <section id="Main" ref={sectionRef} className={style.wrap} aria-label="소개">
      <div ref={stageRef} className={style.stage}>
        <h1 className={style.srOnly}>임선 포트폴리오</h1>

        {/* 스크롤 안내 커서 */}
        <div ref={cursorRef} className={style.scrollCursor} aria-hidden="true">
          <span className={style.bar}>
            <span className={style.track}>
              {[0, 1].map((n) => (
                <span key={n} className={style.set}>
                  {[0, 1, 2].map((m) => <b key={m}>SCROLL ↓</b>)}
                </span>
              ))}
            </span>
          </span>
        </div>

        {/* 깃허브 / 이메일 버튼 */}
        <div ref={snsRef} className={style.sns}>
          <a
            href="https://github.com/limyoursun"
            target="_blank"
            rel="noopener noreferrer"
            className={`${style.snsBtn} ${style.github}`}
            aria-label="GitHub (새 창으로 열림)"
          >
            <span aria-hidden="true" />
          </a>
          <button type="button" onClick={copyEmail} className={`${style.snsBtn} ${style.mail}`} aria-label={`이메일 주소 복사 ${EMAIL}`}>
            <span aria-hidden="true" />
          </button>
          <span role="status" className={`${style.toast} ${copied ? style.toastOn : ""}`}>
            {copied ? `${EMAIL} 복사됨` : ""}
          </span>
        </div>

        {/* 영상 → 카드 */}
        <div ref={frameRef} className={style.frame}>
          <video
            ref={videoRef}
            className={style.video}
            src={`${basePath}assets/${portrait ? "main_video_m" : "main_video"}.mp4`}
            poster={`${basePath}assets/${portrait ? "main_poster_m" : "main_poster"}.webp`}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
      </div>
    </section>
  );
}

export default Main;
