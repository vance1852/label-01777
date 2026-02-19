/**
 * 艺术品基类 - 支持真实图片和程序化生成
 */

import * as THREE from 'three'

export class Artwork {
  constructor(data) {
    this.data = data
    this.group = new THREE.Group()
    this.time = Math.random() * Math.PI * 2
    this.isHovered = false
    this.textureLoader = new THREE.TextureLoader()
    
    this.create()
  }

  create() {
    switch (this.data.type) {
      case 'painting':
        this.createPainting()
        break
      case 'sculpture':
        this.createSculpture()
        break
      case 'hologram':
        this.createHologram()
        break
    }

    this.group.position.copy(this.data.position)
    if (this.data.rotation) {
      this.group.rotation.copy(this.data.rotation)
    }
  }

  createPainting() {
    const { width, height } = this.data.size

    // 画框 - 更精致的金色画框
    const frameDepth = 0.1
    const frameWidth = 0.15
    
    // 画框材质 - 金色木质效果
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xc9a227,
      roughness: 0.4,
      metalness: 0.6
    })

    // 内框 - 深色
    const innerFrameMat = new THREE.MeshStandardMaterial({
      color: 0x2a2a2a,
      roughness: 0.8,
      metalness: 0.2
    })

    // 外框
    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(width + frameWidth * 2, frameWidth, frameDepth), frameMat)
    topFrame.position.y = height / 2 + frameWidth / 2
    this.group.add(topFrame)

    const bottomFrame = new THREE.Mesh(new THREE.BoxGeometry(width + frameWidth * 2, frameWidth, frameDepth), frameMat)
    bottomFrame.position.y = -height / 2 - frameWidth / 2
    this.group.add(bottomFrame)

    const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(frameWidth, height, frameDepth), frameMat)
    leftFrame.position.x = -width / 2 - frameWidth / 2
    this.group.add(leftFrame)

    const rightFrame = new THREE.Mesh(new THREE.BoxGeometry(frameWidth, height, frameDepth), frameMat)
    rightFrame.position.x = width / 2 + frameWidth / 2
    this.group.add(rightFrame)

    // 内框装饰
    const innerWidth = 0.03
    const innerTop = new THREE.Mesh(new THREE.BoxGeometry(width + innerWidth, innerWidth, frameDepth - 0.02), innerFrameMat)
    innerTop.position.set(0, height / 2 - innerWidth / 2, 0.01)
    this.group.add(innerTop)

    const innerBottom = new THREE.Mesh(new THREE.BoxGeometry(width + innerWidth, innerWidth, frameDepth - 0.02), innerFrameMat)
    innerBottom.position.set(0, -height / 2 + innerWidth / 2, 0.01)
    this.group.add(innerBottom)

    // 画布背板 - 也作为点击区域
    const backMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a })
    const back = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, height + 0.02, 0.02), backMat)
    back.position.z = -0.02
    this.group.add(back)

    // 先创建一个占位画布（确保点击区域存在）
    const placeholderMat = new THREE.MeshBasicMaterial({ 
      color: 0x2a2a2a,
      transparent: true,
      opacity: 0.5
    })
    this.painting = new THREE.Mesh(new THREE.PlaneGeometry(width, height), placeholderMat)
    this.painting.position.z = 0.02
    this.group.add(this.painting)

    // 画布 - 使用真实图片或程序化纹理
    if (this.data.imageUrl) {
      // 加载真实图片
      this.textureLoader.load(
        this.data.imageUrl,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace
          texture.minFilter = THREE.LinearFilter
          texture.magFilter = THREE.LinearFilter
          
          // 更新画布材质
          this.painting.material.dispose()
          this.painting.material = new THREE.MeshBasicMaterial({ 
            map: texture,
            side: THREE.FrontSide
          })
        },
        undefined,
        (error) => {
          console.warn('[Artwork] 图片加载失败，使用程序化纹理:', error)
          this.updatePaintingWithFallback(width, height)
        }
      )
    } else {
      // 程序化纹理
      this.updatePaintingWithFallback(width, height)
    }

    // 发光边框
    this.createGlowBorder(width, height)

    // 射灯
    this.createSpotlight()

    // 标签牌
    this.createLabel()
  }

  updatePaintingWithFallback(width, height) {
    const canvas = this.generatePaintingTexture(this.data.style || 'abstract', width * 256, height * 256)
    const texture = new THREE.CanvasTexture(canvas)
    this.painting.material.dispose()
    this.painting.material = new THREE.MeshBasicMaterial({ map: texture })
  }

  createLabel() {
    // 作品标签牌
    const labelGeo = new THREE.PlaneGeometry(0.8, 0.15)
    const labelMat = new THREE.MeshBasicMaterial({
      color: 0x1a1a2e,
      transparent: true,
      opacity: 0.9
    })
    const label = new THREE.Mesh(labelGeo, labelMat)
    label.position.set(0, -this.data.size.height / 2 - 0.3, 0.02)
    this.group.add(label)
  }

  generatePaintingTexture(style, w, h) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')

    switch (style) {
      case 'nebula':
        this.drawNebula(ctx, w, h)
        break
      case 'quantum':
        this.drawQuantum(ctx, w, h)
        break
      case 'geometric':
        this.drawGeometric(ctx, w, h)
        break
      case 'aurora':
        this.drawAurora(ctx, w, h)
        break
      default:
        this.drawAbstract(ctx, w, h)
    }

    return canvas
  }

  drawNebula(ctx, w, h) {
    // 深空背景
    const bgGrad = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, w/2)
    bgGrad.addColorStop(0, '#1a0a2e')
    bgGrad.addColorStop(1, '#050510')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, w, h)

    // 星云层
    for (let i = 0; i < 5; i++) {
      const x = w * (0.2 + Math.random() * 0.6)
      const y = h * (0.2 + Math.random() * 0.6)
      const radius = Math.min(w, h) * (0.2 + Math.random() * 0.3)
      
      const colors = ['#8b5cf6', '#ec4899', '#06b6d4', '#f59e0b']
      const color = colors[Math.floor(Math.random() * colors.length)]
      
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius)
      grad.addColorStop(0, color + '60')
      grad.addColorStop(0.5, color + '30')
      grad.addColorStop(1, 'transparent')
      
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)
    }

    // 星星
    for (let i = 0; i < 100; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.8 + 0.2})`
      ctx.beginPath()
      ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 2, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  drawQuantum(ctx, w, h) {
    // 深色背景
    ctx.fillStyle = '#0a0a1a'
    ctx.fillRect(0, 0, w, h)

    const cx = w / 2, cy = h / 2

    // 同心圆波纹
    for (let r = 20; r < Math.max(w, h); r += 30) {
      const alpha = 1 - r / Math.max(w, h)
      ctx.strokeStyle = `rgba(6, 182, 212, ${alpha * 0.5})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.stroke()
    }

    // 中心发光
    const centerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 100)
    centerGrad.addColorStop(0, '#06b6d4')
    centerGrad.addColorStop(0.5, '#8b5cf680')
    centerGrad.addColorStop(1, 'transparent')
    ctx.fillStyle = centerGrad
    ctx.fillRect(0, 0, w, h)

    // 粒子点
    for (let i = 0; i < 50; i++) {
      const angle = Math.random() * Math.PI * 2
      const dist = Math.random() * Math.min(w, h) * 0.4
      const x = cx + Math.cos(angle) * dist
      const y = cy + Math.sin(angle) * dist
      
      ctx.fillStyle = `rgba(139, 92, 246, ${Math.random() * 0.8 + 0.2})`
      ctx.beginPath()
      ctx.arc(x, y, Math.random() * 4 + 2, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  drawGeometric(ctx, w, h) {
    // 渐变背景
    const bgGrad = ctx.createLinearGradient(0, 0, w, h)
    bgGrad.addColorStop(0, '#1a1a2e')
    bgGrad.addColorStop(1, '#0a0a15')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, w, h)

    // 几何色块
    const colors = ['#8b5cf6', '#06b6d4', '#ec4899', '#f59e0b', '#10b981']
    
    for (let i = 0; i < 15; i++) {
      ctx.fillStyle = colors[i % colors.length] + '80'
      ctx.beginPath()
      
      const x = Math.random() * w
      const y = Math.random() * h
      const size = 50 + Math.random() * 150
      
      // 随机形状
      if (Math.random() > 0.5) {
        ctx.rect(x, y, size, size * (0.5 + Math.random()))
      } else {
        ctx.moveTo(x, y)
        ctx.lineTo(x + size, y + size * 0.5)
        ctx.lineTo(x, y + size)
        ctx.closePath()
      }
      ctx.fill()
    }

    // 线条装饰
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'
    ctx.lineWidth = 1
    for (let i = 0; i < 10; i++) {
      ctx.beginPath()
      ctx.moveTo(Math.random() * w, Math.random() * h)
      ctx.lineTo(Math.random() * w, Math.random() * h)
      ctx.stroke()
    }
  }

  drawAurora(ctx, w, h) {
    // 夜空背景
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h)
    bgGrad.addColorStop(0, '#0a0a1a')
    bgGrad.addColorStop(1, '#1a1a2e')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, w, h)

    // 极光带
    const auroraColors = [
      ['#10b981', '#06b6d4'],
      ['#8b5cf6', '#ec4899'],
      ['#06b6d4', '#10b981']
    ]

    for (let band = 0; band < 3; band++) {
      const colors = auroraColors[band]
      const yBase = h * 0.2 + band * h * 0.2
      
      ctx.beginPath()
      ctx.moveTo(0, yBase)
      
      for (let x = 0; x <= w; x += 10) {
        const y = yBase + Math.sin(x * 0.02 + band) * 50 + Math.sin(x * 0.01) * 30
        ctx.lineTo(x, y)
      }
      
      ctx.lineTo(w, h)
      ctx.lineTo(0, h)
      ctx.closePath()
      
      const grad = ctx.createLinearGradient(0, yBase - 50, 0, yBase + 100)
      grad.addColorStop(0, colors[0] + '00')
      grad.addColorStop(0.3, colors[0] + '60')
      grad.addColorStop(0.7, colors[1] + '40')
      grad.addColorStop(1, colors[1] + '00')
      
      ctx.fillStyle = grad
      ctx.fill()
    }

    // 星星
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.6 + 0.2})`
      ctx.beginPath()
      ctx.arc(Math.random() * w, Math.random() * h * 0.6, Math.random() * 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  drawAbstract(ctx, w, h) {
    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(0, 0, w, h)
    
    for (let i = 0; i < 20; i++) {
      const hue = Math.random() * 60 + 240
      ctx.fillStyle = `hsla(${hue}, 70%, 50%, 0.3)`
      ctx.beginPath()
      ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 100 + 20, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  createGlowBorder(width, height) {
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.3
    })

    const glowWidth = 0.02
    const offset = 0.02

    // 四边发光
    const topGlow = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.1, glowWidth), glowMat)
    topGlow.position.set(0, height / 2 + offset, 0.02)
    this.group.add(topGlow)

    const bottomGlow = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.1, glowWidth), glowMat)
    bottomGlow.position.set(0, -height / 2 - offset, 0.02)
    this.group.add(bottomGlow)

    this.glowElements = [topGlow, bottomGlow]
  }

  createSpotlight() {
    const light = new THREE.SpotLight(0xffffff, 1, 8, Math.PI / 6, 0.5)
    light.position.set(0, 2, 1)
    light.target = this.painting || this.group
    this.group.add(light)
  }

  createSculpture() {
    const { scale } = this.data.size
    const type = this.data.sculptureType

    // 底座
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a2e,
      roughness: 0.3,
      metalness: 0.7
    })
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 0.15, 32), baseMat)
    base.position.y = 0.075
    this.group.add(base)

    // 底座发光环
    const baseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.65, 0.02, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.6 })
    )
    baseRing.rotation.x = Math.PI / 2
    baseRing.position.y = 0.16
    this.group.add(baseRing)
    this.baseRing = baseRing

    // 雕塑主体
    let sculpture
    switch (type) {
      case 'crystal':
        sculpture = this.createCrystalSculpture()
        break
      case 'helix':
        sculpture = this.createHelixSculpture()
        break
      case 'mobius':
        sculpture = this.createMobiusSculpture()
        break
      default:
        sculpture = this.createCrystalSculpture()
    }

    sculpture.scale.setScalar(scale)
    sculpture.position.y = 0.8
    this.sculpture = sculpture
    this.group.add(sculpture)

    // 点光源
    const light = new THREE.PointLight(0x8b5cf6, 0.5, 5)
    light.position.y = 1.5
    this.group.add(light)
  }

  createCrystalSculpture() {
    const group = new THREE.Group()
    
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      roughness: 0.1,
      metalness: 0.9,
      transparent: true,
      opacity: 0.8
    })

    // 主晶体
    const mainCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), crystalMat)
    group.add(mainCrystal)

    // 环绕小晶体
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2
      const smallCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), crystalMat.clone())
      smallCrystal.material.color.setHex(0x06b6d4)
      smallCrystal.position.set(Math.cos(angle) * 0.7, 0, Math.sin(angle) * 0.7)
      smallCrystal.rotation.set(Math.random(), Math.random(), Math.random())
      group.add(smallCrystal)
    }

    return group
  }

  createHelixSculpture() {
    const group = new THREE.Group()
    
    const strandMat1 = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      roughness: 0.3,
      metalness: 0.7,
      emissive: 0x8b5cf6,
      emissiveIntensity: 0.2
    })
    
    const strandMat2 = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.3,
      metalness: 0.7,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.2
    })

    // 双螺旋
    const turns = 3
    const pointsPerTurn = 20
    const radius = 0.3
    const height = 1.5

    for (let strand = 0; strand < 2; strand++) {
      const points = []
      const offset = strand * Math.PI

      for (let i = 0; i <= turns * pointsPerTurn; i++) {
        const t = i / pointsPerTurn
        const angle = t * Math.PI * 2 + offset
        points.push(new THREE.Vector3(
          Math.cos(angle) * radius,
          (t / turns) * height - height / 2,
          Math.sin(angle) * radius
        ))
      }

      const curve = new THREE.CatmullRomCurve3(points)
      const tubeGeo = new THREE.TubeGeometry(curve, 60, 0.04, 8, false)
      const tube = new THREE.Mesh(tubeGeo, strand === 0 ? strandMat1 : strandMat2)
      group.add(tube)
    }

    // 连接节点
    for (let i = 0; i < turns * 4; i++) {
      const t = i / (turns * 4)
      const y = t * height - height / 2
      const angle = t * turns * Math.PI * 2

      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      )
      node.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
      group.add(node)
    }

    return group
  }

  createMobiusSculpture() {
    const group = new THREE.Group()

    // 莫比乌斯带参数方程
    const geometry = new THREE.BufferGeometry()
    const positions = []
    const indices = []

    const segments = 100
    const width = 0.2

    for (let i = 0; i <= segments; i++) {
      const u = (i / segments) * Math.PI * 2

      for (let j = 0; j <= 1; j++) {
        const v = (j - 0.5) * width
        
        const x = (1 + v * Math.cos(u / 2)) * Math.cos(u) * 0.5
        const y = (1 + v * Math.cos(u / 2)) * Math.sin(u) * 0.5
        const z = v * Math.sin(u / 2) * 0.5

        positions.push(x, z, y)
      }
    }

    for (let i = 0; i < segments; i++) {
      const a = i * 2
      const b = i * 2 + 1
      const c = i * 2 + 2
      const d = i * 2 + 3

      indices.push(a, b, c)
      indices.push(b, d, c)
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()

    const material = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      roughness: 0.2,
      metalness: 0.8,
      side: THREE.DoubleSide
    })

    const mobius = new THREE.Mesh(geometry, material)
    group.add(mobius)

    return group
  }

  createHologram() {
    const { scale } = this.data.size
    const type = this.data.hologramType

    // 全息投影底座
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a2e,
      roughness: 0.2,
      metalness: 0.8
    })
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 0.2, 32), baseMat)
    base.position.y = 0.1
    this.group.add(base)

    // 投影光柱
    const beamGeo = new THREE.CylinderGeometry(0.8, 1.2, 3, 32, 1, true)
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide
    })
    this.beam = new THREE.Mesh(beamGeo, beamMat)
    this.beam.position.y = 1.7
    this.group.add(this.beam)

    // 全息内容
    if (type === 'particles') {
      this.createParticleHologram(scale)
    }
  }

  createParticleHologram(scale) {
    const count = 500
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      // 球形分布
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = Math.random() * 0.8

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) + 1.5
      positions[i * 3 + 2] = r * Math.cos(phi)

      const colorChoice = Math.random()
      if (colorChoice < 0.5) {
        colors[i * 3] = 0.55; colors[i * 3 + 1] = 0.36; colors[i * 3 + 2] = 0.96
      } else {
        colors[i * 3] = 0.02; colors[i * 3 + 1] = 0.71; colors[i * 3 + 2] = 0.83
      }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.PointsMaterial({
      size: 0.03 * scale,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    })

    this.holoParticles = new THREE.Points(geometry, material)
    this.group.add(this.holoParticles)
  }

  setHovered(hovered) {
    this.isHovered = hovered
    
    // 发光效果
    this.glowElements?.forEach(el => {
      el.material.opacity = hovered ? 0.6 : 0.3
      el.material.color.setHex(hovered ? 0x06b6d4 : 0x8b5cf6)
    })

    if (this.baseRing) {
      this.baseRing.material.opacity = hovered ? 0.9 : 0.6
    }
  }

  update(delta) {
    this.time += delta

    // 雕塑旋转
    if (this.sculpture) {
      this.sculpture.rotation.y += delta * 0.3
    }

    // 全息粒子动画
    if (this.holoParticles) {
      this.holoParticles.rotation.y += delta * 0.2
      
      const positions = this.holoParticles.geometry.attributes.position.array
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(this.time * 2 + i) * 0.001
      }
      this.holoParticles.geometry.attributes.position.needsUpdate = true
    }

    // 全息光柱
    if (this.beam) {
      this.beam.material.opacity = 0.08 + Math.sin(this.time * 2) * 0.03
    }

    // 底座环旋转
    if (this.baseRing) {
      this.baseRing.rotation.z += delta * 0.5
    }
  }
}
