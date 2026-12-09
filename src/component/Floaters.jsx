import React, { useEffect, useRef } from "react";
import style from "./Floaters.module.css";
/* 스크롤하면 깊이마다 다른 속도로 지나가는 귀여운 배경 오브제 (장식, 스크린리더에는 숨김) */

import tapeGreen from "../assets/images/deco_tapeGreen.webp";
import tapeYellowZig from "../assets/images/deco_tapeYellowZig.webp";
import tapeYellowStripe from "../assets/images/deco_tapeYellowStripe.webp";
import tapeBlue from "../assets/images/deco_tapeBlue.webp";
import tapeRed from "../assets/images/deco_tapeRed.webp";
import paperMeadow from "../assets/images/deco_paperMeadow.webp";
import sun from "../assets/images/deco_sun.webp";
import butterfly from "../assets/images/deco_butterfly.webp";
import cloud from "../assets/images/deco_cloud.webp";
import clover from "../assets/images/deco_clover.webp";
import cherry from "../assets/images/deco_cherry.webp";
import heartPink from "../assets/images/deco_heartPink.webp";
import heartRed from "../assets/images/deco_heartRed.webp";
import burstPink from "../assets/images/deco_burstPink.webp";
import burstBlue from "../assets/images/deco_burstBlue.webp";
import flowers from "../assets/images/deco_flowers.webp";
import vinyl from "../assets/images/deco_vinyl.webp";
import starPink from "../assets/images/deco_starPink.webp";
import starBlue from "../assets/images/deco_starBlue.webp";
import starYellow from "../assets/images/deco_starYellow.webp";
import sparkPink from "../assets/images/deco_sparkPink.webp";
import squiggleRed from "../assets/images/deco_squiggleRed.webp";
import scribbleOrange from "../assets/images/deco_scribbleOrange.webp";
import squiggleTeal from "../assets/images/deco_squiggleTeal.webp";
import squiggleOrange from "../assets/images/deco_squiggleOrange.webp";
import squigglePink from "../assets/images/deco_squigglePink.webp";
import squiggleGreen from "../assets/images/deco_squiggleGreen.webp";

/* 크레용 스티커 시트 (찢은 종이, 마스킹 테이프, 낙서, 도형) */
const IMG = {
  paperMeadow, tapeGreen, tapeYellowZig, tapeYellowStripe, tapeBlue, tapeRed, sun, butterfly, cloud, clover, cherry, heartPink, heartRed, burstPink, burstBlue, flowers, vinyl, starPink, starBlue, starYellow, sparkPink, squiggleRed, scribbleOrange, squiggleTeal, squiggleOrange, squigglePink, squiggleGreen,
};

/*
 items: { type, left(%), top(%), size(rem), speed(깊이: 클수록 빨리 지나감), rot(deg), spin(스크롤당 회전), hideSm }
*/
function Floaters({ items }) {
  const layer = useRef(null);

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = [...el.querySelectorAll("[data-fl]")];
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      nodes.forEach((n) => {
        const it = items[Number(n.dataset.fl)];
        const base = r.top + (it.top / 100) * r.height; // 변형 전 기준 위치
        const d = vh / 2 - base;
        const y = d * it.speed;
        n.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${(it.rot + d * (it.spin || 0.02)).toFixed(1)}deg)`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items]);

  return (
    <div ref={layer} className={style.layer} aria-hidden="true">
      {items.map((it, i) =>
        it.corner ? (
          // 찢은 종이: 섹션 모서리에 딱 붙여서 꾸밈
          <span
            key={i}
            className={`${style.corner} ${style["c_" + it.corner]} ${it.hideSm ? style.hideSm : ""}`}
            style={{ "--s": `${it.size}rem` }}
          >
            <img src={IMG[it.type]} alt="" draggable="false" />
          </span>
        ) : (
          <span
            key={i}
            data-fl={i}
            className={`${style.item} ${it.hideSm ? style.hideSm : ""}`}
            style={{ left: `${it.left}%`, top: `${it.top}%`, "--s": `${it.size}rem`, "--bob": `${5 + (i % 4)}s`, "--delay": `${-i * 0.9}s` }}
          >
            <img src={IMG[it.type]} alt="" className={style.svg} draggable="false" />
          </span>
        )
      )}
    </div>
  );
}

export default Floaters;
