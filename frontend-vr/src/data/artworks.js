/**
 * 展品数据配置
 * 将展品数据与业务逻辑分离，便于维护和扩展
 */

// 本地素材路径 (素材已下载到 public/assets 目录)
// 原始来源: Wikipedia Commons (CC0/公共领域)
export const ARTWORK_IMAGES = {
  starryNight: '/assets/images/starry-night.jpg',
  greatWave: '/assets/images/great-wave.jpg',
  girlPearl: '/assets/images/girl-pearl-earring.jpg',
  monaLisa: '/assets/images/mona-lisa.jpg',
  birthVenus: '/assets/images/birth-of-venus.jpg',
  scream: '/assets/images/the-scream.jpg'
}

// 画作展品配置
export const PAINTINGS = [
  {
    id: 'starry-night',
    type: 'painting',
    position: [-9.9, 2, 0],
    rotation: [0, Math.PI / 2, 0],
    size: { width: 3, height: 2.4 },
    title: '星夜 The Starry Night',
    artist: '文森特·梵高 Vincent van Gogh',
    year: '1889',
    description: '《星夜》是荷兰后印象派画家文森特·梵高于1889年在法国圣雷米的精神病院创作的油画。画面描绘了一个充满动感的夜空，漩涡状的云彩和明亮的星星与宁静的村庄形成对比。',
    tags: ['后印象派', '油画', '荷兰'],
    imageKey: 'starryNight'
  },
  {
    id: 'great-wave',
    type: 'painting',
    position: [-9.9, 2, -5],
    rotation: [0, Math.PI / 2, 0],
    size: { width: 3, height: 2 },
    title: '神奈川冲浪里',
    artist: '葛饰北斋 Katsushika Hokusai',
    year: '1831',
    description: '《神奈川冲浪里》是日本浮世绘画家葛饰北斋创作的木版画，是其系列作品《富岳三十六景》中最著名的一幅。画面展现了巨浪与远处富士山的壮观景象。',
    tags: ['浮世绘', '木版画', '日本'],
    imageKey: 'greatWave'
  },
  {
    id: 'girl-pearl',
    type: 'painting',
    position: [9.9, 2, 0],
    rotation: [0, -Math.PI / 2, 0],
    size: { width: 2, height: 2.4 },
    title: '戴珍珠耳环的少女',
    artist: '约翰内斯·维米尔 Johannes Vermeer',
    year: '1665',
    description: '《戴珍珠耳环的少女》是荷兰黄金时代画家约翰内斯·维米尔的代表作，被誉为"北方的蒙娜丽莎"。画中少女回眸的神态和珍珠耳环的光泽令人难忘。',
    tags: ['巴洛克', '油画', '荷兰'],
    imageKey: 'girlPearl'
  },
  {
    id: 'scream',
    type: 'painting',
    position: [9.9, 2, -5],
    rotation: [0, -Math.PI / 2, 0],
    size: { width: 2, height: 2.8 },
    title: '呐喊 The Scream',
    artist: '爱德华·蒙克 Edvard Munch',
    year: '1893',
    description: '《呐喊》是挪威表现主义画家爱德华·蒙克最著名的作品，描绘了一个面容扭曲的人物在血红色天空下发出无声的尖叫，表达了现代人的焦虑与恐惧。',
    tags: ['表现主义', '油画', '挪威'],
    imageKey: 'scream'
  },
  {
    id: 'mona-lisa',
    type: 'painting',
    position: [-4, 2.2, -13.8],
    rotation: [0, 0, 0],
    size: { width: 1.8, height: 2.7 },
    title: '蒙娜丽莎 Mona Lisa',
    artist: '列奥纳多·达·芬奇 Leonardo da Vinci',
    year: '1503-1519',
    description: '《蒙娜丽莎》是意大利文艺复兴时期画家列奥纳多·达·芬奇的杰作，以其神秘的微笑和精湛的绘画技法闻名于世，现藏于法国卢浮宫。',
    tags: ['文艺复兴', '油画', '意大利'],
    imageKey: 'monaLisa'
  },
  {
    id: 'birth-venus',
    type: 'painting',
    position: [4, 2, -13.8],
    rotation: [0, 0, 0],
    size: { width: 4, height: 2.5 },
    title: '维纳斯的诞生',
    artist: '桑德罗·波提切利 Sandro Botticelli',
    year: '1485',
    description: '《维纳斯的诞生》是意大利文艺复兴早期画家波提切利的代表作，描绘了爱与美的女神维纳斯从海中诞生的神话场景。',
    tags: ['文艺复兴', '蛋彩画', '意大利'],
    imageKey: 'birthVenus'
  }
]

// 雕塑展品配置
export const SCULPTURES = [
  {
    id: 'time-crystal',
    type: 'sculpture',
    position: [0, 1.5, -5],
    rotation: [0, 0, 0],
    size: { scale: 1.2 },
    title: '时间晶体',
    artist: '程序化生成',
    year: '2024',
    description: '这件雕塑的灵感来自理论物理中的"时间晶体"概念——一种在时间维度上具有周期性结构的物质状态。旋转的多面体象征着时间的永恒循环。',
    tags: ['雕塑', '物理', '几何'],
    sculptureType: 'crystal'
  },
  {
    id: 'dna-helix',
    type: 'sculpture',
    position: [-5, 1.5, -8],
    rotation: [0, 0, 0],
    size: { scale: 1 },
    title: '生命螺旋',
    artist: '程序化生成',
    year: '2024',
    description: 'DNA双螺旋结构的艺术化呈现，发光的节点代表基因密码，整体造型象征着生命的延续与进化。',
    tags: ['雕塑', '生物', '科学'],
    sculptureType: 'helix'
  },
  {
    id: 'mobius-ring',
    type: 'sculpture',
    position: [5, 1.5, -8],
    rotation: [0, 0, 0],
    size: { scale: 1 },
    title: '莫比乌斯环',
    artist: '程序化生成',
    year: '2024',
    description: '经典的莫比乌斯环造型，这个只有一个面和一条边的神奇几何体，象征着无限与永恒的哲学思考。',
    tags: ['雕塑', '数学', '哲学'],
    sculptureType: 'mobius'
  }
]

// 全息艺术配置
export const HOLOGRAMS = [
  {
    id: 'particle-universe',
    type: 'hologram',
    position: [0, 2, -12],
    rotation: [0, 0, 0],
    size: { scale: 2 },
    title: '粒子宇宙',
    artist: '程序化生成',
    year: '2024',
    description: '一个由数千个发光粒子组成的微型宇宙，粒子的运动遵循引力法则，展现了宇宙大尺度结构的形成过程。',
    tags: ['全息投影', '粒子系统', '宇宙'],
    hologramType: 'particles'
  }
]

// 获取所有展品
export function getAllArtworks() {
  return [...PAINTINGS, ...SCULPTURES, ...HOLOGRAMS]
}

// 根据ID获取展品
export function getArtworkById(id) {
  return getAllArtworks().find(artwork => artwork.id === id)
}

// 根据类型获取展品
export function getArtworksByType(type) {
  return getAllArtworks().filter(artwork => artwork.type === type)
}
