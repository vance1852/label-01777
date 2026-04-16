/**
 * 导览模块 - 自动导览功能
 * 实现自动沿着预设路线移动、站点停留、作品信息展示、进度追踪
 */

import * as THREE from "three";
import { TOUR_STOPS, TOUR_CONFIG } from "../data/tourConfig.js";
import { getArtworkById } from "../data/artworks.js";

export class TourGuide {
  constructor(sceneManager, artworkManager) {
    this.sceneManager = sceneManager;
    this.artworkManager = artworkManager;
    this.camera = sceneManager.camera;

    // 导览状态
    this.isActive = false;
    this.currentStopIndex = 0;
    this.state = "idle"; // idle, turning_to_move, moving, rotating, waiting, completed
    this.progress = 0;

    // 运动参数
    this.tempVector = new THREE.Vector3();
    this.tempQuaternion = new THREE.Quaternion();
    this.euler = new THREE.Euler(0, 0, 0, "YXZ");

    // 事件回调
    this.onTourStart = null;
    this.onTourStop = null;
    this.onStopChange = null;
    this.onProgressUpdate = null;
    this.onArtworkShow = null;
    this.onTourComplete = null;

    this.setupKeyListener();
  }

  setupKeyListener() {
    // ESC 退出导览
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.isActive) {
        this.stopTour();
      }
    });
  }

  // 开始导览
  startTour() {
    if (this.isActive) return;

    this.isActive = true;
    this.currentStopIndex = 0;
    this.state = "moving";
    this.progress = 0;

    // 禁用用户控制
    this.disableUserControls();

    this.onTourStart?.();
    this.updateProgress();

    // 移动到第一个站点
    this.moveToStop(this.currentStopIndex);
  }

  // 停止导览
  stopTour() {
    if (!this.isActive) return;

    this.isActive = false;
    this.state = "idle";

    // 恢复用户控制
    this.enableUserControls();

    this.onTourStop?.();
  }

  // 移动到指定站点
  moveToStop(stopIndex) {
    if (stopIndex >= TOUR_STOPS.length) {
      this.completeTour();
      return;
    }

    this.currentStopIndex = stopIndex;
    this.state = "turning_to_move";
    this.updateProgress();

    this.onStopChange?.(this.currentStopIndex, TOUR_STOPS.length);
  }

  // 完成导览
  completeTour() {
    this.state = "completed";
    this.isActive = false;
    this.progress = 100;

    this.enableUserControls();

    this.onProgressUpdate?.(this.progress);
    this.onTourComplete?.();
  }

  // 禁用用户控制
  disableUserControls() {
    this.sceneManager.moveForward = false;
    this.sceneManager.moveBackward = false;
    this.sceneManager.moveLeft = false;
    this.sceneManager.moveRight = false;
    this.sceneManager.isPointerLocked = false;

    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }

  // 启用用户控制
  enableUserControls() {
    // 不需要恢复pointer lock，用户自己点击恢复
  }

  // 更新进度
  updateProgress() {
    this.progress = ((this.currentStopIndex + 1) / TOUR_STOPS.length) * 100;
    this.onProgressUpdate?.(this.progress);
  }

  // 转向移动方向更新
  updateTurningToMove(delta, targetStop) {
    const targetPos = new THREE.Vector3(...targetStop.position);

    // 计算移动方向（朝向目标点）
    this.tempVector.subVectors(targetPos, this.camera.position).normalize();
    const targetQuaternion = new THREE.Quaternion();
    targetQuaternion.setFromUnitVectors(
      new THREE.Vector3(0, 0, -1),
      this.tempVector,
    );

    // 平滑转向
    if (this.camera.quaternion.angleTo(targetQuaternion) < 0.05) {
      this.camera.quaternion.copy(targetQuaternion);
      this.state = "moving";
      return;
    }

    this.camera.quaternion.slerp(
      targetQuaternion,
      TOUR_CONFIG.rotateSpeed * delta,
    );
  }

  // 平滑移动更新
  updateMove(delta, targetStop) {
    const targetPos = new THREE.Vector3(...targetStop.position);
    const distance = this.camera.position.distanceTo(targetPos);

    if (distance < TOUR_CONFIG.proximityThreshold) {
      // 到达目标位置，开始旋转镜头对准展品
      this.camera.position.copy(targetPos);
      this.state = "rotating";
      return;
    }

    // 向前移动（始终面朝前方）
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    this.camera.position.addScaledVector(
      forward,
      TOUR_CONFIG.moveSpeed * delta,
    );
  }

  // 平滑旋转更新
  updateRotate(delta, targetStop) {
    const lookAtPos = new THREE.Vector3(...targetStop.lookAt);

    // 计算目标朝向
    this.tempVector.subVectors(lookAtPos, this.camera.position).normalize();
    const targetQuaternion = new THREE.Quaternion();
    targetQuaternion.setFromUnitVectors(
      new THREE.Vector3(0, 0, -1),
      this.tempVector,
    );

    // 球面线性插值
    if (this.camera.quaternion.angleTo(targetQuaternion) < 0.01) {
      // 旋转完成，开始等待
      this.camera.quaternion.copy(targetQuaternion);
      this.state = "waiting";
      this.waitStartTime = performance.now();

      // 显示作品信息
      const artwork = getArtworkById(targetStop.artworkId);
      this.onArtworkShow?.(artwork);
      return;
    }

    this.camera.quaternion.slerp(
      targetQuaternion,
      TOUR_CONFIG.rotateSpeed * delta,
    );
  }

  // 等待更新
  updateWait(delta, targetStop) {
    const elapsed = (performance.now() - this.waitStartTime) / 1000;

    if (elapsed >= targetStop.duration) {
      // 等待结束，移动到下一站
      this.moveToStop(this.currentStopIndex + 1);
    }
  }

  // 更新函数，在渲染循环中调用
  update(delta) {
    if (!this.isActive) return;

    const currentStop = TOUR_STOPS[this.currentStopIndex];
    if (!currentStop) return;

    switch (this.state) {
      case "turning_to_move":
        this.updateTurningToMove(delta, currentStop);
        break;
      case "moving":
        this.updateMove(delta, currentStop);
        break;
      case "rotating":
        this.updateRotate(delta, currentStop);
        break;
      case "waiting":
        this.updateWait(delta, currentStop);
        break;
    }
  }

  // 用户关闭了作品面板，继续导览
  onArtworkPanelClosed() {
    if (this.state === "waiting") {
      this.moveToStop(this.currentStopIndex + 1);
    }
  }

  // 获取当前站点信息
  getCurrentStop() {
    return TOUR_STOPS[this.currentStopIndex];
  }

  // 获取总站点数
  getTotalStops() {
    return TOUR_STOPS.length;
  }
}
