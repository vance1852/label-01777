/**
 * 世界名画虚拟展厅 VR - 主应用
 * 素材来源: Wikipedia Commons (CC0/公共领域), Pixabay (CC0)
 * 所有素材已下载到本地 public/assets 目录统一管理
 */

import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { SceneManager } from './core/SceneManager.js'
import { VRController } from './core/VRController.js'
import { AudioManager } from './core/AudioManager.js'
import { Gallery } from './objects/Gallery.js'
import { Artwork } from './objects/Artwork.js'
import { Environment } from './objects/Environment.js'
import { ArtworkManager } from './objects/ArtworkManager.js'
import { LoadingScreen } from './ui/LoadingScreen.js'
import { ArtworkPanel } from './ui/ArtworkPanel.js'
import { Toast } from './ui/Toast.js'

// 本地素材路径 (素材已下载到 public/assets 目录)
// 原始来源: Wikipedia Commons (CC0/公共领域)
const ARTWORK_IMAGES = {
  starryNight: '/assets/images/starry-night.jpg',
  greatWave: '/assets/images/great-wave.jpg',
  girlPearl: '/assets/images/girl-pearl-earring.jpg',
  monaLisa: '/assets/images/mona-lisa.jpg',
  birthVenus: '/assets/images/birth-of-venus.jpg',
  scream: '/assets/images/the-scream.jpg'
}

export class App {
  constructor() {
    this.sceneManager = null
    this.vrController = null
    this.audioManager = null
    this.loadingScreen = null
    this.artworkPanel = null
    this.toast = null
    
    this.gallery = null
    this.environment = null
    this.artworkManager = null
    
    this.isAudioStarted = false
    
    // 加载器
    this.textureLoader = new THREE.TextureLoader()
    this.gltfLoader = new GLTFLoader()
    
    // 设置 DRACO 解码器
    const dracoLoader = new DRACOLoader()
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')
    this.gltfLoader.setDRACOLoader(dracoLoader)
  }

  async init() {
    try {
      this.loadingScreen = new LoadingScreen()
      this.loadingScreen.update(5, '初始化渲染引擎...')

      // 初始化场景
      this.sceneManager = new SceneManager()
      await this.sceneManager.init()
      this.loadingScreen.update(15, '创建展厅空间...')

      // 初始化音频
      this.audioManager = new AudioManager()

      // 初始化 UI
      this.artworkPanel = new ArtworkPanel()
      this.toast = new Toast()

      // 创建场景内容
      await this.createScene()
      this.loadingScreen.update(80, '初始化交互系统...')

      // 初始化 VR
      this.vrController = new VRController(this.sceneManager)
      await this.vrController.init()
      this.loadingScreen.update(90, '准备就绪...')

      // 设置交互
      this.setupInteractions()

      // 开始渲染
      this.sceneManager.onUpdate = (delta) => this.update(delta)
      this.sceneManager.startRenderLoop()

      // 完成加载
      setTimeout(() => {
        this.loadingScreen.complete()
        this.toast.show('欢迎来到世界名画虚拟展厅！点击画面开始探索', 'info', 4000)
      }, 500)

    } catch (error) {
      console.error('[Gallery] 初始化失败:', error)
      this.loadingScreen?.update(0, '加载失败: ' + error.message)
    }
  }

  async createScene() {
    const scene = this.sceneManager.scene

    // 1. 创建太空环境
    this.loadingScreen.update(20, '生成太空环境...')
    this.environment = new Environment()
    scene.add(this.environment.group)

    // 2. 创建展厅建筑
    this.loadingScreen.update(35, '构建展厅结构...')
    this.gallery = new Gallery()
    scene.add(this.gallery.group)

    // 3. 创建艺术品
    this.loadingScreen.update(50, '布置艺术作品...')
    this.artworkManager = new ArtworkManager(scene, this.sceneManager.camera)
    this.createArtworks()

    // 4. 设置相机初始位置
    this.sceneManager.camera.position.set(0, 1.7, 8)
  }

