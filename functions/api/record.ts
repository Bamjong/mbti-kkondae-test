/**
 * Cloudflare Pages Function — POST /api/record (SPEC §16.5).
 * 본문 { mbti, score }만 허용(2KB 초과 거절, 여분 필드 무시). 익명 집계 카운트만 +1한다.
 * 닉네임·IP·기기 정보·응답 원문·개별 기록·시각은 저장하지 않는다.
 */

import { handleRecord } from '../_lib/rankingStore';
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
  const result = await handleRecord(context);
  const ResponseCtor = (globalThis as unknown as { Response: ResponseConstructor }).Response;
  return new ResponseCtor(JSON.stringify(result.body), {
    status: result.status,
    headers: result.headers,
  });
}
