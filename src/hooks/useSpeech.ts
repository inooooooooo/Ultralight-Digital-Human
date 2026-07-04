import { useCallback, useRef, useEffect } from 'react';
import { useGuideStore } from './useGuideStore';

export function useSpeech() {
  const {
    currentExhibit,
    currentSegmentIndex,
    playbackState,
    speechRate,
    speechVolume,
    setPlaybackState,
    setSpokenCharIndex,
    nextSegment,
    setCurrentSegmentIndex,
  } = useGuideStore();

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const charTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 清理函数
  const cleanup = useCallback(() => {
    if (charTimerRef.current) {
      clearTimeout(charTimerRef.current);
      charTimerRef.current = null;
    }
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
  }, []);

  // 逐字推进 spokenCharIndex
  const startCharProgress = useCallback(
    (text: string, durationMs: number) => {
      if (charTimerRef.current) {
        clearTimeout(charTimerRef.current);
      }
      const charCount = text.length;
      const intervalMs = Math.max(durationMs / charCount, 50);
      let idx = 0;

      const tick = () => {
        idx++;
        if (idx <= charCount) {
          setSpokenCharIndex(idx);
          charTimerRef.current = setTimeout(tick, intervalMs);
        }
      };
      charTimerRef.current = setTimeout(tick, intervalMs);
    },
    [setSpokenCharIndex]
  );

  // 朗读单个段落
  const speakSegment = useCallback(
    (segIndex: number) => {
      if (!currentExhibit) return;
      const seg = currentExhibit.segments[segIndex];
      if (!seg) return;

      cleanup();
      setPlaybackState('speaking');

      const utterance = new SpeechSynthesisUtterance(seg.text);
      utterance.lang = 'zh-CN';
      utterance.rate = speechRate;
      utterance.volume = speechVolume;
      utterance.pitch = 1.0;

      // 尝试选择中文语音
      const voices = window.speechSynthesis.getVoices();
      const zhVoice = voices.find(
        (v) => v.lang.startsWith('zh') && v.localService
      ) || voices.find((v) => v.lang.startsWith('zh'));
      if (zhVoice) {
        utterance.voice = zhVoice;
      }

      utteranceRef.current = utterance;

      // 估算朗读时长
      const estimatedDuration = seg.text.length * (1000 / (4 * speechRate));
      startCharProgress(seg.text, estimatedDuration);

      utterance.onend = () => {
        setSpokenCharIndex(seg.text.length);

        if (seg.pauseAfter) {
          // 停顿
          setTimeout(() => {
            const nextIdx = segIndex + 1;
            if (nextIdx < currentExhibit.segments.length) {
              nextSegment();
              speakSegment(nextIdx);
            } else {
              setPlaybackState('idle');
            }
          }, seg.pauseAfter);
        } else {
          const nextIdx = segIndex + 1;
          if (nextIdx < currentExhibit.segments.length) {
            nextSegment();
            speakSegment(nextIdx);
          } else {
            setPlaybackState('idle');
          }
        }
      };

      utterance.onerror = () => {
        setPlaybackState('idle');
        cleanup();
      };

      window.speechSynthesis.speak(utterance);
    },
    [currentExhibit, speechRate, speechVolume, cleanup, setPlaybackState, setSpokenCharIndex, nextSegment, startCharProgress]
  );

  // 开始播放
  const play = useCallback(() => {
    if (!currentExhibit) return;

    if (playbackState === 'paused') {
      window.speechSynthesis.resume();
      setPlaybackState('speaking');
      return;
    }

    setCurrentSegmentIndex(currentSegmentIndex);
    // 延迟一帧确保状态更新
    requestAnimationFrame(() => {
      speakSegment(currentSegmentIndex);
    });
  }, [currentExhibit, playbackState, currentSegmentIndex, setCurrentSegmentIndex, speakSegment, setPlaybackState]);

  // 暂停
  const pause = useCallback(() => {
    window.speechSynthesis.pause();
    setPlaybackState('paused');
    if (charTimerRef.current) {
      clearTimeout(charTimerRef.current);
    }
  }, [setPlaybackState]);

  // 重播
  const replay = useCallback(() => {
    cleanup();
    setCurrentSegmentIndex(0);
    requestAnimationFrame(() => {
      speakSegment(0);
    });
  }, [cleanup, setCurrentSegmentIndex, speakSegment]);

  // 停止
  const stop = useCallback(() => {
    cleanup();
    setPlaybackState('idle');
    setSpokenCharIndex(0);
  }, [cleanup, setPlaybackState, setSpokenCharIndex]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return { play, pause, replay, stop };
}