  createArtworks() {
    // 左翼画作 - 使用真实名画
    this.artworkManager.addArtwork({
      id: 'starry-night',
      type: 'painting',
      position: new THREE.Vector3(-9.9, 2, 0),
      rotation: new THREE.Euler(0, Math.PI / 2, 0),
      size: { width: 3, height: 2.4 },
      title: '星夜 The Starry Night',
      artist: '文森特·梵高 Vincent van Gogh',
      year: '1889',
      description: '《星夜》是荷兰后印象派画家文森特·梵高于1889年在法国圣雷米的精神病院创作的油画。画面描绘了一个充满动感的夜空，漩涡状的云彩和明亮的星星与宁静的村庄形成对比。',
      tags: ['后印象派', '油画', '荷兰'],
      imageUrl: ARTWORK_IMAGES.starryNight
    })

    this.artworkManager.addArtwork({
      id: 'great-wave',
      type: 'painting',
      position: new THREE.Vector3(-9.9, 2, -5),
      rotation: new THREE.Euler(0, Math.PI / 2, 0),
      size: { width: 3, height: 2 },
      title: '神奈川冲浪里',
      artist: '葛饰北斋 Katsushika Hokusai',
      year: '1831',
      description: '《神奈川冲浪里》是日本浮世绘画家葛饰北斋创作的木版画，是其系列作品《富岳三十六景》中最著名的一幅。画面展现了巨浪与远处富士山的壮观景象。',
      tags: ['浮世绘', '木版画', '日本'],
      imageUrl: ARTWORK_IMAGES.greatWave
    })

    // 右翼画作
    this.artworkManager.addArtwork({
      id: 'girl-pearl',
      type: 'painting',
      position: new THREE.Vector3(9.9, 2, 0),
      rotation: new THREE.Euler(0, -Math.PI / 2, 0),
      size: { width: 2, height: 2.4 },
      title: '戴珍珠耳环的少女',
      artist: '约翰内斯·维米尔 Johannes Vermeer',
      year: '1665',
      description: '《戴珍珠耳环的少女》是荷兰黄金时代画家约翰内斯·维米尔的代表作，被誉为"北方的蒙娜丽莎"。画中少女回眸的神态和珍珠耳环的光泽令人难忘。',
      tags: ['巴洛克', '油画', '荷兰'],
      imageUrl: ARTWORK_IMAGES.girlPearl
    })

    this.artworkManager.addArtwork({
      id: 'scream',
      type: 'painting',
      position: new THREE.Vector3(9.9, 2, -5),
      rotation: new THREE.Euler(0, -Math.PI / 2, 0),
      size: { width: 2, height: 2.8 },
      title: '呐喊 The Scream',
      artist: '爱德华·蒙克 Edvard Munch',
      year: '1893',
      description: '《呐喊》是挪威表现主义画家爱德华·蒙克最著名的作品，描绘了一个面容扭曲的人物在血红色天空下发出无声的尖叫，表达了现代人的焦虑与恐惧。',
      tags: ['表现主义', '油画', '挪威'],
      imageUrl: ARTWORK_IMAGES.scream
    })

    // 后墙画作
    this.artworkManager.addArtwork({
      id: 'mona-lisa',
      type: 'painting',
      position: new THREE.Vector3(-4, 2.2, -13.8),
      rotation: new THREE.Euler(0, 0, 0),
      size: { width: 1.8, height: 2.7 },
      title: '蒙娜丽莎 Mona Lisa',
      artist: '列奥纳多·达·芬奇 Leonardo da Vinci',
      year: '1503-1519',
      description: '《蒙娜丽莎》是意大利文艺复兴时期画家列奥纳多·达·芬奇的杰作，以其神秘的微笑和精湛的绘画技法闻名于世，现藏于法国卢浮宫。',
      tags: ['文艺复兴', '油画', '意大利'],
      imageUrl: ARTWORK_IMAGES.monaLisa
    })

    this.artworkManager.addArtwork({
      id: 'birth-venus',
      type: 'painting',
      position: new THREE.Vector3(4, 2, -13.8),
      rotation: new THREE.Euler(0, 0, 0),
      size: { width: 4, height: 2.5 },
      title: '维纳斯的诞生',
      artist: '桑德罗·波提切利 Sandro Botticelli',
      year: '1485',
      description: '《维纳斯的诞生》是意大利文艺复兴早期画家波提切利的代表作，描绘了爱与美的女神维纳斯从海中诞生的神话场景。',
      tags: ['文艺复兴', '蛋彩画', '意大利'],
      imageUrl: ARTWORK_IMAGES.birthVenus
    })

    // 中央雕塑 - 程序化生成
    this.artworkManager.addArtwork({
      id: 'time-crystal',
      type: 'sculpture',
      position: new THREE.Vector3(0, 1.5, -5),
      rotation: new THREE.Euler(0, 0, 0),
      size: { scale: 1.2 },
      title: '时间晶体',
      artist: '程序化生成',
      year: '2024',
      description: '这件雕塑的灵感来自理论物理中的"时间晶体"概念——一种在时间维度上具有周期性结构的物质状态。旋转的多面体象征着时间的永恒循环。',
      tags: ['雕塑', '物理', '几何'],
      sculptureType: 'crystal'
    })

    this.artworkManager.addArtwork({
      id: 'dna-helix',
      type: 'sculpture',
      position: new THREE.Vector3(-5, 1.5, -8),
      rotation: new THREE.Euler(0, 0, 0),
      size: { scale: 1 },
      title: '生命螺旋',
      artist: '程序化生成',
      year: '2024',
      description: 'DNA双螺旋结构的艺术化呈现，发光的节点代表基因密码，整体造型象征着生命的延续与进化。',
      tags: ['雕塑', '生物', '科学'],
      sculptureType: 'helix'
    })

    this.artworkManager.addArtwork({
      id: 'mobius-ring',
      type: 'sculpture',
      position: new THREE.Vector3(5, 1.5, -8),
      rotation: new THREE.Euler(0, 0, 0),
      size: { scale: 1 },
      title: '莫比乌斯环',
      artist: '程序化生成',
      year: '2024',
      description: '经典的莫比乌斯环造型，这个只有一个面和一条边的神奇几何体，象征着无限与永恒的哲学思考。',
      tags: ['雕塑', '数学', '哲学'],
      sculptureType: 'mobius'
    })

    // 全息艺术
    this.artworkManager.addArtwork({
      id: 'particle-universe',
      type: 'hologram',
      position: new THREE.Vector3(0, 2, -12),
      rotation: new THREE.Euler(0, 0, 0),
      size: { scale: 2 },
      title: '粒子宇宙',
      artist: '程序化生成',
      year: '2024',
      description: '一个由数千个发光粒子组成的微型宇宙，粒子的运动遵循引力法则，展现了宇宙大尺度结构的形成过程。',
      tags: ['全息投影', '粒子系统', '宇宙'],
      hologramType: 'particles'
    })
  }

