import * as THREE from "three";

export class TourGuide {
  constructor(sceneManager, artworkManager, artworkPanel, toast) {
    this.sceneManager = sceneManager;
    this.artworkManager = artworkManager;
    this.artworkPanel = artworkPanel;
    this.toast = toast;
    this.camera = sceneManager.camera;

    this.isActive = false;
    this.currentStopIndex = -1;
    this.isMoving = false;
    this.isRotating = false;
    this.isWaiting = false;
    this.panelClosed = false;

    this.moveSpeed = 3;
    this.lookSpeed = 2;
    this.stopDuration = 2000;

    this.tourStops = [];
    this.currentTarget = null;
    this.targetPosition = new THREE.Vector3();
    this.targetLookAt = new THREE.Vector3();
    this.tempVector = new THREE.Vector3();
    this.euler = new THREE.Euler(0, 0, 0, "YXZ");

    this.onTourComplete = null;
    this.onTourStopChange = null;
    this.onTourExit = null;

    this.pillarPositions = [
      new THREE.Vector3(-8, 0, -10),
      new THREE.Vector3(-8, 0, 0),
      new THREE.Vector3(-8, 0, 8),
      new THREE.Vector3(8, 0, -10),
      new THREE.Vector3(8, 0, 0),
      new THREE.Vector3(8, 0, 8),
    ];
    this.pillarRadius = 0.8;

    this.setupKeyboardEvents();
  }

  setupTourStops(artworksData) {
    this.tourStops = artworksData.map((artwork) => ({
      id: artwork.id,
      artworkData: artwork,
      position: this.calculateViewPosition(artwork),
      lookAt: artwork.position.clone(),
    }));
  }

  calculateViewPosition(artwork) {
    const pos = artwork.position.clone();
    const rot = artwork.rotation;

    let baseDistance = 3.5;
    if (artwork.type === "sculpture") {
      baseDistance = 4;
    }

    const offset = new THREE.Vector3(0, 0, baseDistance);

    offset.applyEuler(rot);
    pos.add(offset);

    pos.y = 1.7;

    const adjustedPos = this.adjustPositionForPillars(
      pos,
      artwork.position,
      artwork.type,
      rot,
      baseDistance,
    );

    return adjustedPos;
  }

  adjustPositionForPillars(
    viewPos,
    artworkPos,
    artworkType,
    artworkRot,
    baseDistance,
  ) {
    let finalPos = viewPos.clone();

    if (artworkType !== "sculpture") {
      finalPos = this.findBestPaintingPosition(
        artworkPos,
        artworkRot,
        baseDistance,
      );
    } else {
      finalPos = this.findBestSculpturePosition(artworkPos, baseDistance);
    }

    return finalPos;
  }

  findBestPaintingPosition(artworkPos, artworkRot, baseDistance) {
    const candidates = [];

    for (let zOffset = -5; zOffset <= 5; zOffset += 0.25) {
      for (let distOffset = -1; distOffset <= 3; distOffset += 0.25) {
        const dist = baseDistance + distOffset;
        const pos = artworkPos.clone();
        const offset = new THREE.Vector3(zOffset, 0, dist);
        offset.applyEuler(artworkRot);
        pos.add(offset);
        pos.y = 1.7;

        let valid = true;
        for (const pillar of this.pillarPositions) {
          const distToPillar = Math.sqrt(
            Math.pow(pos.x - pillar.x, 2) + Math.pow(pos.z - pillar.z, 2),
          );
          if (distToPillar < this.pillarRadius + 0.6) {
            valid = false;
            break;
          }
          if (this.isLineBlockedByPillar(pos, artworkPos, pillar)) {
            valid = false;
            break;
          }
        }

        if (valid) {
          const score = Math.abs(zOffset) * 1.5 + Math.abs(distOffset) * 2;
          candidates.push({ pos, score });
        }
      }
    }

    if (candidates.length > 0) {
      candidates.sort((a, b) => a.score - b.score);
      console.log(`[TourGuide] 画作找到 ${candidates.length} 个有效位置，最佳位置:`, candidates[0].pos);
      return candidates[0].pos;
    }

    console.warn(`[TourGuide] 画作未找到有效位置，使用默认位置`);
    const defaultPos = artworkPos.clone();
    const defaultOffset = new THREE.Vector3(0, 0, baseDistance);
    defaultOffset.applyEuler(artworkRot);
    defaultPos.add(defaultOffset);
    defaultPos.y = 1.7;
    return defaultPos;
  }

