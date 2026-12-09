import { useParams } from "react-router-dom";

import Data from "../data/project.json";
import Project from "../component/Project";

function Detail() {
  const { id } = useParams();
  const work = Data.find((item) => item.nameAbbr === id);

  if (!work) return null;

  // 같은 종류 안에서 다음 프로젝트 (상세 페이지가 있는 것만)
  const group = Data.filter((item) => item.type === work.type && item.detail !== false);
  const idx = group.findIndex((item) => item.nameAbbr === work.nameAbbr);
  const next = group.length > 1 ? group[(idx + 1) % group.length] : null;

  return <Project key={work.nameAbbr} {...work} next={next} />;
}
export default Detail;
