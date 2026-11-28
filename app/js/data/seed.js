export const CURRENT_MONTH = '2026-11';
export const TODAY = '2026-11-26';
export const SAVINGS_TRANSFER_DAY = 27;

export const categories = [
  { id: 'housing', name: '주거·관리비', budget: 920000, kind: 'living', color: '#146B4A' },
  { id: 'food', name: '식비', budget: 780000, kind: 'living', color: '#BE4B2B' },
  { id: 'transport', name: '교통', budget: 320000, kind: 'living', color: '#35607A' },
  { id: 'telecom', name: '통신', budget: 120000, kind: 'living', color: '#6C7F63' },
  { id: 'insurance', name: '보험', budget: 240000, kind: 'living', color: '#8A5A44' },
  { id: 'education', name: '교육', budget: 620000, kind: 'living', color: '#A7812C' },
  { id: 'medical', name: '의료', budget: 180000, kind: 'living', color: '#577A72' },
  { id: 'culture', name: '문화·여가', budget: 300000, kind: 'leisure', color: '#8C5B7A' },
  { id: 'household', name: '생활용품', budget: 240000, kind: 'living', color: '#7C6A44' },
  { id: 'clothing', name: '의류', budget: 150000, kind: 'leisure', color: '#7A4E4E' },
  { id: 'ceremony', name: '경조사', budget: 200000, kind: 'living', color: '#9A6B2F' },
  { id: 'other', name: '기타', budget: 280000, kind: 'leisure', color: '#5A6F6A' },
  { id: 'savings', name: '저축·투자', budget: 500000, kind: 'saving', color: '#2F5D50' }
];

const t = (id, date, category, title, method, amount, memo, type = 'expense') => ({
  id, date, category, title, method, amount, memo, type
});

