/** 정적 안내 페이지 — /about · /privacy · /terms (SPEC §12.3.1, §15.2, §16.8 (5)). */

import type { ReactNode } from 'react';
import { navigate } from '../router';
import { CONTACT_FALLBACK_URL, SITE_NAME } from '../site';
import { Footer } from './Footer';

const EFFECTIVE_DATE = '2026-12-20';

function BackToIntro() {
  return (
    <div className="screen-top">
      <a
        href="/"
        className="link-back pressable"
        onClick={(event) => {
          event.preventDefault();
          navigate('/');
        }}
      >
        ← 처음으로
      </a>
    </div>
  );
}

function ContactLine() {
  const email = (import.meta.env.VITE_CONTACT_EMAIL ?? '').trim();
  return email ? (
    <a href={`mailto:${email}`}>{email}</a>
  ) : (
    <a href={CONTACT_FALLBACK_URL} target="_blank" rel="noreferrer">
      {CONTACT_FALLBACK_URL}
    </a>
  );
}

function PageShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="screen static-screen">
      <BackToIntro />
      <h1 className="section-title">{title}</h1>
      <div className="card-surface static-body">{children}</div>
      <Footer />
    </main>
  );
}

export function AboutPage() {
  return (
    <PageShell title="사이트 소개">
      <p>
        <strong>{SITE_NAME}</strong>는 10문항 · 약 1분이면 끝나는 무료 MBTI 꼰대력 테스트예요. 평소 회식·카톡·출퇴근·후배
        지도 같은 상황에서 무심코 나오는 말투를 돌아보고, 내 MBTI 유형에 맞는 꼰대 부캐와 꼰대력%(0~100%)를 감별해 드려요.
      </p>
      <h2>점수는 이렇게 나와요</h2>
      <ul>
        <li>문항 10개, 각 4지선다. 선택지마다 0~10의 꼰대력 가중치가 있어요.</li>
        <li>선택한 가중치 합을 문항별 최대 가중치 합으로 나눠 0~100% 정수 점수로 환산해요.</li>
        <li>
          점수는 4구간으로 나뉘어요 — 🌱 MZ탈출형(0~25) · 🍵 은근꼰대(26~55) · 📢 팩폭선배(56~80) · 🗿 화석급
          대왕꼰대(81~100).
        </li>
        <li>MBTI는 직접 고르거나, 모르겠다면 문항 선택지의 성향 힌트로 16유형 중 하나를 찾아 드려요.</li>
        <li>16유형 × 4구간 = 64개의 꼰대 부캐 카드에 꼰대 어록 · 대처법 · 탈출 처방전을 담았어요.</li>
      </ul>
      <h2>이런 것도 있어요</h2>
      <ul>
        <li>16유형 꼰대 도감 — 유형별 꼰대 해설과 4구간 미리보기</li>
        <li>전국 MBTI 꼰대 랭킹 — 16유형 평균 꼰대력 순위와 전체 점수 분포</li>
        <li>단톡방 꼰대 서열표 — 친구들의 결과를 모아 1등부터 꼴찌까지 정렬</li>
        <li>사주 × MBTI 꼰대 팔자 풀이 — 생년월일로 보는 오행과 꼰대력의 조합(생년월일은 브라우저에서만 계산)</li>
      </ul>
      <h2>운영 · 문의</h2>
      <p>운영: 고범종(개인 프로젝트)</p>
      <p>
        문의: <ContactLine />
      </p>
      <h2>꼭 알아 두세요</h2>
      <p>이 테스트는 재미로 즐기는 오락 콘텐츠이며, 심리학적 진단이나 의학적 조언이 아니에요.</p>
    </PageShell>
  );
}

