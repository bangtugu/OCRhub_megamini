import oracledb

# Oracle Instant Client 경로 지정
oracledb.init_oracle_client(
    lib_dir=r"C:\Users\PC1\Desktop\oracle\instantclient-basic-windows.x64-19.28.0.0.0dbru\instantclient_19_28"
)

def get_connection():
    return oracledb.connect(
        user="아이디",        # 유저 아이디
        password="비밀번호", # 유저 비밀번호
        dsn="localhost:1521/xe"
    )

conn = get_connection()
cursor = conn.cursor()

# FILES 테이블 생성
cursor.execute("""
CREATE TABLE FILES (
    FILE_ID NUMBER PRIMARY KEY,
    TITLE VARCHAR2(255) NOT NULL,
    IS_EXTRACTED_PYTESSERACT NUMBER(1) DEFAULT 0,
    IS_EXTRACTED_EASYOCR NUMBER(1) DEFAULT 0,
    IS_EXTRACTED_PADDLEOCR NUMBER(1) DEFAULT 0,
    CONTENT VARCHAR2(2000)
    KEYWORDS VARCHAR2(500)
)
""")

conn.commit()
cursor.close()
conn.close()

print("✅ FILES 테이블이 OCRHUB 스키마에 생성되었습니다.")
