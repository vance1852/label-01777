/**
 * 艺术品管理器 - 管理所有展品和交互
 */

import * as THREE from 'three'
import { Artwork } from './Artwork.js'

export class ArtworkManager {
  constructor(scene, camera) {
    this.scene = scene
    this.camera = camera
    this.artworks = []
    this.raycaster = new THREE.Raycaster()
    this.mouse = new THREE.Vector2()
    this.hoveredArtwork = null
    this.onArtworkClick = null

    this.setupEvents()
  }

  setupEvents() {
    document.addEventListener('mousemove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1
    })

    document.addEventListener('click', () => {
      if (this.hoveredArtwork && this.onArtworkClick) {
        this.onArtworkClick(this.hoveredArtwork.data)
      }
    })

    document.addEventListener('vr-select', () => {
      if (this.hoveredArtwork && this.onArtworkClick) {
        this.onArtworkClick(this.hoveredArtwork.data)
      }
    })
  }

  addArtwork(data) {
    const artwork = new Artwork(data)
    this.artworks.push(artwork)
    this.scene.add(artwork.group)
    return artwork
  }

  update(delta) {
    // 射线检测
    this.raycaster.setFromCamera(this.mouse, this.camera)
    
    // 收集所有可交互对象
    const interactables = []
    this.artworks.forEach(art => {
      art.group.traverse(child => {
        if (child.isMesh) interactables.push(child)
      })
    })

    const intersects = this.raycaster.intersectObjects(interactables, false)

    // 重置悬停状态
    this.artworks.forEach(art => art.setHovered(false))
    this.hoveredArtwork = null

    if (intersects.length > 0) {
      // 找到对应的艺术品
      const intersectedObj = intersects[0].object
      const artwork = this.artworks.find(art => {
        let found = false
        art.group.traverse(child => {
          if (child === intersectedObj) found = true
        })
        return found
      })

      if (artwork) {
        artwork.setHovered(true)
        this.hoveredArtwork = artwork
      }
    }

    // 更新所有艺术品动画
    this.artworks.forEach(art => art.update(delta))
  }

  isHoveringArtwork() {
    return this.hoveredArtwork !== null
  }
}