export function PrivacyPage() {
  return (
    <PageShell title="개인정보처리방침">
      <p>
        {SITE_NAME}(이하 &ldquo;사이트&rdquo;)는 이용자의 개인정보를 소중히 여기며, 아래와 같이 처리 방침을 안내합니다.
      </p>

      <h2>1. 회원가입·계정 정보</h2>
      <p>사이트는 회원가입·로그인이 없으며 이름·연락처·이메일 등 계정 정보를 수집하지 않습니다.</p>

      <h2>2. 테스트 응답 · 결과 · 닉네임</h2>
      <ul>
        <li>
          문항 응답 원문과 선택한 닉네임은 서버에 저장하지 않습니다. 결과는 공유 링크의 주소(예: <code>?r=ISTJ-72</code>,
          선택 닉네임 <code>&amp;n=</code>)와 브라우저의 sessionStorage에만 잠시 머물며 탭을 닫으면 사라집니다.
        </li>
        <li>닉네임은 공유 링크에 담기는 선택 입력값이며 서버로 보내지 않습니다.</li>
      </ul>

      <h2>3. 전국 랭킹 익명 집계</h2>
      <ul>
        <li>
          전국 랭킹 통계를 위해 본인이 테스트를 완료한 경우에 한해 <strong>MBTI 유형과 꼰대력 점수만</strong> 익명 집계
          카운트로 저장합니다(유형×점수 구간별 합계, 날짜별 유형별 합계).
        </li>
        <li>닉네임·IP 주소·기기 정보·응답 원문·개인을 식별할 수 있는 정보는 저장하지 않으며, 개별 기록을 보관하지 않아 삭제 요청의 대상이 없습니다. 쿠키도 사용하지 않습니다.</li>
        <li>공유 링크(<code>?r=</code>)로 다른 사람의 결과를 열람할 때는 집계에 전송하지 않습니다.</li>
      </ul>

      <h2>4. 단톡방 꼰대 서열표</h2>
      <p>
        서열표에 포함된 MBTI 유형·점수·닉네임은 서버로 전송되지 않고, 공유 링크의 파라미터(<code>?g=</code>)와 브라우저의
        sessionStorage에만 유지됩니다. 링크를 받은 사람은 서열표와 닉네임을 볼 수 있으므로, 공유 범위에 유의해 주세요.
      </p>

      <h2>5. 사주 × MBTI 꼰대 팔자 풀이</h2>
      <p>
        사주 풀이에 입력하는 생년월일·양력/음력·태어난 시는 <strong>기기(브라우저)에서만 처리되며 서버로 전송·저장하지
        않습니다.</strong> 입력값은 브라우저의 sessionStorage에만 임시 보관되고 탭을 닫으면 삭제되며, 공유 링크·공유 텍스트에도
        생년월일을 담지 않습니다. 사주 풀이는 재미 목적이며 실제 운세·의학·심리 진단이 아닙니다.
      </p>

      <h2>6. 광고(Google AdSense) 및 쿠키</h2>
      <ul>
        <li>
          사이트는 수익화를 위해 Google AdSense만 사용합니다. 사이트 자체적으로는 쿠키·트래커·분석 도구를 운영하지 않습니다.
        </li>
        <li>
          Google AdSense가 설정된 환경에서는 Google 및 제3자 광고 사업자가 광고 게재를 위해 쿠키를 사용할 수 있으며, 페이지
          전환 시 공식 전면(Vignette) 광고가 표시될 수 있습니다. 광고는 사이트 코드가 설정된 경우에만 로드됩니다.
        </li>
        <li>
          Google의 광고 쿠키 사용 방식과 선택 해제 방법은{' '}
          <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noreferrer">
            Google 광고 정책(https://policies.google.com/technologies/ads)
          </a>
          에서 확인할 수 있습니다.
        </li>
      </ul>

      <h2>7. 문의처</h2>
      <p>
        개인정보 관련 문의: <ContactLine />
      </p>

      <h2>8. 시행일</h2>
      <p>본 방침은 {EFFECTIVE_DATE}부터 적용됩니다.</p>
    </PageShell>
  );
}

export function TermsPage() {
  return (
    <PageShell title="이용약관">
      <p>본 약관은 {SITE_NAME}(이하 &ldquo;사이트&rdquo;)가 제공하는 무료 테스트 서비스의 이용 조건을 안내합니다.</p>

      <h2>1. 서비스 목적</h2>
      <p>
        사이트의 모든 콘텐츠(꼰대력 테스트, 16유형 꼰대 도감, 전국 MBTI 꼰대 랭킹, 단톡방 꼰대 서열표, 사주 × MBTI 꼰대 팔자
        풀이)는 오락과 재미를 목적으로 합니다. MBTI 성격 유형이나 사주 풀이는 심리학적·의학적 진단 또는 실제 운세를
        의미하지 않습니다.
      </p>

      <h2>2. 지식재산권</h2>
      <p>사이트가 제공하는 문구·디자인·결과 카드 등의 저작물은 사이트 운영자에게 권리가 있습니다. 개인적 공유를 위한 결과 링크·이미지 저장은 허용됩니다.</p>

      <h2>3. 책임의 제한</h2>
      <p>사이트는 재미 목적의 콘텐츠를 있는 그대로 제공하며, 결과의 활용으로 발생하는 손해에 대해 책임을 지지 않습니다. 서비스는 사전 고지 없이 변경되거나 중단될 수 있습니다.</p>

      <h2>4. 약관의 변경</h2>
      <p>약관이 바뀌면 이 페이지를 통해 안내하며, 변경된 내용은 게시 시점부터 적용됩니다.</p>

      <h2>5. 준거법</h2>
      <p>본 약관은 대한민국 법률에 따라 해석되고 적용됩니다.</p>

      <h2>6. 문의</h2>
      <p>
        문의: <ContactLine />
      </p>
      <p>시행일: {EFFECTIVE_DATE}</p>
    </PageShell>
  );
}
