import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import Home from "./../pages/Home";
import ScrollToTop from './ScrollToTop';
import SmoothScroll from './SmoothScroll';
import Footer from './Footer';

const Detail = lazy(() => import("../pages/Detail"));

function Layout() {
  return (
    <>
      <SmoothScroll/>
      <ScrollToTop/>
      <main>
        <Routes>
          <Route path="/" element={<Home />}/>
          <Route path="work/:id" element={
            <Suspense fallback={null}>
              <Detail />
            </Suspense>
          }/>
        </Routes>
      </main>
      <Footer/>
    </>
  );
}
export default Layout;
