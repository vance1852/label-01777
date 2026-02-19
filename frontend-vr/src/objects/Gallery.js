/**
 * 展厅建筑 - 更真实的博物馆风格
 */

import * as THREE from 'three'

export class Gallery {
  constructor() {
    this.group = new THREE.Group()
    this.time = 0
    this.textureLoader = new THREE.TextureLoader()
    
    this.createFloor()
    this.createWalls()
    this.createCeiling()
    this.createPillars()
    this.createLightStrips()
    this.createBenches()
  }

  createFloor() {
    // 大理石地板纹理
    const floorGeo = new THREE.PlaneGeometry(24, 30)
    
    // 程序化大理石纹理
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 1024
    const ctx = canvas.getContext('2d')
    
    // 基础色
    ctx.fillStyle = '#2a2a35'
    ctx.fillRect(0, 0, 1024, 1024)
    
    // 大理石纹理
    for (let i = 0; i < 50; i++) {
      ctx.strokeStyle = `rgba(60, 60, 70, ${Math.random() * 0.3})`
      ctx.lineWidth = Math.random() * 3 + 1
      ctx.beginPath()
      ctx.moveTo(Math.random() * 1024, Math.random() * 1024)
      ctx.bezierCurveTo(
        Math.random() * 1024, Math.random() * 1024,
        Math.random() * 1024, Math.random() * 1024,
        Math.random() * 1024, Math.random() * 1024
      )
      ctx.stroke()
    }
    
    // 网格线
    ctx.strokeStyle = 'rgba(100, 100, 120, 0.3)'
    ctx.lineWidth = 2
    for (let i = 0; i <= 8; i++) {
      ctx.beginPath()
      ctx.moveTo(i * 128, 0)
      ctx.lineTo(i * 128, 1024)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * 128)
      ctx.lineTo(1024, i * 128)
      ctx.stroke()
    }
    
