import React from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import UploadPage from "./UploadPage";
import ResultsPage from "./ResultsPage";

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogoClick = () => {
    if (location.pathname === "/") {
      window.location.reload();
    } else {
      navigate("/");
    }
  };

  return (
    <div className="App">
      {/* 상단 로고 + 페이지 전환 네비게이션 */}
      <div className="app-nav">
        <h1
          onClick={handleLogoClick}
          style={{ cursor: "pointer", margin: 0, padding: "20px 0" }}
        >
          OCRHUB
        </h1>

        {/* 페이지 전환 버튼 중앙 정렬 */}
        <div className="navigation">
          <button
            onClick={() => {
              if (location.pathname === "/") {
                window.location.reload();
              } else {
                navigate("/");
              }
            }}
          >
            Upload
          </button>
          <button
            onClick={() => {
              if (location.pathname === "/results") {
                window.location.reload();
              } else {
                navigate("/results");
              }
            }}
          >
            Results
          </button>
        </div>
      </div>

      {/* 페이지 컨텐츠 */}
      <div className="app-content">
        <Routes>
          <Route path="/" element={<UploadPage />} />
          <Route path="/results" element={<ResultsPage />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
