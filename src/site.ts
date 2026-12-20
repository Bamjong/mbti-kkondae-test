/**
 * 사이트 공통 상수·라우트 메타 (SPEC §12.1, §15.1, §15.2).
 * 브랜드명은 「꼰대력 감별소」만 사용하고, 도메인 주소만 URL로 표기한다.
 */

export const SITE_URL = 'https://kkondae.ustrust.stream/';
export const SITE_ORIGIN = 'https://kkondae.ustrust.stream';
export const SITE_NAME = '꼰대력 감별소';
export const SITE_SUBTITLE = 'MBTI 꼰대 테스트';
export const SITE_WATERMARK = '꼰대력 감별소 · kkondae.ustrust.stream';
export const CONTACT_FALLBACK_URL = 'https://github.com/Bamjong/mbti-kkondae-test/issues';
export const COPYRIGHT_LINE = '© 2026 꼰대력 감별소';

export interface RouteMeta {
  title: string;
  description: string;
  noindex?: boolean;
}

const DEFAULT_META: RouteMeta = {
  title: '꼰대력 감별소 · MBTI 꼰대 테스트',
  description: '10문항 · 약 1분! MBTI 16유형 × 4구간으로 내 꼰대력을 감별하는 꼰대력 감별소.',
};

export const ROUTE_META: Record<string, RouteMeta> = {
  '/': DEFAULT_META,
  '/quiz': {
    title: '꼰대력 감별 테스트 · 꼰대력 감별소',
    description: '10문항으로 내 MBTI 꼰대 부캐와 꼰대력%를 감별해 보세요.',
  },
  '/analyzing': {
    title: '꼰대력 감별 중… · 꼰대력 감별소',
    description: '당신의 꼰대력을 감별하고 있어요.',
  },
  '/result': {
    title: '꼰대 감별 결과 · 꼰대력 감별소',
    description: '내 꼰대력 점수와 MBTI 꼰대 부캐 감별 결과를 확인해 보세요.',
  },
  '/encyclopedia': {
    title: '16유형 꼰대 도감 · 꼰대력 감별소',
    description: 'MBTI 16유형별 꼰대 해설과 4구간 꼰대 부캐를 한눈에 보는 꼰대 도감.',
  },
  '/about': {
    title: '사이트 소개 · 꼰대력 감별소',
    description: '꼰대력 감별소 — 10문항으로 꼰대력을 감별하는 재미용 MBTI 테스트 소개.',
  },
  '/privacy': {
    title: '개인정보처리방침 · 꼰대력 감별소',
    description: '꼰대력 감별소의 개인정보처리방침 — 수집 항목, 광고 쿠키, 랭킹 익명 집계, 사주 기기 내 처리 안내.',
  },
  '/terms': {
    title: '이용약관 · 꼰대력 감별소',
    description: '꼰대력 감별소 서비스 이용약관.',
  },
  '/ranking': {
    title: '전국 MBTI 꼰대 랭킹 · 꼰대력 감별소',
    description: 'MBTI 16유형 평균 꼰대력 순위와 전체 참여 분포',
  },
  '/group': {
    title: '우리 단톡방 꼰대 서열표 · 꼰대력 감별소',
    description: '친구들의 꼰대력을 모아 1등부터 꼴찌까지 정렬하는 단톡방 꼰대 서열표.',
    noindex: true,
  },
  '/saju': {
    title: '사주 × MBTI 꼰대 팔자 풀이 · 꼰대력 감별소',
    description: '생년월일로 보는 사주 오행과 MBTI 꼰대력을 합친 팔자 감정서. 생년월일은 브라우저에서만 계산돼요.',
  },
};

export function getRouteMeta(path: string): RouteMeta {
  return ROUTE_META[path] ?? DEFAULT_META;
}

function ensureMeta(name: string): HTMLMetaElement {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  return el;
}

/** 라우트별 document.title·meta description·robots 갱신 (helmet 없이 직접). */
export function applyRouteMeta(path: string): void {
  if (typeof document === 'undefined') {
    return;
  }
  const meta = getRouteMeta(path);
  document.title = meta.title;
  ensureMeta('description').setAttribute('content', meta.description);

  const robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (meta.noindex) {
    ensureMeta('robots').setAttribute('content', 'noindex');
  } else if (robots) {
    robots.remove();
  }
}