    const floorTexture = new THREE.CanvasTexture(canvas)
    floorTexture.wrapS = THREE.RepeatWrapping
    floorTexture.wrapT = THREE.RepeatWrapping
    floorTexture.repeat.set(3, 4)
    
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTexture,
      roughness: 0.2,
      metalness: 0.1
    })
    
    const floor = new THREE.Mesh(floorGeo, floorMat)
    floor.rotation.x = -Math.PI / 2
    floor.position.y = 0
    floor.receiveShadow = true
    this.group.add(floor)
  }

  createWalls() {
    // 墙壁纹理 - 深色织物/墙纸效果
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const ctx = canvas.getContext('2d')
    
    // 深色基底
    ctx.fillStyle = '#1a1a25'
    ctx.fillRect(0, 0, 512, 512)
    
    // 细微纹理
    for (let i = 0; i < 1000; i++) {
      ctx.fillStyle = `rgba(30, 30, 40, ${Math.random() * 0.5})`
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2)
    }
    
    const wallTexture = new THREE.CanvasTexture(canvas)
    wallTexture.wrapS = THREE.RepeatWrapping
    wallTexture.wrapT = THREE.RepeatWrapping
    wallTexture.repeat.set(4, 2)
    
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTexture,
      roughness: 0.9,
      metalness: 0.1
    })

    // 后墙
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 6, 0.3), wallMat)
    backWall.position.set(0, 3, -15)
    this.group.add(backWall)

    // 左墙
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 30), wallMat)
    leftWall.position.set(-11.85, 3, -2)
    this.group.add(leftWall)

    // 右墙
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 30), wallMat)
    rightWall.position.set(11.85, 3, -2)
    this.group.add(rightWall)

    // 前墙（带入口）
    const frontWallLeft = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 0.3), wallMat)
    frontWallLeft.position.set(-7, 3, 11)
    this.group.add(frontWallLeft)

    const frontWallRight = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 0.3), wallMat)
    frontWallRight.position.set(7, 3, 11)
    this.group.add(frontWallRight)

    const frontWallTop = new THREE.Mesh(new THREE.BoxGeometry(10, 2, 0.3), wallMat)
    frontWallTop.position.set(0, 5, 11)
    this.group.add(frontWallTop)

    // 墙裙 - 深色木质
    this.createWainscoting()
  }

  createWainscoting() {
    const wainscotMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a2e,
      roughness: 0.6,
      metalness: 0.2
    })

    // 左墙墙裙
    const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.2, 29), wainscotMat)
    leftWainscot.position.set(-11.6, 0.6, -2)
    this.group.add(leftWainscot)

    // 右墙墙裙
    const rightWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.2, 29), wainscotMat)
    rightWainscot.position.set(11.6, 0.6, -2)
    this.group.add(rightWainscot)

    // 后墙墙裙
    const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(23, 1.2, 0.05), wainscotMat)
    backWainscot.position.set(0, 0.6, -14.8)
    this.group.add(backWainscot)
  }

  createCeiling() {
    // 天花板
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0x15151f,
      roughness: 0.8,
      metalness: 0.1
    })

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(24, 30), ceilingMat)
    ceiling.rotation.x = Math.PI / 2
    ceiling.position.y = 6
    this.group.add(ceiling)

    // 天花板装饰线条
    this.createCeilingMolding()
    
    // 天窗效果
    this.createSkylight()
  }

  createCeilingMolding() {
    const moldingMat = new THREE.MeshStandardMaterial({
      color: 0x2a2a3a,
      roughness: 0.5,
      metalness: 0.3
    })

    // 周边装饰线
    const moldingGeo = new THREE.BoxGeometry(24, 0.15, 0.3)
    
    const frontMolding = new THREE.Mesh(moldingGeo, moldingMat)
    frontMolding.position.set(0, 5.9, 10.8)
    this.group.add(frontMolding)

    const backMolding = new THREE.Mesh(moldingGeo, moldingMat)
    backMolding.position.set(0, 5.9, -14.8)
    this.group.add(backMolding)
  }

  createSkylight() {
    // 模拟天窗光效
    const skylightGeo = new THREE.PlaneGeometry(6, 8)
    const skylightMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.05
    })
    const skylight = new THREE.Mesh(skylightGeo, skylightMat)
    skylight.rotation.x = Math.PI / 2
    skylight.position.set(0, 5.95, -5)
    this.group.add(skylight)
  }

  createPillars() {
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x2a2a35,
      roughness: 0.3,
      metalness: 0.4
    })

    const positions = [
      [-8, -10], [-8, 0], [-8, 8],
      [8, -10], [8, 0], [8, 8]
    ]

    positions.forEach(([x, z]) => {
      // 柱身 - 方形柱
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 0.5), pillarMat)
      pillar.position.set(x, 3, z)
      this.group.add(pillar)

      // 柱顶装饰
      const capMat = new THREE.MeshStandardMaterial({
        color: 0x3a3a45,
        roughness: 0.4,
        metalness: 0.5
      })
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.15, 0.7), capMat)
      cap.position.set(x, 5.95, z)
      this.group.add(cap)

      // 柱底装饰
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.15, 0.7), capMat)
      base.position.set(x, 0.075, z)
      this.group.add(base)
    })
  }

  createLightStrips() {
    this.lightStrips = []
    
    // 轨道射灯
    const trackMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.3,
      metalness: 0.8
    })

    // 左侧轨道
    const leftTrack = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 26), trackMat)
    leftTrack.position.set(-9, 5.5, -2)
    this.group.add(leftTrack)

    // 右侧轨道
    const rightTrack = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 26), trackMat)
    rightTrack.position.set(9, 5.5, -2)
    this.group.add(rightTrack)

    // 射灯
    this.createSpotlights()
  }

  createSpotlights() {
    const spotPositions = [
      [-9, 5.4, 0], [-9, 5.4, -5], [-9, 5.4, -10],
      [9, 5.4, 0], [9, 5.4, -5], [9, 5.4, -10],
      [-4, 5.4, -13], [4, 5.4, -13]
    ]

    spotPositions.forEach(([x, y, z]) => {
      // 射灯外壳
      const spotGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.2, 8)
      const spotMat = new THREE.MeshStandardMaterial({
        color: 0x2a2a2a,
        roughness: 0.3,
        metalness: 0.7
      })
      const spotMesh = new THREE.Mesh(spotGeo, spotMat)
      spotMesh.position.set(x, y, z)
      this.group.add(spotMesh)

      // 射灯光源
      const light = new THREE.SpotLight(0xfff5e6, 2, 10, Math.PI / 8, 0.5, 1)
      light.position.set(x, y - 0.1, z)
      light.target.position.set(x, 0, z)
      this.group.add(light)
      this.group.add(light.target)
    })
  }

  createBenches() {
    // 展厅中央长椅
    const benchMat = new THREE.MeshStandardMaterial({
      color: 0x2a2a35,
      roughness: 0.6,
      metalness: 0.2
    })

    const benchPositions = [
      [0, -2], [0, -8]
    ]

    benchPositions.forEach(([x, z]) => {
      // 座面
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.1, 0.6), benchMat)
      seat.position.set(x, 0.45, z)
      this.group.add(seat)

      // 腿
      const legGeo = new THREE.BoxGeometry(0.1, 0.4, 0.5)
      const leg1 = new THREE.Mesh(legGeo, benchMat)
      leg1.position.set(x - 1, 0.2, z)
      this.group.add(leg1)

      const leg2 = new THREE.Mesh(legGeo, benchMat)
      leg2.position.set(x + 1, 0.2, z)
      this.group.add(leg2)
    })
  }

  update(delta) {
    this.time += delta
  }
}
