// import component
import Main from "./../component/Main";
import Intro from "../component/Intro";
import Showcase from "../component/Showcase";
import SideCards from "../component/SideCards";
import Cv from "./../component/Cv";

function Home() {
  return (
    <>
      <Main />
      <Intro />
      <Showcase id="workWrap" />
      <SideCards id="sideWrap" />
      <Cv/>
    </>
  );
}
export default Home;
