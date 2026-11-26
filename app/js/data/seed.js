export const CURRENT_MONTH = '2026-11';
export const TODAY = '2026-11-26';
export const SAVINGS_TRANSFER_DAY = 27;

export const categories = [
  { id: 'housing', name: '주거·관리비', budget: 920000, kind: 'living' },
  { id: 'food', name: '식비', budget: 780000, kind: 'living' },
  { id: 'transport', name: '교통', budget: 320000, kind: 'living' },
  { id: 'telecom', name: '통신', budget: 120000, kind: 'living' },
  { id: 'insurance', name: '보험', budget: 240000, kind: 'living' },
  { id: 'education', name: '교육', budget: 620000, kind: 'living' },
  { id: 'medical', name: '의료', budget: 180000, kind: 'living' },
  { id: 'culture', name: '문화·여가', budget: 300000, kind: 'leisure' },
  { id: 'household', name: '생활용품', budget: 240000, kind: 'living' },
  { id: 'clothing', name: '의류', budget: 150000, kind: 'leisure' },
  { id: 'ceremony', name: '경조사', budget: 200000, kind: 'living' },
  { id: 'other', name: '기타', budget: 280000, kind: 'leisure' },
  { id: 'savings', name: '저축·투자', budget: 500000, kind: 'saving' }
];

const t = (id, date, category, title, method, amount, memo, type = 'expense') => ({
  id, date, category, title, method, amount, memo, type
});

