/** 모든 화면 공통 푸터 (SPEC §12.3.1, §15.2). */

import type { ReactNode } from 'react';
import { navigate } from '../router';
import { CONTACT_FALLBACK_URL, COPYRIGHT_LINE, SITE_NAME } from '../site';

function FooterLink({ to, children, testId }: { to: string; children: ReactNode; testId?: string }) {
  return (
    <a
      href={to}
      className="footer-link pressable"
      data-testid={testId}
      onClick={(event) => {
        event.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

export function Footer() {
  const email = (import.meta.env.VITE_CONTACT_EMAIL ?? '').trim();
  const contactHref = email ? `mailto:${email}` : CONTACT_FALLBACK_URL;

  return (
    <footer className="site-footer" aria-label="사이트 안내" data-testid="site-footer">
      <p className="footer-brand">{SITE_NAME}</p>
      <nav className="footer-links" aria-label="안내 링크">
        <FooterLink to="/about" testId="footer-about">
          사이트 소개
        </FooterLink>
        <FooterLink to="/privacy" testId="footer-privacy">
          개인정보처리방침
        </FooterLink>
        <FooterLink to="/terms" testId="footer-terms">
          이용약관
        </FooterLink>
        <a
          href={contactHref}
          className="footer-link pressable"
          data-testid="footer-contact"
          {...(email ? {} : { target: '_blank', rel: 'noreferrer' })}
        >
          문의
        </a>
      </nav>
      <p className="footer-copy">{COPYRIGHT_LINE}</p>
    </footer>
  );
}
