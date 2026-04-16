/**
 * 世界名画虚拟展厅 VR - 主应用
 * 素材来源: Wikipedia Commons (CC0/公共领域)
 * 所有素材已下载到本地 public/assets 目录统一管理
 */

import * as THREE from "three";
import { SceneManager } from "./core/SceneManager.js";
import { VRController } from "./core/VRController.js";
import { AudioManager } from "./core/AudioManager.js";
import { TourGuide } from "./core/TourGuide.js";
import { Gallery } from "./objects/Gallery.js";
import { Environment } from "./objects/Environment.js";
import { ArtworkManager } from "./objects/ArtworkManager.js";
import { LoadingScreen } from "./ui/LoadingScreen.js";
import { ArtworkPanel } from "./ui/ArtworkPanel.js";
import { Toast } from "./ui/Toast.js";
import {
  PAINTINGS,
  SCULPTURES,
  HOLOGRAMS,
  ARTWORK_IMAGES,
} from "./data/artworks.js";

export class App {
  constructor() {
    this.sceneManager = null;
    this.vrController = null;
    this.audioManager = null;
    this.loadingScreen = null;
    this.artworkPanel = null;
    this.toast = null;
    this.tourGuide = null;

    this.gallery = null;
    this.environment = null;
    this.artworkManager = null;

    this.isAudioStarted = false;

    // 加载器
    this.textureLoader = new THREE.TextureLoader();
  }

  async init() {
    try {
      this.loadingScreen = new LoadingScreen();
      this.loadingScreen.update(5, "初始化渲染引擎...");

      // 初始化场景
      this.sceneManager = new SceneManager();
      await this.sceneManager.init();
      this.loadingScreen.update(15, "创建展厅空间...");

      // 初始化音频
      this.audioManager = new AudioManager();

      // 初始化 UI
      this.artworkPanel = new ArtworkPanel();
      this.toast = new Toast();

      // 创建场景内容
      await this.createScene();
      this.loadingScreen.update(80, "初始化交互系统...");

      // 初始化 VR
      this.vrController = new VRController(this.sceneManager);
      await this.vrController.init();
      this.loadingScreen.update(90, "准备就绪...");

      // 初始化导览模块
      this.tourGuide = new TourGuide(this.sceneManager, this.artworkManager);
      this.setupTourGuide();

      // 设置交互
      this.setupInteractions();

      // 开始渲染
      this.sceneManager.onUpdate = (delta) => this.update(delta);
      this.sceneManager.startRenderLoop();

      // 完成加载
      setTimeout(() => {
        this.loadingScreen.complete();
        this.toast.show(
          "欢迎来到世界名画虚拟展厅！点击画面开始探索",
          "info",
          4000,
        );
      }, 500);
    } catch (error) {
      console.error("[Gallery] 初始化失败:", error);
      this.loadingScreen?.update(0, "加载失败: " + error.message);
    }
  }

  async createScene() {
    const scene = this.sceneManager.scene;

    // 1. 创建太空环境
    this.loadingScreen.update(20, "生成太空环境...");
    this.environment = new Environment();
    scene.add(this.environment.group);

    // 2. 创建展厅建筑
    this.loadingScreen.update(35, "构建展厅结构...");
    this.gallery = new Gallery();
    scene.add(this.gallery.group);

    // 3. 创建艺术品
    this.loadingScreen.update(50, "布置艺术作品...");
    this.artworkManager = new ArtworkManager(scene, this.sceneManager.camera);
    this.createArtworks();

    // 4. 设置相机初始位置
    this.sceneManager.camera.position.set(0, 1.7, 8);
  }

  createArtworks() {
    // 从数据文件加载画作
    PAINTINGS.forEach((painting) => {
      this.artworkManager.addArtwork({
        ...painting,
        position: new THREE.Vector3(...painting.position),
        rotation: new THREE.Euler(...painting.rotation),
        imageUrl: ARTWORK_IMAGES[painting.imageKey],
      });
    });

    // 从数据文件加载雕塑
    SCULPTURES.forEach((sculpture) => {
      this.artworkManager.addArtwork({
        ...sculpture,
        position: new THREE.Vector3(...sculpture.position),
        rotation: new THREE.Euler(...sculpture.rotation),
      });
    });

    // 从数据文件加载全息艺术
    HOLOGRAMS.forEach((hologram) => {
      this.artworkManager.addArtwork({
        ...hologram,
        position: new THREE.Vector3(...hologram.position),
        rotation: new THREE.Euler(...hologram.rotation),
      });
    });
  }