export const transactions = [
  t('t01', '2026-11-01', 'food', '이마트 주간 장보기', '카드', 128460, '쌀, 채소, 돈까스 재료'),
  t('t02', '2026-11-01', 'transport', '서울교통공사', '계좌이체', 3200, '교통카드 충전'),
  t('t03', '2026-11-03', 'housing', '정수기 렌탈', '카드', 29900, '월 렌탈료'),
  t('t04', '2026-11-03', 'transport', '서울교통공사', '계좌이체', 80200, '교통카드 충전·정기권'),
  t('t05', '2026-11-04', 'food', '스타벅스', '카드', 60500, '아메리카노와 샌드위치'),
  t('t06', '2026-11-04', 'education', '아이 학원', '계좌이체', 420000, '영어·수학 11월분'),
  t('t08', '2026-11-05', 'transport', '서울교통공사', '계좌이체', 12200, '주말 외출 왕복'),
  t('t09', '2026-11-05', 'food', 'GS25', '현금', 7200, '우유와 학교 간식'),
  t('t10', '2026-11-05', 'household', '다이소', '카드', 12800, '주방 수납·청소용품'),
  t('t11', '2026-11-06', 'transport', '카카오T', '카드', 11800, '퇴근 후 택시'),
  t('t12', '2026-11-07', 'food', 'CGV 고양스타필드', '카드', 28000, '주말 가족 영화 3인'),
  t('t13', '2026-11-07', 'food', '한식당', '카드', 57900, '외가 방문 점심 3인'),
  t('t14', '2026-11-07', 'food', '배달의민족', '카드', 121000, '주말 가족 외식 3인'),
  t('t15', '2026-11-08', 'food', '파리바게트', '카드', 9600, '가족 주말 아침'),
  t('t16', '2026-11-09', 'household', '쿠팡', '카드', 18700, '세탁세제와 휴지'),
  t('t17', '2026-11-10', 'insurance', '실손보험', '계좌이체', 84000, '실손의료보험료'),
  t('t18', '2026-11-10', 'food', '이마트 주간 장보기', '카드', 106840, '생선, 과일, 반찬 재료'),
  t('t19', '2026-11-11', 'telecom', '통신', '계좌이체', 79800, '휴대폰 2회선·와이파이'),
  t('t20', '2026-11-11', 'transport', '고양버스', '계좌이체', 5600, '교통카드 사용분'),
  t('t21', '2026-11-11', 'clothing', '유아복 매장', '카드', 49000, '아이 겨울 바지'),
  t('t22', '2026-11-12', 'insurance', '자동차보험', '계좌이체', 156000, '자차 월 보험료'),
  t('t23', '2026-11-12', 'food', '맘스터치', '카드', 16200, '아이 방과 후 간식'),
  t('t24', '2026-11-13', 'education', '교보문고', '카드', 38500, '아이 읽기책 3권'),
  t('t25', '2026-11-13', 'transport', '주유소', '카드', 54000, '차량 휘발유'),
  t('t26', '2026-11-14', 'food', '배달의민족', '카드', 13400, '토요일 저녁 3인'),
  t('t27', '2026-11-14', 'medical', '고양척과의원', '카드', 86700, '허리 통원과 물리치료'),
  t('t28', '2026-11-14', 'ceremony', '경조사', '계좌이체', 150000, '친구 결혼 축의금'),
  t('t29', '2026-11-15', 'culture', '유튜브 프리미엄', '카드', 14900, '가족 월 구독'),
  t('t30', '2026-11-15', 'transport', '카카오T', '카드', 14200, '병원 이동 택시'),
  t('t32', '2026-11-16', 'culture', '교보문고', '카드', 12600, '부모님 책 1권'),
  t('t33', '2026-11-17', 'other', '미용실', '카드', 36000, '부모님 헤어컷'),
  t('t34', '2026-11-17', 'household', '쿠팡', '카드', 24600, '아이 장갑·실내화'),
  t('t35', '2026-11-17', 'food', 'GS25', '카드', 8600, '음료와 라면'),
  t('t36', '2026-11-18', 'education', '학교 급식비', '계좌이체', 48200, '11월 급식비'),
  t('t37', '2026-11-18', 'education', '아이 미술학원', '계좌이체', 165000, '11월 원비 재료비 포함'),
  t('t38', '2026-11-18', 'transport', '서울교통공사', '계좌이체', 6400, '외출 충전'),
  t('t39', '2026-11-19', 'medical', '약국', '현금', 8900, '연고와 일반의약품'),
  t('t40', '2026-11-19', 'food', '한솥도시락', '카드', 12800, '점심 2인'),
  t('t41', '2026-11-20', 'culture', '실내 climbing', '카드', 22000, '가족 클라이밍 3인'),
  t('t42', '2026-11-20', 'household', '생활협동조합', '현금', 18700, '친환경 세제·행주'),
  t('t43', '2026-11-20', 'food', '스타벅스', '카드', 11700, '주말 외출 커피'),
  t('t44', '2026-11-21', 'food', '이마트 주간 장보기', '카드', 105200, '냉동 김치, 고기, 채소'),
  t('t46', '2026-11-21', 'clothing', '의류매장', '카드', 40000, '부모님 겨울 옷'),
  t('t47', '2026-11-21', 'other', '문구점', '현금', 9600, '학교 준비물'),
  t('t48', '2026-11-22', 'household', '쿠팡 와우', '카드', 7890, '월 멤버십'),
  t('t49', '2026-11-22', 'food', '배달의민족', '카드', 32400, '주말 저녁 피자'),
  t('t50', '2026-11-22', 'culture', '멜론 이용권', '카드', 8900, '11월 음악 이용권'),
  t('t51', '2026-11-23', 'food', '지하철역 빵집', '현금', 7400, '아침 식빵과 우유'),
  t('t52', '2026-11-23', 'household', '다이소', '카드', 15200, '욕실 청소 도구'),
  t('t53', '2026-11-24', 'other', '세탁소', '카드', 23800, '코트와 이불'),
  t('t54', '2026-11-24', 'transport', '주유소', '카드', 48600, '기름 보충'),
  t('t55', '2026-11-24', 'food', '한식뷔페', '카드', 36700, '외가 방문 점심 3인'),
  t('t56', '2026-11-25', 'housing', '관리비', '계좌이체', 64300, '11월 관리비·청소비'),
  t('t57', '2026-11-25', 'housing', '월세', '계좌이체', 850000, '11월 월세'),
  t('t58', '2026-11-26', 'food', '이마트 주간 장보기', '카드', 94300, '제철 채소와 생선'),
  t('i01', '2026-11-02', 'income', '급여 사랑', '계좌이체', 3850000, '11월 급여', 'income'),
  t('t59', '2026-11-26', 'transport', '서울교통공사', '계좌이체', 53000, '외출 교통비 정산'),
  t('t60', '2026-11-26', 'medical', '서울정형외과', '카드', 20100, '허리 물리치료 1회'),
  t('t61', '2026-11-26', 'culture', '고양 아레나', '계좌이체', 124900, '아이 하키 대회 관람 3인'),
  t('t62', '2026-11-26', 'household', '쿠팡', '카드', 58700, '주방 청소 세트와 행주'),
  t('t63', '2026-11-26', 'clothing', '아동복 매장', '카드', 49000, '아이 겨울 점퍼'),
  t('t64', '2026-11-26', 'other', '생활협동조합', '현금', 153300, '친환경 세제와 화장지'),
  t('i02', '2026-11-10', 'income', '급여 배우자', '계좌이체', 2390000, '11월 급여', 'income')
];

