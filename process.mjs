export function fresh(tank=5000){return {tank,vol:Array(6).fill(0),checked:Array(6).fill(false),capped:Array(6).fill(false),index:0,phase:"fill",elapsed:0,flow:0,done:false,fault:""}}

export function tick(s,dt,present,target,rate){
 if(s.done||s.fault||dt<=0)return;
 const i=s.index%6; s.flow=0;
 const next=(phase)=>{s.phase=phase;s.elapsed=0};
 if(s.phase==="fill"){
  if(s.index>=6||!present[i]||s.vol[i]>=target){next("weigh");return}
  if(s.tank<=0){s.fault="Tank empty — pump inhibited";return}
  const q=Math.min(rate*dt,target-s.vol[i],s.tank);s.vol[i]+=q;s.tank-=q;s.flow=q/dt;
  if(s.vol[i]>=target-1e-8){s.vol[i]=target;next("weigh")}
  else if(s.tank<=1e-8){s.tank=0;s.fault="Tank empty — pump inhibited";s.flow=0}
 }else if(s.phase==="weigh"){
  s.elapsed+=dt;if(s.elapsed>=0.7){if(s.index>=1&&s.index<=6){const j=s.index-1;s.checked[j]=present[j]&&Math.abs(s.vol[j]-target)<=2}next("cap")}
 }else if(s.phase==="cap"){
  s.elapsed+=dt;if(s.elapsed>=0.8){if(s.index>=2&&s.index<=7){const j=s.index-2;s.capped[j]=present[j]&&s.checked[j]}if(s.index===7){s.done=true;next("complete")}else next("index")}
 }else if(s.phase==="index"){
  s.elapsed+=dt;if(s.elapsed>=1.2){s.index++;next("fill")}
 }
}

export function angle(s){return (s.index+(s.phase==="index"?Math.min(1,s.elapsed/1.2):0))*Math.PI/3}


/**
 * First-pass mechanical sizing helper for the educational filling-machine twin.
 * Values are estimates: verify measured friction, inertia, belt geometry and
 * the selected motor's torque-speed curve before building a real machine.
 */
