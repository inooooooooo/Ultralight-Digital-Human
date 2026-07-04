import { create } from 'zustand';
import type { ExhibitScript, ScriptSegment } from '@/data/exhibits';

export type PlaybackState = 'idle' | 'playing' | 'paused' | 'speaking';

interface GuideState {
  // 当前文物
  currentExhibit: ExhibitScript | null;
  // 当前段落索引
  currentSegmentIndex: number;
  // 播放状态
  playbackState: PlaybackState;
  // 当前讲解文字
  currentText: string;
  // 当前已朗读的文字位置
  spokenCharIndex: number;
  // 当前情感
  currentEmotion: ScriptSegment['emotion'];
  // 当前手势
  currentGesture: ScriptSegment['gesture'];
  // 模型是否已加载
  modelLoaded: boolean;
  // 语音速率
  speechRate: number;
  // 语音音量
  speechVolume: number;

  // 动作
  setExhibit: (exhibit: ExhibitScript) => void;
  setPlaybackState: (state: PlaybackState) => void;
  setCurrentSegmentIndex: (index: number) => void;
  setCurrentText: (text: string) => void;
  setSpokenCharIndex: (index: number) => void;
  setCurrentEmotion: (emotion: ScriptSegment['emotion']) => void;
  setCurrentGesture: (gesture: ScriptSegment['gesture']) => void;
  setModelLoaded: (loaded: boolean) => void;
  setSpeechRate: (rate: number) => void;
  setSpeechVolume: (volume: number) => void;
  nextSegment: () => void;
  reset: () => void;
}

export const useGuideStore = create<GuideState>((set, get) => ({
  currentExhibit: null,
  currentSegmentIndex: 0,
  playbackState: 'idle',
  currentText: '',
  spokenCharIndex: 0,
  currentEmotion: 'calm',
  currentGesture: 'none',
  modelLoaded: false,
  speechRate: 0.9,
  speechVolume: 1.0,

  setExhibit: (exhibit) =>
    set({
      currentExhibit: exhibit,
      currentSegmentIndex: 0,
      playbackState: 'idle',
      currentText: '',
      spokenCharIndex: 0,
      currentEmotion: exhibit.segments[0]?.emotion ?? 'calm',
      currentGesture: exhibit.segments[0]?.gesture ?? 'none',
    }),

  setPlaybackState: (state) => set({ playbackState: state }),
  setCurrentSegmentIndex: (index) => {
    const { currentExhibit } = get();
    if (currentExhibit && currentExhibit.segments[index]) {
      const seg = currentExhibit.segments[index];
      set({
        currentSegmentIndex: index,
        currentText: seg.text,
        spokenCharIndex: 0,
        currentEmotion: seg.emotion,
        currentGesture: seg.gesture ?? 'none',
      });
    }
  },
  setCurrentText: (text) => set({ currentText: text }),
  setSpokenCharIndex: (index) => set({ spokenCharIndex: index }),
  setCurrentEmotion: (emotion) => set({ currentEmotion: emotion }),
  setCurrentGesture: (gesture) => set({ currentGesture: gesture }),
  setModelLoaded: (loaded) => set({ modelLoaded: loaded }),
  setSpeechRate: (rate) => set({ speechRate: rate }),
  setSpeechVolume: (volume) => set({ speechVolume: volume }),

  nextSegment: () => {
    const { currentExhibit, currentSegmentIndex } = get();
    if (!currentExhibit) return;
    const nextIndex = currentSegmentIndex + 1;
    if (nextIndex < currentExhibit.segments.length) {
      get().setCurrentSegmentIndex(nextIndex);
    } else {
      set({ playbackState: 'idle', currentText: '', spokenCharIndex: 0 });
    }
  },

  reset: () =>
    set({
      currentExhibit: null,
      currentSegmentIndex: 0,
      playbackState: 'idle',
      currentText: '',
      spokenCharIndex: 0,
      currentEmotion: 'calm',
      currentGesture: 'none',
    }),
}));
