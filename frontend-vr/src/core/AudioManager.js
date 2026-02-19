/**
 * 音频管理器 - 使用本地背景音乐
 */

export class AudioManager {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.isInitialized = false
    this.isMuted = false
    this.bgMusic = null
    
    // 本地背景音乐
    this.musicUrl = '/assets/audio/bg.mp3'
  }

  init() {
    if (this.isInitialized) return
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      this.ctx = new AudioContext()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0.5
      this.masterGain.connect(this.ctx.destination)
      this.isInitialized = true
      console.log('[Audio] 初始化成功')
    } catch (e) {
      console.warn('[Audio] 初始化失败:', e)
    }
  }

  async startAmbient() {
    if (!this.ctx) return
    if (this.bgMusic) return
    
    // 恢复 AudioContext
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume()
    }

    // 创建音频元素
    this.bgMusic = new Audio(this.musicUrl)
    this.bgMusic.loop = true
    this.bgMusic.volume = 0.4
    
    // 播放
    try {
      await this.bgMusic.play()
      console.log('[Audio] 背景音乐播放成功')
    } catch (e) {
      console.warn('[Audio] 播放失败:', e)
    }
  }

  playClick() {
    if (!this.ctx || this.isMuted) return
    
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    
    osc.type = 'sine'
    osc.connect(gain)
    gain.connect(this.masterGain)
    
    const now = this.ctx.currentTime
    osc.frequency.setValueAtTime(800, now)
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.1)
    gain.gain.setValueAtTime(0.15, now)
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1)
    
    osc.start(now)
    osc.stop(now + 0.1)
  }

  playFootstep() {
    if (!this.ctx || this.isMuted) return
    
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    
    osc.type = 'sine'
    osc.connect(gain)
    gain.connect(this.masterGain)
    
    const now = this.ctx.currentTime
    osc.frequency.setValueAtTime(80, now)
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.08)
    gain.gain.setValueAtTime(0.06, now)
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08)
    
    osc.start(now)
    osc.stop(now + 0.08)
  }

  toggleMute() {
    this.isMuted = !this.isMuted
    if (this.bgMusic) {
      this.bgMusic.muted = this.isMuted
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.value = this.isMuted ? 0 : 0.5
    }
    return this.isMuted
  }

  stop() {
    if (this.bgMusic) {
      this.bgMusic.pause()
      this.bgMusic = null
    }
  }
}