  findBestSculpturePosition(artworkPos, baseDistance) {
    const candidates = [];

    for (
      let angle = -Math.PI * 0.75;
      angle <= Math.PI * 0.75;
      angle += Math.PI / 16
    ) {
      for (
        let dist = baseDistance - 1;
        dist <= baseDistance + 3;
        dist += 0.3
      ) {
        const pos = new THREE.Vector3(
          artworkPos.x + Math.sin(angle) * dist,
          1.7,
          artworkPos.z + Math.cos(angle) * dist,
        );

        let valid = true;
        for (const pillar of this.pillarPositions) {
          const distToPillar = Math.sqrt(
            Math.pow(pos.x - pillar.x, 2) + Math.pow(pos.z - pillar.z, 2),
          );
          if (distToPillar < this.pillarRadius + 0.6) {
            valid = false;
            break;
          }
          if (this.isLineBlockedByPillar(pos, artworkPos, pillar)) {
            valid = false;
            break;
          }
        }

        if (valid) {
          const score = Math.abs(angle) * 2.5 + Math.abs(dist - baseDistance) * 1.5;
          candidates.push({ pos, score });
        }
      }
    }

    if (candidates.length > 0) {
      candidates.sort((a, b) => a.score - b.score);
      console.log(`[TourGuide] 雕塑找到 ${candidates.length} 个有效位置，最佳位置:`, candidates[0].pos);
      return candidates[0].pos;
    }

    console.warn(`[TourGuide] 雕塑未找到有效位置，使用默认位置`);
    return new THREE.Vector3(artworkPos.x, 1.7, artworkPos.z + 6);
  }

  isLineBlockedByPillar(start, end, pillar) {
    const start2D = new THREE.Vector2(start.x, start.z);
    const end2D = new THREE.Vector2(end.x, end.z);
    const pillar2D = new THREE.Vector2(pillar.x, pillar.z);

    const line = end2D.clone().sub(start2D);
    const lineLength = line.length();
    if (lineLength === 0) return false;

    const lineDir = line.clone().normalize();

    const toPillar = pillar2D.clone().sub(start2D);
    const projection = toPillar.dot(lineDir);

    if (projection < 0 || projection > lineLength) return false;

    const closestPoint = start2D
      .clone()
      .add(lineDir.multiplyScalar(projection));
    const distToPillar = closestPoint.distanceTo(pillar2D);

    const blocked = distToPillar < this.pillarRadius + 0.4;
    if (blocked) {
      console.log(`[TourGuide] 视线被柱子遮挡: 柱子 ${pillar.x},${pillar.z} 距离: ${distToPillar.toFixed(2)}`);
    }
    return blocked;
  }