export const transactions = [
  t('t01', '2026-11-01', 'food', '이마트 주간 장보기', '카드', 118460, '쌀, 채소, 돈까스 재료'),
  t('t02', '2026-11-01', 'food', '파리바게뜨', '카드', 9600, '가족 주말 아침 빵'),
  t('t03', '2026-11-01', 'transport', '서울교통공사', '계좌이체', 3200, '교통카드 충전'),
  t('t04', '2026-11-02', 'food', '동네 커피집', '카드', 4500, '출근길 아메리카노'),
  t('t05', '2026-11-02', 'food', 'GS25', '카드', 4800, '우유와 삶은 계란'),
  t('t06', '2026-11-02', 'education', '문구점', '현금', 6400, '알림장과 연필'),
  t('t07', '2026-11-03', 'housing', '정수기 렌탈', '카드', 29900, '월 렌탈료'),
  t('t08', '2026-11-03', 'transport', '서울교통공사', '계좌이체', 80200, '교통카드 충전·정기권'),
  t('t09', '2026-11-03', 'household', '다이소', '카드', 12800, '주방 수납·청소용품'),
  t('t10', '2026-11-03', 'food', '김밥천국', '현금', 8500, '점심 2인 김밥'),
  t('t11', '2026-11-04', 'food', '스타벅스', '카드', 6500, '아메리카노와 샌드위치'),
  t('t12', '2026-11-04', 'education', '아이 학원', '계좌이체', 420000, '영어·수학 11월분'),
  t('t13', '2026-11-04', 'transport', '카카오T', '카드', 7200, '비 오는 날 퇴근 택시'),
  t('t14', '2026-11-05', 'food', 'GS25', '현금', 7200, '우유와 학교 간식'),
  t('t15', '2026-11-05', 'transport', '서울교통공사', '계좌이체', 12200, '주말 외출 왕복'),
  t('t16', '2026-11-05', 'household', '다이소', '카드', 8600, '욕실 수납 바구니'),
  t('t17', '2026-11-05', 'food', '한솥도시락', '카드', 8900, '점심 2인'),
  t('t18', '2026-11-06', 'transport', '카카오T', '카드', 11800, '퇴근 후 택시'),
  t('t19', '2026-11-06', 'food', '분식집', '현금', 14000, '떡볶이와 김밥 3인'),
  t('t20', '2026-11-06', 'culture', '교보문고', '카드', 15200, '아이 문제집 한 권'),
  t('t21', '2026-11-07', 'culture', 'CGV 고양스타필드', '카드', 28000, '주말 가족 영화 3인'),
  t('t22', '2026-11-07', 'food', '한식당', '카드', 44900, '외가 방문 점심 3인'),
  t('t23', '2026-11-07', 'food', '배달의민족', '카드', 39400, '주말 저녁 치킨 3인'),
  t('t24', '2026-11-08', 'food', '이마트', '카드', 46300, '주말 장보기 과일·우유'),
  t('t25', '2026-11-08', 'culture', '넷플릭스', '카드', 17000, '가족 월 구독'),
  t('t26', '2026-11-08', 'food', '스타필드 카페', '카드', 9800, '아이 간식과 커피'),
  t('t27', '2026-11-08', 'transport', '고양버스', '현금', 3000, '아파트 앞 버스'),
  t('t28', '2026-11-09', 'household', '쿠팡', '카드', 18700, '세탁세제와 휴지'),
  t('t29', '2026-11-09', 'food', '김치찌개집', '현금', 9000, '점심 1인'),
  t('t30', '2026-11-09', 'transport', '서울교통공사', '계좌이체', 5600, '버스 왕복'),
  t('t31', '2026-11-10', 'insurance', '실손보험', '계좌이체', 84000, '실손의료보험료'),
  t('t32', '2026-11-10', 'food', '이마트 주간 장보기', '카드', 96840, '생선, 과일, 반찬 재료'),
  t('t33', '2026-11-10', 'food', 'CU 편의점', '카드', 5900, '아이 간식과 음료'),
  t('t34', '2026-11-11', 'telecom', '통신', '계좌이체', 79800, '휴대폰 2회선·와이파이'),
  t('t35', '2026-11-11', 'clothing', '유아복 매장', '카드', 49000, '아이 겨울 바지'),
  t('t36', '2026-11-11', 'food', '동네 빵집', '현금', 6800, '아침 식빵과 우유'),
  t('t37', '2026-11-12', 'insurance', '자동차보험', '계좌이체', 156000, '자차 월 보험료'),
  t('t38', '2026-11-12', 'food', '맘스터치', '카드', 16200, '아이 방과 후 간식'),
  t('t39', '2026-11-12', 'household', '다이소', '카드', 7400, '주방 수세미와 고무장갑'),
  t('t40', '2026-11-13', 'education', '교보문고', '카드', 38500, '아이 읽기책 3권'),
  t('t41', '2026-11-13', 'transport', '주유소', '카드', 54000, '차량 휘발유'),
  t('t42', '2026-11-13', 'food', 'GS25', '현금', 5400, '음료와 과자'),
  t('t43', '2026-11-13', 'food', '중식당', '카드', 18000, '금요일 점심 2인'),
  t('t44', '2026-11-14', 'food', '배달의민족', '카드', 28400, '토요일 저녁 3인'),
  t('t45', '2026-11-14', 'medical', '고양척과의원', '카드', 86700, '허리 통원과 물리치료'),
  t('t46', '2026-11-14', 'ceremony', '경조사', '계좌이체', 150000, '친구 결혼 축의금'),
  t('t47', '2026-11-14', 'food', '스타필드 카페', '카드', 12400, '가족 음료'),
  t('t48', '2026-11-15', 'culture', '유튜브 프리미엄', '카드', 14900, '가족 월 구독'),
  t('t49', '2026-11-15', 'transport', '카카오T', '카드', 14200, '병원 이동 택시'),
  t('t50', '2026-11-15', 'food', '이마트', '카드', 38900, '일요일 장보기 채소·계란'),
  t('t51', '2026-11-15', 'household', '생활협동조합', '현금', 12300, '친환경 세제 리필'),
  t('t52', '2026-11-16', 'culture', '교보문고', '카드', 12600, '부모님 책 1권'),
  t('t53', '2026-11-16', 'food', '김밥집', '현금', 7500, '점심 1인'),
  t('t54', '2026-11-16', 'transport', '서울교통공사', '계좌이체', 4800, '버스 왕복'),
  t('t55', '2026-11-17', 'other', '미용실', '카드', 36000, '부모님 헤어컷'),
  t('t56', '2026-11-17', 'household', '쿠팡', '카드', 24600, '아이 장갑·실내화'),
  t('t57', '2026-11-17', 'food', 'GS25', '카드', 8600, '음료와 라면'),
  t('t58', '2026-11-18', 'education', '학교 급식비', '계좌이체', 48200, '11월 급식비'),
  t('t59', '2026-11-18', 'education', '아이 미술학원', '계좌이체', 165000, '11월 원비 재료비 포함'),
  t('t60', '2026-11-18', 'transport', '서울교통공사', '계좌이체', 6400, '외출 충전'),
  t('t61', '2026-11-18', 'food', '카페 온도', '카드', 5600, '아이 하교 후 음료'),
  t('t62', '2026-11-19', 'medical', '약국', '현금', 8900, '연고와 일반의약품'),
  t('t63', '2026-11-19', 'food', '한솥도시락', '카드', 12800, '점심 2인'),
  t('t64', '2026-11-19', 'culture', '멜론 이용권', '카드', 8900, '11월 음악 이용권'),
  t('t65', '2026-11-19', 'transport', '고양버스', '현금', 3200, '학원 데리러 버스'),
  t('t66', '2026-11-20', 'culture', '실내 클라이밍', '카드', 22000, '가족 클라이밍 3인'),
  t('t67', '2026-11-20', 'household', '생활협동조합', '현금', 18700, '친환경 세제·행주'),
  t('t68', '2026-11-20', 'food', '스타벅스', '카드', 11700, '주말 외출 커피'),
  t('t69', '2026-11-20', 'food', '세븐일레븐', '카드', 4300, '간식'),
  t('t70', '2026-11-21', 'food', '이마트 주간 장보기', '카드', 95200, '냉동 김치, 고기, 채소'),
  t('t71', '2026-11-21', 'clothing', '의류매장', '카드', 40000, '부모님 겨울 옷'),
  t('t72', '2026-11-21', 'other', '문구점', '현금', 9600, '학교 준비물'),
  t('t73', '2026-11-21', 'food', '국수집', '현금', 17000, '토요일 점심 3인'),
  t('t74', '2026-11-22', 'household', '쿠팡 와우', '카드', 7890, '월 멤버십'),
  t('t75', '2026-11-22', 'food', '배달의민족', '카드', 27400, '주말 저녁 피자'),
  t('t76', '2026-11-22', 'food', '스타필드 카페', '카드', 14500, '가족 음료와 케이크'),
  t('t77', '2026-11-22', 'transport', '주유소', '카드', 42000, '차량 경유'),
  t('t78', '2026-11-23', 'food', '지하철역 빵집', '현금', 7400, '아침 식빵과 우유'),
  t('t79', '2026-11-23', 'household', '다이소', '카드', 15200, '욕실 청소 도구'),
  t('t80', '2026-11-23', 'food', '점심 백반', '현금', 9000, '점심 1인'),
  t('t81', '2026-11-24', 'other', '세탁소', '카드', 23800, '코트와 이불'),
  t('t82', '2026-11-24', 'transport', '주유소', '카드', 43600, '기름 보충'),
  t('t83', '2026-11-24', 'food', '한식뷔페', '카드', 31700, '외가 방문 점심 3인'),
  t('t84', '2026-11-24', 'household', '쿠팡', '카드', 13900, '행주와 주방 세제'),
  t('t85', '2026-11-25', 'housing', '관리비', '계좌이체', 64300, '11월 관리비·청소비'),
  t('t86', '2026-11-25', 'housing', '월세', '계좌이체', 850000, '11월 월세'),
  t('t87', '2026-11-25', 'food', 'CU 편의점', '카드', 6300, '아이 숙제 준비물'),
  t('t88', '2026-11-25', 'food', '카페 온도', '카드', 5000, '오후 커피'),
  t('t89', '2026-11-26', 'food', '이마트 주간 장보기', '카드', 94300, '제철 채소와 생선'),
  t('t90', '2026-11-26', 'transport', '서울교통공사', '계좌이체', 53000, '외출 교통비 정산'),
  t('t91', '2026-11-26', 'medical', '서울정형외과', '카드', 20100, '허리 물리치료 1회'),
  t('t92', '2026-11-26', 'culture', '고양 아레나', '계좌이체', 88900, '아이 하키 대회 관람 3인'),
  t('t93', '2026-11-26', 'household', '쿠팡', '카드', 53700, '주방 청소 세트와 행주'),
  t('t94', '2026-11-26', 'clothing', '아동복 매장', '카드', 49000, '아이 겨울 점퍼'),
  t('t95', '2026-11-26', 'other', '생활협동조합', '현금', 74300, '친환경 세제와 화장지'),
  t('t96', '2026-11-26', 'food', '배달의민족', '카드', 21800, '목요일 저녁 짜장면'),
  t('t97', '2026-11-02', 'income', '급여 사랑', '계좌이체', 3850000, '11월 급여', 'income'),
  t('t98', '2026-11-10', 'income', '급여 배우자', '계좌이체', 2390000, '11월 급여', 'income')
];

