import { useLocation, useNavigate } from 'react-router-dom';

// public/ 안의 파일 경로(예: "images/hero.jpg")를 배포 주소(base)에 맞게 바꾼다.
export function asset(path) {
  if (!path || /^https?:\/\//.test(path)) return path;
  return import.meta.env.BASE_URL + path.replace(/^\//, '');
}

// 이미지 파일이 아직 없을 때 깨진 아이콘 대신 빈 칸으로 둔다.
export function hideOnError(e) {
  e.currentTarget.style.visibility = 'hidden';
}

// HashRouter에서는 #about 같은 앵커를 쓸 수 없으므로(# 뒤가 라우트 주소),
// 메인 화면의 섹션으로 스크롤하는 함수를 따로 둔다.
export function useScrollToSection() {
  const location = useLocation();
  const navigate = useNavigate();
  return (id) => {
    if (location.pathname === '/') {
      document.getElementById(id)?.scrollIntoView();
    } else {
      navigate('/', { state: { scrollTo: id } });
    }
  };
}
