import React, { useEffect, useRef } from "react";
import style from "./Intro.module.css";
import Floaters from "./Floaters";
import photo1 from "../assets/images/img_main_1.webp";
import photo2 from "../assets/images/img_main_2.webp";
import photo3 from "../assets/images/img_main_3.webp";
import photo4 from "../assets/images/img_main_4.webp";

/* 사진마다 움직임이 다르다: y(세로 속도, +는 아래로), x(가로 흐름), r(스크롤에 따른 회전), rot(기본 기울기) */
const FLOATERS = [
  { type: "sun", left: 40, top: 9, size: 8, speed: 0.25, rot: 8, hideSm: true },
  { type: "heartPink", left: 63, top: 88, size: 8.1, speed: 0.3, rot: -10, hideSm: true },
  { type: "burstBlue", left: 9, top: 58, size: 8.1, speed: 0.2, rot: 10, hideSm: true },
  { type: "starYellow", left: 92, top: 52, size: 5.4, speed: 0.25, rot: 14, hideSm: true },
  { type: "squiggleTeal", left: 25, top: 92, size: 8.1, speed: 0.2, rot: -6, hideSm: true },
  { type: "cloud", left: 70, top: 10, size: 9, speed: 0.3, rot: 0, hideSm: true },
  { type: "tapeYellowZig", left: 47, top: 95, size: 12, speed: 0.15, rot: -4, hideSm: true },
];

const PHOTOS = [
  { src: photo1, cls: style.p1, y: 0.25, x: -0.08, r: 0.004, rot: -3 },
  { src: photo2, cls: style.p2, y: 0.55, x: 0.1, r: -0.006, rot: 2.5 },
  { src: photo3, cls: style.p3, y: -0.18, x: 0.12, r: 0.003, rot: 2 },
  { src: photo4, cls: style.p4, y: 0.1, x: -0.14, r: 0.008, rot: -2.5 },
];

/* 인사말 + 우표 모양 사진이 흩어져 있는 소개 영역 */
function Intro() {
  const wrapRef = useRef(null);

  // 사진마다 다른 속도로 올라오는 시차(패럴랙스)
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const nodes = [...wrap.querySelectorAll("[data-ph]")];
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let target = 0; // 스크롤 위치에서 계산한 목표값
    let cur = 0; // 실제로 적용된 값: 목표를 천천히 뒤따라간다
    let raf = 0;
    let first = true;

    const measure = () => {
      const r = wrap.getBoundingClientRect();
      target = r.top + r.height / 2 - window.innerHeight / 2; // 화면 중앙과의 거리
    };
    const paint = () => {
      const k = window.innerWidth <= 1024 ? 0.6 : 1; // 좁은 화면에서는 움직임을 줄임
      const m = mq.matches ? 0 : k;
      nodes.forEach((n, i) => {
        const { y, x, r, rot } = PHOTOS[i];
        n.style.transform = `translate3d(${(cur * x * m).toFixed(1)}px, ${(cur * y * m).toFixed(1)}px, 0) rotate(${(rot + cur * r * m).toFixed(2)}deg)`;
      });
    };
    const tick = () => {
      raf = 0;
      cur += (target - cur) * 0.07; // 값이 작을수록 더 늦게 따라붙음
      if (Math.abs(target - cur) < 0.3) cur = target;
      paint();
      if (cur !== target) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      measure();
      if (first) {
        cur = target;
        first = false;
        paint();
        return;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };

    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="introWrap" ref={wrapRef} className={style.wrap} aria-labelledby="introTitle">
      <Floaters items={FLOATERS} />
      {PHOTOS.map((p, i) => (
        <figure key={i} data-ph className={`${style.stamp} ${p.cls}`} aria-hidden="true">
          <div className={style.inner}>
            <img src={p.src} alt="" loading="lazy" />
          </div>
        </figure>
      ))}

      <div className={style.text}>
        <p className={style.label}>FRONT-END DEVELOPER</p>
        <h2 id="introTitle" className={style.title}>
          기록하는 일에 즐거움을 느끼며,
          <br className={style.br} /> 기록을 바탕으로 — 더 나은
          <br className={style.br} /> 결과를 만들고자 노력합니다.
          <span className={style.para}>
            멋진 <em className={style.hl}>(협업)</em>으로 함께 성장하는
            <br className={style.br} /> <em className={style.hl}>(즐거움)</em>을 느끼고 싶습니다.
          </span>
        </h2>
      </div>
    </section>
  );
}

export default Intro;
