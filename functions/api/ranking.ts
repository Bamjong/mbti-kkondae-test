/**
 * Cloudflare Pages Function — GET /api/ranking (SPEC §16.5).
 * 익명 집계 요약을 200 RankingApiResponse로 반환한다. CORS 헤더 없음(같은 origin).
 */

import { handleRanking } from '../_lib/rankingStore';
import type { PagesContext } from '../_lib/rankingStore';

export interface ResponseLike {
  status: number;
  headers: { get(name: string): string | null };
  json(): Promise<unknown>;
  text(): Promise<string>;
}

interface ResponseConstructor {
  new (body: string, init: { status: number; headers: Record<string, string> }): ResponseLike;
}

export async function onRequest(context: PagesContext): Promise<ResponseLike> {
  const result = await handleRanking(context);
  const ResponseCtor = (globalThis as unknown as { Response: ResponseConstructor }).Response;
  return new ResponseCtor(JSON.stringify(result.body), {
    status: result.status,
    headers: result.headers,
  });
}