  setupTourGuide() {
    // 导览按钮点击
    const tourButton = document.getElementById("tour-button");
    const tourProgressBar = document.getElementById("tour-progress-bar");
    const tourProgressFill = document.getElementById("tour-progress-fill");
    const tourCurrentStop = document.querySelector(".tour-current-stop");

    this.tourGuide.onTourStart = () => {
      tourButton.classList.add("hidden");
      tourProgressBar.classList.remove("hidden");
      this.toast.show("导览已开始，按 ESC 可随时退出", "info", 3000);
    };

    this.tourGuide.onTourStop = () => {
      tourButton.classList.remove("hidden");
      tourProgressBar.classList.add("hidden");
      this.artworkPanel.hide();
      this.toast.show("导览已退出，您可以自由漫游", "info", 2000);
    };

    this.tourGuide.onStopChange = (currentIndex, total) => {
      tourCurrentStop.textContent = `第 ${currentIndex + 1} 站`;
    };

    this.tourGuide.onProgressUpdate = (progress) => {
      tourProgressFill.style.width = `${progress}%`;
    };

    this.tourGuide.onArtworkShow = (artwork) => {
      this.artworkPanel.show(artwork);
    };

    this.tourGuide.onTourComplete = () => {
      tourButton.classList.remove("hidden");
      tourProgressBar.classList.add("hidden");
      this.toast.show(
        "🎉 导览结束，感谢参观！您可以继续自由探索",
        "success",
        5000,
      );
    };

    tourButton.addEventListener("click", (e) => {
      e.stopPropagation();
      this.tourGuide.startTour();
    });
  }

  setupInteractions() {
    // 点击启动音频并隐藏底部提示
    document.addEventListener("click", async () => {
      if (!this.isAudioStarted) {
        this.audioManager.init();
        await this.audioManager.startAmbient();
        this.isAudioStarted = true;
        console.log("[App] 音频已启动");
      }
      // 首次点击后隐藏底部提示
      const bottomHint = document.getElementById("bottom-hint");
      if (bottomHint) bottomHint.classList.add("hidden");
    });

    // 作品点击
    this.artworkManager.onArtworkClick = (data) => {
      this.artworkPanel.show(data);
      this.audioManager.playClick();
    };

    // 关闭面板
    document.getElementById("close-panel")?.addEventListener("click", () => {
      this.artworkPanel.hide();
      // 通知导览模块面板已关闭，继续导览
      this.tourGuide?.onArtworkPanelClosed();
    });

    // 键盘快捷键
    document.addEventListener("keydown", (e) => {
      // ESC - 关闭面板
      if (e.key === "Escape") {
        this.artworkPanel.hide();
      }
      // M - 静音切换
      if (e.key === "m" || e.key === "M") {
        const muted = this.audioManager.toggleMute();
        this.toast.show(
          muted ? "🔇 背景音乐已关闭" : "🔊 背景音乐已开启",
          "info",
          1500,
        );
      }
      // H - 帮助面板切换
      if (e.key === "h" || e.key === "H") {
        const helpPanel = document.querySelector(".help-panel");
        if (helpPanel) {
          helpPanel.classList.toggle("hidden");
          const isHidden = helpPanel.classList.contains("hidden");
          this.toast.show(
            isHidden ? "帮助面板已隐藏 (按 H 显示)" : "帮助面板已显示",
            "info",
            1500,
          );
        }
      }
    });

    // 监听 pointer lock 状态变化，更新提示
    document.addEventListener("pointerlockchange", () => {
      const isLocked = document.pointerLockElement !== null;
      const bottomHint = document.getElementById("bottom-hint");
      if (bottomHint) {
        bottomHint.innerHTML = isLocked
          ? "<span>🎮 漫游模式 - 按 ESC 退出，WASD 移动，鼠标控制视角</span>"
          : "<span>💡 点击画面进入漫游模式，按 ESC 退出</span>";
        bottomHint.classList.remove("hidden");
        // 3秒后隐藏
        setTimeout(() => bottomHint.classList.add("hidden"), 3000);
      }
    });
  }

  update(delta) {
    this.environment?.update(delta);
    this.gallery?.update(delta);
    this.artworkManager?.update(delta);
    this.tourGuide?.update(delta);
    this.updateMinimap();
    this.updateCrosshair();
  }

  updateMinimap() {
    const player = document.getElementById("map-player");
    if (!player) return;

    const pos = this.sceneManager.camera.position;
    // 映射到迷你地图坐标
    const mapX = 80 + (pos.x / 12) * 60;
    const mapY = 80 + (pos.z / 15) * 60;
    player.style.left = `${Math.max(5, Math.min(145, mapX))}px`;
    player.style.top = `${Math.max(5, Math.min(85, mapY))}px`;
  }

  updateCrosshair() {
    const crosshair = document.getElementById("crosshair");
    if (!crosshair) return;
    const isHovering = this.artworkManager?.isHoveringArtwork();
    crosshair.classList.toggle("active", isHovering);
  }
}
