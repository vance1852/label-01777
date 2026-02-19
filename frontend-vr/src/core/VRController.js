/**
 * VR 控制器 - 模拟 VR 体验
 * 本项目为模拟 VR 展厅，支持桌面浏览器的沉浸式体验
 */

import * as THREE from 'three'

export class VRController {
  constructor(sceneManager) {
    this.sceneManager = sceneManager
    this.renderer = sceneManager.renderer
    this.scene = sceneManager.scene
    this.isVRSupported = false
    this.isInVR = false
    this.isSimulatedVR = false
  }

  async init() {
    // 检查真实 WebXR 支持
    if ('xr' in navigator) {
      try {
        this.isVRSupported = await navigator.xr.isSessionSupported('immersive-vr')
      } catch (e) {
        this.isVRSupported = false
      }
    }
    this.setupVRButton()
    if (this.isVRSupported) this.setupControllers()
    return this
  }

  setupVRButton() {
    const btn = document.getElementById('vr-button')
    if (!btn) return

    // 始终启用按钮，支持模拟 VR 模式
    btn.disabled = false
    btn.addEventListener('click', (e) => {
      e.stopPropagation() // 阻止事件冒泡
      // 先退出 pointer lock
      if (document.pointerLockElement) {
        document.exitPointerLock?.()
      }
      this.toggleVR()
    })
  }

  async toggleVR() {
    if (this.isVRSupported) {
      // 真实 VR 设备
      if (this.isInVR) {
        const session = this.renderer.xr.getSession()
        if (session) await session.end()
      } else {
        try {
          const session = await navigator.xr.requestSession('immersive-vr', {
            optionalFeatures: ['local-floor', 'bounded-floor']
          })
          this.renderer.xr.setSession(session)
          session.addEventListener('end', () => {
            this.isInVR = false
            this.updateButton()
          })
          this.isInVR = true
          this.updateButton()
        } catch (e) {
          console.error('[VR] 进入失败:', e)
          // 回退到模拟 VR
          this.toggleSimulatedVR()
        }
      }
    } else {
      // 模拟 VR 模式
      this.toggleSimulatedVR()
    }
  }

  toggleSimulatedVR() {
    this.isSimulatedVR = !this.isSimulatedVR
    
    const uiOverlay = document.getElementById('ui-overlay')
    const canvas = document.getElementById('canvas')
    
    if (this.isSimulatedVR) {
      // 进入模拟 VR：全屏 + 隐藏 UI
      document.body.classList.add('simulated-vr')
      uiOverlay?.classList.add('vr-mode')
      
      // 请求全屏
      if (canvas?.requestFullscreen) {
        canvas.requestFullscreen().catch(() => {})
      }
      
      // 调整 FOV 模拟 VR 视角
      this.sceneManager.camera.fov = 90
      this.sceneManager.camera.updateProjectionMatrix()
    } else {
      // 退出模拟 VR
      document.body.classList.remove('simulated-vr')
      uiOverlay?.classList.remove('vr-mode')
      
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {})
      }
      
      // 恢复正常 FOV
      this.sceneManager.camera.fov = 75
      this.sceneManager.camera.updateProjectionMatrix()
    }
    
    this.updateButton()
  }

  updateButton() {
    const btn = document.getElementById('vr-button')
    if (btn) {
      const span = btn.querySelector('span')
      if (this.isInVR) {
        span.textContent = '退出 VR'
      } else if (this.isSimulatedVR) {
        span.textContent = '退出沉浸模式'
      } else {
        span.textContent = '进入 VR 模式'
      }
    }
  }

  setupControllers() {
    const geometry = new THREE.CylinderGeometry(0.01, 0.02, 0.08, 8)
    const material = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x8b5cf6, emissiveIntensity: 0.3 })

    for (let i = 0; i < 2; i++) {
      const controller = this.renderer.xr.getController(i)
      controller.addEventListener('selectstart', () => {
        document.dispatchEvent(new CustomEvent('vr-select'))
      })
      this.scene.add(controller)

      const mesh = new THREE.Mesh(geometry, material)
      mesh.rotation.x = Math.PI / 2
      controller.add(mesh)

      // 射线
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, -4)
      ])
      const lineMat = new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.5 })
      controller.add(new THREE.Line(lineGeo, lineMat))
    }
  }
}