  setupInteractions() {
    // 点击启动音频并隐藏底部提示
    document.addEventListener('click', async () => {
      if (!this.isAudioStarted) {
        this.audioManager.init()
        await this.audioManager.startAmbient()
        this.isAudioStarted = true
        console.log('[App] 音频已启动')
      }
      // 首次点击后隐藏底部提示
      const bottomHint = document.getElementById('bottom-hint')
      if (bottomHint) bottomHint.classList.add('hidden')
    })

    // 作品点击
    this.artworkManager.onArtworkClick = (data) => {
      this.artworkPanel.show(data)
      this.audioManager.playClick()
    }

    // 关闭面板
    document.getElementById('close-panel')?.addEventListener('click', () => {
      this.artworkPanel.hide()
    })

    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
      // ESC - 关闭面板
      if (e.key === 'Escape') {
        this.artworkPanel.hide()
      }
      // M - 静音切换
      if (e.key === 'm' || e.key === 'M') {
        const muted = this.audioManager.toggleMute()
        this.toast.show(muted ? '🔇 背景音乐已关闭' : '🔊 背景音乐已开启', 'info', 1500)
      }
      // H - 帮助面板切换
      if (e.key === 'h' || e.key === 'H') {
        const helpPanel = document.querySelector('.help-panel')
        if (helpPanel) {
          helpPanel.classList.toggle('hidden')
          const isHidden = helpPanel.classList.contains('hidden')
          this.toast.show(isHidden ? '帮助面板已隐藏 (按 H 显示)' : '帮助面板已显示', 'info', 1500)
        }
      }
    })

    // 监听 pointer lock 状态变化，更新提示
    document.addEventListener('pointerlockchange', () => {
      const isLocked = document.pointerLockElement !== null
      const bottomHint = document.getElementById('bottom-hint')
      if (bottomHint) {
        bottomHint.innerHTML = isLocked 
          ? '<span>🎮 漫游模式 - 按 ESC 退出，WASD 移动，鼠标控制视角</span>'
          : '<span>💡 点击画面进入漫游模式，按 ESC 退出</span>'
        bottomHint.classList.remove('hidden')
        // 3秒后隐藏
        setTimeout(() => bottomHint.classList.add('hidden'), 3000)
      }
    })
  }

  update(delta) {
    this.environment?.update(delta)
    this.gallery?.update(delta)
    this.artworkManager?.update(delta)
    this.updateMinimap()
    this.updateCrosshair()
  }

  updateMinimap() {
    const player = document.getElementById('map-player')
    if (!player) return
    
    const pos = this.sceneManager.camera.position
    // 映射到迷你地图坐标
    const mapX = 80 + (pos.x / 12) * 60
    const mapY = 80 + (pos.z / 15) * 60
    player.style.left = `${Math.max(5, Math.min(145, mapX))}px`
    player.style.top = `${Math.max(5, Math.min(85, mapY))}px`
  }

  updateCrosshair() {
    const crosshair = document.getElementById('crosshair')
    if (!crosshair) return
    const isHovering = this.artworkManager?.isHoveringArtwork()
    crosshair.classList.toggle('active', isHovering)
  }
}
