import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import Data from "../data/project.json";
import Marquee from "./Marquee";
import Floaters from "./Floaters";
import style from "./Showcase.module.css";

function DetailLink({ work, className, children, ...rest }) {
  return work.detail === false ? (
    <a className={className} href={work.url} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  ) : (
    <Link className={className} to={`work/${work.nameAbbr}`} {...rest}>
      {children}
    </Link>
  );
}

// 웹사이트 프레임: 호버하면 서브 이미지로 바뀜 (세로로 긴 이미지는 가운데에 맞춤)
function Shot({ work, onHover }) {
  const base = `${import.meta.env.BASE_URL}images/img_${work.nameAbbr}`;
  const [sub, setSub] = useState(null); // null: 없음, { tall }

  useEffect(() => {
    const img = new Image();
    img.onload = () => setSub({ tall: img.naturalHeight / img.naturalWidth > 0.8 });
    img.onerror = () => setSub(null);
    img.src = `${base}_2.webp`;
  }, [base]);

  return (
    <DetailLink
      work={work}
      className={`${style.shot} ${sub ? style.hasSub : ""}`}
      aria-label={`${work.client} ${work.name} 프로젝트 보기`}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      <div className={style.view}>
        <img className={style.imgMain} src={`${base}_1.webp`} alt="" loading="lazy" />
        {sub && <img className={`${style.imgSub} ${sub.tall ? style.tall : ""}`} src={`${base}_2.webp`} alt="" loading="lazy" />}
      </div>
    </DetailLink>
  );
}

// 스크롤에 따라 깊이별로 다르게 지나가는 배경 오브제
const FLOATERS = [
  { type: "butterfly", left: 12, top: 22, size: 8.1, speed: 0.12, rot: -10 },
  { type: "squiggleTeal", left: 12, top: 38, size: 6.8, speed: 0.1, rot: 0 },
  { type: "starBlue", left: 11, top: 51, size: 5.4, speed: 0.12, rot: -14 },
  { type: "cherry", left: 12, top: 79, size: 8.1, speed: 0.1, rot: 8, hideSm: true },
  { type: "tapeYellowStripe", left: 98, top: 30, size: 6.8, speed: 0.5, rot: -12, hideSm: true },
  { type: "tapeGreen", left: 85, top: 66.5, size: 14, speed: 0.75, rot: 10 },
  { type: "tapeRed", left: 96, top: 93, size: 14, speed: 0.5, rot: 10 },
];

function Showcase({ id = "workWrap", type = "work", title = "PROJECT" }) {
  const works = useMemo(() => Data.filter((work) => work.type === type), [type]);
  const N = works.length;
  const pad = (n) => String(n).padStart(3, "0");

  const cursorRef = useRef(null);
  const cursorPos = useRef({ x: 0, y: 0, cx: 0, cy: 0, on: false });

  // 프레임에 마우스를 올리면 포인터를 따라다니는 "프로젝트 보기" 표시 (마우스 기기 전용)
  const setCursorOn = (on) => {
    cursorPos.current.on = on;
    if (cursorRef.current) cursorRef.current.classList.toggle(style.cursorOn, on);
  };

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const pos = cursorPos.current;
    let raf;
    const onMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!pos.on) {
        pos.cx = pos.x;
        pos.cy = pos.y;
      }
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      pos.cx += (pos.x - pos.cx) * 0.2;
      pos.cy += (pos.y - pos.cy) * 0.2;
      if (cursorRef.current) cursorRef.current.style.transform = `translate3d(${pos.cx}px, ${pos.cy}px, 0)`;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id={id} className={style.wrap}>
      <Floaters items={FLOATERS} />
      <h2 className={style.heading} aria-label={title}>
        <Marquee text={title} />
      </h2>

      <div className={style.table}>
        <div className={style.head}>
          <span>SELECT PROJECTS</span>
          <span>
            {pad(1)} — {pad(N)}
          </span>
        </div>

        <ol className={style.list}>
          {works.map((work, i) => (
            <li key={work.nameAbbr} className={style.row}>
              {/* 1열: 번호·정보 */}
              <div className={style.meta}>
                <span className={style.idx}>{pad(i + 1)}</span>
                <ul className={style.chips} aria-label="프로젝트 정보">
                  <li>{work.client}</li>
                  <li>{work.period}</li>
                  {work.keyword && work.keyword.slice(0, 3).map((k) => <li key={k}>{k}</li>)}
                </ul>
              </div>

              {/* 2열: 제목·설명 */}
              <div className={style.text}>
                <h3 className={style.title}>{work.name}</h3>
                <p className={style.desc}>{work.description || work.summary}</p>
                <DetailLink work={work} className={style.view_link} tabIndex={-1} aria-hidden="true">
                  프로젝트 보기
                </DetailLink>
              </div>

              {/* 3열: 화면 */}
              <div className={style.shotCol}>
                <Shot work={work} onHover={setCursorOn} />
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* 마우스 포인터를 따라다니는 안내 */}
      <div ref={cursorRef} className={style.cursor} aria-hidden="true">
        <span className={style.bar}><span className={style.track}>{[0, 1].map((n) => (<span key={n}>VIEW DETAIL · VIEW DETAIL · VIEW DETAIL · VIEW DETAIL · </span>))}</span></span>
      </div>
    </section>
  );
}

export default Showcase;
