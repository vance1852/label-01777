/**
 * 星际艺术馆 VR - 主入口
 */

import './style.scss'
import { App } from './App.js'

document.addEventListener('DOMContentLoaded', () => {
  console.log('[Stellar Gallery] 初始化应用...')
  const app = new App()
  app.init()
  window.galleryApp = app
})
