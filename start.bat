@echo off
REM ========================================================
REM 🚀 서버 자동 실행 스크립트
REM  - 순차 실행 (15초 간격)
REM  - conda 환경 자동 활성화
REM  - OpenMP 충돌 방지 포함
REM ========================================================

chcp 65001 >nul
:: ==== 경로 / 환경 설정 ====
set "BASE_DIR=C:\Users\Bangtugu\Desktop\main_back"
set "FRONT_DIR=C:\Users\Bangtugu\Desktop\main_back"
set "CONDA_ENV=oracle"

:: ==== Conda 환경 경로 인식 ====
CALL conda activate %CONDA_ENV% >nul 2>&1
IF ERRORLEVEL 1 (
    echo [ERROR] conda 환경 "%CONDA_ENV%" 활성화 실패. 수동으로 경로 확인 필요.
    pause
    exit /b
)

echo.
echo [INFO] ===== 서버 자동 실행 시작 =====
echo [INFO] BASE_DIR: %BASE_DIR%
echo [INFO] CONDA_ENV: %CONDA_ENV%
echo.

:: -----------------------------
echo [1/7] Pytesseract OCR 실행 중...
start cmd /k "set KMP_DUPLICATE_LIB_OK=TRUE && conda activate %CONDA_ENV% && cd /d %BASE_DIR%\extractor_pytesseract && python main.py"
timeout /t 15 /nobreak

:: -----------------------------
echo [2/7] EasyOCR 실행 중...
start cmd /k "set KMP_DUPLICATE_LIB_OK=TRUE && conda activate %CONDA_ENV% && cd /d %BASE_DIR%\extractor_easyocr && python main.py"
timeout /t 15 /nobreak

:: -----------------------------
echo [3/7] PaddleOCR 실행 중...
start cmd /k "set KMP_DUPLICATE_LIB_OK=TRUE && conda activate %CONDA_ENV% && cd /d %BASE_DIR%\extractor_paddleocr && python main.py"
timeout /t 15 /nobreak

:: -----------------------------
echo [4/7] File Manager 실행 중...
start cmd /k "conda activate %CONDA_ENV% && cd /d %BASE_DIR%\file_manager && python main.py"
timeout /t 15 /nobreak

:: -----------------------------
echo [5/7] Briefer 실행 중...
start cmd /k "conda activate %CONDA_ENV% && cd /d %BASE_DIR%\briefer && python main.py"
timeout /t 15 /nobreak

:: -----------------------------
echo [6/7] Extract Manager 실행 중...
start cmd /k "conda activate %CONDA_ENV% && cd /d %BASE_DIR%\extract_manager && python main.py"
timeout /t 15 /nobreak

:: -----------------------------
echo [7/7] React Frontend 실행 중...
start cmd /k "cd /d %FRONT_DIR% && npm start"

echo.
echo ✅ 모든 서버 실행 완료!
pause