import { useGuideStore } from '@/hooks/useGuideStore';

// 讲解字幕 - 显示当前讲解文字，已读部分高亮
export default function SubtitleBar() {
  const currentText = useGuideStore((s) => s.currentText);
  const spokenCharIndex = useGuideStore((s) => s.spokenCharIndex);

  // 待机状态
  if (!currentText) {
    return (
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 max-w-[800px] w-[calc(100%-48px)] z-20">
        <div className="bg-black/30 backdrop-blur-md rounded-xl border border-white/10 px-6 py-4 text-center">
          <p className="text-gray-400/60 italic text-base">
            选择一件文物，开始聆听讲解
          </p>
        </div>
      </div>
    );
  }

  // 将文字分为已朗读和未朗读两部分
  const spokenPart = currentText.slice(0, spokenCharIndex);
  const unspokenPart = currentText.slice(spokenCharIndex);

  return (
    <div className="absolute bottom-24 left-1/2 -translate-x-1/2 max-w-[800px] w-[calc(100%-48px)] z-20">
      <div className="bg-black/30 backdrop-blur-md rounded-xl border border-white/10 px-6 py-4">
        <p className="text-[16px] leading-[1.8]">
          {/* 已朗读文字 - 金色 */}
          {spokenPart && (
            <span className="text-[#D4A574]">{spokenPart}</span>
          )}
          {/* 未朗读文字 - 白色半透明 */}
          {unspokenPart && (
            <span style={{ color: 'rgba(255,255,255,0.5)' }}>{unspokenPart}</span>
          )}
        </p>
      </div>
    </div>
  );
}
