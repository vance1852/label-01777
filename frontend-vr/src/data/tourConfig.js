/**
 * 导览路线配置
 * 包含所有导览站点的坐标、朝向、停留时间、对应作品ID
 */

// 导览站点配置 - 覆盖所有6幅画作 + 1个雕塑
export const TOUR_STOPS = [
  // 第一站：星夜
  {
    id: 'stop-1',
    artworkId: 'starry-night',
    // 观察位置：站在画作前方2米处
    position: [-7.9, 1.7, 0],
    // 朝向：面朝画作（画作在x=-9.9的位置，所以朝向x正方向）
    lookAt: [-9.9, 2, 0],
    // 停留时间（秒）
    duration: 5
  },
  // 第二站：神奈川冲浪里
  {
    id: 'stop-2',
    artworkId: 'great-wave',
    position: [-7.9, 1.7, -5],
    lookAt: [-9.9, 2, -5],
    duration: 5
  },
  // 第三站：时间晶体雕塑
  {
    id: 'stop-3',
    artworkId: 'time-crystal',
    position: [0, 1.7, -3],
    lookAt: [0, 1.5, -5],
    duration: 5
  },
  // 第四站：莫比乌斯环雕塑
  {
    id: 'stop-4',
    artworkId: 'mobius-ring',
    position: [5, 1.7, -6],
    lookAt: [5, 1.5, -8],
    duration: 5
  },
  // 第五站：维纳斯的诞生
  {
    id: 'stop-5',
    artworkId: 'birth-venus',
    position: [4, 1.7, -11.8],
    lookAt: [4, 2, -13.8],
    duration: 5
  },
  // 第六站：蒙娜丽莎
  {
    id: 'stop-6',
    artworkId: 'mona-lisa',
    position: [-4, 1.7, -11.8],
    lookAt: [-4, 2.2, -13.8],
    duration: 5
  },
  // 第七站：生命螺旋雕塑
  {
    id: 'stop-7',
    artworkId: 'dna-helix',
    position: [-5, 1.7, -6],
    lookAt: [-5, 1.5, -8],
    duration: 5
  },
  // 第八站：呐喊
  {
    id: 'stop-8',
    artworkId: 'scream',
    position: [7.9, 1.7, -5],
    lookAt: [9.9, 2, -5],
    duration: 5
  },
  // 第九站：戴珍珠耳环的少女
  {
    id: 'stop-9',
    artworkId: 'girl-pearl',
    position: [7.9, 1.7, 0],
    lookAt: [9.9, 2, 0],
    duration: 5
  }
]

// 导览配置
export const TOUR_CONFIG = {
  // 移动速度（米/秒）
  moveSpeed: 3,
  // 镜头旋转速度（弧度/秒）
  rotateSpeed: 0.8,
  // 默认停留时间（秒）
  defaultDuration: 5,
  // 接近站点的阈值（米）
  proximityThreshold: 0.1
}