export const fixedCosts = [
  { id: 'rent', name: '월세', day: 25, amount: 850000, method: '계좌이체', category: 'housing', enabled: true },
  { id: 'maintenance', name: '관리비', day: 25, amount: 64300, method: '계좌이체', category: 'housing', enabled: true },
  { id: 'mobile', name: '통신', day: 18, amount: 79800, method: '계좌이체', category: 'telecom', enabled: true },
  { id: 'health', name: '실손보험', day: 10, amount: 84000, method: '계좌이체', category: 'insurance', enabled: true },
  { id: 'car', name: '자동차보험', day: 12, amount: 156000, method: '계좌이체', category: 'insurance', enabled: true },
  { id: 'academy', name: '아이 학원', day: 5, amount: 420000, method: '계좌이체', category: 'education', enabled: true },
  { id: 'netflix', name: '넷플릭스', day: 8, amount: 17000, method: '카드', category: 'culture', enabled: true },
  { id: 'youtube', name: '유튜브 프리미엄', day: 15, amount: 14900, method: '카드', category: 'culture', enabled: true },
  { id: 'wow', name: '쿠팡 와우', day: 22, amount: 7890, method: '카드', category: 'household', enabled: true },
  { id: 'jeongsu', name: '정수기 렌탈', day: 3, amount: 29900, method: '카드', category: 'housing', enabled: false }
];

export const goals = [
  { id: 'emergency', name: '비상금', target: 5000000, saved: 3240000, deadline: '2027-06-30', monthly: 300000, note: '실직이나 갑작스러운 지출을 위한 6개월 생활비' },
  { id: 'jeju', name: '제주 여행', target: 1200000, saved: 480000, deadline: '2027-04-30', monthly: 120000, note: '봄 방학, 세 가족이 함께 가는 3박 4일' },
  { id: 'child', name: '아이 교육', target: 10000000, saved: 2150000, deadline: '2030-02-28', monthly: 250000, note: '입학과 이후 배움에 필요한 장기 자금' }
];

export const previousMonth = [
  { id: 'housing', actual: 914300, budget: 900000 },
  { id: 'food', actual: 862000, budget: 760000 },
  { id: 'transport', actual: 320000, budget: 310000 },
  { id: 'telecom', actual: 97800, budget: 120000 },
  { id: 'insurance', actual: 240000, budget: 240000 },
  { id: 'education', actual: 585000, budget: 600000 },
  { id: 'medical', actual: 120000, budget: 170000 },
  { id: 'culture', actual: 220000, budget: 290000 },
  { id: 'household', actual: 195000, budget: 230000 },
  { id: 'clothing', actual: 112000, budget: 140000 },
  { id: 'ceremony', actual: 200000, budget: 190000 },
  { id: 'other', actual: 216800, budget: 270000 },
  { id: 'savings', actual: 0, budget: 480000 }
];

export function octoberBudget() {
  return Object.fromEntries(previousMonth.map((item) => [item.id, item.budget]));
}

export const report = [
  { month: '2026-06', income: 6240000, spending: 4120000 },
  { month: '2026-07', income: 6240000, spending: 4380000 },
  { month: '2026-08', income: 6480000, spending: 4760000 },
  { month: '2026-09', income: 6240000, spending: 4510000 },
  { month: '2026-10', income: 6240000, spending: 4240000 },
  { month: '2026-11', income: 6240000, spending: 3962400 }
];

export const assets = [
  { name: '예금', amount: 8420000, note: '생활비와 세금을 넣어 두는 통장' },
  { name: '적금', amount: 12000000, note: '매월 정기적으로 붓는 자금' },
  { name: '투자', amount: 3600000, note: '장기 자산 배분분' },
  { name: '부채', amount: -1240000, note: '다음 달 신용카드 결제 예정' }
];

export function createSeedState() {
  return structuredClone({
    version: 1,
    household: { name: '세모네 가계부', location: '경기도 고양시', members: 3 },
    month: CURRENT_MONTH,
    budget: categories.reduce((sum, category) => sum + category.budget, 0),
    categories: categories.map(({ id, name, budget, kind }) => ({ id, name, budget, kind })),
    transactions,
    fixedCosts,
    goals,
    previousMonth,
    report,
    assets,
    confirmedMonths: []
  });
}
