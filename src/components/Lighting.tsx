/**
 * 三点布光系统
 * - keyLight（主光源）：暖白色，从左前方照入，塑造主要光影
 * - fillLight（辅光源）：冷白色，从右侧照入，补充阴影细节
 * - rimLight（背光）：金色，从后方照射，勾勒轮廓
 * - ambient（环境光）：深色低强度，提供基础亮度
 */
export default function Lighting() {
  return (
    <>
      {/* 主光源 - 暖白色，从左前方照入 */}
      <directionalLight
        position={[3, 4, 2]}
        color="#FFF5E6"
        intensity={1.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* 辅光源 - 冷白色，从右侧照入 */}
      <directionalLight
        position={[-2, 3, 1]}
        color="#E6F0FF"
        intensity={0.6}
      />

      {/* 背光 - 金色，从后方照射 */}
      <pointLight
        position={[0, 3, -2]}
        color="#D4A574"
        intensity={0.8}
        distance={10}
        decay={2}
      />

      {/* 环境光 - 提供基础填充 */}
      <ambientLight
        color="#1a1a2e"
        intensity={0.4}
      />
    </>
  );
}
