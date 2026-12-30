import * as THREE from 'three';
import { PROJECTS, ROOM_MAP, SKILLS } from '../data/portfolioData';
import { buildAcademyScene } from './academyBuilder';

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class AcademyEngine {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    this.currentRoomId = 'entrance';
    this.hoveredRoomDoor = null;
    this.entranceOpenTarget = 0;
    this.entranceOpenCurrent = 0;

    // Camera rig state
    this.camPos = new THREE.Vector3(...ROOM_MAP.entrance.camera.pos);
    this.camTarget = new THREE.Vector3(...ROOM_MAP.entrance.camera.target);
    this.lookOffsetYaw = 0;
    this.lookOffsetPitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.mouseParallaxX = 0;
    this.mouseParallaxY = 0;

    // Transition queue (optional doorway waypoint for seamless architectural glides)
    this.transition = null;

    // Interaction state
    this.keys = new Set();
    this.isDragging = false;
    this.pointerMoved = false;
    this.pointerDownPos = { x: 0, y: 0 };
    this.lastPointer = { x: 0, y: 0 };
    this.pointerNDC = new THREE.Vector2(-2, -2);
    this.raycaster = new THREE.Raycaster();
    this.clock = new THREE.Clock();
    this.rafId = null;
    this.disposed = false;

    this._initRendererAndScene();
    this._bindEvents();
    this._animate();
  }

  _initRendererAndScene() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf4f1ea);
    this.scene.fog = new THREE.Fog(0xf4f1ea, 36, 86);

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.2, 160);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.container.appendChild(this.renderer.domElement);

    // ─── Soft Daylight Architectural Lighting ───
    const hemi = new THREE.HemisphereLight(0xfefcf7, 0xd9d3c6, 1.35);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff6e8, 1.15);
    sun.position.set(16, 28, 22);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 85;
    sun.shadow.camera.left = -30;
    sun.shadow.camera.right = 30;
    sun.shadow.camera.top = 28;
    sun.shadow.camera.bottom = -28;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;
    this.scene.add(sun);

    // Gentle cool sky bounce fill from opposite diagonal
    const bounce = new THREE.DirectionalLight(0xdbe8f2, 0.45);
    bounce.position.set(-18, 14, -14);
    this.scene.add(bounce);

    // Soft interior room skylight fill lights (low intensity, zero glare)
    const interiorPoints = [
      [0, 5.6, 0, 0xfffaf0, 0.75, 24],
      [-18, 4.4, 0, 0xf4faf4, 0.72, 22],
      [-6.2, 4.4, -17.2, 0xf0f6fa, 0.72, 20],
      [6.5, 4.4, -17.2, 0xf6f2fb, 0.72, 20],
      [18.2, 4.4, 0, 0xfdf3ec, 0.72, 22],
    ];
    interiorPoints.forEach(([x, y, z, col, intensity, dist]) => {
      const pt = new THREE.PointLight(col, intensity, dist, 1.4);
      pt.position.set(x, y, z);
      this.scene.add(pt);
    });

    this.world = buildAcademyScene(this.scene);

    // Pre-notify React that scene is ready
    this.callbacks.onReady?.();
  }

  _bindEvents() {
    this._onResize = () => {
      if (this.disposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    this.resizeObserver = new ResizeObserver(this._onResize);
    this.resizeObserver.observe(this.container);
    window.addEventListener('resize', this._onResize);

    const dom = this.renderer.domElement;

    this._onPointerDown = (e) => {
      this.isDragging = true;
      this.pointerMoved = false;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.lastPointer = { x: e.clientX, y: e.clientY };
      dom.style.cursor = 'grabbing';
    };

    this._onPointerMove = (e) => {
      const rect = dom.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.mouseParallaxX = this.pointerNDC.x * 0.08;
      this.mouseParallaxY = this.pointerNDC.y * 0.04;

      if (this.isDragging) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer = { x: e.clientX, y: e.clientY };

        const dist = Math.hypot(
          e.clientX - this.pointerDownPos.x,
          e.clientY - this.pointerDownPos.y
        );
        if (dist > 5) this.pointerMoved = true;

        this.targetYaw -= dx * 0.0042;
        this.targetPitch = THREE.MathUtils.clamp(
          this.targetPitch - dy * 0.003,
          -0.38,
          0.38
        );
        this.callbacks.onHoverChange?.(null);
      } else {
        this._checkHover(e.clientX, e.clientY);
      }
    };

    this._onPointerUp = (e) => {
      const wasClick = !this.pointerMoved;
      this.isDragging = false;
      dom.style.cursor = this.hoveredRoomDoor ? 'pointer' : 'grab';

      if (wasClick) {
        this._handleClick(e.clientX, e.clientY);
      }
    };

    this._onPointerLeave = () => {
      this.isDragging = false;
      this.hoveredRoomDoor = null;
      dom.style.cursor = 'grab';
      this.callbacks.onHoverChange?.(null);
    };

    this._onWheel = (e) => {
      if (this.transition) return;
      e.preventDefault();
      const forward = new THREE.Vector3()
        .subVectors(this.camTarget, this.camPos)
        .normalize();
      const step = -Math.sign(e.deltaY) * 0.9;
      const next = this.camPos.clone().addScaledVector(forward, step);
      this._clampToCurrentRoom(next);
      this.camPos.copy(next);
    };

    this._onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        this.keys.add(key);
        if (e.key.startsWith('Arrow')) e.preventDefault();
      }
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.key.toLowerCase());
    };

    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    dom.addEventListener('pointerleave', this._onPointerLeave);
    dom.addEventListener('wheel', this._onWheel, { passive: false });
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  _checkHover(clientX, clientY) {
    if (!this.world) return;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.world.interactables, false);
    const hit = hits.find((h) => h.object.userData?.interactive && h.distance < 34);

    if (hit) {
      const data = hit.object.userData;
      this.renderer.domElement.style.cursor = 'pointer';
      this.hoveredRoomDoor = data.type === 'door' ? data.roomId : null;
      this.callbacks.onHoverChange?.({
        label: data.label,
        sublabel: data.sublabel,
        x: clientX,
        y: clientY,
      });
    } else {
      this.renderer.domElement.style.cursor = 'grab';
      this.hoveredRoomDoor = null;
      this.callbacks.onHoverChange?.(null);
    }
  }

  _handleClick() {
    if (!this.world) return;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.world.interactables, false);
    const hit = hits.find((h) => h.object.userData?.interactive && h.distance < 36);
    if (!hit) return;

    const data = hit.object.userData;
    if (data.type === 'entranceDoor') {
      this.callbacks.onRoomSelect?.(this.currentRoomId === 'entrance' ? 'lobby' : 'entrance');
    } else if (data.type === 'door') {
      this.callbacks.onRoomSelect?.(data.roomId);
    } else if (data.type === 'skill') {
      this.callbacks.onSkillSelect?.(data.skillId);
    } else if (data.type === 'project') {
      this.callbacks.onProjectSelect?.(data.projectId);
    }
  }

  /**
   * Smoothly transitions the camera to a given room (passing through its doorway if helpful).
   */
  goToRoom(roomId) {
    const dest = ROOM_MAP[roomId];
    if (!dest) return;
    const prevRoomId = this.currentRoomId;
    this.currentRoomId = roomId;

    this.targetYaw = 0;
    this.targetPitch = 0;

    // Open entrance sliding doors whenever entering/leaving building
    this.entranceOpenTarget = roomId !== 'entrance' ? 1 : 0;

    const startPos = this.camPos.clone();
    const startTarget = this.camTarget.clone();
    const endPos = new THREE.Vector3(...dest.camera.pos);
    const endTarget = new THREE.Vector3(...dest.camera.target);

    // Build graceful 1- or 2-segment path via doorway waypoint when crossing lobby threshold
    let waypointPos = null;
    if (
      (prevRoomId === 'entrance' && roomId === 'lobby') ||
      (prevRoomId === 'lobby' && roomId === 'entrance')
    ) {
      waypointPos = new THREE.Vector3(0, 2.75, 11.4);
    } else if (prevRoomId === 'lobby' && dest.waypoint) {
      waypointPos = new THREE.Vector3(...dest.waypoint);
    } else if (roomId === 'lobby' && ROOM_MAP[prevRoomId]?.waypoint) {
      waypointPos = new THREE.Vector3(...ROOM_MAP[prevRoomId].waypoint);
    }

    this.transition = {
      startTime: performance.now(),
      duration: waypointPos ? 1350 : 1050,
      startPos,
      startTarget,
      waypointPos,
      endPos,
      endTarget,
    };
  }

  /**
   * Smoothly focuses a specific skill board in the Skills Room.
   */
  focusSkill(skillId) {
    const skill = SKILLS.find((s) => s.id === skillId);
    if (!skill) return;
    this.currentRoomId = 'skills';
    this.targetYaw = 0;
    this.targetPitch = 0;

    // Pull back slightly and shift target right of the board so the right drawer never covers it
    const boardPos = new THREE.Vector3(...skill.position);
    const offset = new THREE.Vector3(...skill.focusOffset).multiplyScalar(1.32);
    const endPos = boardPos.clone().add(offset);
    const viewDir = new THREE.Vector3().subVectors(boardPos, endPos).normalize();
    const screenRight = new THREE.Vector3().crossVectors(viewDir, new THREE.Vector3(0, 1, 0)).normalize();
    const endTarget = boardPos.clone().addScaledVector(screenRight, 1.05);

    this.transition = {
      startTime: performance.now(),
      duration: 850,
      startPos: this.camPos.clone(),
      startTarget: this.camTarget.clone(),
      waypointPos: null,
      endPos,
      endTarget,
    };
  }

  /**
   * Smoothly focuses a specific project workstation in the Project Lab.
   */
  focusProject(projectId) {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) return;
    this.currentRoomId = 'projects';
    this.targetYaw = 0;
    this.targetPitch = 0;

    const endTarget = new THREE.Vector3(project.positionX, 1.85, -20.2);
    const endPos = new THREE.Vector3(project.positionX + 0.35, 2.25, -16.15);

    this.transition = {
      startTime: performance.now(),
      duration: 820,
      startPos: this.camPos.clone(),
      startTarget: this.camTarget.clone(),
      waypointPos: null,
      endPos,
      endTarget,
    };
  }

  _clampToCurrentRoom(vec) {
    const bounds = ROOM_MAP[this.currentRoomId]?.bounds;
    if (!bounds) return;
    vec.x = THREE.MathUtils.clamp(vec.x, bounds.minX, bounds.maxX);
    vec.z = THREE.MathUtils.clamp(vec.z, bounds.minZ, bounds.maxZ);
    vec.y = THREE.MathUtils.clamp(vec.y, 1.65, 4.9);
  }

  _updateMovement(dt) {
    if (this.transition || this.keys.size === 0) return;

    const speed = 5.4 * dt;
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() > 0.0001) forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const move = new THREE.Vector3();
    if (this.keys.has('w') || this.keys.has('arrowup')) move.add(forward);
    if (this.keys.has('s') || this.keys.has('arrowdown')) move.sub(forward);
    if (this.keys.has('d') || this.keys.has('arrowright')) move.add(right);
    if (this.keys.has('a') || this.keys.has('arrowleft')) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
      const nextPos = this.camPos.clone().add(move);
      const prevPos = this.camPos.clone();
      this._clampToCurrentRoom(nextPos);
      const delta = nextPos.sub(prevPos);
      this.camPos.add(delta);
      this.camTarget.add(delta);
    }
  }

  _animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    // 1. Update camera transition
    if (this.transition) {
      const t = Math.min((performance.now() - this.transition.startTime) / this.transition.duration, 1);
      const e = easeInOutCubic(t);

      if (this.transition.waypointPos) {
        // Quadratic Bezier glide through the doorway!
        const inv = 1 - e;
        this.camPos.set(
          inv * inv * this.transition.startPos.x +
            2 * inv * e * this.transition.waypointPos.x +
            e * e * this.transition.endPos.x,
          inv * inv * this.transition.startPos.y +
            2 * inv * e * this.transition.waypointPos.y +
            e * e * this.transition.endPos.y,
          inv * inv * this.transition.startPos.z +
            2 * inv * e * this.transition.waypointPos.z +
            e * e * this.transition.endPos.z
        );
      } else {
        this.camPos.lerpVectors(this.transition.startPos, this.transition.endPos, e);
      }
      this.camTarget.lerpVectors(this.transition.startTarget, this.transition.endTarget, e);

      if (t >= 1) this.transition = null;
    } else {
      this._updateMovement(dt);
    }

    // Smooth look offsets (drag + gentle ambient parallax)
    this.lookOffsetYaw = THREE.MathUtils.lerp(
      this.lookOffsetYaw,
      this.targetYaw - this.mouseParallaxX,
      Math.min(1, dt * 6)
    );
    this.lookOffsetPitch = THREE.MathUtils.lerp(
      this.lookOffsetPitch,
      this.targetPitch + this.mouseParallaxY,
      Math.min(1, dt * 6)
    );

    // Apply rotated look target relative to base camTarget
    const baseDir = new THREE.Vector3().subVectors(this.camTarget, this.camPos);
    const spherical = new THREE.Spherical().setFromVector3(baseDir);
    spherical.theta += this.lookOffsetYaw;
    spherical.phi = THREE.MathUtils.clamp(spherical.phi - this.lookOffsetPitch, 0.35, Math.PI - 0.35);
    const finalLook = this.camPos.clone().add(new THREE.Vector3().setFromSpherical(spherical));

    // Gentle living breathing motion on entrance establishing shot
    if (this.currentRoomId === 'entrance' && !this.transition && !this.isDragging) {
      this.camera.position.set(
        this.camPos.x + Math.sin(elapsed * 0.25) * 0.35,
        this.camPos.y + Math.sin(elapsed * 0.35) * 0.08,
        this.camPos.z
      );
    } else {
      this.camera.position.copy(this.camPos);
    }
    this.camera.lookAt(finalLook);

    // 2. Animate Entrance Sliding Glass Doors
    this.entranceOpenCurrent = THREE.MathUtils.lerp(
      this.entranceOpenCurrent,
      this.entranceOpenTarget,
      Math.min(1, dt * 3.8)
    );
    this.world.entranceDoors.left.position.x = -1.18 - this.entranceOpenCurrent * 1.9;
    this.world.entranceDoors.right.position.x = 1.18 + this.entranceOpenCurrent * 1.9;

    // 3. Animate Interior Doors (swing gracefully open on hover or when inside that wing)
    this.world.animatedDoors.forEach((d) => {
      const shouldOpen = this.hoveredRoomDoor === d.roomId || this.currentRoomId === d.roomId;
      d.targetAngle = shouldOpen ? 1.25 : 0;
      d.currentAngle = THREE.MathUtils.lerp(d.currentAngle, d.targetAngle, Math.min(1, dt * 4.5));
      d.pivot.rotation.y = -d.currentAngle;
    });

    // 4. Gently float project placards
    this.world.floatingPlacards.forEach((p) => {
      p.position.y = p.userData.baseY + Math.sin(elapsed * 1.4 + p.userData.phase) * 0.06;
    });

    // 5. Drift clouds quietly across misty sky
    this.world.clouds.forEach((c) => {
      c.position.x = c.userData.baseX + Math.sin(elapsed * c.userData.speed * 0.25) * 4.5;
    });

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);

    const dom = this.renderer?.domElement;
    if (dom) {
      dom.removeEventListener('pointerdown', this._onPointerDown);
      dom.removeEventListener('pointerleave', this._onPointerLeave);
      dom.removeEventListener('wheel', this._onWheel);
      dom.parentNode?.removeChild(dom);
    }

    this.world?.dispose?.();
    this.renderer?.dispose?.();
  }
}
