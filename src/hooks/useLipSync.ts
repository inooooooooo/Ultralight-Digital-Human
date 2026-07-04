import { useRef, useCallback, useEffect } from 'react';
import { useGuideStore } from './useGuideStore';
import { textToVisemes, type VisemeShape, type VisemeFrame } from '@/utils/visemeMap';

export function useLipSync() {
  const { currentText, playbackState } = useGuideStore();

  const currentVisemeRef = useRef<VisemeShape>('viseme_sil');
  const currentWeightRef = useRef(0);
  const visemeIndexRef = useRef(0);
  const visemeFramesRef = useRef<VisemeFrame[]>([]);
  const lastTimeRef = useRef(0);
  const elapsedRef = useRef(0);
  const animFrameRef = useRef<number>(0);

  // 当文本变化时，生成新的视素序列
  useEffect(() => {
    if (currentText && playbackState === 'speaking') {
      const frames = textToVisemes(currentText);
      visemeFramesRef.current = frames;
      visemeIndexRef.current = 0;
      elapsedRef.current = 0;
      if (frames.length > 0) {
        currentVisemeRef.current = frames[0].shape;
        currentWeightRef.current = frames[0].weight;
      }
    } else {
      visemeFramesRef.current = [];
      currentVisemeRef.current = 'viseme_sil';
      currentWeightRef.current = 0;
    }
  }, [currentText, playbackState]);

  // 在 useFrame 中调用的更新函数
  const updateLipSync = useCallback((deltaMs: number) => {
    if (playbackState !== 'speaking') {
      currentVisemeRef.current = 'viseme_sil';
      currentWeightRef.current = 0;
      return { shape: 'viseme_sil' as VisemeShape, weight: 0 };
    }

    const frames = visemeFramesRef.current;
    if (frames.length === 0) {
      return { shape: 'viseme_sil' as VisemeShape, weight: 0 };
    }

    elapsedRef.current += deltaMs;

    // 推进到当前时间对应的帧
    while (visemeIndexRef.current < frames.length - 1) {
      const frame = frames[visemeIndexRef.current];
      if (elapsedRef.current >= frame.duration) {
        elapsedRef.current -= frame.duration;
        visemeIndexRef.current++;
      } else {
        break;
      }
    }

    const currentFrame = frames[visemeIndexRef.current];
    if (currentFrame) {
      currentVisemeRef.current = currentFrame.shape;
      currentWeightRef.current = currentFrame.weight;
    }

    // 如果所有帧都播放完，回到静默
    if (visemeIndexRef.current >= frames.length - 1 && elapsedRef.current > (frames[frames.length - 1]?.duration ?? 0)) {
      currentVisemeRef.current = 'viseme_sil';
      currentWeightRef.current = 0;
    }

    return {
      shape: currentVisemeRef.current,
      weight: currentWeightRef.current,
    };
  }, [playbackState]);

  return { updateLipSync, currentViseme: currentVisemeRef, currentWeight: currentWeightRef };
}
