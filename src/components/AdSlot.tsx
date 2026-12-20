/**
 * 정책 준수 Google AdSense 슬롯 (SPEC §12.3.2, §15.3).
 * - VITE_ADSENSE_CLIENT_ID 와 해당 슬롯 env 가 둘 다 있을 때만 렌더한다.
 * - env 미설정 시 null — 빈 자리·회색 박스·여백도 차지하지 않는다.
 * - "광고" 라벨, 최소 높이 예약(CLS 최소화), 마운트 시 1회 push.
 */

import { useEffect } from 'react';
import { ensureAdSenseScript, getAdClientId, getAdSlotId, pushAdSlot } from '../utils/ads';
import type { AdSlotId } from '../utils/ads';

export interface AdSlotProps {
  slot: AdSlotId;
  className?: string;
}

export function AdSlot({ slot, className }: AdSlotProps) {
  const clientId = getAdClientId();
  const slotId = getAdSlotId(slot);
  const active = Boolean(clientId && slotId);

  useEffect(() => {
    if (!active) {
      return;
    }
    ensureAdSenseScript(clientId);
    pushAdSlot();
  }, [active, clientId, slotId, slot]);

  if (!active) {
    return null;
  }

  return (
    <div
      className={`ad-slot ad-slot-${slot}${className ? ` ${className}` : ''}`}
      aria-label="광고"
      data-testid={`ad-slot-${slot}`}
      data-ad-slot-name={slot}
    >
      <span className="ad-slot-label">광고</span>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
