import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { playClickFx, playSuccessFx } from '../core/soundFx.js';

export const INTRO_STORY_SESSION_KEY = 'cyber_lab_intro_story_seen_v3';

export function hasSeenIntroStory() {
  try {
    return window.sessionStorage.getItem(INTRO_STORY_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroStorySeen() {
  try {
    window.sessionStorage.setItem(INTRO_STORY_SESSION_KEY, '1');
  } catch {}
}

function createPauseSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('rect', { x: 6, y: 5, width: 4, height: 14, rx: 1, fill: 'currentColor' }),
    svgEl('rect', { x: 14, y: 5, width: 4, height: 14, rx: 1, fill: 'currentColor' })
  );
}

const STORY_COPY = {
  ar: {
    skip: 'تخطي المشهد',
    replay: 'إعادة المشهد',
    pause: 'إيقاف مؤقت',
    resume: 'تشغيل',
    pulseBtn: '⚡ نبضة درع تفاعلية',
    attacker: 'المهاجم',
    firewallOpen: 'بوابة بها ثغرة 🔓',
    firewallSafe: 'بوابة محصّنة 🔒',
    defender: 'خبير الأمن',
    server: 'المطوّر والخادم',
    blocked: 'تم الصد 403 ✓',
    bubbles: {
      atkProbe: 'لقيت ثغرة مفتوحة!',
      atkBreach: 'اسحب البيانات الآن!',
      atkShock: 'مستحيل! كل هجماتي اتكسرت!',
      devCalm: 'الباسورد صعبة.. إحنا أمان!',
      devPanic: 'الحق! البيانات بتتسحب!!',
      devHappy: 'عاش! النظام اتأمّن 100%!',
      defScan: 'كشفت الثغرة!',
      defPatch: 'باقفل البوابة بالترقيع...',
      defShield: 'الدرع جاهز! 🛡️'
    },
    stages: [
      {
        label: '01 / 04 · ثغرة منسية',
        accent: '#f59e0b',
        dialogue: [
          { who: 'المطوّر', tone: 'dev', text: 'الموقع شغال بسرعة وكلمة سر السيرفر قوية.. كده إحنا في الأمان؟' },
          { who: 'خبير الأمن', tone: 'sec', text: 'استنى! إنت قفلت السيرفر، بس سايب ثغرة في بوابة الدخول.. والمهاجم بره رصدها خلاص!' }
        ]
      },
      {
        label: '02 / 04 · لحظة الاختراق',
        accent: '#ef4444',
        dialogue: [
          { who: 'المطوّر', tone: 'dev', text: 'إيه ده؟! البيانات بتتسحب من الخادم دلوقتي إزاي وأنا عامل كلمة سر صعبة؟!' },
          { who: 'خبير الأمن', tone: 'sec', text: 'المهاجم ما كسرش كلمة السر.. هو دخل من الثغرة المفتوحة في الكود والبوابة!' }
        ]
      },
      {
        label: '03 / 04 · تدخل الأمن السيبراني',
        accent: '#10b981',
        dialogue: [
          { who: 'خبير الأمن', tone: 'sec', text: 'دوري هنا: أوقف التسريب، أرقع الثغرة في البوابة، وأرفع درع الحماية!' },
          { who: 'المطوّر', tone: 'dev', text: 'يعني لو هاجم تاني دلوقتي؟' },
          { who: 'خبير الأمن', tone: 'sec', text: 'اتفرّج — كل هجماته بتتكسر على الدرع قبل ما تلمس ملف واحد!' }
        ]
      },
      {
        label: '04 / 04 · نظام محمي 100%',
        accent: '#22d3ee',
        dialogue: []
      }
    ],
    finalBadge: 'مرحبًا بك في CYBER LAB · بيئة تدريب آمنة 100%',
    finalTitle: 'كل ثغرة ليها حل.. وكل هجوم ليه درع!',
    finalDesc: 'الأمن السيبراني هو خط الدفاع عن عالمنا الرقمي — وفي CYBER LAB هتتعلّم وتطبّق بإيدك خطوة بخطوة:',
    mergedSteps: [
      { num: '01', color: '#10e88a', title: 'تعلّم بالتدريج', desc: 'مستوى التأسيس + 15 وحدة' },
      { num: '02', color: '#22d3ee', title: 'افهم الثغرات', desc: 'شروحات عملية وأدوات فحص' },
      { num: '03', color: '#ffb800', title: 'طبّق بنفسك', desc: 'طرفية آمنة وتحديات CTF' }
    ],
    finalCta: 'ابدأ رحلتك الآن',
    practiceCta: 'الميدان التطبيقي'
  },
  en: {
    skip: 'Skip Intro',
    replay: 'Replay',
    pause: 'Pause',
    resume: 'Play',
    pulseBtn: '⚡ Pulse Shield',
    attacker: 'Attacker',
    firewallOpen: 'Firewall Gap 🔓',
    firewallSafe: 'Gateway Sealed 🔒',
    defender: 'Sec Analyst',
    server: 'Dev & Server',
    blocked: '403 BLOCKED ✓',
    bubbles: {
      atkProbe: 'Found an open gap!',
      atkBreach: 'Extracting data now!',
      atkShock: 'Impossible! All blocked!',
      devCalm: 'Strong pass! We are safe!',
      devPanic: 'Alert! Data is leaking!!',
      devHappy: 'Awesome! System secured!',
      defScan: 'Flaw detected!',
      defPatch: 'Patching gateway...',
      defShield: 'Shield active! 🛡️'
    },
    stages: [
      {
        label: '01 / 04 · Forgotten Gap',
        accent: '#f59e0b',
        dialogue: [
          { who: 'Developer', tone: 'dev', text: 'The site is fast and the server password is strong. Are we safe to launch?' },
          { who: 'Sec Analyst', tone: 'sec', text: 'Hold on! You left an unpatched gap in the gateway—and an attacker just spotted it!' }
        ]
      },
      {
        label: '02 / 04 · The Breach',
        accent: '#ef4444',
        dialogue: [
          { who: 'Developer', tone: 'dev', text: 'Wait—how are they pulling user data when the server password is so strong?!' },
          { who: 'Sec Analyst', tone: 'sec', text: 'Attackers don’t break strong doors; they walk right through the unchecked vulnerability!' }
        ]
      },
      {
        label: '03 / 04 · Cyber Defense',
        accent: '#10e88a',
        dialogue: [
          { who: 'Sec Analyst', tone: 'sec', text: 'Watch my workflow: isolate the threat, patch the gateway, and raise the shield!' },
          { who: 'Developer', tone: 'dev', text: 'And if they attack again now?' },
          { who: 'Sec Analyst', tone: 'sec', text: 'Every payload shatters at the shield before touching a single byte!' }
        ]
      },
      {
        label: '04 / 04 · System Secured',
        accent: '#22d3ee',
        dialogue: []
      }
    ],
    finalBadge: 'Welcome to CYBER LAB · 100% Safe Browser Sandbox',
    finalTitle: 'Every vulnerability has a fix.. every attack has a shield!',
    finalDesc: 'Cybersecurity protects our digital world—in CYBER LAB you will learn and practice step by step:',
    mergedSteps: [
      { num: '01', color: '#10e88a', title: 'Learn Step-by-Step', desc: 'Level 0 + 15 guided units' },
      { num: '02', color: '#22d3ee', title: 'Spot Threats', desc: 'Practical guides & scanners' },
      { num: '03', color: '#ffb800', title: 'Practice Safely', desc: 'Terminal sandbox & mini CTFs' }
    ],
    finalCta: 'Start Your Journey',
    practiceCta: 'Practice Lab & CTF'
  }
};

function drawRoundBox(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
}

function drawLeakingDataBadge(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 77, 109, 0.22)';
  ctx.strokeStyle = '#ff4d6d';
  ctx.lineWidth = 1.6;
  drawRoundBox(ctx, x - 20, y - 10, 40, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fecdd3';
  ctx.font = '800 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DATA', x, y + 0.5);
  ctx.restore();
}

