// Ten model previews share one WebGL context. No GPU work while the event is hidden.
const viewers = new WeakMap();

export function mountChristmasModels(host, items, options = {}) {
  if (viewers.has(host)) return;
  const viewer = new ChristmasGallery(host, items, options);
  viewers.set(host, viewer);
}

export function mountRocketModels(host, items, options = {}) {
  return mountChristmasModels(host, items, {
    modelBase: './assets/rocket-shadow/models/',
    modelAttr: 'data-rx-model',
    loadingSelector: '.rx-model-loading',
    buttonId: 'rocketMotionToggle',
    pedestalColor: 0x1e0e2d,
    ringColor: 0xf43f5e,
    envBg: 0x2a143d,
    keyColor: 0xffe4e6,
    rimColor: 0xd946ef,
    exposure: 1.3,
    ...options,
  });
}

class ChristmasGallery {
  constructor(host, items, options) {
    this.host = host;
    this.items = items;
    this.opts = {
      modelBase: './assets/christmas/models/',
      modelAttr: 'data-noel-model',
      loadingSelector: '.noel-model-loading',
      buttonId: 'noelMotionToggle',
      pedestalColor: 0x182b42,
      ringColor: 0xeac371,
      envBg: 0x26334d,
      keyColor: 0xfff0d5,
      rimColor: 0x8ccfff,
      exposure: 1.25,
      ...options,
    };
    this.tiles = [];
    this.queue = [];
    this.loading = 0;
    this.initializing = null;
    this.frame = 0;
    this.dirty = true;
    this.lost = false;
    this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.paused = this.motion.matches;
    this.button = options.interactive === false ? null : document.getElementById(this.opts.buttonId);
    this.button?.addEventListener('click', () => { this.paused = !this.paused; this.updateButton(); this.wake(); });
    this.motion.addEventListener('change', e => { this.paused = e.matches; this.updateButton(); this.wake(); });
    this.updateButton();
    this.observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const tile = this.tiles.find(t => t.el === entry.target);
        if (!tile) continue;
        tile.visible = entry.isIntersecting;
        if (tile.visible && !tile.requested) {
          tile.requested = true;
          this.queue.push(tile);
        }
      }
      if (this.tiles.some(t => t.visible)) {
        void this.initialize().then(() => { this.pump(); this.wake(); }).catch(() => this.fallback());
      } else this.sleep();
    }, { threshold: 0.01, rootMargin: '80px 0px' });
    for (const item of items) {
      const el = host.querySelector(`[${this.opts.modelAttr}="${item.dexId}"]`);
      if (!el) continue;
      const tile = { el, item, visible: false, requested: false, yaw: 0.25, drag: null };
      this.tiles.push(tile);
      if (options.interactive !== false) this.bindRotation(tile);
      this.observer.observe(el);
    }
    this.resize = new ResizeObserver(() => this.wake());
    this.resize.observe(host);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.sleep();
      else { this.pump(); this.wake(); }
    });
    window.addEventListener('pagehide', () => this.sleep());
    window.addEventListener('pageshow', () => this.wake());
  }

  updateButton() {
    if (!this.button) return;
    this.button.disabled = false;
    this.button.setAttribute('aria-pressed', String(!this.paused));
    this.button.textContent = this.paused ? 'Bật xoay 3D' : 'Tạm dừng xoay';
  }

  bindRotation(tile) {
    tile.el.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !tile.model) return;
      tile.drag = { id: e.pointerId, x: e.clientX };
      tile.el.setPointerCapture(e.pointerId);
      tile.el.classList.add('is-dragging');
    });
    tile.el.addEventListener('pointermove', e => {
      if (tile.drag?.id !== e.pointerId) return;
      tile.yaw += (e.clientX - tile.drag.x) * 0.015;
      tile.drag.x = e.clientX;
      this.wake();
    });
    const stop = () => { tile.drag = null; tile.el.classList.remove('is-dragging'); };
    tile.el.addEventListener('pointerup', stop);
    tile.el.addEventListener('pointercancel', stop);
    tile.el.addEventListener('lostpointercapture', stop);
    tile.el.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      tile.yaw += e.key === 'ArrowLeft' ? -0.3 : 0.3;
      this.wake();
    });
  }

  initialize() {
    if (this.initializing) return this.initializing;
    this.initializing = this.createRenderer();
    return this.initializing;
  }

  async createRenderer() {
    const [THREE, { GLTFLoader }, { DRACOLoader }] = await Promise.all([
      import('./vendor/three/three.module.js'), import('./vendor/three/GLTFLoader.js'), import('./vendor/three/DRACOLoader.js'),
    ]);
    this.THREE = THREE;
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth <= 640 ? 1.25 : 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.opts.exposure;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.autoClear = false;
    this.renderer.domElement.className = 'noel-model-canvas';
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.host.appendChild(this.renderer.domElement);
    this.renderer.domElement.addEventListener('webglcontextlost', e => {
      e.preventDefault(); this.lost = true; this.sleep(); this.fallback();
    });
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.lost = false;
      for (const t of this.tiles) if (t.model) t.el.dataset.renderState = 'ready';
      this.updateButton(); this.wake();
    });
    // A softbox environment gives the gold bells and ice accessories their reflections.
    const environment = new THREE.Scene();
    environment.background = new THREE.Color(this.opts.envBg);
    const panels = [[0xfff1d4, [0, 5, 2]], [0xa6ddff, [-4, 2, 2]], [0xffffff, [3, 2, 4]]];
    for (const [color, position] of panels) {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
      panel.position.set(...position);
      panel.lookAt(0, 0.5, 0);
      environment.add(panel);
    }
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.environment = pmrem.fromScene(environment, 0.04);
    pmrem.dispose();
    environment.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    this.draco = new DRACOLoader().setDecoderPath(new URL('./vendor/three/draco/', import.meta.url).href).setWorkerLimit(2);
    this.loader = new GLTFLoader().setDRACOLoader(this.draco);
  }

  pump() {
    if (document.hidden || !this.loader) return;
    const limit = window.innerWidth <= 640 ? 1 : 2;
    while (this.loading < limit && this.queue.length) {
      const index = this.queue.findIndex(tile => tile.visible);
      if (index < 0) break;
      const [tile] = this.queue.splice(index, 1);
      this.loading++;
      void this.loadTile(tile).catch(() => {
        tile.el.dataset.renderState = 'error';
        const label = tile.el.querySelector(this.opts.loadingSelector);
        if (label) label.textContent = 'Không tải được 3D';
      }).finally(() => { this.loading--; this.pump(); this.wake(); });
    }
  }

  async loadTile(tile) {
    const T = this.THREE;
    tile.el.dataset.renderState = 'loading';
    const file = tile.item.modelUrl.split('/').pop();
    const ver = window.PKM_PORTAL_VERSION ? `?v=${encodeURIComponent(window.PKM_PORTAL_VERSION)}` : '';
    const gltf = await this.loader.loadAsync(new URL(`${this.opts.modelBase}${file}${ver}`, import.meta.url).href);
    const root = gltf.scene;
    root.traverse(o => {
      if (o.isMesh) {
        o.frustumCulled = false;
        if (/lod[12]|_eff_[lr]/i.test(o.name)) o.visible = false;
      }
    });
    // Start idle pose BEFORE measuring bounds so T-pose arms/tails never shrink or float models.
    tile.mixer = new T.AnimationMixer(root);
    const idle = gltf.animations.find(c => /^idle$/i.test(c.name)) || gltf.animations.find(c => /idle|wait|stand/i.test(c.name));
    if (idle) tile.mixer.clipAction(idle).play();
    tile.mixer.update(0);
    root.updateMatrixWorld(true);
    const box = new T.Box3();
    const tmpV = new T.Vector3();
    let hasSolidMesh = false;
    root.traverse(o => {
      if (!o.isMesh || !o.visible) return;
      if (/^RKT_VaporMesh_|_jet_mesh|longtongue_mesh/i.test(o.name)) return;
      const pos = o.geometry?.attributes?.position;
      if (o.isSkinnedMesh && pos && o.skeleton) {
        o.skeleton.update();
        const step = Math.max(1, Math.floor(pos.count / 400));
        for (let i = 0; i < pos.count; i += step) {
          o.getVertexPosition(i, tmpV);
          tmpV.applyMatrix4(o.matrixWorld);
          box.expandByPoint(tmpV);
          hasSolidMesh = true;
        }
      } else if (pos) {
        const step = Math.max(1, Math.floor(pos.count / 400));
        for (let i = 0; i < pos.count; i += step) {
          tmpV.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          box.expandByPoint(tmpV);
          hasSolidMesh = true;
        }
      }
    });
    if (!hasSolidMesh || box.isEmpty()) box.setFromObject(root);
    const size = box.getSize(new T.Vector3());
    const center = box.getCenter(new T.Vector3());
    const isRocket = this.opts.modelAttr === 'data-rx-model';
    const fitDim = isRocket
      ? Math.max(size.y, size.x * 0.85, size.z * 0.85, 0.01)
      : Math.max(size.y, size.x, size.z, 0.01);
    const scale = (isRocket ? 1.38 : 1.35) / fitDim;
    const centered = new T.Group();
    root.position.sub(new T.Vector3(center.x, box.min.y, center.z));
    centered.add(root);
    centered.scale.setScalar(scale);
    tile.model = new T.Group();
    tile.model.add(centered);
    tile.scene = new T.Scene();
    tile.scene.environment = this.environment.texture;
    tile.scene.environmentIntensity = 0.8;
    tile.scene.add(tile.model, new T.HemisphereLight(0xddeeff, 0x1b2034, 2));
    const key = new T.DirectionalLight(this.opts.keyColor, 3.0);
    key.position.set(3, 4, 5);
    const rim = new T.DirectionalLight(this.opts.rimColor, 2.0);
    rim.position.set(-3, 2, -2);
    tile.scene.add(key, rim);
    const pedestal = new T.Mesh(new T.CylinderGeometry(0.75, 0.79, 0.05, 48), new T.MeshStandardMaterial({ color: this.opts.pedestalColor, metalness: 0.4, roughness: 0.4 }));
    pedestal.position.y = -0.045;
    const ring = new T.Mesh(new T.TorusGeometry(0.75, 0.009, 8, 64), new T.MeshBasicMaterial({ color: this.opts.ringColor }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.013;
    tile.scene.add(pedestal, ring);
    tile.camera = new T.PerspectiveCamera(33, 1, 0.05, 30);
    tile.camera.position.set(0, 1.15, 3.5);
    tile.camera.lookAt(0, 0.65, 0);
    tile.el.dataset.renderState = 'ready';
    const label = tile.el.querySelector(this.opts.loadingSelector);
    if (label) label.textContent = '';
  }

  fallback() {
    for (const tile of this.tiles) {
      tile.el.dataset.renderState = 'error';
      const label = tile.el.querySelector(this.opts.loadingSelector);
      if (label) label.textContent = 'Xem ảnh Pokémon';
    }
    if (this.button) { this.button.textContent = 'Đang hiển thị ảnh'; this.button.disabled = true; }
  }

  wake() {
    this.dirty = true;
    if (!this.frame && this.renderer && !this.lost && !document.hidden) {
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame(time => this.draw(time));
    }
  }

  sleep() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  draw(time) {
    this.frame = 0;
    if (document.hidden || this.lost) return;
    const area = this.host.getBoundingClientRect();
    const visible = this.tiles.filter(t => t.visible && t.el.getClientRects().length && getComputedStyle(t.el).visibility !== 'hidden' && t.model);
    if (!area.width || !area.height || !visible.length) return;
    // Cap to 30fps; scrolling and inventory updates do not create more WebGL contexts.
    if (time - this.lastTime < 32 && !this.dirty) {
      this.frame = requestAnimationFrame(t => this.draw(t));
      return;
    }
    const dt = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;
    this.dirty = false;
    const w = Math.ceil(area.width), h = Math.ceil(area.height);
    if (this.width !== w || this.height !== h) {
      this.width = w; this.height = h;
      this.renderer.setSize(w, h, false);
    }
    this.renderer.setScissorTest(false);
    this.renderer.clear();
    this.renderer.setScissorTest(true);
    for (const tile of visible) {
      const rect = tile.el.getBoundingClientRect();
      const x = rect.left - area.left, y = area.bottom - rect.bottom;
      const aspect = rect.width / rect.height;
      tile.camera.aspect = aspect;
      // Keep wide ears and tails inside narrow mobile cards as the model rotates.
      tile.camera.position.z = 3.5 / Math.min(1, aspect);
      tile.camera.lookAt(0, 0.65, 0);
      tile.camera.updateProjectionMatrix();
      if (!this.paused) {
        if (!tile.drag) tile.yaw += dt * 0.38;
        tile.mixer.update(dt);
      }
      tile.model.rotation.y = tile.yaw;
      this.renderer.setViewport(x, y, rect.width, rect.height);
      this.renderer.setScissor(x, y, rect.width, rect.height);
      this.renderer.render(tile.scene, tile.camera);
    }
    if (!this.paused) this.frame = requestAnimationFrame(t => this.draw(t));
  }
}
