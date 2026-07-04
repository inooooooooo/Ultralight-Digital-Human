## 1. 架构设计

```mermaid
flowchart TB
    subgraph Frontend["前端层"]
        UI["UI交互层<br/>React + Tailwind"]
        Scene3D["3D场景层<br/>Three.js + R3F"]
        Avatar["数字人系统<br/>模型 + 动画 + 表情"]
    end
    
    subgraph CoreModules["核心模块"]
        TTS["语音合成<br/>Web Speech API"]
        LipSync["口型同步<br/>Viseme映射引擎"]
        ExprCtrl["表情控制器<br/>BlendShape管理"]
        GestureCtrl["手势控制器<br/>骨骼动画管理"]
        ScriptMgr["讲解词管理<br/>内容分段+标签"]
    end
    
    subgraph Assets["资源层"]
        Model["3D模型<br/>glTF + MorphTargets"]
        EnvMap["环境贴图<br/>HDRI"]
        Scripts["讲解词库<br/>JSON"]
    end
    
    UI --> Scene3D
    Scene3D --> Avatar
    Avatar --> LipSync
    Avatar --> ExprCtrl
    Avatar --> GestureCtrl
    LipSync --> TTS
    TTS --> ScriptMgr
    ExprCtrl --> ScriptMgr
    GestureCtrl --> ScriptMgr
    Model --> Avatar
    EnvMap --> Scene3D
    Scripts --> ScriptMgr
```

## 2. 技术说明

- 前端框架：React@18 + TypeScript + Tailwind CSS
- 构建工具：Vite
- 3D引擎：Three.js + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- 语音合成：浏览器原生 Web Speech API（SpeechSynthesis）
- 口型同步：基于音素到视素(Viseme)的映射引擎，结合时间戳驱动BlendShape
- 模型格式：glTF 2.0（含Morph Targets / Blend Shapes）
- 状态管理：Zustand
- 无后端需求，纯前端应用

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面，包含3D数字人场景与讲解交互 |

## 4. 核心技术方案

### 4.1 口型同步方案

1. 使用 Web Speech API 的 `SpeechSynthesisUtterance` 进行语音合成
2. 通过 `onboundary` 事件获取词级别时间戳
3. 中文音素分析：将汉字映射到对应口型（采用简化中文Viseme方案）
4. 驱动模型BlendShape：`mouthOpen`, `mouthWide`, `mouthFunnel`, `mouthPucker` 等
5. 平滑插值：使用lerp在口型之间过渡，避免僵硬跳变

### 4.2 表情控制方案

- **科普模式**：微笑BlendShape 0.3-0.5，眉部放松，眼神平视
- **故事模式**：微笑BlendShape 0.1-0.2，眉部微抬0.2-0.3，眼神微抬
- **停顿模式**：微笑0.1，自然眨眼周期2-4秒，头部微晃0.5-1度
- 过渡时间：表情切换300-500ms缓入缓出

### 4.3 手势动画方案

- **点头**：脊柱骨骼Y轴旋转±3度，周期1.5-2秒
- **抬手**：右臂肩关节旋转15-25度，肘部弯曲30度，手掌微展
- **引导手**：右臂外展+前伸，配合讲解方向
- 动画混合：使用Three.js AnimationMixer，多动画片段叠加

### 4.4 数字人模型

- 使用Ready Player Me风格的高品质头像模型
- 模型要求：含面部BlendShape（至少15个表情通道）、全身骨骼绑定
- 材质：PBR标准，含法线贴图、粗糙度贴图
- 服饰：博物馆讲解员制服风格（深色西装+铭牌）

## 5. 数据模型

### 5.1 讲解词数据结构

```typescript
interface ExhibitScript {
  id: string;
  name: string;
  era: string;
  image: string;
  description: string;
  segments: ScriptSegment[];
}

interface ScriptSegment {
  text: string;
  type: 'intro' | 'science' | 'story' | 'conclusion';
  emotion: 'calm' | 'engaging' | 'reflective';
  gesture?: 'nod' | 'handRaise' | 'guide' | 'none';
  pauseAfter?: number; // ms
}
```