export const fixedCosts = [
  { id: 'rent', name: '월세', day: 25, amount: 850000, method: '계좌이체', category: 'housing', enabled: true },
  { id: 'maintenance', name: '관리비', day: 25, amount: 64300, method: '계좌이체', category: 'housing', enabled: true },
  { id: 'mobile', name: '통신', day: 11, amount: 79800, method: '계좌이체', category: 'telecom', enabled: true },
  { id: 'health', name: '실손보험', day: 10, amount: 84000, method: '계좌이체', category: 'insurance', enabled: true },
  { id: 'car', name: '자동차보험', day: 12, amount: 156000, method: '계좌이체', category: 'insurance', enabled: true },
  { id: 'academy', name: '아이 학원', day: 4, amount: 420000, method: '계좌이체', category: 'education', enabled: true },
  { id: 'netflix', name: '넷플릭스', day: 8, amount: 17000, method: '카드', category: 'culture', enabled: true },
  { id: 'youtube', name: '유튜브 프리미엄', day: 15, amount: 14900, method: '카드', category: 'culture', enabled: true },
  { id: 'melon', name: '멜론 이용권', day: 19, amount: 8900, method: '카드', category: 'culture', enabled: true },
  { id: 'wow', name: '쿠팡 와우', day: 22, amount: 7890, method: '카드', category: 'household', enabled: true },
  { id: 'art', name: '아이 미술학원', day: 18, amount: 165000, method: '계좌이체', category: 'education', enabled: true },
  { id: 'jeongsu', name: '정수기 렌탈', day: 3, amount: 29900, method: '카드', category: 'housing', enabled: false }
];