  setupKeyboardEvents() {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.isActive) {
        this.exitTour();
      }
    });
  }

  startTour() {
    if (this.tourStops.length === 0) {
      console.warn("[TourGuide] 没有导览站点");
      return;
    }

    this.isActive = true;
    this.currentStopIndex = -1;
    this.isMoving = false;
    this.isRotating = false;
    this.isWaiting = false;
    this.panelClosed = false;

    this.sceneManager.isPointerLocked = false;
    document.exitPointerLock?.();

    this.sceneManager.moveForward = false;
    this.sceneManager.moveBackward = false;
    this.sceneManager.moveLeft = false;
    this.sceneManager.moveRight = false;

    this.artworkPanel.hide();

    this.toast.show("导览开始，按 ESC 可随时退出", "info", 3000);

    setTimeout(() => this.nextStop(), 1000);
  }

  nextStop() {
    if (!this.isActive) return;

    this.currentStopIndex++;

    if (this.currentStopIndex >= this.tourStops.length) {
      this.completeTour();
      return;
    }

    const stop = this.tourStops[this.currentStopIndex];
    this.currentTarget = stop;

    this.targetPosition.copy(stop.position);
    this.targetLookAt.copy(stop.lookAt);

    if (this.onTourStopChange) {
      this.onTourStopChange(
        this.currentStopIndex + 1,
        this.tourStops.length,
        stop.artworkData,
      );
    }

    this.isMoving = true;
    this.isWaiting = false;
    this.panelClosed = false;
  }

  update(delta) {
    if (!this.isActive) return;

    if (this.isMoving) {
      this.updateMovement(delta);
    } else if (this.isRotating) {
      this.updateRotation(delta);
    }
  }

  updateMovement(delta) {
    const distance = this.camera.position.distanceTo(this.targetPosition);

    if (distance < 0.1) {
      this.camera.position.copy(this.targetPosition);
      this.isMoving = false;
      this.isRotating = true;
      return;
    }

    this.tempVector.copy(this.targetPosition);
    this.tempVector.sub(this.camera.position);
    this.tempVector.normalize();
    this.tempVector.multiplyScalar(this.moveSpeed * delta);

    this.camera.position.add(this.tempVector);

    this.smoothLookAt(this.targetLookAt, delta);
  }

  updateRotation(delta) {
    this.smoothLookAt(this.targetLookAt, delta);

    const lookDir = new THREE.Vector3();
    this.camera.getWorldDirection(lookDir);

    const targetDir = new THREE.Vector3();
    targetDir.copy(this.targetLookAt);
    targetDir.sub(this.camera.position);
    targetDir.normalize();

    const dot = lookDir.dot(targetDir);

    if (dot > 0.995) {
      this.isRotating = false;
      setTimeout(() => this.onArrived(), 500);
    }
  }

  smoothLookAt(target, delta) {
    this.tempVector.copy(target);
    this.tempVector.sub(this.camera.position);
    this.tempVector.normalize();

    const targetQuaternion = new THREE.Quaternion();
    const targetEuler = new THREE.Euler(0, 0, 0, "YXZ");

    targetEuler.y = Math.atan2(-this.tempVector.x, -this.tempVector.z);
    targetEuler.x = Math.asin(this.tempVector.y);

    targetQuaternion.setFromEuler(targetEuler);

    this.camera.quaternion.slerp(targetQuaternion, this.lookSpeed * delta);
  }

  onArrived() {
    if (!this.isActive) return;

    this.isWaiting = true;

    setTimeout(() => {
      if (this.isActive && this.currentTarget) {
        this.artworkPanel.show(this.currentTarget.artworkData);
        this.listenForPanelClose();
      }
    }, this.stopDuration);
  }

  listenForPanelClose() {
    const closeBtn = document.getElementById("close-panel");
    if (!closeBtn) return;

    const handleClose = () => {
      if (!this.isActive) return;

      closeBtn.removeEventListener("click", handleClose);
      this.panelClosed = true;

      setTimeout(() => {
        if (this.isActive) {
          this.nextStop();
        }
      }, 500);
    };

    closeBtn.addEventListener("click", handleClose);
  }

  completeTour() {
    this.isActive = false;
    this.isMoving = false;
    this.isWaiting = false;

    this.artworkPanel.hide();

    if (this.onTourComplete) {
      this.onTourComplete();
    }

    this.toast.show("导览结束，感谢参观！您可以继续自由探索", "success", 5000);
  }

  exitTour() {
    if (!this.isActive) return;

    this.isActive = false;
    this.isMoving = false;
    this.isWaiting = false;

    this.artworkPanel.hide();

    if (this.onTourExit) {
      this.onTourExit();
    }

    this.toast.show("已退出导览模式", "info", 2000);
  }

  getProgress() {
    return {
      current: this.currentStopIndex + 1,
      total: this.tourStops.length,
    };
  }
}
