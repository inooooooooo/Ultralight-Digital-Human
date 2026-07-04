import { useEffect } from 'react';
import Scene3D from '@/components/Scene3D';
import ExhibitPanel from '@/components/ExhibitPanel';
import ControlBar from '@/components/ControlBar';
import SubtitleBar from '@/components/SubtitleBar';
import LoadingScreen from '@/components/LoadingScreen';
import { useGuideStore } from '@/hooks/useGuideStore';
import { useSpeech } from '@/hooks/useSpeech';

export default function Home() {
  const modelLoaded = useGuideStore((s) => s.modelLoaded);
  const { play, pause, replay } = useSpeech();

  // 预加载语音引擎
  useEffect(() => {
    const loadVoices = () => {
      window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0a0a1a]">
      {/* 加载画面 */}
      {!modelLoaded && <LoadingScreen />}

      {/* 3D场景 */}
      <div className="absolute inset-0">
        <Scene3D />
      </div>

      {/* 文物选择面板 */}
      <ExhibitPanel />

      {/* 讲解字幕 */}
      <SubtitleBar />

      {/* 控制栏 */}
      <ControlBar
        onPlay={play}
        onPause={pause}
        onReplay={replay}
        onRateChange={() => {}}
        onVolumeChange={() => {}}
      />

      {/* 右上角标题 */}
      <div className="absolute top-6 right-8 z-10 text-right">
        <h1
          className="text-2xl font-bold text-[#D4A574] tracking-widest"
          style={{ fontFamily: '"Noto Serif SC", serif' }}
        >
          博物馆数字讲解员
        </h1>
        <p className="text-white/30 text-xs mt-1 tracking-wider">
          Museum Digital Guide
        </p>
      </div>
    </div>
  );
}
