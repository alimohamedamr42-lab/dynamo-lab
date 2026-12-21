import * as THREE from 'three';

export const DYNAMO_QUESTIONS = [
  {
    id: 'dynamo-parallel',
    title: 'توقع قبل التجربة — وضع الملف',
    question:
      'عندما يدور ملف الدينامو ويمر بالوضع الموازي لخطوط الفيض المغناطيسي، فإن القوة الدافعة الكهربية المستحثة اللحظية (EMF) تكون:',
    options: [
      'صفر لأن الفيض المغناطيسي الذي يخترق الملف يكون نهاية عظمى',
      'نهاية عظمى لأن معدل قطع خطوط الفيض المغناطيسي يكون أكبر ما يمكن',
      'نصف القيمة العظمى دائماً عند هذا الوضع',
    ],
    correctIndex: 1,
    explanation:
      'إجابة صحيحة! في الوضع الموازي يكون الفيض Φm = 0 لكن معدل التغير (ΔΦm/Δt) ومركبة السرعة العمودية على المجال أكبر ما يمكن، فتتولد EMF عظمى.',
    hint: 'اختبر ذلك في التجربة: شغّل الدينامو ولاحظ لحظة وصول المؤشر لأقصى انحراف عندما يصبح الملف موازياً لخطوط المجال بين N و S.',
  },
  {
    id: 'dynamo-commutator',
    title: 'توقع قبل التجربة — المقوّم المعدني',
    question:
      'عند استبدال الحلقتين المعدنيتين في الدينامو بأسطوانة معدنية مشقوقة إلى نصفين معزولين (مقوّم معدني)، فإن التيار المار في الدائرة الخارجية يصبح:',
    options: [
      'تياراً مستمراً ثابت الشدة والاتجاه تماماً كالبطارية',
      'تياراً موحد الاتجاه متغير الشدة (نبضي)',
      'تياراً متردداً يعكس اتجاهه كل نصف دورة',
    ],
    correctIndex: 1,
    explanation:
      'أحسنت! نصفا الأسطوانة يتبادلان ملامسة الفرشتين كل نصف دورة في اللحظة التي ينعكس فيها التيار داخل الملف، فيظل التيار في الدائرة الخارجية موحد الاتجاه متغير الشدة.',
    hint: 'جرب الضغط على زر التبديل إلى (أسطوانة مشقوقة) في لوحة الدينامو ولاحظ منحنى السبورة وحركة مؤشر الجلفانومتر في اتجاه واحد فقط.',
  },
  {
    id: 'dynamo-effective',
    title: 'توقع قبل التجربة — القيمة الفعالة',
    question:
      'إذا كانت القيمة العظمى للقوة الدافعة الكهربية المتولدة في دينامو تيار متردد تساوي 100 V، فإن القيمة الفعالة (EMF eff) تساوي تقريباً:',
    options: ['50 V', '70.7 V', '141.4 V'],
    correctIndex: 1,
    explanation:
      'ممتاز! القيمة الفعالة للتيار المتردد الجيبي تساوي EMF_eff = EMF_max × sin(45°) = 100 × 0.707 = 70.7 V.',
    hint: 'راقب قيمة EMF الفعالة المعروضة على سبورة المعمل وقارنها بالقيمة العظمى عند تغيير التردد أو عدد اللفات.',
  },
];

