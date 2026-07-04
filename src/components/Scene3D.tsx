import { Suspense, useState, useRef, useCallback, useEffect, Component, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useGuideStore } from '@/hooks/useGuideStore';
import { textToVisemes, type VisemeShape } from '@/utils/visemeMap';
import Avatar from './Avatar';
import Lighting from './Lighting';

// WebGL 错误边界
class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#0a0a1a] via-[#1a1a2e] to-[#0d0d1a]">
          <div className="text-center">
            <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#D4A574]/20 to-[#D4A574]/5 border border-[#D4A574]/30 flex items-center justify-center">
              <svg className="w-16 h-16 text-[#D4A574]/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>
            <h3 className="text-[#D4A574] text-lg font-medium mb-2">3D场景需要WebGL支持</h3>
            <p className="text-white/40 text-sm max-w-xs">
              请使用支持WebGL的现代浏览器（Chrome、Firefox、Edge等）打开此页面以获得最佳体验
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// 口型同步驱动组件
function LipSyncDriver({
  onVisemeUpdate,
}: {
  onVisemeUpdate: (shape: VisemeShape, weight: number) => void;
}) {
  const currentText = useGuideStore((s) => s.currentText);
  const playbackState = useGuideStore((s) => s.playbackState);

  const visemeFramesRef = useRef(textToVisemes(currentText));
  const visemeIndexRef = useRef(0);
  const elapsedRef = useRef(0);

  useEffect(() => {
    const frames = textToVisemes(currentText);
    visemeFramesRef.current = frames;
    visemeIndexRef.current = 0;
    elapsedRef.current = 0;
  }, [currentText]);

  useFrame((_, delta) => {
    const isSpeaking = playbackState === 'speaking';

    if (!isSpeaking || visemeFramesRef.current.length === 0) {
      onVisemeUpdate('viseme_sil', 0);
      return;
    }

    const deltaMs = delta * 1000;
    elapsedRef.current += deltaMs;

    const frames = visemeFramesRef.current;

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
      onVisemeUpdate(currentFrame.shape, currentFrame.weight);
    }

    if (
      visemeIndexRef.current >= frames.length - 1 &&
      elapsedRef.current > (frames[frames.length - 1]?.duration ?? 0)
    ) {
      onVisemeUpdate('viseme_sil', 0);
    }
  });

  return null;
}

// 3D场景容器
export default function Scene3D() {
  const playbackState = useGuideStore((s) => s.playbackState);
  const currentEmotion = useGuideStore((s) => s.currentEmotion);
  const currentGesture = useGuideStore((s) => s.currentGesture);
  const setModelLoaded = useGuideStore((s) => s.setModelLoaded);

  const isSpeaking = playbackState === 'speaking' || playbackState === 'playing';

  const [visemeShape, setVisemeShape] = useState<VisemeShape>('viseme_sil');
  const [visemeWeight, setVisemeWeight] = useState(0);

  const handleVisemeUpdate = useCallback((shape: VisemeShape, weight: number) => {
    setVisemeShape(shape);
    setVisemeWeight(weight);
  }, []);

  const smileWeight =
    currentEmotion === 'engaging'
      ? 0.5
      : currentEmotion === 'reflective'
        ? 0.15
        : 0.25;

  const browWeight =
    currentEmotion === 'engaging'
      ? 0.4
      : currentEmotion === 'reflective'
        ? 0.1
        : 0.2;

  return (
    <WebGLErrorBoundary>
      <Canvas
        camera={{
          position: [0, 1.4, 2.5],
          fov: 35,
          near: 0.1,
          far: 100,
        }}
        style={{
          background:
            'linear-gradient(180deg, #0a0a1a 0%, #1a1a2e 50%, #0d0d1a 100%)',
        }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          failIfMajorPerformanceCaveat: false,
        }}
        onCreated={({ camera }) => {
          camera.lookAt(0, 1.2, 0);
        }}
      >
        <Lighting />

        <EffectComposer>
          <Bloom
            intensity={0.3}
            luminanceThreshold={0.9}
            luminanceSmoothing={0.9}
            mipmapBlur
          />
        </EffectComposer>

        <LipSyncDriver onVisemeUpdate={handleVisemeUpdate} />

        <Suspense fallback={null}>
          <Avatar
            visemeShape={visemeShape}
            visemeWeight={visemeWeight}
            smileWeight={smileWeight}
            browWeight={browWeight}
            blinkActive={false}
            gesture={currentGesture}
            emotion={currentEmotion}
            isSpeaking={isSpeaking}
            onLoaded={() => setModelLoaded(true)}
          />
        </Suspense>
      </Canvas>
    </WebGLErrorBoundary>
  );
}
