import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";
import Floaters from "./Floaters";

/* style */
import style from "./Project.module.css";

const FLOATERS = [
  { type: "starYellow", left: 96, top: 38, size: 5.4, speed: 0.6, rot: 12 },
  { type: "sparkPink", left: 50, top: 46, size: 5.4, speed: 0.8, rot: 0, hideSm: true },
  { type: "tapeYellowZig", left: 97, top: 58, size: 14, speed: 0.5, rot: -10, hideSm: true },
  { type: "clover", left: 3, top: 84, size: 9.5, speed: 0.55, rot: -14 },
  { type: "tapeGreen", left: 6, top: 58, size: 14, speed: 0.45, rot: -6, hideSm: true },
];

const baseUrl = `${import.meta.env.BASE_URL}images/`;
gsap.registerPlugin(ScrollTrigger, SplitType);

const escHtml = (s) => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const KEYWORDS = new Set(["export","function","return","const","let","var","if","else","await","async","import","from","new","typeof","this"]);
const BOOLEANS = new Set(["true","false","null","undefined"]);

function highlightCode(code) {
  const t = [];
  let i = 0;
  while (i < code.length) {
    if (code[i] === "/" && code[i+1] === "/") {
      let e = code.indexOf("\n", i); if (e === -1) e = code.length;
      t.push(`<span class="hl-cm">${escHtml(code.slice(i, e))}</span>`);
      i = e;
    } else if (code[i] === '"' || code[i] === "'" || code[i] === "`") {
      const q = code[i]; let j = i + 1;
      while (j < code.length && code[j] !== q) { if (code[j] === "\\") j++; j++; }
      t.push(`<span class="hl-str">${escHtml(code.slice(i, j + 1))}</span>`);
      i = j + 1;
    } else if (/[a-zA-Z_$]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[a-zA-Z0-9_$]/.test(code[j])) j++;
      const w = code.slice(i, j);
      if (KEYWORDS.has(w)) t.push(`<span class="hl-kw">${w}</span>`);
      else if (BOOLEANS.has(w)) t.push(`<span class="hl-bool">${w}</span>`);
      else t.push(`<span class="hl-id">${escHtml(w)}</span>`);
      i = j;
    } else if (/[0-9]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[0-9.]/.test(code[j])) j++;
      t.push(`<span class="hl-num">${code.slice(i, j)}</span>`);
      i = j;
    } else {
      t.push(escHtml(code[i]));
      i++;
    }
  }
  return t.join("");
}

/* 화면 캡처: 가로 이미지는 그대로, 세로로 긴 이미지는 가로로 긴 판 안에 한 번 감싸서 보여준다 */
function ShotFrame({ src, alt }) {
  const [ratio, setRatio] = useState(0); // 가로/세로
  const check = (el) => {
    if (el && el.naturalWidth) setRatio(el.naturalWidth / el.naturalHeight);
  };
  const tall = ratio > 0 && ratio < 0.9;
  const frame = (
    <div className="browser_frame">
      <div className="browser_bar">
        <span></span><span></span><span></span>
        <div className="browser_url"></div>
      </div>
      <img ref={check} onLoad={(e) => check(e.currentTarget)} src={src} alt={alt} />
    </div>
  );
  return tall ? (
    <div className={style.wide} style={{ "--r": ratio }}>
      {frame}
    </div>
  ) : (
    frame
  );
}

function Project({next, nameAbbr, bg, summary, client, period, keyword, name, url, duties, story, images, code}) {

  useEffect(() => {
    const ourText = new SplitType("span.tit", { types: "chars" });
    const chars = ourText.chars;
    gsap.fromTo(chars, { y: 200, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.03, duration: 1, ease: "power4.out"});
    gsap.fromTo(".title_info > *", {y: 100, opacity: 0}, {y: 0, opacity: 1, stagger: 0.1, duration: 1.3, delay: 0.7, ease: "power4.inOut"});
    
  }, [images]);

  // 뒤로가기: 사이트 안에서 왔으면 이전 화면(스크롤 위치 복원), 바로 들어왔으면 메인으로
  const navigate = useNavigate();
  const location = useLocation();
  const goBack = () => {
    if (location.key !== "default") navigate(-1);
    else navigate("/");
  };

  return (
    <section className={style.wrap}>
      <button type="button" className={style.back} onClick={goBack} aria-label="이전 페이지로 돌아가기">
        BACK
      </button>
      <Floaters items={FLOATERS} />
      <header className={style.title}>
        <div className={style.topline}>
          <span>PROJECT</span>
          <span>{nameAbbr}</span>
        </div>
        <h2 aria-label={name}>
          {name.split("").map((title, index) => (
            <span key={index} className="tit" aria-hidden="true">{title}</span>
          ))}
        </h2>
        <div className={`${style.title_info} title_info`}>
          <div className={style.summaryCol}>
            <p className={style.summary}>{summary}</p>
            {url && (
              <a className={style.go} href={url} target="_blank" rel="noopener noreferrer">
                라이브 사이트 보기
              </a>
            )}
          </div>
          <dl className={style.facts}>
            <div>
              <dt>Client</dt>
              <dd>{client}</dd>
            </div>
            <div>
              <dt>Period</dt>
              <dd>{period}</dd>
            </div>
            <div>
              <dt>Keyword</dt>
              <dd className={style.chips}>
                {keyword.map((kw, index) => (
                  <span key={index}>{kw}</span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <div className={style.ticker} style={{background: `${bg[1]}`}} aria-hidden="true">
        <div className={style.tickerTrack}>
          {[0, 1].map((g) => (
            <div key={g} className={style.tickerGroup}>
              {Array.from({ length: 8 }).map((_, i) => (
                <span key={i}>DESCRIPTION</span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className={`${style.info} detail`}>
        <div className={style.desc}>
          <section className={style.section}>
            <h3 className={style.label}>Background</h3>
            <div className={style.text}>
              <p>{duties}</p>
            </div>
          </section>
          <section className={style.section}>
            <h3 className={style.label}>Highlights</h3>
            <div className={style.text}>
              {story.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </section>
        </div>

        <div className={style.shots}>
          {images.slice(3, 6).map((img, index) => img[0] && (
            <figure key={index} className={style.shot}>
              <ShotFrame src={`${baseUrl}img_${nameAbbr}_${index + 1}.webp`} alt={img[1]} />
              <figcaption>{String(index + 1).padStart(2, "0")} — SCREEN</figcaption>
            </figure>
          ))}
          {code && code.map((block, index) => (
            <div key={index} className={style.code_block}>
              <div className={style.code_header}>
                <span></span><span></span><span></span>
                <p>{block.title}</p>
              </div>
              <pre><code dangerouslySetInnerHTML={{ __html: highlightCode(block.content) }} /></pre>
            </div>
          ))}
        </div>
      </div>

      {next && (
        <Link className={style.next} to={`/work/${next.nameAbbr}`} aria-label={`다음 프로젝트 ${next.name}`}>
          <span className={style.nextLabel}>NEXT PROJECT</span>
          <span className={style.nextBody}>
            <span className={style.nextName}>{next.name}</span>
            <span className={style.nextGo}>케이스 스터디 보기</span>
          </span>
          <span className={style.nextThumb}>
            <img src={`${baseUrl}img_${next.nameAbbr}_1.webp`} alt="" loading="lazy" />
          </span>
        </Link>
      )}
    </section>
  );
}

export default Project;