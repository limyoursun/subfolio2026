import React, { useState } from "react";
import { Link } from "react-router-dom";

import Data from "../data/project.json";
import Marquee from "./Marquee";
import Floaters from "./Floaters";
import style from "./SideCards.module.css";

const sideProjects = Data.filter((work) => work.type === "side");
const baseUrl = `${import.meta.env.BASE_URL}images/`;

const HEADING = "SIDE PROJECTS";

const FLOATERS = [
  { type: "paperMeadow", corner: "bl", size: 15 },
  { type: "heartRed", left: 96, top: 30, size: 6.8, speed: 0.6, rot: 12 },
  { type: "sparkPink", left: 50, top: 8, size: 5.4, speed: 0.8, rot: 0, hideSm: true },
  { type: "tapeBlue", left: 96, top: 78, size: 6.8, speed: 0.5, rot: -10 },
  { type: "squiggleOrange", left: 4, top: 40, size: 6.8, speed: 0.1, rot: -14 },
];

// 프로젝트 이동: 상세 페이지가 있으면 상세, 없으면 사이트로
function ProjectLink({ work, className, children, ...rest }) {
  if (work.detail === false) {
    return (
      <a className={className} href={work.url} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link className={className} to={`work/${work.nameAbbr}`} {...rest}>
      {children}
    </Link>
  );
}

function SideCards({ id = "sideWrap" }) {
  const [active, setActive] = useState(0);

  return (
    <section id={id} className={style.wrap}>
      <Floaters items={FLOATERS} />
      <h2 className={style.heading} aria-label={HEADING}>
        <Marquee text={HEADING} count={5} speed={32} />
      </h2>

      <div className={style.table}>
        <div className={style.head}>SELECT SIDE PROJECTS</div>
        <div className={style.body}>
          <ul className={style.list}>
            {sideProjects.map((work, i) => (
              <li
                key={work.nameAbbr}
                className={`${style.row} ${i === active ? style.on : ""}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <ProjectLink work={work} className={style.name} aria-label={`${work.name} 프로젝트 보기`}>
                  <span>{work.name}</span>
                  <span className={style.view} aria-hidden="true">
                    프로젝트 보기
                  </span>
                </ProjectLink>
                <ul className={style.chips} aria-label="프로젝트 정보">
                  <li>{work.period}</li>
                  <li>{work.client}</li>
                  {work.keyword.slice(0, 3).map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
                {/* 모바일/태블릿: 행마다 이미지 */}
                <img className={style.mImg} src={`${baseUrl}img_${work.nameAbbr}_1.webp`} alt="" loading="lazy" />
              </li>
            ))}
          </ul>

          {/* 데스크톱: 선택한 프로젝트의 미리보기 */}
          <div className={style.preview}>
            {sideProjects.map((work, i) => (
              <div key={work.nameAbbr} className={`${style.frame} ${i === active ? style.frameOn : ""}`} onMouseEnter={() => setActive(i)}>
                <ProjectLink
                  work={work}
                  className={style.shot}
                  tabIndex={-1}
                  aria-label={`${work.name} 프로젝트 보기`}
                >
                  <img src={`${baseUrl}img_${work.nameAbbr}_1.webp`} alt="" loading="lazy" />
                </ProjectLink>
                <ul className={style.pChips}>
                  <li>{work.period}</li>
                  <li>{work.client}</li>
                  {work.keyword.slice(0, 3).map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SideCards;
