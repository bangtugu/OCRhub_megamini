```bash

#오라클 11g버전 설치 url
https://www.oracle.com/database/technologies/xe-prior-release-downloads.html
#Oracle Instant Client 설치 url
https://www.oracle.com/database/technologies/instant-client.html
#dbeaver 설치 url (선택)
https://dbeaver.io/download/

#가상환경 생성
conda create -n env_name python=3.10
#가상환경 실행
conda activate env_name

#3070ti, 본인 환경에 맞는 토치, 토치비전 등 우선설치. pip 먼저하면 의존 따라서 cpu버전이 임의로 깔릴 수 있음. 
conda install pytorch torchvision torchaudio pytorch-cuda=12.1 -c pytorch -c nvidia -y

#pytesseract 설정, pykospacing install, paddle 등 수동설치 라이브러리 먼저 설치

pip install -r requirements.txt
cd front
npm install
cd ..

# start.bat 실행
```



최상위 디렉토리 `db_connect.py`

```bash
# Oracle Instant Client 다운로드 받은 경로 설정
lib_dir = 'PATH'
# ex ) C:\Users\PC1\Desktop\oracle\instantclient-basic-windows.x64-19.28.0.0.0dbru\instantclient_19_28
# 오라클 테이블에 맞는 아이디, 비밀번호 입력
user = '아이디'
password = '비밀번호'
```

`create_table.py`

```sql
# 파이썬 코드로 테이블 만드는거 권장하는 방법 X 하지만 편하죠?
CREATE TABLE FILES (
    FILE_ID NUMBER PRIMARY KEY,
    TITLE VARCHAR2(255) NOT NULL,
    IS_EXTRACTED_PYTESSERACT NUMBER(1) DEFAULT 0,
    IS_EXTRACTED_EASYOCR NUMBER(1) DEFAULT 0,
    IS_EXTRACTED_PADDLEOCR NUMBER(1) DEFAULT 0,
    CONTENT VARCHAR2(2000)
    KEYWORDS VARCHAR2(500)
)
```

`drop_table.py`

```sql
# 말그대로 테이블 드랍하는 코드
```



#### !!각 Backend 내부 db.py에도 user, password, path 설정 해줘야함!!







`gemma3:1b` 활성화되어있는 (다운로드받아져있는) `OLLAMA` 실행



* start.bat 실행시 15초 간격으로 순서대로 아래 서버 실행됨.
  * pytesseract ocr 서버
  * easyocr 서버
  * paddleocr 서버
  * file manager (업로드, 다운로드 api 담당 서버)
  * briefer (gemma3 활용 요약 및 키워드 추출 서버)
  * extract manager (ocr 관리하는 서버)
  * front





## 업로드 페이지

말그대로 업로드 페이지. 클릭 및 드래그앤드랍으로 pdf 파일 선택 가능, 다른 타입들은 걸러냄.

업로드시 백엔드로 단순 업로드



## 결과 페이지

db에서 가장 최근에 업로드 된 순으로 문서 10개씩 페이지 슬라이싱 해서 받아옴

처리 완료된 (추출 및 요약까지 모두 완료된) 문서의 경우 클릭하면 요약 내용, 키워드, 각 ocr별 추출txt 불러와서 보여줌. 원본pdf및 보여주는 내용들 다 개별 다운로드 가능

검색 : 검색어가 제목이나 키워드에 포함되어있는 문서들 보여줌.



### 백엔드

#### 각 ocr 서버

extract manager로부터 file_id 리스트 받으면, 각 파일들에 대해 텍스트 추출 진행 후 db에 해당 ocr 추출여부 갱신하고 추출 txt 저장

* easyocr의 경우에만, 추출 이후 briefer에 file_id 보냄.



#### extract_manager

각 ocr 서버로 텍스트 추출할 file_id 리스트 보내는 서버.

file_manager에서 업로드가 발생할때도 이벤트 받아서 동일하게 ocr서버에 리스트 보낸다.

맨 처음 서버 실행될때, 이후 5분마다 주기적으로 db에서 ocr 하나라도 추출 안된 fild_id 탐색해서, 해당 ocr들에 요청 보냄.



#### briefer

easyocr 서버로부터 file_ids 받거나, extract_manager처럼 서버 실행시, 이후 5분마다

content(요약내용저장컬럼)가 비어있는데 easyocr 추출은 진행된 파일들 db에서 탐색 후

해당 파일들 gemma3:1b 모델에 요약 및 키워드 추출 요청, 응답 받아서 db 기록함



#### file_manager

전체적인 파일 업로드, 다운로드, file리스트, 검색, file조회 등 프론트와 API 통신하는 서버



![image-20251021095232007](md-images/image-20251021095232007.png)





![image-20251021095251752](md-images/image-20251021095251752.png)









![image-20251021095311275](md-images/image-20251021095311275.png)







![image-20251021095334817](md-images/image-20251021095334817.png)







![image-20251021095400820](md-images/image-20251021095400820.png)
