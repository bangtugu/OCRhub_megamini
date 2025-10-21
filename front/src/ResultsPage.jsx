import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function ResultsPage() {
  const [files, setFiles] = useState([]);
  const [expandedFile, setExpandedFile] = useState(null);
  const [ocrTexts, setOcrTexts] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10;

  // -------------------------
  // 서버에서 파일 목록 가져오기
  // -------------------------
  const fetchFiles = async (page = 1, search = "") => {
    try {
      const res = await axios.get(
        `http://localhost:8000/files?page=${page}&limit=${itemsPerPage}&search=${encodeURIComponent(search)}`
      );
      setFiles(res.data.files);
      setTotalCount(res.data.total_count);
      setCurrentPage(page);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFiles(1);
  }, []);

  // -------------------------
  // 상태 계산
  // -------------------------
  const getStatus = (file) => {
    const { is_extracted_pytesseract, is_extracted_easyocr, is_extracted_paddleocr, content } = file;
    if (is_extracted_pytesseract && is_extracted_easyocr && is_extracted_paddleocr) {
      return content ? "처리 완료" : "요약 대기중";
    } else if (is_extracted_pytesseract || is_extracted_easyocr || is_extracted_paddleocr) {
      return "추출 중";
    } else {
      return "대기 중";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "대기 중": return "#888";
      case "추출 중": return "#f0ad4e";
      case "처리 완료": return "#5cb85c";
      case "요약 대기중": return "#5bc0de";
      default: return "#fff";
    }
  };

  const getKeywords = (file) => {
    if (!file.keywords) return "없음";
    const keywords = file.keywords.split(",").map((k) => k.trim()).filter(Boolean).slice(0, 4);
    return keywords.length ? keywords.join(", ") : "없음";
  };

  // -------------------------
  // OCR 텍스트 가져오기
  // -------------------------
  const fetchOcrTexts = async (file_id) => {
    try {
      const res = await axios.get(`http://localhost:8000/file/${file_id}`);
      setOcrTexts((prev) => ({ ...prev, [file_id]: res.data.ocr_texts }));
    } catch (err) {
      console.error(err);
      alert("OCR 텍스트 가져오기 실패");
    }
  };

  const toggleExpand = (file) => {
    const status = getStatus(file);
    if (status !== "처리 완료") return;
    if (expandedFile?.file_id === file.file_id) {
      setExpandedFile(null);
    } else {
      if (!ocrTexts[file.file_id]) fetchOcrTexts(file.file_id);
      setExpandedFile(file);
    }
  };

  // -------------------------
  // 페이지네이션
  // -------------------------
  const totalPages = Math.ceil(totalCount / itemsPerPage);
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      fetchFiles(page, searchTerm);
      window.scrollTo(0, 0);
    }
  };

  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    fetchFiles(1, term);
  };

  // -------------------------
  // 다운로드
  // -------------------------
  const downloadText = (filename, text) => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  const downloadPdf = async (file_id, title) => {
    try {
      const response = await fetch(`http://localhost:8000/download/pdf/${file_id}`);
      if (!response.ok) throw new Error("PDF 다운로드 실패");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("PDF 다운로드 실패");
    }
  };

  return (
    <div className="results-container">
      {/* 제목 + 검색 */}
      <div className="results-header">
        <h2 className="results-title">문서 결과</h2>
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="검색 (제목 또는 키워드)"
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
      </div>

      {/* 파일 리스트 */}
      <ul className="file-list">
        {files.map((file) => {
          const status = getStatus(file);
          return (
            <li
              key={file.file_id}
              className="file-item"
              onClick={() => toggleExpand(file)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 15px",
                marginBottom: "5px",
                backgroundColor: "rgba(255,255,255,0.05)",
                borderRadius: "5px",
                cursor: status === "처리 완료" ? "pointer" : "default",
                color: "#fff",
              }}
            >
              <span>{file.title}</span>
              <span style={{ fontWeight: "bold", color: getStatusColor(status) }}>{status}</span>
            </li>
          );
        })}
      </ul>

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="pagination">
          <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
            이전
          </button>
          <span>{currentPage} / {totalPages}</span>
          <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
            다음
          </button>
        </div>
      )}

      {/* 상세보기 오버레이 */}
      {expandedFile && (
        <div className="overlay" onClick={() => setExpandedFile(null)}>
          <div className="overlay-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn-top" onClick={() => setExpandedFile(null)}>닫기 ✕</button>

            {/* 요약 + PDF 다운로드 */}
            <div className="summary-section">
              <div className="download-row">
                <div
                  className="download-btn"
                  onClick={() => downloadText(`${expandedFile.title}_summary.txt`, expandedFile.content)}
                >
                  <span className="download-icon">💾</span> 요약
                </div>
                <div
                  className="download-btn"
                  onClick={() => downloadPdf(expandedFile.file_id, expandedFile.title)}
                >
                  <span className="download-icon">💾</span> 원본 PDF
                </div>
              </div>
              <p>{expandedFile.content || "없음"}</p>
              <h4>키워드</h4>
              <p>{getKeywords(expandedFile)}</p>
            </div>

            {/* OCR 결과 */}
            <div className="ocr-results-grid">
              {["pytesseract", "easyocr", "paddleocr"].map((ocrType) => (
                <div key={ocrType} className="ocr-column">
                  <div
                    className="download-btn ocr-title"
                    onClick={() =>
                      downloadText(`${expandedFile.title}_${ocrType}.txt`, ocrTexts[expandedFile.file_id]?.[ocrType] || "")
                    }
                  >
                    <span className="download-icon">💾</span> {ocrType.toUpperCase()}
                  </div>
                  <div className="ocr-text-box">
                    {ocrTexts[expandedFile.file_id]?.[ocrType] || "결과 없음"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResultsPage;
