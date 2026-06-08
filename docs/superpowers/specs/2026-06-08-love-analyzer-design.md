# 썸 신호 분석기 (Love Signal Analyzer) 설계 문서

## 1. 프로젝트 개요
연인 단계 전(썸)의 대화 내용을 AI(LLM)가 분석하여 상대방의 호감도를 수치화하고 시각화하는 React Native 기반 모바일 애플리케이션입니다. 데이터 기반의 투명한 분석 근거와 상대방의 심리(용기 등)를 전달하는 데 초점을 맞춥니다.

## 2. 핵심 기능
- **대화 입력**: 이미지 캡처(OCR) 업로드 및 수동 텍스트 입력 지원.
- **개인정보 보호**: 분석 전 이름 등 식별 정보 익명화 처리.
- **LLM 분석**:
  - 문장별 **관심도(Interest)** 및 **표현 적극성(Expression)** 가중치 부여 (0~10).
  - 각 문장에 대한 **판단 근거** 및 상대방의 **용기 지수(Courage %)** 산출.
  - **밀당 온도계(Push & Pull Meter)**: 대화 주도권 및 균형 분석.
  - **감정 키워드 클라우드(Vibe Cloud)**: 대화 내 주요 키워드 시각화.
- **시각화**:
  - **2D 점 분포도**: X축(관심도), Y축(표현 적극성) 기반의 문장별 분포도.
  - **상세 팝업**: 점 클릭 시 해당 문장, 가중치, 판단 근거, 용기 지수 출력.
  - **결정적 순간 타임라인(Critical Moment Timeline)**: 관계의 터닝포인트 지점 표시.
- **리포트 및 어시스턴트**:
  - 연인 발전 가능성 확률(%).
  - 종합 분석 총평 및 나(사용자)의 노력 포인트 제안.
  - **다음 메시지 시뮬레이터(Reply Assistant)**: 분석 기반 맞춤형 답장 추천 (유머/진지/설렘 버전).
- **데이터 기반 고도화 (AI Feedback Loop)**:
  - 과거 분석 데이터 중 높은 신뢰도를 보인 사례를 DB에서 추출하여 Gemini 프롬프트에 'Few-Shot' 예시로 활용.
  - 데이터가 쌓일수록 해당 사용자와 상대방 특유의 대화 패턴에 최적화된 가중치 부여 가능.

## 3. 기술 스택
- **Frontend**: React Native (TypeScript), Expo (권장)
  - UI: Vanilla CSS/StyleSheet (흰색 & 연분홍색 테마)
  - Charts: `react-native-svg-charts` 또는 `Victory Native`
- **Backend**: Node.js (Express), MVC 패턴
  - Auth: bcrypt (비밀번호 해싱)
- **Database**: MySQL (Local)
- **AI**: Google Gemini Pro (Text) & Gemini Pro Vision (OCR)

## 4. 데이터 모델링 (MySQL)

### member 테이블
| 컬럼명 | 타입 | 설명 |
| :--- | :--- | :--- |
| id | INT (PK, AI) | 고유 ID |
| member_id | VARCHAR(50) | 사용자 아이디 |
| member_pw | VARCHAR(255) | 해싱된 비밀번호 |
| member_gen | ENUM('M', 'F') | 사용자 성별 |
| partner_gen | ENUM('M', 'F') | 상대방 성별 |

### context 테이블
| 컬럼명 | 타입 | 설명 |
| :--- | :--- | :--- |
| id | INT (PK, AI) | 고유 ID |
| member_id | INT (FK) | member 테이블 외래키 |
| communication | TEXT | 대화 원문 |
| analysis_result | JSON | 가중치, 근거, 용기 지수 등 분석 데이터 |
| total_score | FLOAT | 전체 호감 확률 |

## 5. UI/UX 디자인 가이드
- **컨셉**: 깔끔함, 로맨틱, 신뢰감
- **컬러 팔레트**:
  - Primary: `#FFD1DC` (연분홍)
  - Secondary: `#D63384` (짙은 분홍 - 텍스트/포인트)
  - Background: `#FFFFFF` (흰색)
- **주요 화면**:
  1. 로그인/회원가입
  2. 대화 입력 (이미지 선택/텍스트 입력)
  3. 분석 진행 중 (애니메이션)
  4. 결과 리포트 (2D 그래프 & 종합 결과)

## 6. 특이 사항
- LLM 응답에 반드시 'Courage Percentage'를 포함하도록 프롬프트 엔지니어링 수행.
- 사용자가 데이터 신뢰도를 느낄 수 있도록 판단 근거를 상세히 노출.
