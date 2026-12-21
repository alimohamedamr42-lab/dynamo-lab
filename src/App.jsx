import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { createDynamoRig, createDynamoBoardTexture, DYNAMO_QUESTIONS } from './dynamo.js';

export default function App() {
  const mountRef = useRef(null);
  const [dynamoFreq, setDynamoFreq] = useState(1.2);
  const [dynamoTurns, setDynamoTurns] = useState(100);
  const [dynamoRectified, setDynamoRectified] = useState(false);
  const [dynamoPaused, setDynamoPaused] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);

  const simRef = useRef({
    dynamoFreq: 1.2,
    dynamoTurns: 100,
    dynamoRectified: false,
    dynamoPaused: false,
    dynamoAngle: 0,
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1c1917');
    scene.fog = new THREE.Fog('#1c1917', 16, 36);

    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    const spherical = { radius: 8.6, phi: 1.12, theta: 0.18 };
    const target = new THREE.Vector3(0, 1.85, -0.4);

    const updateCam = () => {
      const sinPhi = Math.sin(spherical.phi);
      camera.position.set(
        target.x + spherical.radius * sinPhi * Math.sin(spherical.theta),
        target.y + spherical.radius * Math.cos(spherical.phi),
        target.z + spherical.radius * sinPhi * Math.cos(spherical.theta)
      );
      camera.lookAt(target);
    };
    updateCam();

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight('#fff8eb', 0.75));
    scene.add(new THREE.HemisphereLight('#fffdf7', '#78716c', 0.7));
    const dirLight = new THREE.DirectionalLight('#fff5e4', 1.4);
    dirLight.position.set(5, 9, 6);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Lab room floor & back wall
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(32, 32),
      new THREE.MeshStandardMaterial({ color: '#292524', roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(32, 14),
      new THREE.MeshStandardMaterial({ color: '#44403c', roughness: 0.9 })
    );
    backWall.position.set(0, 7, -6.5);
    scene.add(backWall);

    // Lab Bench Table
    const benchTop = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.24, 3.8),
      new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.65 })
    );
    benchTop.position.set(0, 0.78, 0.3);
    benchTop.receiveShadow = true;
    benchTop.castShadow = true;
    scene.add(benchTop);

    // Wall Chalkboard
    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 5.1, 0.14),
      new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.6 })
    );
    boardFrame.position.set(0, 3.85, -6.35);
    scene.add(boardFrame);

    const boardMat = new THREE.MeshBasicMaterial({ color: '#0f2922' });
    const boardScreen = new THREE.Mesh(new THREE.PlaneGeometry(10.25, 4.8), boardMat);
    boardScreen.position.set(0, 3.85, -6.27);
    scene.add(boardScreen);

    const dynamoRig = createDynamoRig(scene);

    // Touch & Mouse Orbit Controls
    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    const onDown = (e) => {
      dragging = true;
      const p = e.touches ? e.touches[0] : e;
      prevX = p.clientX;
      prevY = p.clientY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const p = e.touches ? e.touches[0] : e;
      spherical.theta -= (p.clientX - prevX) * 0.006;
      spherical.phi = Math.max(0.35, Math.min(1.48, spherical.phi - (p.clientY - prevY) * 0.006));
      prevX = p.clientX;
      prevY = p.clientY;
      updateCam();
    };
    const onUp = () => { dragging = false; };
    const onWheel = (e) => {
      spherical.radius = Math.max(4.5, Math.min(15, spherical.radius + e.deltaY * 0.005));
      updateCam();
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    dom.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    dom.addEventListener('wheel', onWheel, { passive: true });
    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let lastTime = performance.now();
    let lastBoardMs = 0;
    let animId = 0;

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const dSnap = dynamoRig.update(dt, simRef.current);
      if (now - lastBoardMs >= 90) {
        lastBoardMs = now;
        const tex = createDynamoBoardTexture(dSnap);
        if (boardMat.map) boardMat.map.dispose();
        boardMat.map = tex;
        boardMat.color.set('#ffffff');
        boardMat.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  const currentQ = DYNAMO_QUESTIONS[qIndex];

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', userSelect: 'none' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {/* Top Header */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: 12,
          right: 12,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            pointerEvents: 'auto',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(52, 211, 153, 0.45)',
            borderRadius: 14,
            padding: '8px 14px',
            color: '#fff',
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 15, color: '#6ee7b7' }}>
            معمل المولد الكهربائي (الدينامو) 3D
          </div>
          <div style={{ fontSize: 11, color: '#cbd5e1' }}>تصميم عمرو علي — منهج الفيزياء 3 ثانوي</div>
        </div>

        <button
          type="button"
          onClick={() => { setSelectedOpt(null); setShowQuiz(true); }}
          style={{
            pointerEvents: 'auto',
            background: '#b45309',
            color: '#fff',
            border: '1px solid #fcd34d',
            borderRadius: 12,
            padding: '10px 16px',
            fontWeight: 800,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          أسئلة قبل التنفيذ ({DYNAMO_QUESTIONS.length})
        </button>
      </div>
      {/* Bottom Controls */}
      <div
        style={{
          position: 'absolute',
          bottom: 14,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '94%',
          maxWidth: 960,
          background: 'rgba(2, 6, 23, 0.88)',
          border: '1px solid rgba(52, 211, 153, 0.35)',
          borderRadius: 18,
          padding: 12,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 10,
          color: '#fff',
        }}
      >
        <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: '#6ee7b7', marginBottom: 6 }}>
            <span>تردد الدوران (f)</span>
            <span>{dynamoFreq.toFixed(1)} Hz</span>
          </div>
          <input
            type="range"
            min="0.4"
            max="3.0"
            step="0.2"
            value={dynamoFreq}
            onChange={(e) => {
              const v = Number(e.target.value);
              setDynamoFreq(v);
              simRef.current.dynamoFreq = v;
            }}
            style={{ width: '100%', cursor: 'pointer' }}
          />
        </div>

        <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: '#fcd34d', marginBottom: 6 }}>
            <span>عدد لفات الملف (N)</span>
            <span>{dynamoTurns} لفة</span>
          </div>
          <input
            type="range"
            min="50"
            max="300"
            step="10"
            value={dynamoTurns}
            onChange={(e) => {
              const v = Number(e.target.value);
              setDynamoTurns(v);
              simRef.current.dynamoTurns = v;
            }}
            style={{ width: '100%', cursor: 'pointer' }}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            const next = !dynamoRectified;
            setDynamoRectified(next);
            simRef.current.dynamoRectified = next;
          }}
          style={{
            background: dynamoRectified ? '#b45309' : '#0369a1',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.35)',
            borderRadius: 12,
            padding: 10,
            fontWeight: 800,
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          {dynamoRectified ? 'المبدّل: أسطوانة مشقوقة (موحد الاتجاه)' : 'المبدّل: حلقتان منزلقان (تيار متردد)'}
        </button>

        <button
          type="button"
          onClick={() => {
            const next = !dynamoPaused;
            setDynamoPaused(next);
            simRef.current.dynamoPaused = next;
          }}
          style={{
            background: '#1e293b',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.25)',
            borderRadius: 12,
            padding: 10,
            fontWeight: 800,
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          {dynamoPaused ? '▶️ استئناف دوران الملف' : '⏸️ إيقاف لحظي لفحص الزاوية'}
        </button>
      </div>

      {/* Predict Questions Modal */}
      {showQuiz && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 50,
          }}
        >
          <div
            style={{
              background: '#0f172a',
              border: '1px solid #34d399',
              borderRadius: 18,
              padding: 20,
              maxWidth: 540,
              width: '100%',
              color: '#fff',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ color: '#fcd34d', fontWeight: 800 }}>{currentQ.title}</span>
              <button
                type="button"
                onClick={() => setShowQuiz(false)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: 18, cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 14 }}>{currentQ.question}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {currentQ.options.map((opt, idx) => {
                const isPicked = selectedOpt === idx;
                const isRight = idx === currentQ.correctIndex;
                let bg = 'rgba(255,255,255,0.08)';
                if (selectedOpt !== null) {
                  if (isRight) bg = '#065f46';
                  else if (isPicked) bg = '#991b1b';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedOpt(idx)}
                    style={{
                      textAlign: 'right',
                      background: bg,
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: 10,
                      padding: '10px 12px',
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {selectedOpt !== null && (
              <div style={{ marginTop: 12, padding: 10, borderRadius: 10, background: 'rgba(16,185,129,0.15)', fontSize: 13, color: '#a7f3d0' }}>
                {selectedOpt === currentQ.correctIndex ? currentQ.explanation : currentQ.hint}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
              <button
                type="button"
                onClick={() => {
                  setSelectedOpt(null);
                  setQIndex((prev) => (prev + 1) % DYNAMO_QUESTIONS.length);
                }}
                style={{ background: '#047857', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 14px', fontWeight: 700, cursor: 'pointer' }}
              >
                السؤال التالي
              </button>
              <button
                type="button"
                onClick={() => setShowQuiz(false)}
                style={{ background: '#334155', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 14px', fontWeight: 700, cursor: 'pointer' }}
              >
                العودة للمعمل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