export const goals = [
  {
    id: 'emergency',
    name: '비상금',
    target: 5000000,
    saved: 3240000,
    deadline: '2027-06-30',
    monthly: 300000,
    note: '실직이나 갑작스러운 지출을 버티는 6개월 생활비',
    history: [
      { date: '2026-06-27', amount: 300000, memo: '6월 자동이체' },
      { date: '2026-07-27', amount: 300000, memo: '7월 자동이체' },
      { date: '2026-08-27', amount: 300000, memo: '8월 자동이체' },
      { date: '2026-09-27', amount: 300000, memo: '9월 자동이체' },
      { date: '2026-10-27', amount: 300000, memo: '10월 자동이체' }
    ]
  },
  {
    id: 'jeju',
    name: '제주 여행',
    target: 1200000,
    saved: 480000,
    deadline: '2027-04-30',
    monthly: 120000,
    note: '봄 방학, 세 가족이 함께 가는 3박 4일',
    history: [
      { date: '2026-07-27', amount: 120000, memo: '7월 여행 적립' },
      { date: '2026-08-27', amount: 120000, memo: '8월 여행 적립' },
      { date: '2026-09-27', amount: 100000, memo: '9월 여행 적립' },
      { date: '2026-10-27', amount: 140000, memo: '10월 여행 적립' }
    ]
  },
  {
    id: 'child',
    name: '아이 교육',
    target: 10000000,
    saved: 2150000,
    deadline: '2030-02-28',
    monthly: 250000,
    note: '입학과 이후 배움에 필요한 장기 자금',
    history: [
      { date: '2026-06-27', amount: 250000, memo: '교육비 적립' },
      { date: '2026-07-27', amount: 250000, memo: '교육비 적립' },
      { date: '2026-08-27', amount: 250000, memo: '교육비 적립' },
      { date: '2026-09-27', amount: 250000, memo: '교육비 적립' },
      { date: '2026-10-27', amount: 250000, memo: '교육비 적립' }
    ]
  }
];

