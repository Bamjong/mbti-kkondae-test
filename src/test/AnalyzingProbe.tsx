import { AnalyzingScreen } from '../components/AnalyzingScreen';
import { TapFxProvider } from '../components/effects/TapFx';

/** AnalyzingScreen 단독 렌더용 테스트 헬퍼 (자동 이동 타이머 전에 돔을 확인한다). */
export function AnalysingProbe() {
  return (
    <TapFxProvider>
      <div className="app-frame">
        <AnalyzingScreen />
      </div>
    </TapFxProvider>
  );
}
