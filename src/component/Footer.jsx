import style from "./Footer.module.css";

/* 모든 페이지 맨 아래 카피라이트 */
function Footer() {
  return (
    <footer className={style.footer}>
      <span>© 2026 <span style={{ textTransform: "none" }}>limyoursun</span></span>
      <span>ALL RIGHTS RESERVED</span>
    </footer>
  );
}

export default Footer;