export const notes = [
  { id: 'note-academy', date: '2026-11-14', title: '12월 학원비 인상 안내', body: '아이 학원에서 12월분부터 월 420,000원을 456,000원으로 올린다고 안내했다. 12월 고정비와 교육 예산에 반영할지 27일 이체 전에 결정할 것.', category: '학교' },
  { id: 'note-maintenance', date: '2026-11-18', title: '관리비 이의신청 접수', body: '10월 관리비 청구분에서 공용 전기 분담금이 8,200원 늘어난 것을 확인하고 관리사무소에 이의신청을 접수했다. 답변 기한은 12월 2일.', category: '돈' },
  { id: 'note-boiler', date: '2026-11-24', title: '보일러 점검 예약', body: '겨울철 배관 점검 기사 방문 예약. 11월 29일 오전 10시, 점검 전 난방 이상 느꼈던 시간을 미리 적어 두기.', category: '수리' }
];

export const previousMonth = [
  { id: 'housing', actual: 948000, budget: 920000 },
  { id: 'food', actual: 902000, budget: 800000 },
  { id: 'transport', actual: 312000, budget: 310000 },
  { id: 'telecom', actual: 96800, budget: 120000 },
  { id: 'insurance', actual: 240000, budget: 240000 },
  { id: 'education', actual: 698000, budget: 620000 },
  { id: 'medical', actual: 118000, budget: 170000 },
  { id: 'culture', actual: 226000, budget: 290000 },
  { id: 'household', actual: 186000, budget: 230000 },
  { id: 'clothing', actual: 122000, budget: 140000 },
  { id: 'ceremony', actual: 100000, budget: 190000 },
  { id: 'other', actual: 291200, budget: 270000 },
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
  { month: '2026-11', income: 6240000, spending: 0 }
];

export const assets = [
  { name: '예금', amount: 8420000, note: '생활비와 카드 대금을 넣어 두는 통장' },
  { name: '적금', amount: 12000000, note: '매달 27일 정기적으로 붓는 자금' },
  { name: '투자', amount: 3600000, note: '장기 자산 배분분' },
  { name: '연금저축', amount: 2150000, note: '세액공제 한도까지 넣는 노후 자금' },
  { name: '부채', amount: -7480000, note: '자동차 할부와 카드 할부 잔액' }
];
export const loans = [
  { id: 'car', name: '자동차 할부', lender: '현대캐피탈', kind: '할부', rate: 4.9, principal: 12000000, balance: 6240000, monthly: 342000, paymentDay: 15, method: '계좌이체', start: '2025-10-15', end: '2027-09-15', note: '아반떼 CN7 · 36개월' },
  { id: 'card-samsung', name: '삼성카드 할부', lender: '삼성카드', kind: '카드', rate: 0, principal: 1008000, balance: 840000, monthly: 168000, paymentDay: 25, method: '카드', start: '2026-09-25', end: '2027-02-25', note: '냉장고 6개월 무이자' },
  { id: 'card-woori', name: '우리카드 할부', lender: '우리카드', kind: '카드', rate: 0, principal: 600000, balance: 400000, monthly: 200000, paymentDay: 18, method: '카드', start: '2026-10-18', end: '2026-12-18', note: '겨울 아동복 3개월 무이자' }
];


export function createSeedState() {
  const state = structuredClone({
    version: 1,
    household: { name: '세모네 가계부', location: '경기도 고양시', members: 3 },
    month: CURRENT_MONTH,
    budget: categories.reduce((sum, category) => sum + category.budget, 0),
    categories: categories.map(({ id, name, budget, kind, color }) => ({ id, name, budget, kind, color })),
    transactions,
    fixedCosts,
    goals,
    notes,
    previousMonth,
    report,
    assets,
    loans,
    confirmedMonths: []
  });
  const spending = state.transactions
    .filter((transaction) => transaction.date.startsWith(CURRENT_MONTH) && transaction.type !== 'income')
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const income = state.transactions
    .filter((transaction) => transaction.date.startsWith(CURRENT_MONTH) && transaction.type === 'income')
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const last = state.report[state.report.length - 1];
  last.spending = spending;
  last.income = income;
  return state;
}
