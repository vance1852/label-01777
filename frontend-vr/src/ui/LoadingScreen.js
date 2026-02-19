/**
 * 加载界面
 */

export class LoadingScreen {
  constructor() {
    this.screen = document.getElementById('loading-screen')
    this.progressBar = document.getElementById('loading-progress')
    this.loadingText = document.getElementById('loading-text')
  }

  update(progress, text) {
    if (this.progressBar) {
      this.progressBar.style.width = `${progress}%`
    }
    if (this.loadingText && text) {
      this.loadingText.textContent = text
    }
  }

  complete() {
    this.update(100, '欢迎光临！')
    
    setTimeout(() => {
      this.screen?.classList.add('fade-out')
      document.getElementById('ui-overlay')?.classList.remove('hidden')
      
      setTimeout(() => {
        if (this.screen) this.screen.style.display = 'none'
      }, 800)
    }, 300)
  }
}
