import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';

function UploadPage() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('업로드');
  const [toast, setToast] = useState(null);
  const dropRef = useRef(null);
  const uploadBtnRef = useRef(null);
  const intervalRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const div = dropRef.current;
    if (!div) return;

    const handleDragOver = (e) => {
      e.preventDefault();
      div.classList.add('drag-over');
    };
    const handleDragLeave = () => div.classList.remove('drag-over');
    const handleDrop = (e) => {
      e.preventDefault();
      div.classList.remove('drag-over');
      const droppedFiles = Array.from(e.dataTransfer.files).filter(
        (f) => f.type === 'application/pdf'
      );
      addFiles(droppedFiles);
    };

    div.addEventListener('dragover', handleDragOver);
    div.addEventListener('dragleave', handleDragLeave);
    div.addEventListener('drop', handleDrop);

    return () => {
      div.removeEventListener('dragover', handleDragOver);
      div.removeEventListener('dragleave', handleDragLeave);
      div.removeEventListener('drop', handleDrop);
    };
  }, []);

  const addFiles = (newFiles) => {
    setFiles((prevFiles) => {
      const existingNames = prevFiles.map((f) => f.name);
      const filtered = newFiles.filter((f) => !existingNames.includes(f.name));
      return [...prevFiles, ...filtered];
    });
  };

  const handleFileChange = (e) => {
    addFiles(Array.from(e.target.files));
    e.target.value = null;
  };

  const handleRemoveFile = (fileName) => {
    setFiles((prev) => prev.filter((f) => f.name !== fileName));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      showToast('파일을 선택해주세요!', uploadBtnRef.current);
      return;
    }

    setLoading(true);
    const dots = ['업로드 중', '업로드 중.', '업로드 중..', '업로드 중...'];
    let i = 0;
    setLoadingText(dots[i % dots.length]);
    intervalRef.current = setInterval(() => {
      i++;
      setLoadingText(dots[i % dots.length]);
    }, 500);

    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    try {
      const response = await fetch(`http://localhost:8000/upload/`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      const data = await response.json();

      const failedFiles = files.filter(
        (file) => data.uploaded_files[file.name] !== 'success'
      );
      setFiles(failedFiles);

      showToast(
        failedFiles.length === 0 ? '업로드 완료!' : '일부 파일 업로드 실패',
        uploadBtnRef.current
      );
    } catch (error) {
      console.error(error);
      showToast('업로드 중 오류 발생', uploadBtnRef.current);
    }

    clearInterval(intervalRef.current);
    setLoadingText('업로드');
    setLoading(false);
    if (uploadBtnRef.current) uploadBtnRef.current.disabled = false;
  };

  const showToast = (message, element) => {
    let x = window.innerWidth / 2;
    let y = window.innerHeight - 50;
    if (element) {
      const rect = element.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top;
    }
    setToast({ message, x, y });
    setTimeout(() => setToast(null), 2000);
  };

  const handleButtonClick = () => {
    if (loadingText === '문서 목록 보기') {
      navigate('/results');
    } else {
      handleUpload();
    }
  };

  return (
    <div className="upload-page-container">
      {/* 드래그앤드롭 */}
      <div
        ref={dropRef}
        className="drop-zone"
        onClick={() => document.getElementById('fileInput').click()}
      >
        <p>클릭해서 파일 선택 또는 드래그앤드롭</p>
        <input
          type="file"
          id="fileInput"
          multiple
          accept=".pdf"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </div>

      {/* 선택 파일 목록 */}
      {files.length > 0 && (
        <div className="file-list-container">
          <h4 style={{ textAlign: 'center' }}>선택한 파일들:</h4>
          <ul className="file-list-scroll">
            {files.map((file) => (
              <li key={file.name} className="file-item">
                <span className="file-name">{file.name}</span>
                <button
                  className="remove-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveFile(file.name);
                  }}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 업로드 버튼 */}
      <button
        ref={uploadBtnRef}
        onClick={handleButtonClick}
        disabled={loading || (loadingText === '업로드' && files.length === 0)}
        className="upload-btn"
      >
        {loading ? loadingText : loadingText}
      </button>

      {toast && (
        <div className="toast" style={{ left: toast.x, top: toast.y }}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default UploadPage;
