/**
 * 太空环境 - 星空、星云背景
 */

import * as THREE from 'three'

export class Environment {
  constructor() {
    this.group = new THREE.Group()
    this.time = 0
    
    this.createStarfield()
    this.createNebula()
    this.createFloatingParticles()
  }

  createStarfield() {
    // 远景星空球
    const starCount = 2000
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(starCount * 3)
    const colors = new Float32Array(starCount * 3)
    const sizes = new Float32Array(starCount)

    for (let i = 0; i < starCount; i++) {
      // 球面分布
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const radius = 80 + Math.random() * 20

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = radius * Math.cos(phi)

      // 颜色变化
      const colorChoice = Math.random()
      if (colorChoice < 0.6) {
        colors[i * 3] = 1; colors[i * 3 + 1] = 1; colors[i * 3 + 2] = 1
      } else if (colorChoice < 0.8) {
        colors[i * 3] = 0.7; colors[i * 3 + 1] = 0.8; colors[i * 3 + 2] = 1
      } else {
        colors[i * 3] = 1; colors[i * 3 + 1] = 0.9; colors[i * 3 + 2] = 0.7
      }

      sizes[i] = Math.random() * 1.5 + 0.5
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))

    const material = new THREE.PointsMaterial({
      size: 0.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true
    })

    this.starfield = new THREE.Points(geometry, material)
    this.group.add(this.starfield)
  }

  createNebula() {
    // 程序化星云 - 多层半透明球体
    const nebulaGroup = new THREE.Group()

    const nebulaColors = [
      { color: 0x8b5cf6, opacity: 0.08 },
      { color: 0x06b6d4, opacity: 0.06 },
      { color: 0xec4899, opacity: 0.05 }
    ]

    nebulaColors.forEach((config, i) => {
      const geometry = new THREE.SphereGeometry(50 + i * 10, 32, 32)
      const material = new THREE.MeshBasicMaterial({
        color: config.color,
        transparent: true,
        opacity: config.opacity,
        side: THREE.BackSide
      })
      const nebula = new THREE.Mesh(geometry, material)
      nebula.position.set(
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 20,
        -40 - i * 10
      )
      nebulaGroup.add(nebula)
    })

    this.nebula = nebulaGroup
    this.group.add(nebulaGroup)
  }

  createFloatingParticles() {
    // 展厅内漂浮粒子
    const count = 100
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20
      positions[i * 3 + 1] = Math.random() * 4 + 0.5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 26 - 2
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const material = new THREE.PointsMaterial({
      color: 0x8b5cf6,
      size: 0.05,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    })

    this.particles = new THREE.Points(geometry, material)
    this.group.add(this.particles)
  }

  update(delta) {
    this.time += delta

    // 星空缓慢旋转
    if (this.starfield) {
      this.starfield.rotation.y += delta * 0.01
    }

    // 星云脉动
    if (this.nebula) {
      this.nebula.children.forEach((n, i) => {
        n.scale.setScalar(1 + Math.sin(this.time * 0.3 + i) * 0.05)
      })
    }

    // 粒子漂浮
    if (this.particles) {
      const positions = this.particles.geometry.attributes.position.array
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(this.time + i) * 0.002
        positions[i] += Math.cos(this.time * 0.5 + i) * 0.001
      }
      this.particles.geometry.attributes.position.needsUpdate = true
    }
  }
}
