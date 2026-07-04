import { Volume2 } from 'lucide-react';
import { exhibits } from '@/data/exhibits';
import { useGuideStore } from '@/hooks/useGuideStore';

// 文物选择面板 - 左侧半透明玻璃面板
export default function ExhibitPanel() {
  const currentExhibit = useGuideStore((s) => s.currentExhibit);
  const playbackState = useGuideStore((s) => s.playbackState);
  const setExhibit = useGuideStore((s) => s.setExhibit);

  return (
    <div className="absolute left-0 top-0 h-full w-[320px] bg-black/40 backdrop-blur-xl border-r border-[#D4A574]/30 z-10 flex flex-col">
      {/* 标题 */}
      <div className="px-5 py-4 border-b border-[#D4A574]/20">
        <h2
          className="text-xl font-bold text-[#D4A574]"
          style={{ fontFamily: '"Noto Serif SC", serif' }}
        >
          馆藏珍品
        </h2>
      </div>

      {/* 文物列表 */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2 scrollbar-thin">
        {exhibits.map((exhibit) => {
          const isSelected = currentExhibit?.id === exhibit.id;
          const isPlaying =
            isSelected && (playbackState === 'playing' || playbackState === 'speaking');

          return (
            <div
              key={exhibit.id}
              onClick={() => setExhibit(exhibit)}
              className={`
                relative flex gap-3 p-3 rounded-lg cursor-pointer transition-all duration-300
                border ${
                  isSelected
                    ? 'border-[#D4A574] shadow-[0_0_12px_rgba(212,165,116,0.3)]'
                    : 'border-transparent hover:border-[#D4A574]/50 hover:shadow-[0_0_8px_rgba(212,165,116,0.15)]'
                }
              `}
            >
              {/* 选中时左侧金色竖条 */}
              {isSelected && (
                <div className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[#D4A574]" />
              )}

              {/* 文物图片 */}
              <img
                src={exhibit.image}
                alt={exhibit.name}
                className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
              />

              {/* 文物信息 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-white font-bold text-sm truncate">
                    {exhibit.name}
                  </span>
                  {/* 正在播放标记 */}
                  {isPlaying && (
                    <Volume2 className="w-3.5 h-3.5 text-[#D4A574] flex-shrink-0" />
                  )}
                </div>
                <span className="text-[#D4A574] text-xs">{exhibit.era}</span>
                <p className="text-gray-400 text-xs mt-0.5 line-clamp-2 leading-relaxed">
                  {exhibit.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
