import { Play, Pause, RotateCcw, Volume2, Minus, Plus } from 'lucide-react';
import { useGuideStore } from '@/hooks/useGuideStore';

interface ControlBarProps {
  onPlay: () => void;
  onPause: () => void;
  onReplay: () => void;
  onRateChange: (rate: number) => void;
  onVolumeChange: (volume: number) => void;
}

// 讲解控制栏 - 底部居中的播放控制
export default function ControlBar({
  onPlay,
  onPause,
  onReplay,
  onRateChange,
  onVolumeChange,
}: ControlBarProps) {
  const playbackState = useGuideStore((s) => s.playbackState);
  const speechRate = useGuideStore((s) => s.speechRate);
  const speechVolume = useGuideStore((s) => s.speechVolume);
  const currentSegmentIndex = useGuideStore((s) => s.currentSegmentIndex);
  const currentExhibit = useGuideStore((s) => s.currentExhibit);
  const setSpeechRate = useGuideStore((s) => s.setSpeechRate);
  const setSpeechVolume = useGuideStore((s) => s.setSpeechVolume);

  // 总段落数
  const totalSegments = currentExhibit?.segments.length ?? 0;

  // 播放/暂停按钮点击
  const handlePlayPause = () => {
    if (!currentExhibit) return;
    if (playbackState === 'idle' || playbackState === 'paused') {
      onPlay();
    } else if (playbackState === 'playing' || playbackState === 'speaking') {
      onPause();
    }
  };

  // 语速调节
  const handleRateUp = () => {
    const newRate = Math.min(2.0, Math.round((speechRate + 0.1) * 10) / 10);
    setSpeechRate(newRate);
    onRateChange(newRate);
  };

  const handleRateDown = () => {
    const newRate = Math.max(0.5, Math.round((speechRate - 0.1) * 10) / 10);
    setSpeechRate(newRate);
    onRateChange(newRate);
  };

  // 音量调节
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setSpeechVolume(newVolume);
    onVolumeChange(newVolume);
  };

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 max-w-[800px] w-[calc(100%-48px)] z-20">
      <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-[#D4A574]/20 px-6 py-3 flex items-center gap-5">
        {/* 播放/暂停按钮 */}
        <button
          onClick={handlePlayPause}
          className={`flex-shrink-0 text-[#D4A574] hover:drop-shadow-[0_0_8px_rgba(212,165,116,0.6)] transition-all duration-200 ${
            !currentExhibit ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
          }`}
        >
          {playbackState === 'playing' || playbackState === 'speaking' ? (
            <Pause className="w-7 h-7" />
          ) : (
            <Play className="w-7 h-7" />
          )}
        </button>

        {/* 重播按钮 */}
        <button
          onClick={onReplay}
          className="flex-shrink-0 text-[#D4A574] hover:drop-shadow-[0_0_8px_rgba(212,165,116,0.6)] transition-all duration-200 cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        {/* 分隔线 */}
        <div className="w-px h-6 bg-[#D4A574]/20" />

        {/* 语速调节 */}
        <div className="flex items-center gap-2">
          <span className="text-[#D4A574] text-xs w-10 text-center font-medium">
            {speechRate.toFixed(1)}x
          </span>
          <button
            onClick={handleRateDown}
            className="text-[#D4A574] hover:drop-shadow-[0_0_8px_rgba(212,165,116,0.6)] transition-all duration-200 cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={handleRateUp}
            className="text-[#D4A574] hover:drop-shadow-[0_0_8px_rgba(212,165,116,0.6)] transition-all duration-200 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* 分隔线 */}
        <div className="w-px h-6 bg-[#D4A574]/20" />

        {/* 音量调节 */}
        <div className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-[#D4A574] flex-shrink-0" />
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={speechVolume}
            onChange={handleVolumeChange}
            className="w-20 h-1 appearance-none bg-[#D4A574]/30 rounded-full outline-none cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#D4A574]
              [&::-webkit-slider-thumb]:shadow-[0_0_6px_rgba(212,165,116,0.5)]"
          />
        </div>

        {/* 分隔线 */}
        <div className="w-px h-6 bg-[#D4A574]/20" />

        {/* 段落进度 */}
        <div className="text-white/70 text-sm font-medium tabular-nums">
          {currentExhibit ? (
            <span>
              <span className="text-[#D4A574]">{currentSegmentIndex + 1}</span>
              <span className="text-white/40">/</span>
              <span>{totalSegments}</span>
            </span>
          ) : (
            <span className="text-white/30">-/</span>
          )}
        </div>
      </div>
    </div>
  );
}
