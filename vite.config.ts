import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** 미설정 시 OG·메타·ads.txt에 남는 기본 플레이스홀더 값. */
const ADSENSE_PLACEHOLDER = 'ca-pub-XXXXXXXXXXXXXXXX';
const ADSENSE_PUB_PLACEHOLDER = 'pub-XXXXXXXXXXXXXXXX';

function adsensePlugin(clientIdRaw: string): Plugin {
  const clientId = clientIdRaw.trim() || ADSENSE_PLACEHOLDER;
  const pubId = clientIdRaw.trim()
    ? clientIdRaw.trim().replace(/^ca-/, '')
    : ADSENSE_PUB_PLACEHOLDER;

  return {
    name: 'kkondae-adsense',
    transformIndexHtml(html) {
      return html
        .replaceAll('__ADSENSE_CLIENT_ID__', clientId)
        .replaceAll('__ADSENSE_PUB_ID__', pubId);
    },
    generateBundle(_options, bundle) {
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'asset' && (fileName === 'ads.txt' || fileName.endsWith('/ads.txt'))) {
          const source =
            typeof item.source === 'string'
              ? item.source
              : new TextDecoder().decode(item.source as Uint8Array);
          item.source = source
            .replaceAll('__ADSENSE_PUB_ID__', pubId)
            .replaceAll(ADSENSE_PUB_PLACEHOLDER, pubId);
        }
      }
    },
    // public/ 파일은 번들에 포함되지 않고 복사되므로 closeBundle에서 ads.txt를 치환한다.
    closeBundle() {
      const adsPath = resolve(process.cwd(), 'dist', 'ads.txt');
      if (existsSync(adsPath)) {
        const current = readFileSync(adsPath, 'utf8');
        const next = current
          .replaceAll('__ADSENSE_PUB_ID__', pubId)
          .replaceAll(ADSENSE_PUB_PLACEHOLDER, pubId);
        if (next !== current) {
          writeFileSync(adsPath, next, 'utf8');
        }
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, process.cwd(), 'VITE_');
  const clientId = (process.env.VITE_ADSENSE_CLIENT_ID ?? fileEnv.VITE_ADSENSE_CLIENT_ID ?? '').trim();

  return {
    // Cloudflare Pages 루트 도메인 배포 (https://kkondae.ustrust.stream) — 항상 '/'
    base: '/',
    server: { host: '127.0.0.1' },
    plugins: [react(), adsensePlugin(clientId)],
    build: {
      outDir: 'dist',
      sourcemap: false,
      target: 'es2020',
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: false,
      restoreMocks: true,
      clearMocks: true,
      include: ['src/**/*.test.{ts,tsx}', 'functions/**/*.test.ts'],
    },
  };
});
