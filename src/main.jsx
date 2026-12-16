import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';

// HashRouter: 주소가 /#/project/gateway 처럼 # 뒤에 붙는다.
// GitHub Pages는 # 뒤를 서버로 보내지 않으므로, 상세 페이지에서 새로고침해도 404가 나지 않는다.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>
);
