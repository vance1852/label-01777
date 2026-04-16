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
    this.tourGuide = null;
    this.loadingScreen = null;
    this.artworkPanel = null;
    this.toast = null;

    this.gallery = null;
    this.environment = null;
    this.artworkManager = null;

    this.isAudioStarted = false;
    this.isInTourMode = false;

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

      // 初始化导览系统
      this.initTourGuide();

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

  initTourGuide() {
    this.tourGuide = new TourGuide(
      this.sceneManager,
      this.artworkManager,
      this.artworkPanel,
      this.toast,
    );

    const tourStopsData = [
      ...PAINTINGS.map((p) => ({
        ...p,
        position: new THREE.Vector3(...p.position),
        rotation: new THREE.Euler(...p.rotation),
      })),
      SCULPTURES.map((s) => ({
        ...s,
        position: new THREE.Vector3(...s.position),
        rotation: new THREE.Euler(...s.rotation),
      }))[0],
    ];

    this.tourGuide.setupTourStops(tourStopsData);

    this.tourGuide.onTourComplete = () => {
      this.isInTourMode = false;
      this.hideTourProgress();
      const tourBtn = document.getElementById("tour-button");
      if (tourBtn) {
        tourBtn.classList.remove("active");
        tourBtn.querySelector("span").textContent = "开始导览";
      }
    };

    this.tourGuide.onTourExit = () => {
      this.isInTourMode = false;
      this.hideTourProgress();
      const tourBtn = document.getElementById("tour-button");
      if (tourBtn) {
        tourBtn.classList.remove("active");
        tourBtn.querySelector("span").textContent = "开始导览";
      }
    };

    this.tourGuide.onTourStopChange = (current, total, artworkData) => {
      this.updateTourProgress(current, total, artworkData);
    };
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
      if (!this.isInTourMode) {
        this.artworkPanel.show(data);
        this.audioManager.playClick();
      }
    };

    // 关闭面板
    document.getElementById("close-panel")?.addEventListener("click", () => {
      this.artworkPanel.hide();
    });

    // 导览按钮
    const tourBtn = document.getElementById("tour-button");
    if (tourBtn) {
      tourBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (this.isInTourMode) {
          this.tourGuide.exitTour();
        } else {
          this.isInTourMode = true;
          this.showTourProgress();
          tourBtn.classList.add("active");
          tourBtn.querySelector("span").textContent = "退出导览";
          this.tourGuide.startTour();
        }
      });
    }

    // 键盘快捷键
    document.addEventListener("keydown", (e) => {
      // ESC - 关闭面板或退出导览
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
      if (bottomHint && !this.isInTourMode) {
        bottomHint.innerHTML = isLocked
          ? "<span>🎮 漫游模式 - 按 ESC 退出，WASD 移动，鼠标控制视角</span>"
          : "<span>💡 点击画面进入漫游模式，按 ESC 退出</span>";
        bottomHint.classList.remove("hidden");
        // 3秒后隐藏
        setTimeout(() => bottomHint.classList.add("hidden"), 3000);
      }
    });
  }

  showTourProgress() {
    const progressEl = document.getElementById("tour-progress");
    if (progressEl) {
      progressEl.classList.remove("hidden");
    }
  }

  hideTourProgress() {
    const progressEl = document.getElementById("tour-progress");
    if (progressEl) {
      progressEl.classList.add("hidden");
    }
  }

  updateTourProgress(current, total, artworkData) {
    const titleEl = document.getElementById("tour-stop-title");
    const countEl = document.getElementById("tour-stop-count");
    const fillEl = document.getElementById("tour-progress-fill");

    if (titleEl) titleEl.textContent = artworkData.title;
    if (countEl) countEl.textContent = `${current} / ${total}`;
    if (fillEl) fillEl.style.width = `${(current / total) * 100}%`;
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
