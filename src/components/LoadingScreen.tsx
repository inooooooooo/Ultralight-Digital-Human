// 加载画面 - 3D模型加载时显示
export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0a0a1a]">
      {/* 加载动画 - 三个圆点依次跳动 */}
      <div className="flex items-center gap-3 mb-6">
        <span className="loading-dot w-3 h-3 rounded-full bg-[#D4A574] animate-[bounce_1.2s_ease-in-out_infinite]" />
        <span className="loading-dot w-3 h-3 rounded-full bg-[#D4A574] animate-[bounce_1.2s_ease-in-out_0.2s_infinite]" />
        <span className="loading-dot w-3 h-3 rounded-full bg-[#D4A574] animate-[bounce_1.2s_ease-in-out_0.4s_infinite]" />
      </div>

      {/* 加载文字 */}
      <p className="text-[#D4A574] text-lg font-medium tracking-wide">
        正在加载数字人...
      </p>

      {/* 进度提示 */}
      <p className="text-white/30 text-sm mt-3">
        首次加载可能需要数秒
      </p>

      {/* 内联关键帧动画样式 */}
      <style>{`
        .loading-dot {
          animation-fill-mode: both;
        }
        @keyframes bounce {
          0%, 80%, 100% {
            transform: scale(0.6);
            opacity: 0.4;
          }
          40% {
            transform: scale(1.2);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