export function calculateMechanicalDesign(input = {}) {
  const num = (value, fallback) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  };
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const mode = input.mode === "linear" ? "linear" : "rotary";
  const heightMm = Math.max(1, num(input.containerHeightMm, 115));
  const topDiameterMm = Math.max(1, num(input.topDiameterMm, 66));
  const bottomDiameterMm = Math.max(1, num(input.bottomDiameterMm, topDiameterMm));
  const maxDiameterMm = Math.max(topDiameterMm, bottomDiameterMm);
  const gapMm = Math.max(0, num(input.gapMm, 10));
  const pitchMm = maxDiameterMm + gapMm;
  const tareMassG = Math.max(0, num(input.tareMassG, 15));
  const fillVolumeMl = Math.max(0, num(input.fillVolumeMl, 330));
  const fluidDensityGml = Math.max(0.1, num(input.fluidDensityGml, 1));
  const containerMassKg = (tareMassG + fillVolumeMl * fluidDensityGml) / 1000;
  const nozzleClearanceMm = Math.max(0, num(input.nozzleClearanceMm, 15));
  const nozzleHeightMm = heightMm + nozzleClearanceMm;

  const centerDistanceMm = Math.max(1, num(input.centerDistanceMm, 100));
  const drivePulleyDiameterMm = Math.max(1, num(input.drivePulleyDiameterMm, 16));
  const drivenPulleyDiameterMm = Math.max(1, num(input.drivenPulleyDiameterMm, 40));
  const ratio = drivenPulleyDiameterMm / drivePulleyDiameterMm;
  const beltLengthMm =
    2 * centerDistanceMm +
    (Math.PI / 2) * (drivePulleyDiameterMm + drivenPulleyDiameterMm) +
    ((drivenPulleyDiameterMm - drivePulleyDiameterMm) ** 2) / (4 * centerDistanceMm);
  const beltWidthMm = maxDiameterMm + 2 * Math.max(0, num(input.sideClearanceMm, 20));
  const stepsPerRev = Math.max(1, num(input.stepsPerRev, 200));
  const microsteps = Math.max(1, num(input.microsteps, 16));
  const efficiency = clamp(num(input.driveEfficiency, 0.9), 0.1, 1);
  const safetyFactor = Math.max(1, num(input.safetyFactor, 2));
  const motorStepsPerRev = stepsPerRev * microsteps;

  let results;
  if (mode === "rotary") {
    const positions = clamp(Math.round(num(input.positions, 6)), 2, 24);
    const tableMassKg = Math.max(0, num(input.tableMassKg, 3));
    const frictionTorqueNm = Math.max(0, num(input.frictionTorqueNm, 0.15));
    const indexTimeS = Math.max(0.1, num(input.indexTimeS, 1));
    const edgeMarginMm = Math.max(0, num(input.edgeMarginMm, 20));
    const centerRadiusMm = pitchMm / (2 * Math.sin(Math.PI / positions));
    const tableRadiusMm = centerRadiusMm + maxDiameterMm / 2 + edgeMarginMm;
    const tableDiameterMm = 2 * tableRadiusMm;
    const tableRadiusM = tableRadiusMm / 1000;
    const centerRadiusM = centerRadiusMm / 1000;
    const inertiaTable = 0.5 * tableMassKg * tableRadiusM ** 2;
    const inertiaContainers = positions * containerMassKg * centerRadiusM ** 2;
    const inertiaTotal = inertiaTable + inertiaContainers;
    const indexAngleRad = (2 * Math.PI) / positions;
    const angularAcceleration = (4 * indexAngleRad) / (indexTimeS ** 2);
    const outputTorqueNm = inertiaTotal * angularAcceleration + frictionTorqueNm;
    const motorTorqueRawNm = outputTorqueNm / (ratio * efficiency);
    const motorTorqueDesignNm = motorTorqueRawNm * safetyFactor;
    const pulsesExact = (motorStepsPerRev * ratio) / positions;
    const pulsesRounded = Math.round(pulsesExact);
    const actualIndexAngleDeg = (pulsesRounded / (motorStepsPerRev * ratio)) * 360;
    const peakOutputRadS = (2 * indexAngleRad) / indexTimeS;
    const outputRpm = peakOutputRadS * 60 / (2 * Math.PI);
    const motorRpm = outputRpm * ratio;
    results = {
      mode, positions, indexAngleDeg: 360 / positions, actualIndexAngleDeg,
      pulsesExact, pulsesRounded, travelPerIndexMm: centerRadiusMm * indexAngleRad,
      centerRadiusMm, tableDiameterMm, inertiaTotalKgM2: inertiaTotal,
      outputTorqueNm, motorTorqueRawNm, motorTorqueDesignNm,
      motorRpm, outputRpm, indexTimeS, angularAcceleration,
      containersOnMachine: positions, totalContainerLoadKg: positions * containerMassKg
    };
  } else {
    const containersOnLine = Math.max(1, Math.round(num(input.containersOnLine, 6)));
    const beltMassKg = Math.max(0, num(input.beltMassKg, 1));
    const resistanceCoeff = clamp(num(input.resistanceCoeff, 0.05), 0, 1);
    const slopeDeg = clamp(num(input.slopeDeg, 0), -30, 30);
    const beltSpeedMps = Math.max(0.001, num(input.beltSpeedMps, 0.1));
    const accelerationTimeS = Math.max(0.05, num(input.accelerationTimeS, 0.5));
    const massKg = containersOnLine * containerMassKg + beltMassKg;
    const slopeRad = slopeDeg * Math.PI / 180;
    const accelerationMps2 = beltSpeedMps / accelerationTimeS;
    const forceN = massKg * (
      resistanceCoeff * 9.80665 * Math.cos(slopeRad) +
      9.80665 * Math.sin(slopeRad) +
      accelerationMps2
    );
    const driveRadiusM = drivePulleyDiameterMm / 2000;
    const outputTorqueNm = Math.abs(forceN) * driveRadiusM;
    const motorTorqueRawNm = outputTorqueNm / (ratio * efficiency);
    const motorTorqueDesignNm = motorTorqueRawNm * safetyFactor;
    const pitchM = pitchMm / 1000;
    const driveCircumferenceM = Math.PI * drivePulleyDiameterMm / 1000;
    const pulsesExact = (pitchM / driveCircumferenceM) * motorStepsPerRev * ratio;
    const pulsesRounded = Math.round(pulsesExact);
    const travelPerPulseMm = (driveCircumferenceM * 1000) / (motorStepsPerRev * ratio);
    const motorRpm = (beltSpeedMps / driveCircumferenceM) * 60 * ratio;
    results = {
      mode, containersOnLine, indexAngleDeg: null, pulsesExact, pulsesRounded,
      travelPerIndexMm: pitchMm, travelPerPulseMm, massKg, forceN,
      accelerationMps2, outputTorqueNm, motorTorqueRawNm, motorTorqueDesignNm,
      motorRpm, outputRpm: motorRpm / ratio, beltSpeedMps, slopeDeg,
      totalContainerLoadKg: containersOnLine * containerMassKg
    };
  }

  const motorRecommendation = results.motorTorqueDesignNm <= 0.30
    ? "محرك خطوي NEMA 17 بعزم تثبيت اسمي لا يقل عن 0.45 N·m"
    : results.motorTorqueDesignNm <= 0.80
      ? "محرك خطوي NEMA 23 بعزم تثبيت اسمي يقارب 1.2 N·m أو أعلى"
      : "محرك خطوي مغلق الحلقة NEMA 23/34 أو محرك أكبر بعد مراجعة منحنى العزم والسرعة";
  const driverRecommendation = results.motorTorqueDesignNm <= 0.30
    ? "DRV8825 أو A4988 فقط إذا كان تيار الملف ضمن حد الدرايفر مع تبريد مناسب"
    : "درايفر فئة TB6600/DM542 بتيار يطابق تيار ملفات المحرك";

  const warnings = [
    "طول السير قيمة هندسية تقريبية لسير مفتوح؛ اترك مجالًا للشدّ والضبط واختر طولًا قياسيًا بعد قياس المسافة الفعلية.",
    "العزم تقديري. يجب مقارنة العزم المطلوب بمنحنى المحرك عند سرعة التشغيل، لا بعزم التثبيت وحده.",
    "طول الأسلاك الكهربائية لا تحدده العبوة؛ قِسه على مسار التمديد الفعلي مع احتياط للحركة والحماية."
  ];
  if (centerDistanceMm <= (drivePulleyDiameterMm + drivenPulleyDiameterMm) / 2) {
    warnings.push("المسافة بين مركزي البكرتين قصيرة جدًا بالنسبة إلى قطريهما؛ عدّلها قبل اعتماد طول السير.");
  }
  if (Math.abs(topDiameterMm - bottomDiameterMm) > 8) {
    warnings.push("العبوة مخروطية/متدرجة؛ تحتاج حوامل أو أدلة جانبية مناسبة، ولا يكفي عرض السير وحده لمنع الانقلاب.");
  }
  if (mode === "rotary") {
    warnings.push("حساب المنصة يفترض توزيع العبوات بالتساوي واعتبارها كتلًا نقطية؛ اختبر الاتزان والخلوص الفعليين قبل التصنيع.");
  } else if (results.forceN < 0) {
    warnings.push("الميل الهابط يجعل الحمل يساعد الحركة؛ يلزم التحقق من الكبح والتحكم بالسرعة.");
  }

  return {
    ...results,
    heightMm, topDiameterMm, bottomDiameterMm, maxDiameterMm, pitchMm,
    containerMassKg, nozzleHeightMm, beltLengthMm, beltWidthMm,
    pulleyRatio: ratio, efficiency, safetyFactor,
    motorRecommendation, driverRecommendation, warnings
  };
}
