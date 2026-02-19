/**
 * 场景管理器 - Three.js 核心渲染
 */

import * as THREE from 'three'

export class SceneManager {
  constructor() {
    this.scene = null
    this.camera = null
    this.renderer = null
    this.clock = new THREE.Clock()
    this.onUpdate = null
    
    // 移动控制
    this.moveForward = false
    this.moveBackward = false
    this.moveLeft = false
    this.moveRight = false
    
    this.velocity = new THREE.Vector3()
    this.direction = new THREE.Vector3()
    this.euler = new THREE.Euler(0, 0, 0, 'YXZ')
    this.isPointerLocked = false
  }

  async init() {
    // 场景
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x0a0a12)
    this.scene.fog = new THREE.Fog(0x0a0a12, 15, 40)

    // 相机
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
    this.camera.position.set(0, 1.7, 5)
    this.scene.add(this.camera)

    // 渲染器
    const canvas = document.getElementById('canvas')
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.2
    this.renderer.xr.enabled = true

    this.setupLights()
    this.setupEventListeners()
    return this
  }

  setupLights() {
    // 环境光 - 柔和的博物馆照明
    const ambient = new THREE.AmbientLight(0xffffff, 0.3)
    this.scene.add(ambient)

    // 主光源 - 模拟天窗
    const mainLight = new THREE.DirectionalLight(0xfff5e6, 0.5)
    mainLight.position.set(0, 10, 0)
    mainLight.castShadow = true
    this.scene.add(mainLight)

    // 补光
    const fillLight = new THREE.DirectionalLight(0xe6f0ff, 0.3)
    fillLight.position.set(-5, 5, 5)
    this.scene.add(fillLight)

    // 半球光 - 天地色
    const hemi = new THREE.HemisphereLight(0xfff5e6, 0x1a1a2e, 0.4)
    this.scene.add(hemi)
  }

  setupEventListeners() {
    window.addEventListener('resize', () => this.onWindowResize())
    document.addEventListener('keydown', (e) => this.onKeyDown(e))
    document.addEventListener('keyup', (e) => this.onKeyUp(e))
    
    // 只在 canvas 上点击时请求 pointer lock
    const canvas = this.renderer.domElement
    canvas.addEventListener('click', (e) => {
      // 确保点击的是 canvas 本身，不是其他 UI 元素
      if (e.target === canvas) {
        this.requestPointerLock()
      }
    })
    document.addEventListener('pointerlockchange', () => this.onPointerLockChange())
    document.addEventListener('mousemove', (e) => this.onMouseMove(e))
    
    // ESC 键退出 pointer lock
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isPointerLocked) {
        document.exitPointerLock?.()
      }
    })
  }

  requestPointerLock() {
    this.renderer.domElement.requestPointerLock?.()
  }

  onPointerLockChange() {
    this.isPointerLocked = document.pointerLockElement === this.renderer.domElement
  }

  onMouseMove(event) {
    if (!this.isPointerLocked) return
    this.euler.setFromQuaternion(this.camera.quaternion)
    this.euler.y -= event.movementX * 0.002
    this.euler.x -= event.movementY * 0.002
    this.euler.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.euler.x))
    this.camera.quaternion.setFromEuler(this.euler)
  }

  onKeyDown(event) {
    switch (event.code) {
      case 'KeyW': case 'ArrowUp': this.moveForward = true; break
      case 'KeyS': case 'ArrowDown': this.moveBackward = true; break
      case 'KeyA': case 'ArrowLeft': this.moveLeft = true; break
      case 'KeyD': case 'ArrowRight': this.moveRight = true; break
    }
  }

  onKeyUp(event) {
    switch (event.code) {
      case 'KeyW': case 'ArrowUp': this.moveForward = false; break
      case 'KeyS': case 'ArrowDown': this.moveBackward = false; break
      case 'KeyA': case 'ArrowLeft': this.moveLeft = false; break
      case 'KeyD': case 'ArrowRight': this.moveRight = false; break
    }
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(window.innerWidth, window.innerHeight)
  }

  updateControls(delta) {
    const speed = 5
    const damping = 8

    this.velocity.x -= this.velocity.x * damping * delta
    this.velocity.z -= this.velocity.z * damping * delta

    this.direction.z = Number(this.moveForward) - Number(this.moveBackward)
    this.direction.x = Number(this.moveRight) - Number(this.moveLeft)
    this.direction.normalize()

    if (this.moveForward || this.moveBackward) this.velocity.z -= this.direction.z * speed * delta
    if (this.moveLeft || this.moveRight) this.velocity.x += this.direction.x * speed * delta

    const forward = new THREE.Vector3()
    this.camera.getWorldDirection(forward)
    forward.y = 0
    forward.normalize()

    const right = new THREE.Vector3()
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0))

    this.camera.position.addScaledVector(forward, -this.velocity.z * delta * 8)
    this.camera.position.addScaledVector(right, this.velocity.x * delta * 8)

    // 边界限制（展厅范围）
    this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x, -10, 10)
    this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z, -14, 10)
    this.camera.position.y = 1.7
  }

  startRenderLoop() {
    this.renderer.setAnimationLoop(() => {
      const delta = this.clock.getDelta()
      this.updateControls(delta)
      this.onUpdate?.(delta)
      this.renderer.render(this.scene, this.camera)
    })
  }
}
