/**
 * Toast 提示
 */

export class Toast {
  constructor() {
    this.element = document.getElementById('toast')
    this.timeout = null
  }

  show(message, type = 'info', duration = 3000) {
    if (!this.element) return

    if (this.timeout) clearTimeout(this.timeout)

    this.element.textContent = message
    this.element.className = `toast ${type}`
    this.element.classList.remove('hidden')

    this.timeout = setTimeout(() => {
      this.element.classList.add('hidden')
    }, duration)
  }
}
