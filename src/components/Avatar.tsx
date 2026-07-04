import { useRef, useEffect, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

// RPM 模型 URL
const AVATAR_URL = 'https://models.readyplayer.me/64bfa15f0e72c63d7c3934a5.glb';

// 所有 viseme 名称列表（用于重置非活跃 viseme）
const ALL_VISEMES = [
  'viseme_aa', 'viseme_E', 'viseme_I', 'viseme_O', 'viseme_U',
  'viseme_PP', 'viseme_FF', 'viseme_TH', 'viseme_DD', 'viseme_kk',
  'viseme_CH', 'viseme_SS', 'viseme_nn', 'viseme_RR',
];

// 所有表情 blend shape 名称
const EXPRESSION_SHAPES = [
  'mouthSmileLeft', 'mouthSmileRight',
  'eyeBlinkLeft', 'eyeBlinkRight',
  'browInnerUp',
  'mouthOpen', 'mouthFunnel', 'mouthPucker', 'mouthWide',
];

export interface AvatarProps {
  /** 当前口型 shape 名称 */
  visemeShape: string;
  /** 当前口型权重 0~1 */
  visemeWeight: number;
  /** 微笑权重 0~1 */
  smileWeight: number;
  /** 眉毛抬起权重 0~1 */
  browWeight: number;
  /** 是否触发眨眼（外部控制） */
  blinkActive: boolean;
  /** 当前手势 */
  gesture: 'nod' | 'handRaise' | 'guide' | 'none';
  /** 当前情感 */
  emotion: 'calm' | 'engaging' | 'reflective';
  /** 是否正在说话 */
  isSpeaking: boolean;
  /** 模型加载完成回调 */
  onLoaded: () => void;
}

// lerp 工具函数
function lerp(current: number, target: number, factor: number): number {
  return current + (target - current) * factor;
}

export default function Avatar({
  visemeShape,
  visemeWeight,
  smileWeight,
  browWeight,
  blinkActive,
  gesture,
  emotion,
  isSpeaking,
  onLoaded,
}: AvatarProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.SkinnedMesh | null>(null);
  const neckRef = useRef<THREE.Bone | null>(null);
  const spineRef = useRef<THREE.Bone | null>(null);
  const rightShoulderRef = useRef<THREE.Bone | null>(null);
  const rightUpperArmRef = useRef<THREE.Bone | null>(null);
  const rightLowerArmRef = useRef<THREE.Bone | null>(null);

  // 动画状态
  const stateRef = useRef({
    // 呼吸浮动
    breathPhase: 0,
    // 自然眨眼计时
    blinkTimer: 2 + Math.random() * 2,
    blinkProgress: 0,
    isBlinking: false,
    // 头部微晃
    headWobblePhase: 0,
    // 当前 morphTarget 平滑值
    currentVisemes: {} as Record<string, number>,
    currentSmile: 0,
    currentBrow: 0,
    currentBlinkLeft: 0,
    currentBlinkRight: 0,
    // 手势平滑
    gestureProgress: 0,
    targetGesture: 'none' as string,
    // 头部点头
    nodProgress: 0,
    nodActive: false,
  });

  // 加载模型
  const { scene } = useGLTF(AVATAR_URL);

  // 递归查找 SkinnedMesh 和骨骼
  const setupModel = useCallback(() => {
    scene.traverse((child) => {
      const skinnedMesh = child as THREE.SkinnedMesh;
      if (skinnedMesh.isSkinnedMesh && skinnedMesh.morphTargetDictionary) {
        meshRef.current = skinnedMesh;
      }
      // 查找骨骼
      if ((child as THREE.Bone).isBone) {
        const bone = child as THREE.Bone;
        const name = bone.name.toLowerCase();
        if (name.includes('neck') || name.includes('head')) {
          if (name.includes('neck')) neckRef.current = bone;
        }
        if (name.includes('spine') && !name.includes('1') && !name.includes('2') && !name.includes('3')) {
          // 优先使用 spine（不是 spine1/2/3）
          if (name === 'spine') spineRef.current = bone;
        } else if (name.includes('spine1') || name.includes('spine2')) {
          // 备用：spine1 或 spine2 也可以
          if (!spineRef.current) spineRef.current = bone;
        }
        if (name === 'rightshoulder' || name === 'right_shoulder') {
          rightShoulderRef.current = bone;
        }
        if (name === 'rightupperarm' || name === 'right_upperarm' || name === 'rightarm') {
          rightUpperArmRef.current = bone;
        }
        if (name === 'rightlowerarm' || name === 'right_lowerarm' || name === 'rightforearm') {
          rightLowerArmRef.current = bone;
        }
      }
    });
  }, [scene]);

  // 初始化模型
  useEffect(() => {
    setupModel();

    // 缩放模型（RPM 模型默认约 1.7m）
    scene.scale.setScalar(1);
    // 位置居中，略微偏右
    scene.position.set(0.15, 0, 0);

    onLoaded();
  }, [scene, setupModel, onLoaded]);

  // 监听手势变化
  useEffect(() => {
    stateRef.current.targetGesture = gesture;
    if (gesture === 'nod') {
      stateRef.current.nodActive = true;
      stateRef.current.nodProgress = 0;
    }
  }, [gesture]);

  // 每帧更新
  useFrame((_, delta) => {
    const state = stateRef.current;
    const dt = Math.min(delta, 0.1); // 限制最大 delta 防止跳变
    const lerpFactor = 1 - Math.pow(0.001, dt); // 平滑因子

    // ===== 呼吸浮动 =====
    state.breathPhase += dt * 1.2; // 呼吸频率
    const breathOffset = Math.sin(state.breathPhase) * 0.008;
    if (groupRef.current) {
      groupRef.current.position.y = breathOffset;
    }

    // ===== 头部微晃（idle 时） =====
    if (!isSpeaking && gesture === 'none') {
      state.headWobblePhase += dt * 0.5;
      const wobbleX = Math.sin(state.headWobblePhase * 0.7) * 0.02;
      const wobbleY = Math.sin(state.headWobblePhase) * 0.015;
      if (neckRef.current) {
        neckRef.current.rotation.x = lerp(neckRef.current.rotation.x, wobbleX, lerpFactor * 0.5);
        neckRef.current.rotation.y = lerp(neckRef.current.rotation.y, wobbleY, lerpFactor * 0.5);
      }
    }

    // ===== 自然眨眼 =====
    if (!state.isBlinking) {
      state.blinkTimer -= dt;
      if (state.blinkTimer <= 0) {
        state.isBlinking = true;
        state.blinkProgress = 0;
      }
    }
    if (state.isBlinking) {
      state.blinkProgress += dt * 8; // 眨眼速度
      if (state.blinkProgress >= 1) {
        state.isBlinking = false;
        state.blinkTimer = 2 + Math.random() * 2; // 下次眨眼间隔 2-4 秒
      }
    }
    // 眨眼曲线：0 → 1 → 0
    const blinkCurve = state.isBlinking
      ? Math.sin(state.blinkProgress * Math.PI)
      : 0;
    // 外部触发的眨眼
    const externalBlink = blinkActive ? 1 : 0;
    const targetBlink = Math.max(blinkCurve, externalBlink);

    // ===== MorphTarget 更新 =====
    const mesh = meshRef.current;
    if (mesh && mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
      const dict = mesh.morphTargetDictionary;

      // 更新 viseme
      for (const name of ALL_VISEMES) {
        const idx = dict[name];
        if (idx !== undefined) {
          const target = name === visemeShape ? visemeWeight : 0;
          const current = state.currentVisemes[name] ?? 0;
          const newVal = lerp(current, target, lerpFactor);
          state.currentVisemes[name] = newVal;
          mesh.morphTargetInfluences[idx] = newVal;
        }
      }

      // 更新微笑
      const smileLeftIdx = dict['mouthSmileLeft'];
      const smileRightIdx = dict['mouthSmileRight'];
      state.currentSmile = lerp(state.currentSmile, smileWeight, lerpFactor);
      if (smileLeftIdx !== undefined) mesh.morphTargetInfluences[smileLeftIdx] = state.currentSmile;
      if (smileRightIdx !== undefined) mesh.morphTargetInfluences[smileRightIdx] = state.currentSmile;

      // 更新眉毛
      const browIdx = dict['browInnerUp'];
      state.currentBrow = lerp(state.currentBrow, browWeight, lerpFactor);
      if (browIdx !== undefined) mesh.morphTargetInfluences[browIdx] = state.currentBrow;

      // 更新眨眼
      const blinkLeftIdx = dict['eyeBlinkLeft'];
      const blinkRightIdx = dict['eyeBlinkRight'];
      state.currentBlinkLeft = lerp(state.currentBlinkLeft, targetBlink, lerpFactor * 2);
      state.currentBlinkRight = lerp(state.currentBlinkRight, targetBlink, lerpFactor * 2);
      if (blinkLeftIdx !== undefined) mesh.morphTargetInfluences[blinkLeftIdx] = state.currentBlinkLeft;
      if (blinkRightIdx !== undefined) mesh.morphTargetInfluences[blinkRightIdx] = state.currentBlinkRight;

      // 情感对应的额外表情
      if (emotion === 'engaging') {
        // 热情：嘴巴微张
        const mouthOpenIdx = dict['mouthOpen'];
        if (mouthOpenIdx !== undefined && isSpeaking) {
          mesh.morphTargetInfluences[mouthOpenIdx] = lerp(
            mesh.morphTargetInfluences[mouthOpenIdx],
            0.1,
            lerpFactor
          );
        }
      } else if (emotion === 'reflective') {
        // 沉思：嘴角微收
        const mouthPuckerIdx = dict['mouthPucker'];
        if (mouthPuckerIdx !== undefined) {
          mesh.morphTargetInfluences[mouthPuckerIdx] = lerp(
            mesh.morphTargetInfluences[mouthPuckerIdx],
            0.15,
            lerpFactor
          );
        }
      }
    }

    // ===== 手势动画 =====
    // 点头动画
    if (state.nodActive && neckRef.current) {
      state.nodProgress += dt * 2.5;
      if (state.nodProgress >= 1) {
        state.nodActive = false;
        state.nodProgress = 0;
        // 恢复头部
        neckRef.current.rotation.x = lerp(neckRef.current.rotation.x, 0, lerpFactor);
      } else {
        // 点头曲线：下→上
        const nodAngle = Math.sin(state.nodProgress * Math.PI) * 0.15;
        neckRef.current.rotation.x = lerp(neckRef.current.rotation.x, nodAngle, lerpFactor);
      }
    }

    // 举手手势
    if (gesture === 'handRaise') {
      state.gestureProgress = lerp(state.gestureProgress, 1, lerpFactor * 0.8);
    } else {
      state.gestureProgress = lerp(state.gestureProgress, 0, lerpFactor * 1.2);
    }

    // 右臂骨骼控制
    if (rightShoulderRef.current) {
      const shoulderRotZ = lerp(
        rightShoulderRef.current.rotation.z,
        -state.gestureProgress * 0.3,
        lerpFactor
      );
      rightShoulderRef.current.rotation.z = shoulderRotZ;
    }
    if (rightUpperArmRef.current) {
      const upperArmRotZ = lerp(
        rightUpperArmRef.current.rotation.z,
        -state.gestureProgress * 1.2,
        lerpFactor
      );
      rightUpperArmRef.current.rotation.z = upperArmRotZ;
      const upperArmRotX = lerp(
        rightUpperArmRef.current.rotation.x,
        state.gestureProgress * 0.3,
        lerpFactor
      );
      rightUpperArmRef.current.rotation.x = upperArmRotX;
    }
    if (rightLowerArmRef.current) {
      const lowerArmRotX = lerp(
        rightLowerArmRef.current.rotation.x,
        -state.gestureProgress * 0.8,
        lerpFactor
      );
      rightLowerArmRef.current.rotation.x = lowerArmRotX;
    }

    // 引导手势（手臂向一侧伸出）
    if (gesture === 'guide') {
      if (rightUpperArmRef.current) {
        const guideRotZ = lerp(
          rightUpperArmRef.current.rotation.z,
          -0.6,
          lerpFactor * 0.5
        );
        rightUpperArmRef.current.rotation.z = guideRotZ;
      }
      if (rightLowerArmRef.current) {
        const guideRotX = lerp(
          rightLowerArmRef.current.rotation.x,
          -0.4,
          lerpFactor * 0.5
        );
        rightLowerArmRef.current.rotation.x = guideRotX;
      }
      // 脊柱微旋转向引导方向
      if (spineRef.current) {
        const spineRotY = lerp(
          spineRef.current.rotation.y,
          0.1,
          lerpFactor * 0.3
        );
        spineRef.current.rotation.y = spineRotY;
      }
    } else {
      // 恢复脊柱旋转
      if (spineRef.current && gesture !== 'handRaise') {
        const spineRotY = lerp(spineRef.current.rotation.y, 0, lerpFactor * 0.5);
        spineRef.current.rotation.y = spineRotY;
      }
    }

    // idle 时缓慢恢复头部到中心
    if (!state.nodActive && !isSpeaking && gesture === 'none' && neckRef.current) {
      neckRef.current.rotation.x = lerp(neckRef.current.rotation.x, 0, lerpFactor * 0.3);
      neckRef.current.rotation.y = lerp(neckRef.current.rotation.y, 0, lerpFactor * 0.3);
      neckRef.current.rotation.z = lerp(neckRef.current.rotation.z, 0, lerpFactor * 0.3);
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  );
}

// 预加载模型
useGLTF.preload(AVATAR_URL);
