// Sensitivity is in degrees per unit of relative mouse motion.
// Override either option before loading the walkthrough script.
window.walkthroughMouseSettings ??= { mouseSensitivity: 0.12, invertY: false };

class FpsMouseLook {
  constructor(canvas, camera, scene, settings = window.walkthroughMouseSettings) {
    this.canvas = canvas;
    this.camera = camera;
    this.settings = settings;
    this.body = new THREE.Group();
    scene.add(this.body);
    this.body.add(camera);
    this.dx = this.dy = 0;
    this.pending = false;
    this.released = false;
    this.listeners = new AbortController();
    const options = { signal: this.listeners.signal };
    document.addEventListener('mousemove', event => {
      if (this.locked) {
        this.dx += event.movementX;
        this.dy += event.movementY;
      }
    }, options);
    document.addEventListener('pointerlockchange', () => {
      this.dx = this.dy = 0;
      this.released = !this.locked;
    }, options);
    window.addEventListener('blur', () => this.unlock(), options);
  }

  get locked() { return document.pointerLockElement === this.canvas; }

  async lock() {
    if (this.pending || this.locked || !this.canvas.requestPointerLock) return;
    this.pending = true;
    this.released = false;
    try {
      try {
        await this.canvas.requestPointerLock({ unadjustedMovement: true });
      } catch (error) {
        if (error.name !== 'NotSupportedError') throw error;
        await this.canvas.requestPointerLock();
      }
    } catch {
      // If capture is unavailable the walkthrough retains its free cursor controls.
    } finally {
      this.pending = false;
    }
  }

  unlock() {
    this.dx = this.dy = 0;
    if (this.locked) document.exitPointerLock();
  }

  readFrame(yaw, pitch) {
    if (!this.locked || (!this.dx && !this.dy)) return null;
    const value = this.settings.mouseSensitivity;
    const sensitivity = Number.isFinite(value) && value >= 0 ? value : 0.12;
    const direction = this.settings.invertY ? 1 : -1;
    yaw = (yaw + this.dx * sensitivity) % 360;
    pitch = Math.max(-90, Math.min(90, pitch + this.dy * direction * sensitivity));
    this.dx = this.dy = 0;
    return [yaw, pitch];
  }

  pose(x, eyeHeight, z, yaw, pitch) {
    this.body.position.set(x, 0, z);
    this.body.rotation.y = -THREE.MathUtils.degToRad(yaw);
    this.camera.position.set(0, eyeHeight, 0);
    this.camera.rotation.set(THREE.MathUtils.degToRad(pitch), 0, 0);
    this.body.updateMatrixWorld(true);
  }

  resetBody() {
    this.body.position.set(0, 0, 0);
    this.body.rotation.y = 0;
    this.body.updateMatrixWorld(true);
  }

  dispose() {
    this.unlock();
    this.listeners.abort();
    this.body.parent?.attach(this.camera);
    this.body.removeFromParent();
  }
}
