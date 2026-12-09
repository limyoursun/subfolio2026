import React from "react";
import style from "./Marquee.module.css";

/* 같은 문구가 띠처럼 계속 지나가는 장식 (스크린리더에는 숨김) */
function Marquee({ text, count = 6, speed = 28 }) {
  const group = (
    <span className={style.group}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={style.item}>
          {text}
        </span>
      ))}
    </span>
  );
  return (
    <div className={style.band} aria-hidden="true">
      <div className={style.track} style={{ animationDuration: `${speed}s` }}>
        {group}
        {group}
      </div>
    </div>
  );
}

export default Marquee;
