/**
 * 作品信息面板
 */

export class ArtworkPanel {
  constructor() {
    this.panel = document.getElementById('artwork-panel')
    this.preview = document.getElementById('artwork-preview')
    this.title = document.getElementById('artwork-title')
    this.artist = document.getElementById('artwork-artist')
    this.year = document.getElementById('artwork-year')
    this.desc = document.getElementById('artwork-desc')
    this.tags = document.getElementById('artwork-tags')
    this.isVisible = false
  }

  show(data) {
    if (!this.panel) return

    // 预览图片
    if (this.preview) {
      if (data.imageUrl) {
        // 显示真实图片
        this.preview.innerHTML = `<img src="${data.imageUrl}" alt="${data.title}" style="width:100%;height:100%;object-fit:cover;" crossorigin="anonymous" />`
      } else {
        // 雕塑和全息用图标
        const icons = {
          painting: '🖼️',
          sculpture: '🗿',
          hologram: '✨'
        }
        this.preview.innerHTML = `<span style="font-size:56px;">${icons[data.type] || '🎨'}</span>`
      }
    }

    if (this.title) this.title.textContent = data.title || '未知作品'
    if (this.artist) this.artist.textContent = data.artist || '未知艺术家'
    if (this.year) this.year.textContent = data.year || ''
    if (this.desc) this.desc.textContent = data.description || ''

    // 标签
    if (this.tags && data.tags) {
      this.tags.innerHTML = data.tags.map(tag => 
        `<span class="tag">${tag}</span>`
      ).join('')
    }

    this.panel.classList.remove('hidden')
    this.isVisible = true
  }

  hide() {
    this.panel?.classList.add('hidden')
    this.isVisible = false
  }
}
