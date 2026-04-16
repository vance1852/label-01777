import * as THREE from "three";

export class TourGuide {
  constructor(sceneManager, artworkManager, artworkPanel) {
    this.sceneManager = sceneManager;
    this.artworkManager = artworkManager;
    this.artworkPanel = artworkPanel;
    this.camera = sceneManager.camera;

    this.isActive = false;
    this.currentStationIndex = -1;
    this.stations = [];
    this.onTourComplete = null;
    this.onTourExit = null;

    this.isMoving = false;
    this.targetPosition = new THREE.Vector3();
    this.targetRotation = new THREE.Euler();
    this.startPosition = new THREE.Vector3();
    this.startRotation = new THREE.Euler();
    this.moveProgress = 0;
    this.moveDuration = 2;

    this.stationState = "idle";
    this.stationTimer = 0;
    this.panelClosed = false;

    this.setupTourStations();
    this.setupEventListeners();
  }

  setupTourStations() {
    this.stations = [
      {
        id: "starry-night",
        name: "星夜",
        position: new THREE.Vector3(-8.5, 1.7, 0),
        lookAt: new THREE.Vector3(-9.9, 2, 0),
        duration: 2,
      },
      {
        id: "great-wave",
        name: "神奈川冲浪里",
        position: new THREE.Vector3(-8.5, 1.7, -5),
        lookAt: new THREE.Vector3(-9.9, 2, -5),
        duration: 2,
      },
      {
        id: "time-crystal",
        name: "时间晶体",
        position: new THREE.Vector3(-2, 1.7, -3),
        lookAt: new THREE.Vector3(0, 1.5, -5),
        duration: 2,
      },
      {
        id: "girl-pearl",
        name: "戴珍珠耳环的少女",
        position: new THREE.Vector3(8.5, 1.7, 0),
        lookAt: new THREE.Vector3(9.9, 2, 0),
        duration: 2,
      },
      {
        id: "scream",
        name: "呐喊",
        position: new THREE.Vector3(8.5, 1.7, -5),
        lookAt: new THREE.Vector3(9.9, 2, -5),
        duration: 2,
      },
      {
        id: "mona-lisa",
        name: "蒙娜丽莎",
        position: new THREE.Vector3(-4, 1.7, -11),
        lookAt: new THREE.Vector3(-4, 2.2, -13.8),
        duration: 2,
      },
      {
        id: "birth-venus",
        name: "维纳斯的诞生",
        position: new THREE.Vector3(4, 1.7, -11),
        lookAt: new THREE.Vector3(4, 2, -13.8),
        duration: 2,
      },
    ];
  }

  setupEventListeners() {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.isActive) {
        this.exitTour();
      }
    });

    const closePanelBtn = document.getElementById("close-panel");
    if (closePanelBtn) {
      closePanelBtn.addEventListener("click", () => {
        if (this.isActive && this.stationState === "panel_open") {
          this.panelClosed = true;
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      if (
        e.key === "Escape" &&
        this.isActive &&
        this.stationState === "panel_open"
      ) {
        this.panelClosed = true;
      }
    });
  }

  startTour() {
    if (this.isActive) return;

    this.isActive = true;
    this.currentStationIndex = -1;
    this.disableUserControls();
    this.updateProgressUI();
    document.getElementById("tour-progress")?.classList.remove("hidden");
    this.nextStation();
  }

  exitTour() {
    if (!this.isActive) return;

    this.isActive = false;
    this.isMoving = false;
    this.stationState = "idle";
    this.artworkPanel.hide();
    document.getElementById("tour-progress")?.classList.add("hidden");
    this.enableUserControls();

    if (this.onTourExit) {
      this.onTourExit();
    }
  }

  nextStation() {
    this.currentStationIndex++;

    if (this.currentStationIndex >= this.stations.length) {
      this.completeTour();
      return;
    }

    this.updateProgressUI();
    this.moveToStation(this.currentStationIndex);
  }

  moveToStation(index) {
    const station = this.stations[index];
    if (!station) return;

    this.isMoving = true;
    this.moveProgress = 0;
    this.stationState = "moving";

    this.startPosition.copy(this.camera.position);
    this.startRotation.copy(this.camera.rotation);

    this.targetPosition.copy(station.position);

    const lookDir = new THREE.Vector3()
      .subVectors(station.lookAt, station.position)
      .normalize();
    this.targetRotation.setFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, -1),
        lookDir,
      ),
    );
  }

  update(delta) {
    if (!this.isActive) return;

    if (this.isMoving) {
      this.moveProgress += delta / this.moveDuration;

      if (this.moveProgress >= 1) {
        this.moveProgress = 1;
        this.isMoving = false;
        this.arriveAtStation();
      }

      const t = this.easeInOutCubic(this.moveProgress);
      this.camera.position.lerpVectors(
        this.startPosition,
        this.targetPosition,
        t,
      );

      const startQuat = new THREE.Quaternion().setFromEuler(this.startRotation);
      const endQuat = new THREE.Quaternion().setFromEuler(this.targetRotation);
      this.camera.quaternion.slerpQuaternions(startQuat, endQuat, t);
    }

    this.updateStationState(delta);
  }

  updateStationState(delta) {
    const station = this.stations[this.currentStationIndex];
    if (!station) return;

    switch (this.stationState) {
      case "waiting":
        this.stationTimer += delta;
        if (this.stationTimer >= station.duration) {
          this.showArtworkPanel(station);
        }
        break;

      case "panel_open":
        if (this.panelClosed) {
          this.panelClosed = false;
          this.stationState = "idle";
          setTimeout(() => this.nextStation(), 300);
        }
        break;
    }
  }

  arriveAtStation() {
    this.stationState = "waiting";
    this.stationTimer = 0;
  }

  showArtworkPanel(station) {
    this.stationState = "panel_open";

    const artwork = this.artworkManager.artworks.find(
      (a) => a.data.id === station.id,
    );
    if (artwork) {
      this.artworkPanel.show(artwork.data);
    }
  }

  completeTour() {
    this.isActive = false;
    document.getElementById("tour-progress")?.classList.add("hidden");
    this.enableUserControls();

    if (this.onTourComplete) {
      this.onTourComplete();
    }
  }

  disableUserControls() {
    this.sceneManager.moveForward = false;
    this.sceneManager.moveBackward = false;
    this.sceneManager.moveLeft = false;
    this.sceneManager.moveRight = false;

    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }

  enableUserControls() {}

  updateProgressUI() {
    const currentEl = document.getElementById("tour-current");
    const totalEl = document.getElementById("tour-total");
    const progressBar = document.getElementById("tour-progress-bar");

    if (currentEl) currentEl.textContent = this.currentStationIndex + 1;
    if (totalEl) totalEl.textContent = this.stations.length;
    if (progressBar) {
      const progress =
        ((this.currentStationIndex + 1) / this.stations.length) * 100;
      progressBar.style.width = `${progress}%`;
    }
  }

  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}
