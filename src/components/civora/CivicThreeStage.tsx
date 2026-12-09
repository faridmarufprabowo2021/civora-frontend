"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export interface LiveThreeReportPin {
  id: string;
  tracking_code: string;
  latitude: number;
  longitude: number;
  status: string;
}

export interface LiveThreeMetrics {
  totalReports: number;
  verifiedReports: number;
  actionQueueCount: number;
  volunteerHours: number;
  resolvedReports: number;
}

export interface CivicStageProps {
  /** 0 = full city overview; 1..4 = focus on specific workflow district */
  activeStage?: number;
  /** Optional continuous 0..1 progress driven by GSAP ScrollTrigger scrub */
  scrollProgressRef?: React.MutableRefObject<number>;
  /** Callback when user clicks one of the projected 3D node pills */
  onSelectStage?: (stage: number) => void;
  /** Live report GPS pins from Go API rendered as pulsing 3D beacons on the city deck */
  liveReports?: LiveThreeReportPin[];
  /** Live counters from Go API shown on projected 3D district pills */
  liveMetrics?: LiveThreeMetrics | null;
  /** Compact height adjustments */
  className?: string;
  /** Surface theme behind the WebGL stage */
  variant?: "hero" | "story";
}

interface NodeMeta {
  stage: number;
  code: string;
  label: string;
  sub: string;
  hex: number;
  badgeBg: string;
  pos: [number, number, number];
  camOffset: [number, number, number];
}

const CIVIC_NODES: NodeMeta[] = [
  {
    stage: 1,
    code: "01",
    label: "Pin Peta & Radar 400m",
    sub: "M1 Report",
    hex: 0xfde047,
    badgeBg: "bg-[#FDE047]",
    pos: [-2.05, 0.42, 1.45],
    camOffset: [-4.4, 3.5, 4.7],
  },
  {
    stage: 2,
    code: "02",
    label: "Smart Triage Hub",
    sub: "Klasifikasi Jalur",
    hex: 0xd6ee30,
    badgeBg: "bg-[#D6EE30]",
    pos: [1.95, 0.42, 1.25],
    camOffset: [4.6, 3.6, 4.5],
  },
  {
    stage: 3,
    code: "03",
    label: "Mobilisasi Relawan",
    sub: "M4 Action Network",
    hex: 0x86efac,
    badgeBg: "bg-[#86EFAC]",
    pos: [-1.85, 0.42, -1.55],
    camOffset: [-4.5, 3.7, -4.3],
  },
  {
    stage: 4,
    code: "04",
    label: "Bukti Before / After",
    sub: "M5 Transparency",
    hex: 0x7dd3fc,
    badgeBg: "bg-[#7DD3FC]",
    pos: [1.95, 0.42, -1.5],
    camOffset: [4.6, 3.6, -4.3],
  },
];

const OVERVIEW_CAM = new THREE.Vector3(0.35, 5.55, 7.65);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0.45, 0.05);

function addOutlinedMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  edgeColor = 0x0a0f0d,
  edgeOpacity = 0.72
) {
  const mesh = new THREE.Mesh(geometry, material);
  const edges = new THREE.EdgesGeometry(geometry, 22);
  const lineMat = new THREE.LineBasicMaterial({
    color: edgeColor,
    transparent: edgeOpacity < 1,
    opacity: edgeOpacity,
  });
  const wire = new THREE.LineSegments(edges, lineMat);
  mesh.add(wire);
  parent.add(mesh);
  return mesh;
}