// ============================================================================
// 60FPS Articulated Stickman Skeleton & Interactive Environment Renderers
// ============================================================================
function draw3DFloorGrid(ctx, width, height, floorY, now, accentColor) {
  const cx = width * 0.5;
  const horizonY = floorY - Math.min(90, height * 0.14);
  ctx.save();
  for (let i = -8; i <= 8; i++) {
    const grad = ctx.createLinearGradient(cx, horizonY, cx + i * width * 0.14, height);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    grad.addColorStop(1, 'rgba(34, 211, 238, 0.14)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + i * 24, horizonY);
    ctx.lineTo(cx + i * width * 0.15, height);
    ctx.stroke();
  }
  const scroll = (now * 0.00025) % 1;
  for (let r = 0; r < 6; r++) {
    const t = (r + scroll) / 6;
    const y = horizonY + t * t * (height - horizonY);
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = t * t * 0.16;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function draw3DHologramPedestal(ctx, x, y, color, now, radius = 56) {
  ctx.save();
  const rot = now * 0.0014;
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.34;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * 0.25, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 0.78, radius * 0.19, 0, rot, rot + Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 0.78, radius * 0.19, 0, rot + Math.PI, rot + Math.PI * 1.85);
  ctx.stroke();

  const beam = ctx.createLinearGradient(x, y, x, y - 110);
  beam.addColorStop(0, color);
  beam.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = beam;
  ctx.globalAlpha = 0.08;
  ctx.beginPath();
  ctx.moveTo(x - radius * 0.75, y);
  ctx.lineTo(x + radius * 0.75, y);
  ctx.lineTo(x + radius * 1.05, y - 110);
  ctx.lineTo(x - radius * 1.05, y - 110);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function draw3DShieldSphere(ctx, cx, cy, r, now, color) {
  ctx.save();
  const rotY = now * 0.0013;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(0.32);
  const sinX = Math.sin(0.32);

  const proj = (lat, lon) => {
    const phi = ((90 - lat) * Math.PI) / 180;
    const th = (lon * Math.PI) / 180;
    const x0 = Math.sin(phi) * Math.sin(th);
    const y0 = Math.cos(phi);
    const z0 = Math.sin(phi) * Math.cos(th);
    const x1 = x0 * cosY + z0 * sinY;
    const z1 = -x0 * sinY + z0 * cosY;
    const y2 = y0 * cosX + z1 * sinX;
    const z2 = -y0 * sinX + z1 * cosX;
    return { sx: cx + x1 * r, sy: cy - y2 * r, z: z2 };
  };

  ctx.strokeStyle = color;
  for (let lat = -45; lat <= 45; lat += 45) {
    ctx.beginPath();
    for (let lon = -180; lon <= 180; lon += 15) {
      const p = proj(lat, lon);
      ctx.globalAlpha = p.z > 0 ? 0.48 : 0.12;
      if (lon === -180) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  for (let lon = 0; lon < 180; lon += 45) {
    ctx.beginPath();
    for (let lat = -90; lat <= 90; lat += 15) {
      const p = proj(lat, lon);
      ctx.globalAlpha = 0.28;
      if (lat === -90) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.62;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawSpeechBubble(ctx, x, y, text, accentColor, canvasW, isAr) {
  if (!text) return;
  ctx.save();
  ctx.font = '700 12px "Cairo", "IBM Plex Sans Arabic", sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 12;
  const bw = Math.min(canvasW - 24, Math.max(96, metrics.width + padX * 2));
  const bh = 30;
  const bx = Math.max(12, Math.min(canvasW - bw - 12, x - bw / 2));
  const by = Math.max(54, y - bh);

  ctx.fillStyle = 'rgba(7, 13, 28, 0.94)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.6;
  drawRoundBox(ctx, bx, by, bw, bh, 10);
  ctx.fill();
  ctx.stroke();

  // Bubble Tail
  const tailX = Math.max(bx + 14, Math.min(bx + bw - 14, x));
  ctx.beginPath();
  ctx.moveTo(tailX - 5, by + bh);
  ctx.lineTo(tailX, by + bh + 7);
  ctx.lineTo(tailX + 5, by + bh);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.fillText(text, bx + bw / 2, by + bh / 2 + 1, bw - 14);
  ctx.restore();
}

function drawNeonLimb(ctx, x1, y1, x2, y2, color, width) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = width + 5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawAttackerStage(ctx, baseX, floorY, sc, state, now, labelText) {
  // state: 'probe' | 'attack' | 'defeated'
  const deskX = baseX + 18 * sc;
  const deskY = floorY - 40 * sc;
  const seatX = baseX - 24 * sc;
  const color = state === 'defeated' ? '#f87171' : '#ef4444';

  ctx.save();
  // Chair
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4.5 * sc;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(seatX - 10 * sc, floorY);
  ctx.lineTo(seatX - 6 * sc, floorY - 30 * sc);
  ctx.lineTo(seatX - 14 * sc, floorY - 62 * sc);
  ctx.moveTo(seatX - 10 * sc, floorY - 30 * sc);
  ctx.lineTo(seatX + 12 * sc, floorY - 30 * sc);
  ctx.stroke();

  // Desk & Dual Hacker Monitors
  ctx.fillStyle = '#070c18';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2 * sc;
  drawRoundBox(ctx, deskX - 2 * sc, deskY - 48 * sc, 48 * sc, 36 * sc, 5 * sc);
  ctx.fill();
  ctx.stroke();

  // Flickering Monitor Code Lines
  const blink = Math.floor(now / 160) % 3;
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = i === blink ? '#fca5a5' : '#ef4444';
    ctx.lineWidth = 2 * sc;
    ctx.beginPath();
    ctx.moveTo(deskX + 5 * sc, deskY - 38 * sc + i * 9 * sc);
    ctx.lineTo(deskX + (22 + ((i * 9) % 18)) * sc, deskY - 38 * sc + i * 9 * sc);
    ctx.stroke();
  }

  // Desk Surface + Leg
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 5 * sc;
  ctx.beginPath();
  ctx.moveTo(deskX - 14 * sc, deskY);
  ctx.lineTo(deskX + 54 * sc, deskY);
  ctx.moveTo(deskX + 42 * sc, deskY);
  ctx.lineTo(deskX + 42 * sc, floorY);
  ctx.stroke();

  // Articulated Stickman Attacker Pose
  const lean = state === 'defeated' ? -14 * sc : state === 'attack' ? 12 * sc : 6 * sc;
  const bob = state === 'defeated' ? 0 : Math.sin(now * 0.012) * 2.5 * sc;
  const hipX = seatX + 2 * sc;
  const hipY = floorY - 32 * sc;
  const shX = hipX + 12 * sc + lean;
  const shY = hipY - 40 * sc + bob;
  const headX = shX + (state === 'defeated' ? -4 * sc : 5 * sc);
  const headY = shY - 19 * sc;

  // Legs
  drawNeonLimb(ctx, hipX, hipY, hipX + 14 * sc, floorY - 14 * sc, color, 4.6 * sc);
  drawNeonLimb(ctx, hipX + 14 * sc, floorY - 14 * sc, hipX + 12 * sc, floorY, color, 4.4 * sc);

  // Spine
  drawNeonLimb(ctx, hipX, hipY, shX, shY, color, 5.2 * sc);

  // Arms: Fast Typing vs Stunned Recoil
  if (state === 'defeated') {
    const wave = Math.sin(now * 0.012) * 8 * sc;
    drawNeonLimb(ctx, shX, shY + 4 * sc, shX - 18 * sc, shY - 14 * sc + wave, '#fca5a5', 4.4 * sc);
    drawNeonLimb(ctx, shX, shY + 4 * sc, shX + 14 * sc, shY - 18 * sc - wave, color, 4.4 * sc);
  } else {
    const typeA = Math.sin(now * 0.028) * 5 * sc;
    const typeB = Math.cos(now * 0.028) * 5 * sc;
    drawNeonLimb(ctx, shX, shY + 4 * sc, shX + 16 * sc, shY + 14 * sc, color, 4.4 * sc);
    drawNeonLimb(ctx, shX + 16 * sc, shY + 14 * sc, deskX + 6 * sc, deskY - 4 * sc + typeA, color, 4.2 * sc);

    drawNeonLimb(ctx, shX, shY + 4 * sc, shX + 12 * sc, shY + 18 * sc, '#fca5a5', 4 * sc);
    drawNeonLimb(ctx, shX + 12 * sc, shY + 18 * sc, deskX + 14 * sc, deskY - 4 * sc + typeB, '#fca5a5', 3.8 * sc);
  }

  // Head + Hood + Glowing Visor
  ctx.fillStyle = '#070b16';
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2 * sc;
  ctx.beginPath();
  ctx.arc(headX, headY, 13.5 * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  drawRoundBox(ctx, headX - 1 * sc, headY - 4 * sc, 13 * sc, 5 * sc, 2 * sc);
  ctx.fill();

  // Floor Label Pill
  ctx.font = '800 11px "Cairo", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fca5a5';
  ctx.fillText(labelText, baseX + 8 * sc, floorY + 22);
  ctx.restore();

  return { handX: deskX + 22 * sc, handY: deskY - 26 * sc, headX, headY: headY - 22 * sc };
}

function drawDevServerStage(ctx, baseX, floorY, sc, state, now, labelText) {
  // state: 'calm' | 'panic' | 'secured'
  const rackX = baseX + 16 * sc;
  const rackW = 54 * sc;
  const rackH = 104 * sc;
  const devX = baseX - 32 * sc;
  const rackColor = state === 'panic' ? '#ef4444' : state === 'secured' ? '#10e88a' : '#38bdf8';

  ctx.save();
  // Server Rack on the Right
  const shake = state === 'panic' ? Math.sin(now * 0.045) * 3 * sc : 0;
  ctx.fillStyle = '#081226';
  ctx.strokeStyle = rackColor;
  ctx.lineWidth = 2.2 * sc;
  drawRoundBox(ctx, rackX + shake, floorY - rackH, rackW, rackH, 8 * sc);
  ctx.fill();
  ctx.stroke();

  for (let b = 0; b < 3; b++) {
    const by = floorY - rackH + (12 + b * 30) * sc;
    ctx.fillStyle = '#030814';
    drawRoundBox(ctx, rackX + 6 * sc + shake, by, rackW - 12 * sc, 21 * sc, 3 * sc);
    ctx.fill();
    ctx.fillStyle = state === 'panic' && Math.floor(now / 120) % 2 === 0 ? '#ef4444' : rackColor;
    ctx.beginPath();
    ctx.arc(rackX + 13 * sc + shake, by + 10.5 * sc, 2.8 * sc, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.fillRect(rackX + 20 * sc + shake, by + 8.5 * sc, 20 * sc, 3.5 * sc);
  }

  // Developer Workstation Desk
  const deskY = floorY - 38 * sc;
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4.5 * sc;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(devX - 24 * sc, deskY);
  ctx.lineTo(devX + 14 * sc, deskY);
  ctx.moveTo(devX - 18 * sc, deskY);
  ctx.lineTo(devX - 18 * sc, floorY);
  ctx.stroke();

  // Workstation Monitor
  ctx.fillStyle = '#061022';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.6 * sc;
  drawRoundBox(ctx, devX - 20 * sc, deskY - 26 * sc, 26 * sc, 20 * sc, 4 * sc);
  ctx.fill();
  ctx.stroke();

  // Developer Stickman (Calm Typing vs Jumping in Panic vs Cheering!)
  const devColor = state === 'panic' ? '#fbbf24' : state === 'secured' ? '#10e88a' : '#38bdf8';
  const jumpOffset = state === 'panic' ? Math.abs(Math.sin(now * 0.014)) * 18 * sc : state === 'secured' ? Math.abs(Math.sin(now * 0.008)) * 7 * sc : 0;
  const hipX = devX + 2 * sc;
  const hipY = floorY - 32 * sc - jumpOffset;
  const shX = hipX - 2 * sc;
  const shY = hipY - 38 * sc;
  const headX = shX - 2 * sc;
  const headY = shY - 18 * sc;

  // Legs
  if (state === 'panic') {
    drawNeonLimb(ctx, hipX, hipY, hipX - 12 * sc, floorY - jumpOffset * 0.7, devColor, 4.5 * sc);
    drawNeonLimb(ctx, hipX, hipY, hipX + 12 * sc, floorY - jumpOffset * 0.7, devColor, 4.5 * sc);
  } else {
    drawNeonLimb(ctx, hipX, hipY, hipX - 10 * sc, floorY - 14 * sc, devColor, 4.5 * sc);
    drawNeonLimb(ctx, hipX - 10 * sc, floorY - 14 * sc, hipX - 8 * sc, floorY, devColor, 4.2 * sc);
  }

  // Spine
  drawNeonLimb(ctx, hipX, hipY, shX, shY, devColor, 5 * sc);

  // Arms
  if (state === 'panic') {
    const wave = Math.sin(now * 0.025) * 10 * sc;
    drawNeonLimb(ctx, shX, shY + 4 * sc, shX - 18 * sc, shY - 20 * sc + wave, devColor, 4.3 * sc);
    drawNeonLimb(ctx, shX, shY + 4 * sc, shX + 16 * sc, shY - 20 * sc - wave, devColor, 4.3 * sc);
  } else if (state === 'secured') {
    const cheer = Math.sin(now * 0.012) * 5 * sc;
    drawNeonLimb(ctx, shX, shY + 4 * sc, shX - 14 * sc, shY - 18 * sc + cheer, devColor, 4.3 * sc);
    drawNeonLimb(ctx, shX, shY + 4 * sc, shX + 14 * sc, shY - 18 * sc + cheer, devColor, 4.3 * sc);
  } else {
    const tap = Math.sin(now * 0.015) * 3 * sc;
    drawNeonLimb(ctx, shX, shY + 4 * sc, devX - 10 * sc, deskY - 3 * sc + tap, devColor, 4.2 * sc);
  }

  // Head + Headphones
  ctx.fillStyle = '#071124';
  ctx.strokeStyle = devColor;
  ctx.lineWidth = 3 * sc;
  ctx.beginPath();
  ctx.arc(headX, headY, 12.5 * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = devColor;
  drawRoundBox(ctx, headX - 10 * sc, headY - 3 * sc, 11 * sc, 4 * sc, 2 * sc);
  ctx.fill();

  ctx.font = '800 11px "Cairo", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = rackColor;
  ctx.fillText(labelText, baseX - 2 * sc, floorY + 22);
  ctx.restore();

  return { rackX: rackX + 4 * sc, rackY: floorY - rackH * 0.55, headX: baseX - 6 * sc, headY: headY - 24 * sc };
}

function drawFirewallGate(ctx, fwX, floorY, sc, state, now, labelText) {
  // state: 'open' | 'breaching' | 'patching' | 'sealed'
  const gateH = 112 * sc;
  const topY = floorY - gateH;
  const color = state === 'sealed' ? '#10e88a' : state === 'patching' ? '#22d3ee' : state === 'breaching' ? '#ef4444' : '#f59e0b';
  const gapShift = state === 'sealed' || state === 'patching' ? 0 : 13 * sc;
  const gapTilt = state === 'sealed' || state === 'patching' ? 0 : -0.26;

  ctx.save();
  for (let i = 0; i < 4; i++) {
    const by = topY + i * 28 * sc;
    ctx.save();
    if (i === 2) {
      ctx.translate(fwX - gapShift, by + 11 * sc);
      ctx.rotate(gapTilt);
      ctx.translate(-(fwX), -(by + 11 * sc));
    }
    ctx.fillStyle = state === 'sealed' ? 'rgba(16, 232, 138, 0.16)' : 'rgba(10, 20, 44, 0.92)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.1 * sc;
    drawRoundBox(ctx, fwX - 13 * sc, by, 26 * sc, 23 * sc, 5 * sc);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(fwX, by + 11.5 * sc, 2.8 * sc, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.font = '800 11px "Cairo", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(labelText, fwX, floorY + 22);
  ctx.restore();

  return { x: fwX, y: floorY - gateH * 0.5, gapY: topY + 2 * 28 * sc + 11 * sc };
}

function drawDefenderStickman(ctx, x, floorY, sc, phase, isRunning, now, fwTarget) {
  // phase: 0 (scan) | 1 (patch) | 2 (shield)
  const color = phase === 2 ? '#10e88a' : '#22d3ee';
  const stride = isRunning ? Math.sin(now * 0.028) : 0;
  const bob = isRunning ? Math.abs(Math.sin(now * 0.028)) * 5 * sc : Math.sin(now * 0.004) * 2 * sc;

  const hipX = x;
  const hipY = floorY - 34 * sc - bob;
  const lean = isRunning ? -8 * sc : phase === 1 ? -7 * sc : 0;
  const shX = hipX + lean;
  const shY = hipY - 38 * sc;
  const headX = shX - 2 * sc;
  const headY = shY - 18 * sc;

  ctx.save();
  // Legs: Running Cycle vs Firm Heroic Stance
  if (isRunning) {
    drawNeonLimb(ctx, hipX, hipY, hipX + stride * 18 * sc, floorY - 14 * sc, color, 4.8 * sc);
    drawNeonLimb(ctx, hipX + stride * 18 * sc, floorY - 14 * sc, hipX + stride * 24 * sc, floorY, color, 4.5 * sc);
    drawNeonLimb(ctx, hipX, hipY, hipX - stride * 18 * sc, floorY - 14 * sc, '#38bdf8', 4.6 * sc);
    drawNeonLimb(ctx, hipX - stride * 18 * sc, floorY - 14 * sc, hipX - stride * 24 * sc, floorY, '#38bdf8', 4.2 * sc);
  } else {
    drawNeonLimb(ctx, hipX, hipY, hipX - 13 * sc, floorY, color, 5 * sc);
    drawNeonLimb(ctx, hipX, hipY, hipX + 13 * sc, floorY, color, 5 * sc);
  }

  // Spine
  drawNeonLimb(ctx, hipX, hipY, shX, shY, color, 5.5 * sc);

  // Arms & Active Props
  if (isRunning) {
    drawNeonLimb(ctx, shX, shY + 4 * sc, shX - stride * 18 * sc, shY + 18 * sc, color, 4.5 * sc);
    drawNeonLimb(ctx, shX, shY + 4 * sc, shX + stride * 18 * sc, shY + 18 * sc, color, 4.5 * sc);
  } else if (phase === 0) {
    // Holding Holographic Scanner Tablet + Sweeping Scan Beam
    const handX = shX - 28 * sc;
    const handY = shY + 4 * sc;
    drawNeonLimb(ctx, shX, shY + 4 * sc, handX, handY, color, 4.6 * sc);
    drawNeonLimb(ctx, shX, shY + 4 * sc, shX + 14 * sc, shY + 20 * sc, color, 4.2 * sc);

    ctx.fillStyle = '#07142b';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2 * sc;
    drawRoundBox(ctx, handX - 14 * sc, handY - 10 * sc, 20 * sc, 15 * sc, 3 * sc);
    ctx.fill();
    ctx.stroke();

    const grad = ctx.createLinearGradient(handX - 14 * sc, handY, fwTarget.x, fwTarget.gapY);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.45)');
    grad.addColorStop(1, 'rgba(34, 211, 238, 0.06)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(handX - 14 * sc, handY - 4 * sc);
    ctx.lineTo(fwTarget.x, fwTarget.gapY - 22 * sc);
    ctx.lineTo(fwTarget.x, fwTarget.gapY + 22 * sc);
    ctx.closePath();
    ctx.fill();
  } else if (phase === 1) {
    // Welding / Patching the Firewall Crack
    const weldOsc = Math.sin(now * 0.03) * 3 * sc;
    const handX = shX - 30 * sc;
    const handY = shY + 8 * sc + weldOsc;
    drawNeonLimb(ctx, shX, shY + 4 * sc, handX, handY, color, 4.8 * sc);
    drawNeonLimb(ctx, shX, shY + 4 * sc, handX + 6 * sc, handY + 5 * sc, '#10e88a', 4.2 * sc);

    ctx.strokeStyle = '#10e88a';
    ctx.lineWidth = 3.5 * sc;
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.lineTo(fwTarget.x + 8 * sc, fwTarget.gapY);
    ctx.stroke();
  } else {
    // Raising Hexagonal Energy Shield
    const shldX = shX - 28 * sc;
    const shldY = shY + 6 * sc;
    drawNeonLimb(ctx, shX, shY + 4 * sc, shldX, shldY, color, 4.8 * sc);
    drawNeonLimb(ctx, shX, shY + 4 * sc, shX + 14 * sc, shY + 20 * sc, color, 4.2 * sc);

    ctx.fillStyle = 'rgba(16, 232, 138, 0.24)';
    ctx.strokeStyle = '#10e88a';
    ctx.lineWidth = 2.6 * sc;
    ctx.beginPath();
    ctx.moveTo(shldX, shldY - 22 * sc);
    ctx.lineTo(shldX + 16 * sc, shldY - 13 * sc);
    ctx.lineTo(shldX + 16 * sc, shldY + 8 * sc);
    ctx.quadraticCurveTo(shldX + 16 * sc, shldY + 20 * sc, shldX, shldY + 25 * sc);
    ctx.quadraticCurveTo(shldX - 16 * sc, shldY + 20 * sc, shldX - 16 * sc, shldY + 8 * sc);
    ctx.lineTo(shldX - 16 * sc, shldY - 13 * sc);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2.6 * sc;
    ctx.beginPath();
    ctx.moveTo(shldX - 6 * sc, shldY + 2 * sc);
    ctx.lineTo(shldX - 1 * sc, shldY + 7 * sc);
    ctx.lineTo(shldX + 7 * sc, shldY - 4 * sc);
    ctx.stroke();
  }

  // Head + Visor
  ctx.fillStyle = '#071327';
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2 * sc;
  ctx.beginPath();
  ctx.arc(headX, headY, 13.5 * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#22d3ee';
  drawRoundBox(ctx, headX - 12 * sc, headY - 3.5 * sc, 15 * sc, 4.8 * sc, 2 * sc);
  ctx.fill();
  ctx.restore();

  return { headX, headY: headY - 22 * sc };
}

export function createIntroStoryOverlay({ lang = 'ar', onFinish }) {
  const isAr = lang === 'ar';
  const copy = STORY_COPY[lang] || STORY_COPY.ar;
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const T1 = 4400;
  const T2 = 9400;
  const T3 = 14800;
  const TOTAL_MS = 15200;

  let animId = null;
  let closed = false;
  let isPaused = false;
  let lastSceneIdx = -1;
  let lastDefSub = -1;
  let forceReplay = false;
  let elapsedMs = reducedMotion ? TOTAL_MS : 0;
  let lastFrameTime = performance.now();
  let attackTimer = 0;
  let leakTimer = 0;
  let sparkTimer = 0;
  let stageFade = 1;

  const packets = [];
  const leaks = [];
  const sparks = [];
  const floatingTexts = [];
  const ripples3D = [];

  const canvas = el('canvas', { className: 'intro-story-canvas', 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');

  const stageLabelEl = el('span', {}, copy.stages[0].label);
  const stagePillEl = el(
    'div',
    { className: 'intro-story-stage-pill' },
    el('span', { className: 'intro-story-stage-dot', 'aria-hidden': 'true' }),
    stageLabelEl
  );

  const timeEl = el('bdi', { dir: 'ltr', className: 'intro-time-readout text-mono' }, '00:00 / 00:15');

  const jumpToScene = (idx) => {
    const offsets = [0, T1, T2, T3];
    forceReplay = true;
    elapsedMs = offsets[idx] || 0;
    lastFrameTime = performance.now();
    lastSceneIdx = -1;
    lastDefSub = -1;
    if (idx < 3) {
      stageFade = 1;
      finalCard.classList.remove('intro-story-card--show');
    }
    if (!animId) animId = window.requestAnimationFrame(renderFrame);
  };

  const stepDots = copy.stages.map((st, idx) =>
    el('button', {
      type: 'button',
      title: st.label,
      'aria-label': st.label,
      className: idx === 0 ? 'intro-story-step-dot intro-story-step-dot--active' : 'intro-story-step-dot',
      onClick: () => jumpToScene(idx)
    })
  );

  const dialogueHost = el('div', { className: 'intro-dialogue-box', role: 'status' });
  const dialogueWrap = el('div', { className: 'intro-story-caption-wrap' }, dialogueHost);
  const progressFill = el('div', { className: 'intro-story-progress__fill' });

  const teardownListeners = () => {
    if (animId) window.cancelAnimationFrame(animId);
    window.removeEventListener('resize', resizeCanvas);
    window.removeEventListener('keydown', onEsc);
    window.removeEventListener('hashchange', onRouteChange);
    document.body.classList.remove('modal-open-lock');
  };

  const cleanupOnly = () => {
    if (closed) return;
    closed = true;
    teardownListeners();
    backdrop.remove();
  };

  const finish = (targetRoute = 'paths') => {
    if (closed) return;
    closed = true;
    markIntroStorySeen();
    teardownListeners();
    backdrop.classList.add('intro-story-backdrop--closing');
    window.setTimeout(() => {
      backdrop.remove();
      if (onFinish) onFinish(targetRoute);
    }, 240);
  };

  const replay = () => {
    packets.length = 0;
    leaks.length = 0;
    sparks.length = 0;
    floatingTexts.length = 0;
    ripples3D.length = 0;
    isPaused = false;
    clearElement(pauseBtn);
    pauseBtn.append(createPauseSvg());
    jumpToScene(0);
  };

  const spawnBurst = (x, y, color, count = 10) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 130;
      sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, alpha: 1, r: 2 + Math.random() * 2.2, color });
    }
  };

  const triggerInteractivePulse = (px, py) => {
    playClickFx();
    const cx = px ?? width * 0.5;
    const cy = py ?? height * 0.52;
    ripples3D.push({ x: cx, y: cy, r: 10, alpha: 1 });
    spawnBurst(cx, cy, '#22d3ee', 10);
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (elapsedMs < T3) triggerInteractivePulse(e.clientX, e.clientY);
  });

  const pulseBtn = el(
    'button',
    {
      type: 'button',
      className: 'intro-story-skip',
      onClick: () => triggerInteractivePulse(width * 0.49, Math.min(height * 0.62, height - 210))
    },
    copy.pulseBtn
  );

  const pauseBtn = el(
    'button',
    {
      type: 'button',
      className: 'intro-ctrl-btn',
      title: copy.pause,
      'aria-label': copy.pause,
      onClick: () => {
        isPaused = !isPaused;
        clearElement(pauseBtn);
        pauseBtn.append(isPaused ? createIcon('play') : createPauseSvg());
        pauseBtn.title = isPaused ? copy.resume : copy.pause;
        pauseBtn.setAttribute('aria-label', isPaused ? copy.resume : copy.pause);
        refreshIcons();
      }
    },
    createPauseSvg()
  );

  const skipBtn = el(
    'button',
    { type: 'button', className: 'intro-story-skip', onClick: () => finish('paths') },
    el('span', {}, copy.skip),
    createIcon('x')
  );

  const topbar = el(
    'div',
    { className: 'intro-story-topbar' },
    el('div', { className: 'intro-story-stage-group' }, stagePillEl, el('div', { className: 'intro-story-steps' }, stepDots), timeEl),
    el('div', { className: 'cluster' }, pulseBtn, pauseBtn, skipBtn)
  );

  const finalCard = el(
    'article',
    { className: 'intro-story-card' },
    el('div', { className: 'intro-story-card__icon' }, createIcon('shield-check')),
    el('span', { className: 'intro-story-card__badge' }, copy.finalBadge),
    el('h2', { className: 'intro-story-card__title' }, copy.finalTitle),
    el('p', { className: 'intro-story-card__desc' }, copy.finalDesc),
    el(
      'div',
      { className: 'intro-story-merged-steps' },
      copy.mergedSteps.map((step) =>
        el(
          'div',
          { className: 'intro-merged-step', style: { '--step-color': step.color } },
          el('span', { className: 'intro-merged-step__num text-mono', dir: 'ltr' }, step.num),
          el('div', { className: 'intro-merged-step__text' }, el('strong', {}, step.title), el('span', {}, step.desc))
        )
      )
    ),
    el(
      'div',
      { className: 'intro-story-card__actions' },
      el('button', { type: 'button', className: 'intro-story-cta', onClick: () => finish('paths') }, createIcon('zap'), el('span', {}, copy.finalCta), createIcon(arrowIcon)),
      el('button', { type: 'button', className: 'intro-story-replay', onClick: () => finish('arsenal') }, createIcon('flag'), el('span', {}, copy.practiceCta)),
      el('button', { type: 'button', className: 'intro-story-replay', onClick: replay }, createIcon('play'), el('span', {}, copy.replay))
    )
  );

  const backdrop = el(
    'div',
    {
      className: 'intro-story-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': copy.finalTitle,
      dir: isAr ? 'rtl' : 'ltr'
    },
    el('div', { className: 'intro-story-grid-bg', 'aria-hidden': 'true' }),
    topbar,
    canvas,
    dialogueWrap,
    el('div', { className: 'intro-story-card-wrap' }, finalCard),
    el('div', { className: 'intro-story-progress' }, progressFill)
  );

  const onEsc = (e) => { if (e.key === 'Escape') finish('paths'); };
  const onRouteChange = () => cleanupOnly();

  document.body.classList.add('modal-open-lock');
  window.addEventListener('keydown', onEsc);
  window.addEventListener('hashchange', onRouteChange);

  let width = 0;
  let height = 0;

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const renderFrame = (now) => {
    if (closed || !ctx) return;

    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (!isPaused && (!reducedMotion || forceReplay)) {
      elapsedMs = Math.min(TOTAL_MS, elapsedMs + dt * 1000);
    }

    let sceneIdx = 0;
    if (elapsedMs >= T3) sceneIdx = 3;
    else if (elapsedMs >= T2) sceneIdx = 2;
    else if (elapsedMs >= T1) sceneIdx = 1;

    if (sceneIdx !== lastSceneIdx) {
      lastSceneIdx = sceneIdx;
      const st = copy.stages[sceneIdx];
      backdrop.style.setProperty('--story-accent', st.accent);
      stageLabelEl.textContent = st.label;

      stepDots.forEach((dot, idx) => {
        dot.classList.toggle('intro-story-step-dot--active', idx === sceneIdx);
        dot.classList.toggle('intro-story-step-dot--done', idx < sceneIdx);
      });

      clearElement(dialogueHost);
      if (st.dialogue.length > 0) {
        st.dialogue.forEach((turn, idx) => {
          dialogueHost.append(
            el(
              'div',
              { className: `intro-chat-turn intro-chat-turn--${turn.tone}`, style: { '--turn-delay': `${idx * 340}ms` } },
              el('span', { className: 'intro-chat-who' }, turn.who),
              el('p', { className: 'intro-chat-text' }, turn.text)
            )
          );
        });
        dialogueWrap.classList.remove('intro-story-caption-wrap--hidden');
      } else {
        dialogueWrap.classList.add('intro-story-caption-wrap--hidden');
      }

      if (sceneIdx === 3) {
        finalCard.classList.add('intro-story-card--show');
      }
    }

    let defSub = -1;
    if (sceneIdx >= 2) {
      const subElapsed = elapsedMs - T2;
      if (subElapsed < 1700) defSub = 0;
      else if (subElapsed < 3400) defSub = 1;
      else defSub = 2;
      if (defSub !== lastDefSub) {
        lastDefSub = defSub;
        if (defSub === 2) playSuccessFx();
      }
    }

    const sec = Math.floor(elapsedMs / 1000);
    timeEl.textContent = `00:${String(Math.min(15, sec)).padStart(2, '0')} / 00:15`;
    progressFill.style.width = `${Math.min(100, (elapsedMs / TOTAL_MS) * 100).toFixed(1)}%`;

    if (sceneIdx >= 3) stageFade = Math.max(0.14, stageFade - dt * 1.8);
    else stageFade = 1;

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.globalAlpha = stageFade;

    const isMobile = width <= 760;
    const sc = Math.max(0.54, Math.min(1.12, width / 960));
    const floorY = Math.min(height * 0.65, height - (isMobile ? 215 : 195));
    const atkBaseX = width * (isMobile ? 0.17 : 0.21);
    const fwX = width * 0.48;
    const srvBaseX = width * (isMobile ? 0.82 : 0.8);

    const stAccent = copy.stages[sceneIdx]?.accent || '#22d3ee';
    draw3DFloorGrid(ctx, width, height, floorY, now, stAccent);

    const firewallPatched = sceneIdx >= 3 || (sceneIdx === 2 && defSub >= 1);
    draw3DHologramPedestal(ctx, atkBaseX + 6 * sc, floorY, '#ef4444', now, isMobile ? 42 : 68);
    draw3DHologramPedestal(ctx, fwX, floorY, firewallPatched ? '#10e88a' : '#f59e0b', now, isMobile ? 34 : 52);
    draw3DHologramPedestal(ctx, srvBaseX, floorY, sceneIdx === 1 ? '#ef4444' : firewallPatched ? '#10e88a' : '#38bdf8', now, isMobile ? 46 : 74);

    // Draw Articulated Actors + Environments
    const atkState = sceneIdx >= 2 && defSub >= 2 ? 'defeated' : sceneIdx === 1 ? 'attack' : 'probe';
    const fwState = firewallPatched ? 'sealed' : sceneIdx === 2 ? 'patching' : sceneIdx === 1 ? 'breaching' : 'open';
    const devState = sceneIdx >= 2 && defSub >= 2 ? 'secured' : sceneIdx === 1 ? 'panic' : 'calm';

    const atkPos = drawAttackerStage(ctx, atkBaseX, floorY, sc, atkState, now, copy.attacker);
    const fwPos = drawFirewallGate(ctx, fwX, floorY, sc, fwState, now, firewallPatched ? copy.firewallSafe : copy.firewallOpen);
    const srvPos = drawDevServerStage(ctx, srvBaseX, floorY, sc, devState, now, copy.server);

    // Defender Sprints In at Start of Scene 2!
    let defPos = null;
    if (sceneIdx >= 2) {
      const subMs = elapsedMs - T2;
      const runProgress = Math.min(1, subMs / 950);
      const easeOut = 1 - Math.pow(1 - runProgress, 3);
      const startDefX = Math.min(width + 40, srvBaseX + 20 * sc);
      const endDefX = fwX + 64 * sc;
      const curDefX = startDefX + (endDefX - startDefX) * easeOut;
      defPos = drawDefenderStickman(ctx, curDefX, floorY, sc, defSub, runProgress < 0.98, now, fwPos);
    }

    // 3D Energy Shield Sphere when Sealed
    if (sceneIdx >= 2 && defSub >= 2) {
      draw3DShieldSphere(ctx, fwPos.x, fwPos.y, isMobile ? 54 : 84, now, '#10e88a');
    }

    // Scene 0 Probe Beam & Sparks
    if (sceneIdx === 0 && !reducedMotion) {
      const osc = Math.sin(now * 0.005) * 10;
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(atkPos.handX, atkPos.handY);
      ctx.lineTo(fwPos.x, fwPos.gapY + osc);
      ctx.stroke();
      ctx.restore();

      sparkTimer += dt;
      if (sparkTimer > 0.28) {
        sparkTimer = 0;
        spawnBurst(fwPos.x, fwPos.gapY, '#f59e0b', 4);
      }
    }

    if (!isPaused && !reducedMotion && sceneIdx === 2 && defSub === 1) {
      sparkTimer += dt;
      if (sparkTimer > 0.14) {
        sparkTimer = 0;
        spawnBurst(fwPos.x, fwPos.gapY, '#22d3ee', 5);
        spawnBurst(fwPos.x, fwPos.gapY, '#10e88a', 4);
      }
    }

    // Attack Packets & Leaking Data
    if (!isPaused && !reducedMotion && elapsedMs >= T1 && elapsedMs < T3 - 250) {
      attackTimer += dt;
      if (attackTimer > 0.34) {
        attackTimer = 0;
        packets.push({ t: 0, speed: 0.78, offset: (Math.random() - 0.5) * 12 });
      }
      if (elapsedMs < T2 + 1700) {
        leakTimer += dt;
        if (leakTimer > 0.85) {
          leakTimer = 0;
          leaks.push({ t: 0, speed: 0.48, offset: (Math.random() - 0.5) * 12 });
        }
      }
    }

    const totalDx = srvPos.rackX - atkPos.handX;
    const totalDy = srvPos.rackY - atkPos.handY;
    const fwT = Math.max(0.2, Math.min(0.7, (fwPos.x - atkPos.handX) / (totalDx || 1)));

    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      if (!isPaused) p.t += p.speed * dt;
      const px = atkPos.handX + totalDx * p.t;
      const py = atkPos.handY + totalDy * p.t + p.offset;

      if (firewallPatched && p.t >= fwT - 0.02) {
        spawnBurst(fwPos.x, fwPos.y + p.offset * 0.5, '#10e88a', 8);
        spawnBurst(fwPos.x, fwPos.y + p.offset * 0.5, '#ef4444', 5);
        ripples3D.push({ x: fwPos.x, y: fwPos.y + p.offset * 0.5, r: 8, alpha: 0.9 });
        floatingTexts.push({ x: fwPos.x, y: fwPos.y - 24, text: copy.blocked, color: '#10e88a', alpha: 1 });
        packets.splice(i, 1);
        continue;
      }

      if (p.t >= 0.96) {
        spawnBurst(srvPos.rackX, srvPos.rackY, '#ef4444', 7);
        packets.splice(i, 1);
        continue;
      }

      const tailT = Math.max(0, p.t - 0.09);
      const tx = atkPos.handX + totalDx * tailT;
      const ty = atkPos.handY + totalDy * tailT + p.offset;
      const grad = ctx.createLinearGradient(tx, ty, px, py);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      grad.addColorStop(1, '#ef4444');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = '#fca5a5';
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = leaks.length - 1; i >= 0; i--) {
      const lk = leaks[i];
      if (!isPaused) lk.t += lk.speed * dt;
      const lx = srvPos.rackX - totalDx * lk.t;
      const ly = srvPos.rackY - totalDy * lk.t + lk.offset;

      if (firewallPatched && lk.t >= 1 - fwT) {
        spawnBurst(fwPos.x, fwPos.y, '#10e88a', 6);
        leaks.splice(i, 1);
        continue;
      }
      if (lk.t >= 0.94) {
        leaks.splice(i, 1);
        continue;
      }
      drawLeakingDataBadge(ctx, lx, ly);
    }

    for (let i = ripples3D.length - 1; i >= 0; i--) {
      const rp = ripples3D[i];
      if (!isPaused) { rp.r += dt * 88; rp.alpha -= dt * 1.9; }
      if (rp.alpha <= 0) { ripples3D.splice(i, 1); continue; }
      ctx.save();
      ctx.strokeStyle = '#10e88a';
      ctx.globalAlpha = rp.alpha;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      if (!isPaused) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.alpha -= dt * 1.9;
      }
      if (s.alpha <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      if (!isPaused) {
        ft.y -= dt * 26;
        ft.alpha -= dt * 1.4;
      }
      if (ft.alpha <= 0) { floatingTexts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = ft.alpha;
      ctx.font = '800 12px "Cairo", "IBM Plex Sans Arabic", sans-serif';
      ctx.fillStyle = ft.color;
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Floating Speech Bubbles Right Over Characters
    if (sceneIdx === 0) {
      if (elapsedMs < 2300) {
        drawSpeechBubble(ctx, srvPos.headX, srvPos.headY, copy.bubbles.devCalm, '#38bdf8', width, isAr);
      } else {
        drawSpeechBubble(ctx, atkPos.headX, atkPos.headY, copy.bubbles.atkProbe, '#f59e0b', width, isAr);
      }
    } else if (sceneIdx === 1) {
      if (elapsedMs < T1 + 2300) {
        drawSpeechBubble(ctx, atkPos.headX, atkPos.headY, copy.bubbles.atkBreach, '#ef4444', width, isAr);
      } else {
        drawSpeechBubble(ctx, srvPos.headX, srvPos.headY, copy.bubbles.devPanic, '#fbbf24', width, isAr);
      }
    } else if (sceneIdx === 2 && defPos) {
      if (defSub === 0) {
        drawSpeechBubble(ctx, defPos.headX, defPos.headY, copy.bubbles.defScan, '#22d3ee', width, isAr);
      } else if (defSub === 1) {
        drawSpeechBubble(ctx, defPos.headX, defPos.headY, copy.bubbles.defPatch, '#10e88a', width, isAr);
      } else {
        drawSpeechBubble(ctx, atkPos.headX, atkPos.headY, copy.bubbles.atkShock, '#ef4444', width, isAr);
        drawSpeechBubble(ctx, srvPos.headX, srvPos.headY, copy.bubbles.devHappy, '#10e88a', width, isAr);
      }
    }

    ctx.restore();

    if (!closed && (!reducedMotion || elapsedMs < TOTAL_MS)) {
      animId = window.requestAnimationFrame(renderFrame);
    } else {
      animId = null;
    }
  };

  window.requestAnimationFrame(() => {
    backdrop.classList.add('intro-story-backdrop--visible');
    refreshIcons();
    animId = window.requestAnimationFrame(renderFrame);
  });

  return backdrop;
}