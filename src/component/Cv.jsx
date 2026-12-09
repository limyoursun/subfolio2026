import React from "react";
import { gsap } from "gsap";
import { TextPlugin } from "gsap/TextPlugin";

// import style
import style from "./Cv.module.css";

gsap.registerPlugin(TextPlugin);

function Cv() {
  return (
    <section id="cvWrap" className={style.wrap}>
      <div>
        <div>
          더 많은
          <div className={style.scrolling}>
            <ul>
              <li>기본 이력</li>
              <li>경력 활동</li>
              <li>프로젝트</li>
              <li>기술 스택</li>
              <li>기본 이력</li>
            </ul>
          </div>
          정보가 궁금하신가요?
        </div>
        <a
          className={style.cta}
          href="https://www.rallit.com/resumes/1612631@limyoursun/%EC%9E%84%EC%84%A0"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="경력기술서 및 이력서 페이지로 이동 (새 탭)"
        >
          경력기술서 / 이력서 보기
        </a>
      </div>
    </section>
  );
}

export default Cv;