export default function CivicThreeStage({
  activeStage = 0,
  scrollProgressRef,
  onSelectStage,
  liveReports = [],
  liveMetrics = null,
  className = "h-[430px] sm:h-[500px]",
  variant = "hero",
}: CivicStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeStageRef = useRef<number>(activeStage);
  const livePinsGroupRef = useRef<THREE.Group | null>(null);
  const liveBeaconHeadsRef = useRef<THREE.Object3D[]>([]);
  const [webglReady, setWebglReady] = useState(true);
  const [sceneReadyTick, setSceneReadyTick] = useState(0);

  useEffect(() => {
    activeStageRef.current = activeStage;
  }, [activeStage]);

  // Sync live Semarang GPS report pins from Go API onto the 3D city plate
  useEffect(() => {
    const grp = livePinsGroupRef.current;
    if (!grp) return;

    while (grp.children.length > 0) {
      const child = grp.children[0];
      grp.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
    }
    liveBeaconHeadsRef.current = [];

    // Semarang metropolitan bounds mapped cleanly onto the 6.0 x 5.0 3D city deck
    const minLat = -7.085;
    const maxLat = -6.955;
    const minLng = 110.365;
    const maxLng = 110.485;

    liveReports.slice(0, 12).forEach((rep, idx) => {
      const nx = Math.min(1, Math.max(0, (rep.longitude - minLng) / (maxLng - minLng)));
      const nz = Math.min(1, Math.max(0, 1 - (rep.latitude - minLat) / (maxLat - minLat)));
      const x = (nx - 0.5) * 4.8;
      const z = (nz - 0.5) * 3.8;

      const colorHex =
        rep.status === "resolved"
          ? 0xd6ee30
          : rep.status === "verified" ||
            rep.status === "in_progress" ||
            rep.status === "forwarded_to_authority"
          ? 0x7dd3fc
          : 0xfde047;

      const pin = new THREE.Group();
      pin.position.set(x, 0.36, z);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.56, 6),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.78 })
      );
      stem.position.y = 0.28;
      pin.add(stem);

      const head = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11, 0),
        new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: 0.55,
          roughness: 0.25,
        })
      );
      head.position.y = 0.62;
      head.userData = { baseY: 0.62, phase: idx * 0.65 };
      pin.add(head);
      liveBeaconHeadsRef.current.push(head);

      const footRing = new THREE.Mesh(
        new THREE.RingGeometry(0.11, 0.17, 18),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.7,
        })
      );
      footRing.rotation.x = -Math.PI / 2;
      footRing.position.y = 0.03;
      pin.add(footRing);

      grp.add(pin);
    });
  }, [liveReports, sceneReadyTick]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const initW = Math.max(280, container.clientWidth);
    const initH = Math.max(280, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, initW / initH, 0.1, 60);
    camera.position.copy(OVERVIEW_CAM);
    camera.lookAt(OVERVIEW_TARGET);

    // Warm editorial + crisp forest studio lighting
    const hemi = new THREE.HemisphereLight(0xf4f6f1, 0x0b1f19, 1.35);
    scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
    dirLight.position.set(6, 10, 7);
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0xd6ee30, 0.85);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Root diorama group (allows gentle pointer tilt & rotation)
    const world = new THREE.Group();
    scene.add(world);

    // Live Go API Semarang GPS beacon layer
    const livePinsGroup = new THREE.Group();
    world.add(livePinsGroup);
    livePinsGroupRef.current = livePinsGroup;
    setSceneReadyTick((v) => v + 1);

    // 1. Multi-tier Topographic Semarang City Plinth
    const baseMatDark = new THREE.MeshStandardMaterial({
      color: 0x132f27,
      roughness: 0.78,
      metalness: 0.08,
    });
    const baseMatMid = new THREE.MeshStandardMaterial({
      color: 0x1b4237,
      roughness: 0.72,
      metalness: 0.06,
    });
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x0f766e,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.2,
    });

    const lowerPlinth = addOutlinedMesh(
      world,
      new THREE.CylinderGeometry(4.15, 4.38, 0.34, 8),
      baseMatDark,
      0x0a0f0d,
      0.9
    );
    lowerPlinth.rotation.y = Math.PI / 8;
    lowerPlinth.position.y = -0.05;

    const upperDeck = addOutlinedMesh(
      world,
      new THREE.BoxGeometry(6.2, 0.24, 5.2),
      baseMatMid,
      0xd6ee30,
      0.32
    );
    upperDeck.position.y = 0.22;

    // Subtle glowing architectural coordinate grid on top of city deck
    const grid = new THREE.GridHelper(6.0, 14, 0xd6ee30, 0x2c5e4f);
    grid.position.y = 0.35;
    if (!Array.isArray(grid.material)) {
      grid.material.transparent = true;
      grid.material.opacity = 0.32;
    }
    world.add(grid);

    // Kaligarang river ribbon cutting diagonally across the city plate
    const river = addOutlinedMesh(
      world,
      new THREE.BoxGeometry(6.26, 0.08, 0.52),
      riverMat,
      0x0a0f0d,
      0.5
    );
    river.position.set(0, 0.33, -0.05);
    river.rotation.y = -0.18;

    // Ambient neutral background city blocks for urban depth
    const neutralMat = new THREE.MeshStandardMaterial({
      color: 0x244f42,
      roughness: 0.7,
      metalness: 0.05,
    });
    const fillerBlocks: Array<[number, number, number, number, number]> = [
      [-0.2, 0.38, 1.85, 0.55, 0.45],
      [0.35, 0.55, 1.55, 0.42, 0.42],
      [-0.45, 0.48, -1.75, 0.52, 0.44],
      [0.4, 0.36, -1.9, 0.48, 0.38],
      [-2.55, 0.34, -0.15, 0.45, 0.55],
      [2.55, 0.44, -0.1, 0.44, 0.48],
      [0.05, 0.72, 0.55, 0.46, 0.46],
    ];
    fillerBlocks.forEach(([x, h, z, w, d]) => {
      const b = addOutlinedMesh(
        world,
        new THREE.BoxGeometry(w, h, d),
        neutralMat,
        0x0a0f0d,
        0.65
      );
      b.position.set(x, 0.34 + h / 2, z);
    });

    // 2. Build the 4 Signature Civic Workflow Landmarks
    const beaconGroups: THREE.Group[] = [];
    const radarRings: THREE.Mesh[] = [];
    const floatingCores: THREE.Object3D[] = [];
    const haloRings: THREE.Mesh[] = [];

    const whiteCardMat = new THREE.MeshStandardMaterial({
      color: 0xf4f6f1,
      roughness: 0.55,
      metalness: 0.05,
    });

    CIVIC_NODES.forEach((node, idx) => {
      const group = new THREE.Group();
      group.position.set(node.pos[0], 0.34, node.pos[2]);
      world.add(group);
      beaconGroups.push(group);

      const accentMat = new THREE.MeshStandardMaterial({
        color: node.hex,
        emissive: node.hex,
        emissiveIntensity: 0.22,
        roughness: 0.38,
        metalness: 0.1,
      });

      // District pad
      const pad = addOutlinedMesh(
        group,
        new THREE.CylinderGeometry(0.95, 1.02, 0.1, 24),
        new THREE.MeshStandardMaterial({ color: 0x102620, roughness: 0.8 }),
        node.hex,
        0.65
      );
      pad.position.y = 0.05;

      // Selection halo ring
      const haloGeo = new THREE.RingGeometry(1.02, 1.18, 36);
      const haloMat = new THREE.MeshBasicMaterial({
        color: node.hex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.35,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.08;
      group.add(halo);
      haloRings.push(halo);

      if (idx === 0) {
        // Stage 01: Neighborhood Report + 400m Radar Pulse Rings + Pin Beacon
        const houseA = addOutlinedMesh(
          group,
          new THREE.BoxGeometry(0.55, 0.52, 0.52),
          whiteCardMat
        );
        houseA.position.set(-0.22, 0.36, 0.12);

        const houseB = addOutlinedMesh(
          group,
          new THREE.BoxGeometry(0.42, 0.72, 0.42),
          whiteCardMat
        );
        houseB.position.set(0.28, 0.46, -0.15);

        const pinGroup = new THREE.Group();
        pinGroup.position.set(0, 1.32, 0);
        const pinHead = addOutlinedMesh(
          pinGroup,
          new THREE.OctahedronGeometry(0.28, 0),
          accentMat
        );
        pinHead.position.y = 0.16;
        const pinStem = addOutlinedMesh(
          pinGroup,
          new THREE.ConeGeometry(0.14, 0.34, 6),
          accentMat
        );
        pinStem.rotation.x = Math.PI;
        pinStem.position.y = -0.12;
        group.add(pinGroup);
        floatingCores.push(pinGroup);

        // Two expanding 400m Haversine duplicate radar rings
        for (let r = 0; r < 2; r++) {
          const rMesh = new THREE.Mesh(
            new THREE.RingGeometry(0.32, 0.4, 32),
            new THREE.MeshBasicMaterial({
              color: 0xfde047,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.7,
            })
          );
          rMesh.rotation.x = -Math.PI / 2;
          rMesh.position.y = 0.12;
          rMesh.userData.phase = r * 0.5;
          group.add(rMesh);
          radarRings.push(rMesh);
        }
      } else if (idx === 1) {
        // Stage 02: Smart Triage Hub Tower + Levitating Icosahedron Prism
        const podium = addOutlinedMesh(
          group,
          new THREE.CylinderGeometry(0.48, 0.58, 0.62, 6),
          whiteCardMat
        );
        podium.position.y = 0.41;

        const core = addOutlinedMesh(
          group,
          new THREE.IcosahedronGeometry(0.36, 0),
          accentMat,
          0x0a0f0d,
          0.95
        );
        core.position.y = 1.28;
        group.add(core);
        floatingCores.push(core);
      } else if (idx === 2) {
        // Stage 03: Action Network Campus Rotunda + Volunteer Orbiters
        const base = addOutlinedMesh(
          group,
          new THREE.CylinderGeometry(0.54, 0.6, 0.44, 8),
          whiteCardMat
        );
        base.position.y = 0.32;

        const dome = addOutlinedMesh(
          group,
          new THREE.SphereGeometry(0.42, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2),
          accentMat
        );
        dome.position.y = 0.54;

        const orbitCluster = new THREE.Group();
        orbitCluster.position.y = 1.18;
        for (let k = 0; k < 3; k++) {
          const ang = (k / 3) * Math.PI * 2;
          const orb = addOutlinedMesh(
            orbitCluster,
            new THREE.DodecahedronGeometry(0.15, 0),
            accentMat
          );
          orb.position.set(Math.cos(ang) * 0.42, 0, Math.sin(ang) * 0.42);
        }
        group.add(orbitCluster);
        floatingCores.push(orbitCluster);
      } else {
        // Stage 04: Before / After Split Audit Monoliths + Floating Check Ring
        const beforeSlab = addOutlinedMesh(
          group,
          new THREE.BoxGeometry(0.44, 0.78, 0.24),
          new THREE.MeshStandardMaterial({ color: 0x64756d, roughness: 0.75 })
        );
        beforeSlab.position.set(-0.26, 0.49, 0);

        const afterSlab = addOutlinedMesh(
          group,
          new THREE.BoxGeometry(0.44, 1.05, 0.26),
          accentMat
        );
        afterSlab.position.set(0.26, 0.62, 0);

        const crown = addOutlinedMesh(
          group,
          new THREE.TorusGeometry(0.24, 0.065, 8, 20),
          new THREE.MeshStandardMaterial({
            color: 0xd6ee30,
            emissive: 0xd6ee30,
            emissiveIntensity: 0.3,
            roughness: 0.3,
          })
        );
        crown.position.y = 1.48;
        floatingCores.push(crown);
      }
    });

    // 3. Closed-Loop 3D Bezier Signal Arcs + Traveling Energy Pulses
    const arcPairs: Array<[number, number, number]> = [
      [0, 1, 0xd6ee30], // Report -> Triage
      [1, 2, 0x86efac], // Triage -> Volunteer Action
      [2, 3, 0x7dd3fc], // Volunteer Action -> Before/After Audit
      [3, 0, 0xfde047], // Audit -> Civic Trust Loop
    ];

    const curves: THREE.CatmullRomCurve3[] = [];
    const pulseMeshes: THREE.Mesh[] = [];

    arcPairs.forEach(([fromIdx, toIdx, colorHex], arcIdx) => {
      const a = CIVIC_NODES[fromIdx].pos;
      const b = CIVIC_NODES[toIdx].pos;
      const start = new THREE.Vector3(a[0], 1.25, a[2]);
      const end = new THREE.Vector3(b[0], 1.25, b[2]);
      const mid = start
        .clone()
        .add(end)
        .multiplyScalar(0.5)
        .add(new THREE.Vector3(0, 1.15 + (arcIdx % 2) * 0.25, 0));

      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      curves.push(curve);

      const pts = curve.getPoints(36);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineDashedMaterial({
        color: colorHex,
        dashSize: 0.18,
        gapSize: 0.12,
        transparent: true,
        opacity: 0.72,
      });
      const arcLine = new THREE.Line(lineGeo, lineMat);
      arcLine.computeLineDistances();
      world.add(arcLine);

      // Two glowing signal packets per arc
      for (let p = 0; p < 2; p++) {
        const packet = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 10, 10),
          new THREE.MeshBasicMaterial({ color: colorHex })
        );
        packet.userData = { curveIdx: arcIdx, offset: p * 0.5 };
        world.add(packet);
        pulseMeshes.push(packet);
      }
    });

    // Subtle floating atmospheric civic particles
    const particleCount = 48;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 8.5;
      pPositions[i * 3 + 1] = 0.6 + Math.random() * 3.4;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 7.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xd6ee30,
      size: 0.065,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    world.add(particles);

    // Pointer parallax & drag-to-orbit state
    const pointer = { x: 0, y: 0, dragYaw: 0, dragging: false, lastX: 0 };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointer.y = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (pointer.dragging) {
        const dx = e.clientX - pointer.lastX;
        pointer.lastX = e.clientX;
        pointer.dragYaw += dx * 0.0065;
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      pointer.dragging = true;
      pointer.lastX = e.clientX;
    };
    const onPointerUp = () => {
      pointer.dragging = false;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    // ResizeObserver for crisp responsive reflow
    let width = initW;
    let height = initH;
    const ro = new ResizeObserver(() => {
      if (!container) return;
      width = Math.max(260, container.clientWidth);
      height = Math.max(260, container.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    ro.observe(container);

    // IntersectionObserver to pause WebGL loop when scrolled completely offscreen
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((en) => en.isIntersecting);
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const lookAtCurrent = OVERVIEW_TARGET.clone();
    const desiredCam = OVERVIEW_CAM.clone();
    const desiredTarget = OVERVIEW_TARGET.clone();
    const projVec = new THREE.Vector3();

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();

      // Determine camera & focus either from continuous ScrollTrigger scrub or discrete activeStage
      const scrub = scrollProgressRef ? scrollProgressRef.current : -1;
      let stageFloat = activeStageRef.current;

      if (scrub >= 0) {
        // Map 0..1 scroll progress smoothly across stages 1 -> 2 -> 3 -> 4
        const scaled = Math.min(0.9999, Math.max(0, scrub)) * 3; // 0..3 across 4 nodes
        const idxA = Math.floor(scaled);
        const idxB = Math.min(3, idxA + 1);
        const frac = scaled - idxA;
        const smooth = frac * frac * (3 - 2 * frac);

        const nodeA = CIVIC_NODES[idxA];
        const nodeB = CIVIC_NODES[idxB];

        desiredCam.set(
          THREE.MathUtils.lerp(nodeA.camOffset[0], nodeB.camOffset[0], smooth),
          THREE.MathUtils.lerp(nodeA.camOffset[1], nodeB.camOffset[1], smooth),
          THREE.MathUtils.lerp(nodeA.camOffset[2], nodeB.camOffset[2], smooth)
        );
        desiredTarget.set(
          THREE.MathUtils.lerp(nodeA.pos[0], nodeB.pos[0], smooth) * 0.65,
          0.55,
          THREE.MathUtils.lerp(nodeA.pos[2], nodeB.pos[2], smooth) * 0.65
        );
        stageFloat = idxA + 1 + (frac > 0.5 ? 1 : 0);
      } else if (stageFloat >= 1 && stageFloat <= 4) {
        const n = CIVIC_NODES[stageFloat - 1];
        desiredCam.set(n.camOffset[0], n.camOffset[1], n.camOffset[2]);
        desiredTarget.set(n.pos[0] * 0.72, 0.55, n.pos[2] * 0.72);
      } else {
        const pull = width < 460 ? 1.24 : 1;
        desiredCam.set(OVERVIEW_CAM.x * pull, OVERVIEW_CAM.y * pull, OVERVIEW_CAM.z * pull);
        desiredTarget.copy(OVERVIEW_TARGET);
      }

      if (!reducedMotion) {
        // Gentle orbital breathing + pointer parallax
        const autoYaw = scrub >= 0 ? 0 : Math.sin(elapsed * 0.28) * 0.16;
        const targetYaw = autoYaw + pointer.dragYaw + pointer.x * 0.22;
        world.rotation.y = THREE.MathUtils.lerp(world.rotation.y, targetYaw, 0.07);
        world.rotation.x = THREE.MathUtils.lerp(world.rotation.x, pointer.y * 0.08, 0.07);

        // Animate floating cores & district selection halos
        floatingCores.forEach((core, idx) => {
          const isFocused = Math.round(stageFloat) === idx + 1;
          core.rotation.y = elapsed * (isFocused ? 1.35 : 0.65) + idx;
          core.position.y =
            (idx === 3 ? 1.48 : idx === 2 ? 1.18 : 1.3) +
            Math.sin(elapsed * 2.2 + idx * 1.4) * 0.08;
        });

        haloRings.forEach((halo, idx) => {
          const isFocused = stageFloat === 0 || Math.round(stageFloat) === idx + 1;
          const targetScale = isFocused ? 1.12 + Math.sin(elapsed * 3 + idx) * 0.06 : 0.92;
          halo.scale.lerp(new THREE.Vector3(targetScale, targetScale, 1), 0.12);
          (halo.material as THREE.MeshBasicMaterial).opacity = isFocused ? 0.78 : 0.2;
        });

        // Animate expanding 400m radar rings on Stage 01
        radarRings.forEach((ring) => {
          const p = (elapsed * 0.55 + (ring.userData.phase || 0)) % 1;
          const sc = 1 + p * 2.1;
          ring.scale.set(sc, sc, 1);
          (ring.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.75;
        });

        // Animate signal packets gliding along the 4 closed-loop 3D curves
        pulseMeshes.forEach((pkt) => {
          const curve = curves[pkt.userData.curveIdx];
          const t = (elapsed * 0.32 + pkt.userData.offset) % 1;
          curve.getPointAt(t, pkt.position);
        });

        particles.rotation.y = elapsed * 0.05;

        // Animate live Go API Semarang report pins bobbing gently on the city deck
        liveBeaconHeadsRef.current.forEach((head) => {
          const phase = head.userData.phase || 0;
          const baseY = head.userData.baseY || 0.62;
          head.rotation.y = elapsed * 1.4 + phase;
          head.position.y = baseY + Math.sin(elapsed * 2.8 + phase) * 0.06;
        });
      }

      camera.position.lerp(desiredCam, reducedMotion ? 1 : 0.065);
      lookAtCurrent.lerp(desiredTarget, reducedMotion ? 1 : 0.08);
      camera.lookAt(lookAtCurrent);

      renderer.render(scene, camera);

      // Project 3D district anchor points to crisp 2D interactive HUD pills
      CIVIC_NODES.forEach((node, idx) => {
        const btn = labelRefs.current[idx];
        if (!btn) return;
        const grp = beaconGroups[idx];
        grp.getWorldPosition(projVec);
        projVec.y += 1.55;
        projVec.project(camera);

        const sx = (projVec.x * 0.5 + 0.5) * width;
        const sy = (-projVec.y * 0.5 + 0.5) * height;
        const inFront = projVec.z < 1;
        const safeX = width < 460 ? 62 : 76;
        const inSafeFrame = sx > safeX && sx < width - safeX && sy > 52 && sy < height - 36;

        btn.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        btn.style.opacity = inFront && inSafeFrame ? "1" : "0";
        btn.style.pointerEvents = inFront && inSafeFrame ? "auto" : "none";
      });
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      livePinsGroupRef.current = null;
      liveBeaconHeadsRef.current = [];
      ro.disconnect();
      io.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (!webglReady) {
    return (
      <div
        className={`relative w-full rounded-[1.5rem] border-2 border-[#0A0F0D] bg-[#16332B] p-6 flex flex-col justify-between text-[#F3F6F2] ${className}`}
      >
        <div className="font-mono-tech text-xs text-[#D6EE30] font-bold">
          SIMULASI TOPOGRAFI SEMARANG · 4 SIMPUL AKSI
        </div>
        <div className="grid grid-cols-2 gap-3 my-auto py-4">
          {CIVIC_NODES.map((n) => (
            <button
              key={n.stage}
              type="button"
              onClick={() => onSelectStage?.(n.stage)}
              className="text-left rounded-2xl border-2 border-[#0A0F0D] bg-[#112822] p-3.5 hover:border-[#D6EE30] transition-colors"
            >
              <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold text-[#0A0F0D] ${n.badgeBg}`}>
                {n.code} · {n.sub}
              </span>
              <div className="font-display font-extrabold text-sm text-[#F3F6F2] mt-1.5">
                {n.label}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[1.6rem] border-2 border-[#0A0F0D] ${
        variant === "hero"
          ? "bg-gradient-to-b from-[#16362D]/90 via-[#102720]/95 to-[#0B1D17] shadow-[6px_6px_0px_#040D0A]"
          : "bg-gradient-to-b from-[#132F27] via-[#0E241E] to-[#081713] shadow-[6px_6px_0px_#0A0F0D]"
      } select-none cursor-grab active:cursor-grabbing ${className}`}
    >
      {/* Top-Left Live WebGL Telemetry Pill */}
      <div className="absolute top-3.5 left-3.5 z-20 pointer-events-none flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0F0D]/85 backdrop-blur-xs border border-[#D6EE30]/40 px-3 py-1 font-mono-tech text-[10px] font-bold text-[#D6EE30]">
          <span className="w-2 h-2 rounded-full bg-[#D6EE30] animate-pulse" />
          3D SEMARANG CIVIC GRID
        </span>
        <span className="hidden sm:inline-flex items-center rounded-full bg-[#0A0F0D]/85 backdrop-blur-xs border border-white/20 px-2.5 py-1 font-mono-tech text-[10px] text-[#E3ECE6]">
          Geser untuk putar · Klik simpul
        </span>
      </div>

      {/* Three.js Canvas Mount */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Projected 2D Interactive Node Pills Tracked to 3D World Coordinates */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {CIVIC_NODES.map((node, idx) => {
          const isCurrent = activeStage === node.stage;
          return (
            <button
              key={node.stage}
              ref={(el) => {
                labelRefs.current[idx] = el;
              }}
              type="button"
              onClick={() =>
                onSelectStage?.(variant === "hero" && isCurrent ? 0 : node.stage)
              }
              style={{ left: 0, top: 0, opacity: 0 }}
              className={`absolute inline-flex items-center gap-1.5 rounded-full border-2 border-[#0A0F0D] px-2.5 py-1 text-[11px] font-extrabold whitespace-nowrap transition-colors shadow-[2px_2px_0px_#0A0F0D] ${
                isCurrent
                  ? "bg-[#D6EE30] text-[#0A0F0D] scale-105"
                  : "bg-white/95 text-[#0A0F0D] hover:bg-[#D6EE30]"
              }`}
            >
              <span
                className={`font-mono-tech rounded-full px-1.5 py-0.2 text-[10px] font-extrabold border border-[#0A0F0D] ${node.badgeBg}`}
              >
                {node.code}
              </span>
              <span className="hidden sm:inline">{node.label}</span>
              <span className="sm:hidden">{node.sub}</span>
              {liveMetrics && (
                <span className="hidden sm:inline font-mono-tech text-[10px] rounded-full bg-[#112822] text-[#D6EE30] px-1.5 py-0.2">
                  {node.stage === 1
                    ? `${liveMetrics.totalReports} isu`
                    : node.stage === 2
                    ? `${liveMetrics.verifiedReports} verif`
                    : node.stage === 3
                    ? `${liveMetrics.volunteerHours}j`
                    : `${liveMetrics.resolvedReports} tuntas`}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom-Right Semarang Geospatial Coordinate Readout */}
      <div className="absolute bottom-3 right-3.5 z-20 pointer-events-none hidden sm:flex items-center gap-2 rounded-full bg-[#0A0F0D]/85 backdrop-blur-xs border border-white/15 px-3 py-1 font-mono-tech text-[10px] text-[#B4C7BE]">
        <span>6.9932°S · 110.4203°E</span>
        <span className="text-[#D6EE30] font-bold">
          {liveReports.length > 0 ? `LIVE API · ${liveReports.length} PIN 3D` : "4 SIMPUL AKTIF"}
        </span>
      </div>
    </div>
  );
}