export function createDynamoRig(scene) {
  const root = new THREE.Group();
  root.position.set(0, 0.9, 0.3);
  scene.add(root);

  const labelTexture = (text, bg, fg = '#ffffff') => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 244, 116);
    ctx.fillStyle = fg;
    ctx.font = 'bold 76px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 66);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const basePlate = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.18, 2.5),
    new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.65, metalness: 0.08 })
  );
  basePlate.position.set(0, 0.09, 0);
  basePlate.receiveShadow = true;
  basePlate.castShadow = true;
  root.add(basePlate);

  const northPole = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.35, 1.45),
    new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.35, metalness: 0.35 })
  );
  northPole.position.set(-1.65, 1.05, 0);
  northPole.castShadow = true;
  root.add(northPole);

  const northBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.35),
    new THREE.MeshBasicMaterial({ map: labelTexture('N', '#991b1b') })
  );
  northBadge.position.set(-1.65, 1.05, 0.735);
  root.add(northBadge);

  const southPole = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.35, 1.45),
    new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.35, metalness: 0.35 })
  );
  southPole.position.set(1.65, 1.05, 0);
  southPole.castShadow = true;
  root.add(southPole);

  const southBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.35),
    new THREE.MeshBasicMaterial({ map: labelTexture('S', '#1e40af') })
  );
  southBadge.position.set(1.65, 1.05, 0.735);
  root.add(southBadge);

  const fieldArrows = [];
  const fieldMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.5 });
  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col++) {
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.5, 8), fieldMat);
      line.rotation.z = Math.PI / 2;
      line.position.set(0, 1.05 + row * 0.36, col * 0.42);
      root.add(line);

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.13, 10), fieldMat);
      cone.rotation.z = -Math.PI / 2;
      cone.position.set(0, 1.05 + row * 0.36, col * 0.42);
      root.add(cone);
      fieldArrows.push({ cone, offset: (row + col + 2) * 0.25 });
    }
  }
  const rotorPivot = new THREE.Group();
  rotorPivot.position.set(0, 1.05, 0);
  root.add(rotorPivot);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 2.85, 18),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 })
  );
  shaft.rotation.x = Math.PI / 2;
  rotorPivot.add(shaft);

  const copperMat = new THREE.MeshStandardMaterial({
    color: '#f97316',
    emissive: '#9a3412',
    emissiveIntensity: 0.25,
    metalness: 0.75,
    roughness: 0.25,
  });

  const coilW = 1.75;
  const coilL = 1.25;
  const wireR = 0.045;

  const sideA = new THREE.Mesh(new THREE.CylinderGeometry(wireR, wireR, coilL, 14), copperMat);
  sideA.rotation.x = Math.PI / 2;
  sideA.position.set(-coilW / 2, 0, 0);
  rotorPivot.add(sideA);

  const sideB = new THREE.Mesh(new THREE.CylinderGeometry(wireR, wireR, coilL, 14), copperMat);
  sideB.rotation.x = Math.PI / 2;
  sideB.position.set(coilW / 2, 0, 0);
  rotorPivot.add(sideB);

  const backBar = new THREE.Mesh(new THREE.CylinderGeometry(wireR, wireR, coilW, 14), copperMat);
  backBar.rotation.z = Math.PI / 2;
  backBar.position.set(0, 0, -coilL / 2);
  rotorPivot.add(backBar);

  const frontLeftBar = new THREE.Mesh(new THREE.CylinderGeometry(wireR, wireR, coilW * 0.42, 14), copperMat);
  frontLeftBar.rotation.z = Math.PI / 2;
  frontLeftBar.position.set(-coilW * 0.29, 0, coilL / 2);
  rotorPivot.add(frontLeftBar);

  const frontRightBar = new THREE.Mesh(new THREE.CylinderGeometry(wireR, wireR, coilW * 0.42, 14), copperMat);
  frontRightBar.rotation.z = Math.PI / 2;
  frontRightBar.position.set(coilW * 0.29, 0, coilL / 2);
  rotorPivot.add(frontRightBar);

  const currentArrowMat = new THREE.MeshBasicMaterial({ color: '#fde047' });
  const arrowA = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.24, 12), currentArrowMat);
  arrowA.position.set(-coilW / 2, 0.14, 0);
  rotorPivot.add(arrowA);

  const arrowB = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.24, 12), currentArrowMat);
  arrowB.position.set(coilW / 2, 0.14, 0);
  rotorPivot.add(arrowB);

  const slipRingsGroup = new THREE.Group();
  const ringMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.85, roughness: 0.22 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 14, 32), ringMat);
  ring1.position.set(0, 0, 0.88);
  slipRingsGroup.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 14, 32), ringMat);
  ring2.position.set(0, 0, 1.12);
  slipRingsGroup.add(ring2);
  rotorPivot.add(slipRingsGroup);

  const splitRingGroup = new THREE.Group();
  splitRingGroup.visible = false;
  const halfCyl1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.26, 24, 1, true, 0.18, Math.PI - 0.36),
    new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.85, roughness: 0.2, side: THREE.DoubleSide })
  );
  halfCyl1.rotation.x = Math.PI / 2;
  halfCyl1.position.set(0, 0, 1.0);
  splitRingGroup.add(halfCyl1);

  const halfCyl2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.26, 24, 1, true, Math.PI + 0.18, Math.PI - 0.36),
    new THREE.MeshStandardMaterial({ color: '#fde047', metalness: 0.85, roughness: 0.2, side: THREE.DoubleSide })
  );
  halfCyl2.rotation.x = Math.PI / 2;
  halfCyl2.position.set(0, 0, 1.0);
  splitRingGroup.add(halfCyl2);
  rotorPivot.add(splitRingGroup);

  const brushMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.55, metalness: 0.3 });
  const leftBrush = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.18), brushMat);
  leftBrush.position.set(-0.22, 1.05, 1.0);
  root.add(leftBrush);

  const rightBrush = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.18), brushMat);
  rightBrush.position.set(0.22, 1.05, 1.0);
  root.add(rightBrush);

  const bulbSocket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.2, 16),
    new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.7, roughness: 0.3 })
  );
  bulbSocket.position.set(1.75, 0.25, 0.92);
  root.add(bulbSocket);

  const bulbGlassMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#facc15',
    emissiveIntensity: 0.1,
    transparent: true,
    opacity: 0.88,
    roughness: 0.15,
  });
  const bulbGlass = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), bulbGlassMat);
  bulbGlass.position.set(1.75, 0.48, 0.92);
  root.add(bulbGlass);

  const meterBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.72, 0.32),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4, metalness: 0.3 })
  );
  meterBody.position.set(-1.75, 0.52, 0.92);
  root.add(meterBody);

  const dialFace = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.46), new THREE.MeshBasicMaterial({ color: '#f8fafc' }));
  dialFace.position.set(-1.75, 0.56, 1.085);
  root.add(dialFace);

  const dynamoNeedlePivot = new THREE.Group();
  dynamoNeedlePivot.position.set(-1.75, 0.39, 1.095);
  const needleBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.34, 0.015),
    new THREE.MeshBasicMaterial({ color: '#ef4444' })
  );
  needleBar.position.y = 0.15;
  dynamoNeedlePivot.add(needleBar);
  root.add(dynamoNeedlePivot);
