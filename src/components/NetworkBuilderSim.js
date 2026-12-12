import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getProgress, saveProgress, grantUniqueReward } from '../core/dataStore.js';

const DEVICE_TYPES = [
  { id: 'router', color: '#38bdf8', ar: 'موجّه (Router)', en: 'Router' },
  { id: 'firewall', color: '#ffb800', ar: 'جدار حماية (Firewall)', en: 'Firewall' },
  { id: 'switch', color: '#a855f7', ar: 'موزّع (Switch)', en: 'Switch' },
  { id: 'server', color: '#10e88a', ar: 'خادم (Server)', en: 'Server' },
  { id: 'pc', color: '#00f0ff', ar: 'حاسوب (PC)', en: 'Computer' }
];

const ZONES = [
  { id: 'public', subnet: '203.0.113.', ar: 'خارجية (Public Edge)', en: 'Public Edge' },
  { id: 'dmz', subnet: '172.16.10.', ar: 'منزوعة السلاح (DMZ)', en: 'DMZ Zone' },
  { id: 'lan', subnet: '10.10.20.', ar: 'الشبكة الداخلية (LAN)', en: 'Internal LAN' },
  { id: 'db', subnet: '10.10.99.', ar: 'بيانات معزولة (Isolated DB)', en: 'Isolated DB' }
];

const SCENARIOS = [
  {
    id: 'net-dmz',
    xp: 60,
    ar: {
      title: 'السيناريو 1: عزل الويب وقاعدة البيانات (DMZ)',
      diff: 'أساسي',
      goal: 'أضف Firewall بين الراوتر والسيرفرات، ضع Web-App (:443) في DMZ، وانقل Finance-DB (:3306) إلى Isolated DB واضبط سياسة Firewall على Strict.'
    },
    en: {
      title: 'Scenario 1: Web & Database Segmentation (DMZ)',
      diff: 'Standard',
      goal: 'Insert a Firewall between Router and Servers, keep Web-App (:443) in DMZ, move Finance-DB (:3306) to Isolated DB, and set Firewall to Strict.'
    },
    starterNodes: [
      { id: 'n1', type: 'router', label: 'Edge-Router', zone: 'public', service: 'gateway', fwPolicy: 'allow_all', x: 14, y: 50 },
      { id: 'n2', type: 'server', label: 'Web-App', zone: 'dmz', service: 'https_443', fwPolicy: 'allow_all', x: 52, y: 28 },
      { id: 'n3', type: 'server', label: 'Finance-DB', zone: 'public', service: 'mysql_3306', fwPolicy: 'allow_all', x: 84, y: 72 }
    ],
    starterLinks: [{ from: 'n1', to: 'n3' }]
  },
  {
    id: 'net-corp',
    xp: 75,
    ar: {
      title: 'السيناريو 2: تأمين شبكة الموظفين (Corporate LAN)',
      diff: 'متوسط',
      goal: 'صل Router ← Firewall (Strict) ← Switch (LAN) ← حاسوب موظف (PC) + خادم داخلي (:443) في منطقة LAN.'
    },
    en: {
      title: 'Scenario 2: Hardened Corporate LAN',
      diff: 'Intermediate',
      goal: 'Wire Router -> Firewall (Strict) -> Switch (LAN) -> Workstation PC + Internal HTTPS Server.'
    },
    starterNodes: [
      { id: 'n1', type: 'router', label: 'ISP-Router', zone: 'public', service: 'gateway', fwPolicy: 'allow_all', x: 14, y: 50 },
      { id: 'n2', type: 'switch', label: 'Core-Switch', zone: 'lan', service: 'switching', fwPolicy: 'allow_all', x: 58, y: 50 },
      { id: 'n3', type: 'pc', label: 'Staff-PC-01', zone: 'lan', service: 'client', fwPolicy: 'allow_all', x: 85, y: 28 }
    ],
    starterLinks: [
      { from: 'n1', to: 'n2' },
      { from: 'n2', to: 'n3' }
    ]
  },
  {
    id: 'net-zerotrust',
    xp: 95,
    ar: {
      title: 'السيناريو 3: شبكة متكاملة متعددة المناطق (Zero Trust)',
      diff: 'متقدم',
      goal: 'ابنِ بنية كاملة: Router ← Firewall (Strict) ← خادم ويب في DMZ + Switch داخلي يربط PC في LAN وقاعدة بيانات :3306 في Isolated DB.'
    },
    en: {
      title: 'Scenario 3: Zero-Trust Multi-Zone Architecture',
      diff: 'Advanced',
      goal: 'Architect Router -> Firewall (Strict) -> DMZ Web (:443) + LAN Switch -> PC + Isolated DB (:3306).'
    },
    starterNodes: [
      { id: 'n1', type: 'router', label: 'Gateway-01', zone: 'public', service: 'gateway', fwPolicy: 'allow_all', x: 12, y: 50 },
      { id: 'n2', type: 'firewall', label: 'Perimeter-FW', zone: 'dmz', service: 'filtering', fwPolicy: 'strict', x: 36, y: 50 },
      { id: 'n3', type: 'server', label: 'Portal-Web', zone: 'dmz', service: 'http_80', fwPolicy: 'allow_all', x: 54, y: 24 }
    ],
    starterLinks: [
      { from: 'n1', to: 'n2' },
      { from: 'n2', to: 'n3' }
    ]
  }
];

function createDeviceSvg(type) {
  switch (type) {
    case 'router':
      return svgEl(
        'svg',
        { viewBox: '0 0 28 28', className: 'nb-dev-svg', 'aria-hidden': 'true' },
        svgEl('circle', { cx: 14, cy: 14, r: 10.5, fill: 'rgba(56,189,248,0.16)', stroke: 'currentColor', 'stroke-width': 1.8 }),
        svgEl('path', { d: 'M8.5 14 H19.5 M14 8.5 V19.5 M16.8 11.2 L19.5 14 L16.8 16.8 M11.2 11.2 L8.5 14 L11.2 16.8', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round' })
      );
    case 'firewall':
      return svgEl(
        'svg',
        { viewBox: '0 0 28 28', className: 'nb-dev-svg', 'aria-hidden': 'true' },
        svgEl('rect', { x: 4, y: 5, width: 20, height: 18, rx: 3, fill: 'rgba(255,184,0,0.18)', stroke: 'currentColor', 'stroke-width': 1.8 }),
        svgEl('line', { x1: 4, y1: 11, x2: 24, y2: 11, stroke: 'currentColor', 'stroke-width': 1.4 }),
        svgEl('line', { x1: 4, y1: 17, x2: 24, y2: 17, stroke: 'currentColor', 'stroke-width': 1.4 }),
        svgEl('line', { x1: 14, y1: 5, x2: 14, y2: 11, stroke: 'currentColor', 'stroke-width': 1.4 }),
        svgEl('line', { x1: 10, y1: 11, x2: 10, y2: 17, stroke: 'currentColor', 'stroke-width': 1.4 }),
        svgEl('line', { x1: 18, y1: 11, x2: 18, y2: 17, stroke: 'currentColor', 'stroke-width': 1.4 })
      );
    case 'switch':
      return svgEl(
        'svg',
        { viewBox: '0 0 28 28', className: 'nb-dev-svg', 'aria-hidden': 'true' },
        svgEl('rect', { x: 3, y: 8, width: 22, height: 12, rx: 3, fill: 'rgba(168,85,247,0.18)', stroke: 'currentColor', 'stroke-width': 1.8 }),
        svgEl('circle', { cx: 8, cy: 14, r: 1.7, fill: 'currentColor' }),
        svgEl('circle', { cx: 14, cy: 14, r: 1.7, fill: 'currentColor' }),
        svgEl('circle', { cx: 20, cy: 14, r: 1.7, fill: 'currentColor' })
      );
    case 'server':
      return svgEl(
        'svg',
        { viewBox: '0 0 28 28', className: 'nb-dev-svg', 'aria-hidden': 'true' },
        svgEl('rect', { x: 6, y: 4, width: 16, height: 20, rx: 3, fill: 'rgba(16,232,138,0.16)', stroke: 'currentColor', 'stroke-width': 1.8 }),
        svgEl('line', { x1: 10, y1: 10, x2: 18, y2: 10, stroke: 'currentColor', 'stroke-width': 1.8 }),
        svgEl('line', { x1: 10, y1: 15, x2: 18, y2: 15, stroke: 'currentColor', 'stroke-width': 1.8 }),
        svgEl('circle', { cx: 14, cy: 20, r: 1.4, fill: 'currentColor' })
      );
    default:
      return svgEl(
        'svg',
        { viewBox: '0 0 28 28', className: 'nb-dev-svg', 'aria-hidden': 'true' },
        svgEl('rect', { x: 4, y: 5, width: 20, height: 14, rx: 2.5, fill: 'rgba(0,240,255,0.16)', stroke: 'currentColor', 'stroke-width': 1.8 }),
        svgEl('line', { x1: 10, y1: 23, x2: 18, y2: 23, stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }),
        svgEl('line', { x1: 14, y1: 19, x2: 14, y2: 23, stroke: 'currentColor', 'stroke-width': 1.8 })
      );
  }
}

function getZoneIp(node, idx) {
  const z = ZONES.find((item) => item.id === node.zone) || ZONES[2];
  return `${z.subnet}${10 + idx}`;
}

function zoneFromXPct(xPct) {
  if (xPct < 33) return 'public';
  if (xPct < 66) return 'dmz';
  return 'lan';
}

function buildAdjacency(nodes, links, excludedNodeIds = new Set()) {
  const adj = new Map();
  nodes.forEach((n) => {
    if (!excludedNodeIds.has(n.id)) adj.set(n.id, []);
  });
  links.forEach((l) => {
    if (excludedNodeIds.has(l.from) || excludedNodeIds.has(l.to)) return;
    adj.get(l.from)?.push(l.to);
    adj.get(l.to)?.push(l.from);
  });
  return adj;
}

function canReachWithoutFirewall(startIds, targetIds, nodes, links) {
  const fwIds = new Set(nodes.filter((n) => n.type === 'firewall').map((n) => n.id));
  const adj = buildAdjacency(nodes, links, fwIds);
  const visited = new Set();
  const queue = startIds.filter((id) => !fwIds.has(id));
  while (queue.length > 0) {
    const cur = queue.shift();
    if (targetIds.includes(cur)) return true;
    if (visited.has(cur)) continue;
    visited.add(cur);
    (adj.get(cur) || []).forEach((nxt) => { if (!visited.has(nxt)) queue.push(nxt); });
  }
  return false;
}

function canReachAny(startIds, targetIds, nodes, links) {
  const adj = buildAdjacency(nodes, links);
  const visited = new Set();
  const queue = [...startIds];
  while (queue.length > 0) {
    const cur = queue.shift();
    if (targetIds.includes(cur)) return true;
    if (visited.has(cur)) continue;
    visited.add(cur);
    (adj.get(cur) || []).forEach((nxt) => { if (!visited.has(nxt)) queue.push(nxt); });
  }
  return false;
}

function evaluateTopology(scenarioId, nodes, links, isAr) {
  const issues = [];
  let penalty = 0;

  const routers = nodes.filter((n) => n.type === 'router');
  const firewalls = nodes.filter((n) => n.type === 'firewall');
  const switches = nodes.filter((n) => n.type === 'switch');
  const servers = nodes.filter((n) => n.type === 'server');
  const pcs = nodes.filter((n) => n.type === 'pc');

  if (routers.length === 0) {
    penalty += 25;
    issues.push(isAr ? 'أضف موجّهًا (Router) كبوابة للشبكة.' : 'Add a Router as the network edge gateway.');
  }
  if (firewalls.length === 0) {
    penalty += 30;
    issues.push(isAr ? 'الشبكة بدون جدار حماية (Firewall)! أضفه لعزل الهجمات.' : 'Missing Firewall! Add a Firewall to filter untrusted traffic.');
  } else {
    const weakFw = firewalls.find((f) => f.fwPolicy === 'allow_all');
    if (weakFw) {
      penalty += 20;
      issues.push(isAr ? `الجدار الناري (${weakFw.label}) على وضع Allow All — غيّره إلى Strict (حظر 3306 والسماح بـ 443).` : `Firewall (${weakFw.label}) is set to Allow All — switch to Strict policy.`);
    }
  }

  const routerIds = routers.map((r) => r.id);
  const serverIds = servers.map((s) => s.id);
  const pcIds = pcs.map((p) => p.id);

  const bypassServer = routerIds.length && serverIds.length && canReachWithoutFirewall(routerIds, serverIds, nodes, links);
  const bypassPc = routerIds.length && pcIds.length && canReachWithoutFirewall(routerIds, pcIds, nodes, links);

  if (bypassServer) {
    penalty += 30;
    issues.push(isAr ? 'خطر حرج: الخادم متصل بالراوتر بدون المرور عبر جدار الحماية!' : 'Critical: A Server is reachable from the Router bypassing the Firewall!');
  }
  if (bypassPc) {
    penalty += 15;
    issues.push(isAr ? 'خطر: أجهزة المستخدمين متصلة مباشرة بالراوتر بدون حماية Firewall.' : 'Warning: Workstations reach the Router without passing through a Firewall.');
  }

  const httpPlain = servers.find((s) => s.service === 'http_80');
  if (httpPlain) {
    penalty += 15;
    issues.push(isAr ? `الخادم (${httpPlain.label}) يعمل بـ HTTP 80 غير المشفر — حوّله إلى HTTPS 443.` : `Server (${httpPlain.label}) uses plaintext HTTP 80 — upgrade to HTTPS 443.`);
  }

  if (scenarioId === 'net-dmz' || scenarioId === 'net-zerotrust') {
    const webSrv = servers.find((s) => s.service === 'https_443');
    const dbSrv = servers.find((s) => s.service === 'mysql_3306');
    if (!webSrv) {
      penalty += 15;
      issues.push(isAr ? 'تأكد من وجود خادم ويب على خدمة HTTPS (:443).' : 'Ensure a Web Server runs HTTPS (:443).');
    } else if (webSrv.zone !== 'dmz') {
      penalty += 10;
      issues.push(isAr ? 'انقل خادم الويب إلى منطقة DMZ لفصله عن الشبكة الداخلية.' : 'Place the Web Server inside the DMZ zone.');
    }

    if (!dbSrv) {
      penalty += 15;
      issues.push(isAr ? 'تأكد من وجود خادم قاعدة بيانات (MySQL :3306).' : 'Ensure a Database Server (MySQL :3306) exists.');
    } else if (dbSrv.zone !== 'db') {
      penalty += 20;
      issues.push(isAr ? 'قاعدة البيانات يجب أن تكون في المنطقة المعزولة (Isolated DB Zone).' : 'Move the Database Server into the Isolated DB Zone.');
    }

    if (routerIds.length && webSrv && !canReachAny(routerIds, [webSrv.id], nodes, links)) {
      penalty += 10;
      issues.push(isAr ? 'صِل خادم الويب بالجدار الناري المتصل بالراوتر لكي يعمل الموقع.' : 'Connect the Web Server behind the Firewall linked to the Router.');
    }
    if (routerIds.length && dbSrv && !canReachAny(routerIds, [dbSrv.id], nodes, links)) {
      penalty += 10;
      issues.push(isAr ? 'صِل قاعدة البيانات داخل المسار المحمي خلف الجدار الناري.' : 'Connect the Database Server behind the Firewall.');
    }
  }

  if (scenarioId === 'net-corp' || scenarioId === 'net-zerotrust') {
    if (switches.length === 0) {
      penalty += 15;
      issues.push(isAr ? 'أضف Switch لتوصيل أجهزة الشبكة الداخلية (LAN).' : 'Add a Switch to connect Internal LAN devices.');
    }
    if (pcs.length === 0) {
      penalty += 10;
      issues.push(isAr ? 'أضف جهاز حاسوب (PC) داخل منطقة LAN.' : 'Add at least one Computer (PC) inside LAN.');
    }
    if (routerIds.length && switches.length && !canReachAny(routerIds, switches.map((s) => s.id), nodes, links)) {
      penalty += 10;
      issues.push(isAr ? 'اربط الـ Switch بالـ Firewall المتصل بالـ Router.' : 'Connect the Switch behind the Firewall.');
    }
  }

  const securityScore = Math.max(0, Math.min(100, 100 - penalty));
  return {
    passed: issues.length === 0,
    securityScore,
    bypassServer,
    hasStrictFw: firewalls.some((f) => f.fwPolicy === 'strict'),
    issues
  };
}

export function createNetworkBuilderSim({ lang = 'ar', onStateChange } = {}) {
  const isAr = lang === 'ar';
  let scenarioIdx = 0;
  let nodes = structuredClone(SCENARIOS[0].starterNodes);
  let links = structuredClone(SCENARIOS[0].starterLinks);
  let selectedId = nodes[0]?.id || null;
  let connectMode = false;
  let linkStartId = null;
  let simActive = true;
  let evalResult = null;
  let nodeSeq = 10;

  const root = el('div', { className: 'nb-root', dir: isAr ? 'rtl' : 'ltr' });

  const loadScenario = (idx) => {
    scenarioIdx = idx;
    const sc = SCENARIOS[scenarioIdx] || SCENARIOS[0];
    nodes = structuredClone(sc.starterNodes);
    links = structuredClone(sc.starterLinks);
    selectedId = nodes[0]?.id || null;
    connectMode = false;
    linkStartId = null;
    simActive = true;
    evalResult = null;
    draw();
  };

  const autoArrangeNodes = () => {
    const colOrder = { public: 14, dmz: 48, lan: 82, db: 82 };
    const buckets = { public: [], dmz: [], lan: [], db: [] };
    nodes.forEach((n) => (buckets[n.zone] || buckets.lan).push(n));

    ['public', 'dmz'].forEach((z) => {
      const list = buckets[z];
      list.forEach((n, i) => {
        n.x = colOrder[z];
        n.y = Math.round(((i + 1) / (list.length + 1)) * 100);
      });
    });

    const rightList = [...buckets.lan, ...buckets.db];
    rightList.forEach((n, i) => {
      n.x = 82;
      n.y = Math.round(((i + 1) / (rightList.length + 1)) * 100);
    });
    draw();
  };

  const addDevice = (typeId, xPct = null, yPct = null) => {
    nodeSeq += 1;
    const id = `n${nodeSeq}`;
    const detectedZone = xPct !== null ? zoneFromXPct(xPct) : (typeId === 'router' ? 'public' : typeId === 'firewall' || typeId === 'server' ? 'dmz' : 'lan');
    nodes.push({
      id,
      type: typeId,
      label: `${typeId.toUpperCase()}-${nodeSeq}`,
      zone: detectedZone,
      service: typeId === 'server' ? 'https_443' : typeId === 'router' ? 'gateway' : 'client',
      fwPolicy: typeId === 'firewall' ? 'strict' : 'allow_all',
      x: xPct !== null ? Math.max(8, Math.min(92, xPct)) : (detectedZone === 'public' ? 14 : detectedZone === 'dmz' ? 48 : 82),
      y: yPct !== null ? Math.max(14, Math.min(86, yPct)) : 24 + ((nodes.length * 19) % 56)
    });
    selectedId = id;
    evalResult = null;
    draw();
  };

  const draw = () => {
    clearElement(root);
    const sc = SCENARIOS[scenarioIdx] || SCENARIOS[0];
    const scInfo = sc[lang] || sc.ar;
    const progress = getProgress();
    const solvedList = progress.networkScenariosSolved || [];
    const liveAudit = evaluateTopology(sc.id, nodes, links, isAr);
    const selectedNode = nodes.find((n) => n.id === selectedId) || null;
    const scoreColor = liveAudit.securityScore >= 90 ? '#10e88a' : liveAudit.securityScore >= 60 ? '#ffb800' : '#ff4d6d';

    // SVG Wire Layer (updated live during drag!)
    const wiresSvg = svgEl('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', className: 'nb-wires-svg', 'aria-hidden': 'true' });
    const wireLineRefs = [];

    links.forEach((lk, idx) => {
      const a = nodes.find((n) => n.id === lk.from);
      const b = nodes.find((n) => n.id === lk.to);
      if (!a || !b) return;
      const touchesFw = a.type === 'firewall' || b.type === 'firewall';
      const touchesUnprotectedDb =
        (a.service === 'mysql_3306' && b.type === 'router') ||
        (b.service === 'mysql_3306' && a.type === 'router');

      const strokeColor = touchesUnprotectedDb
        ? '#ff4d6d'
        : touchesFw && liveAudit.hasStrictFw
          ? '#10e88a'
          : '#00f0ff';

      const glowLine = svgEl('line', {
        x1: a.x, y1: a.y, x2: b.x, y2: b.y,
        stroke: strokeColor,
        'stroke-width': '2.1',
        opacity: '0.2'
      });

      const coreLine = svgEl('line', {
        x1: a.x, y1: a.y, x2: b.x, y2: b.y,
        stroke: strokeColor,
        'stroke-width': simActive ? '0.95' : '0.7',
        'stroke-dasharray': simActive ? '2.4 1.5' : null,
        className: simActive ? 'nb-wire-flow' : null
      });

      wireLineRefs.push({ lk, glowLine, coreLine });
      wiresSvg.append(glowLine, coreLine);

      if (simActive) {
        wiresSvg.append(
          svgEl('circle', { r: '1.45', fill: touchesUnprotectedDb ? '#ff4d6d' : '#ffffff' },
            svgEl('animateMotion', {
              dur: `${1.25 + (idx % 3) * 0.35}s`,
              repeatCount: 'indefinite',
              path: `M ${a.x} ${a.y} L ${b.x} ${b.y}`
            })
          )
        );
      }
    });

    // Zone Guide Columns behind canvas
    const zoneBands = el(
      'div',
      { className: 'nb-zone-bands', 'aria-hidden': 'true' },
      el('div', { className: 'nb-zone-band nb-zone-band--pub' }, el('span', { className: 'text-mono' }, '01 · PUBLIC / EDGE')),
      el('div', { className: 'nb-zone-band nb-zone-band--dmz' }, el('span', { className: 'text-mono' }, '02 · DMZ')),
      el('div', { className: 'nb-zone-band nb-zone-band--lan' }, el('span', { className: 'text-mono' }, '03 · INTERNAL LAN / DB'))
    );

    const boardEl = el(
      'div',
      {
        className: connectMode ? 'nb-canvas nb-canvas--connect' : 'nb-canvas',
        dir: 'ltr',
        onDragover: (e) => { e.preventDefault(); },
        onDrop: (e) => {
          e.preventDefault();
          const typeId = e.dataTransfer?.getData('text/plain');
          if (!typeId || !DEVICE_TYPES.some((d) => d.id === typeId)) return;
          const rect = boardEl.getBoundingClientRect();
          const xp = ((e.clientX - rect.left) / rect.width) * 100;
          const yp = ((e.clientY - rect.top) / rect.height) * 100;
          addDevice(typeId, xp, yp);
        }
      },
      zoneBands,
      wiresSvg
    );

    nodes.forEach((node, nIdx) => {
      const meta = DEVICE_TYPES.find((d) => d.id === node.type) || DEVICE_TYPES[0];
      const isSel = node.id === selectedId;
      const isLinkSrc = connectMode && linkStartId === node.id;
      const isExposedDb = node.service === 'mysql_3306' && node.zone === 'public';

      const nodeBtn = el(
        'button',
        {
          type: 'button',
          className: [
            'nb-node',
            isSel ? 'nb-node--selected' : '',
            isLinkSrc ? 'nb-node--linking' : '',
            isExposedDb ? 'nb-node--danger' : ''
          ].filter(Boolean).join(' '),
          style: { left: `${node.x}%`, top: `${node.y}%`, '--dev-color': isExposedDb ? '#ff4d6d' : meta.color },
          onPointerdown: (e) => {
            if (connectMode || e.button !== 0) return;
            const startX = e.clientX;
            const startY = e.clientY;
            const origX = node.x;
            const origY = node.y;
            let moved = false;

            const onMove = (me) => {
              const dx = me.clientX - startX;
              const dy = me.clientY - startY;
              if (!moved && Math.hypot(dx, dy) < 5) return;
              moved = true;
              const rect = boardEl.getBoundingClientRect();
              node.x = Math.max(8, Math.min(92, origX + (dx / rect.width) * 100));
              node.y = Math.max(14, Math.min(86, origY + (dy / rect.height) * 100));
              nodeBtn.style.left = `${node.x}%`;
              nodeBtn.style.top = `${node.y}%`;
              // Real-time 60fps wire sync while dragging
              wireLineRefs.forEach(({ lk, glowLine, coreLine }) => {
                if (lk.from === node.id) {
                  glowLine.setAttribute('x1', node.x); glowLine.setAttribute('y1', node.y);
                  coreLine.setAttribute('x1', node.x); coreLine.setAttribute('y1', node.y);
                } else if (lk.to === node.id) {
                  glowLine.setAttribute('x2', node.x); glowLine.setAttribute('y2', node.y);
                  coreLine.setAttribute('x2', node.x); coreLine.setAttribute('y2', node.y);
                }
              });
            };

            const onUp = () => {
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', onUp);
              if (moved) draw();
            };

            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
          },
          onClick: () => {
            if (connectMode) {
              if (!linkStartId) {
                linkStartId = node.id;
                draw();
                return;
              }
              if (linkStartId !== node.id) {
                const exists = links.some((l) => (l.from === linkStartId && l.to === node.id) || (l.from === node.id && l.to === linkStartId));
                if (!exists) links.push({ from: linkStartId, to: node.id });
              }
              linkStartId = null;
              evalResult = null;
              draw();
              return;
            }
            selectedId = node.id;
            draw();
          }
        },
        el('span', { className: 'nb-node__led', 'aria-hidden': 'true' }),
        el('div', { className: 'nb-node__icon' }, createDeviceSvg(node.type)),
        el('span', { className: 'nb-node__label text-mono' }, node.label),
        el('span', { className: 'nb-node__zone text-mono' }, `${node.zone.toUpperCase()} · ${getZoneIp(node, nIdx)}`)
      );
      boardEl.append(nodeBtn);
    });

    const nodeLinks = selectedNode
      ? links.filter((l) => l.from === selectedNode.id || l.to === selectedNode.id)
      : [];
    const availablePeers = selectedNode
      ? nodes.filter((n) => n.id !== selectedNode.id && !nodeLinks.some((l) => l.from === n.id || l.to === n.id))
      : [];

    // Simulated Telemetry Feed
    const telemetryLines = [];
    if (liveAudit.bypassServer) {
      telemetryLines.push({ tone: 'crit', text: '[ALERT] External packet reached Server bypassing Firewall! Route through Firewall first.' });
    } else if (liveAudit.hasStrictFw && links.length > 0) {
      telemetryLines.push({ tone: 'ok', text: '[PASS] Edge-Router -> Firewall -> HTTPS (:443) TLS 1.3 traffic verified ✓' });
      telemetryLines.push({ tone: 'ok', text: '[DROP] External probe -> MySQL (:3306) blocked by Firewall Strict Policy ✓' });
    } else {
      telemetryLines.push({ tone: 'warn', text: '[INFO] Connect Router -> Firewall (Strict) -> Servers/Switch to secure traffic flow.' });
    }

    root.append(
      // Scenario Cards Bar
      el(
        'div',
        { className: 'nb-scenarios-grid', role: 'tablist' },
        SCENARIOS.map((s, i) => {
          const info = s[lang] || s.ar;
          const active = i === scenarioIdx;
          const done = solvedList.includes(s.id);
          return el(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': active ? 'true' : 'false',
              className: active ? 'cyber-tech-card nb-sc-card nb-sc-card--active' : 'cyber-tech-card nb-sc-card',
              style: { '--pod-accent': done ? '#10e88a' : '#00f0ff' },
              onClick: () => loadScenario(i)
            },
            el('span', { className: 'tech-electric-rail', 'aria-hidden': 'true' }),
            el(
              'div',
              { className: 'nb-sc-card__top' },
              el('span', { className: 'cyber-badge cyber-badge--cyan' }, info.diff),
              el('span', { className: done ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple' }, done ? (isAr ? 'مُجتاز ✓' : 'Passed ✓') : `+${s.xp} XP`)
            ),
            el('strong', { className: 'nb-sc-card__title' }, info.title),
            el('span', { className: 'ret-note-text' }, info.goal)
          );
        })
      ),

      // Main Electric Controls + Live Security Meter
      el(
        'section',
        { className: 'cyber-card cyber-tech-card nb-control-deck' },
        el('span', { className: 'tech-electric-rail', 'aria-hidden': 'true' }),
        el(
          'div',
          { className: 'nb-deck-top' },
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'tech-live-pill' }, el('i', { className: 'tech-led', 'aria-hidden': 'true' }), el('span', {}, isAr ? 'إضافة أجهزة:' : 'Add Hardware:')),
            DEVICE_TYPES.map((dev) =>
              el(
                'button',
                {
                  type: 'button',
                  draggable: 'true',
                  className: 'nb-palette-btn',
                  style: { '--dev-color': dev.color },
                  onDragstart: (e) => { e.dataTransfer?.setData('text/plain', dev.id); },
                  onClick: () => addDevice(dev.id)
                },
                createDeviceSvg(dev.id),
                el('span', {}, isAr ? dev.ar : dev.en)
              )
            )
          ),
          el(
            'div',
            { className: 'nb-score-pill', style: { '--sc-c': scoreColor } },
            el('span', { className: 'ret-note-text' }, isAr ? 'أمان الشبكة:' : 'Security Score:'),
            el('bdi', { dir: 'ltr', className: 'text-mono', style: { color: scoreColor, fontWeight: 800, fontSize: '1.05rem' } }, `${liveAudit.securityScore}%`)
          )
        ),
        el(
          'div',
          { className: 'nb-deck-actions' },
          el(
            'div',
            { className: 'cluster' },
            el(
              'button',
              {
                type: 'button',
                className: connectMode ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => { connectMode = !connectMode; linkStartId = null; draw(); }
              },
              createIcon('network'),
              el('span', {}, connectMode ? (linkStartId ? (isAr ? 'اختر الجهاز الثاني...' : 'Pick 2nd node...') : (isAr ? 'اختر الجهاز الأول...' : 'Pick 1st node...')) : (isAr ? 'توصيل جهازين' : 'Wire Devices'))
            ),
            el(
              'button',
              {
                type: 'button',
                className: simActive ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => { simActive = !simActive; draw(); }
              },
              createIcon('play'),
              el('span', {}, simActive ? (isAr ? 'إيقاف الترافيك' : 'Pause Flow') : (isAr ? 'تشغيل الترافيك' : 'Run Traffic'))
            ),
            el(
              'button',
              { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: autoArrangeNodes },
              createIcon('layers'),
              el('span', {}, isAr ? 'ترتيب تلقائي' : 'Auto-Layout')
            ),
            el(
              'button',
              { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => loadScenario(scenarioIdx) },
              createIcon('x'),
              el('span', {}, isAr ? 'إعادة ضبط' : 'Reset')
            )
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
              onClick: () => {
                evalResult = evaluateTopology(sc.id, nodes, links, isAr);
                simActive = true;
                if (evalResult.passed) {
                  const p = getProgress();
                  if (!p.networkScenariosSolved.includes(sc.id)) {
                    p.networkScenariosSolved.push(sc.id);
                    saveProgress(p);
                  }
                  grantUniqueReward({
                    sourceType: 'network',
                    sourceId: sc.id,
                    actionType: 'lesson',
                    titleAr: `تصميم شبكة آمنة: ${sc.ar.title}`,
                    titleEn: `Completed Network Design: ${sc.en.title}`,
                    xpGain: sc.xp
                  });
                  if (onStateChange) onStateChange();
                }
                draw();
              }
            },
            createIcon('zap'),
            el('span', {}, isAr ? 'فحص وتقييم الشبكة' : 'Evaluate Design')
          )
        )
      ),

      // Interactive Canvas + Device Inspector
      el(
        'div',
        { className: 'nb-workspace-grid' },
        el(
          'div',
          { className: 'nb-canvas-col' },
          boardEl,
          el(
            'div',
            { className: 'nb-telemetry-box', dir: 'ltr' },
            telemetryLines.map((tl) =>
              el('div', { className: `soc-log-line soc-log-line--${tl.tone} text-mono` }, el('span', { className: 'soc-log-msg' }, tl.text))
            )
          )
        ),
        el(
          'aside',
          { className: 'cyber-card cyber-tech-card nb-inspector' },
          el('span', { className: 'tech-electric-rail', 'aria-hidden': 'true' }),
          selectedNode
            ? [
                el(
                  'div',
                  { className: 'cyber-card__header' },
                  el('div', { className: 'cluster' }, el('span', { className: 'tech-led', 'aria-hidden': 'true' }), el('strong', { className: 'ret-section-heading' }, selectedNode.label)),
                  el('button', { type: 'button', className: 'cyber-btn cyber-btn--danger cyber-btn--sm', onClick: () => { links = links.filter((l) => l.from !== selectedNode.id && l.to !== selectedNode.id); nodes = nodes.filter((n) => n.id !== selectedNode.id); selectedId = nodes[0]?.id || null; evalResult = null; draw(); } }, createIcon('x'), el('span', {}, isAr ? 'حذف' : 'Remove'))
                ),
                el(
                  'label',
                  { className: 'auth-field' },
                  el('span', { className: 'auth-label' }, isAr ? 'اسم الجهاز:' : 'Device Label:'),
                  el('input', {
                    type: 'text',
                    className: 'ret-daily-input ret-mono',
                    dir: 'ltr',
                    value: selectedNode.label,
                    onInput: (e) => { selectedNode.label = e.target.value || selectedNode.id; },
                    onBlur: () => draw()
                  })
                ),
                el(
                  'label',
                  { className: 'auth-field' },
                  el('span', { className: 'auth-label' }, isAr ? 'المنطقة الشبكية (Zone):' : 'Network Zone:'),
                  el('select', { className: 'ctf-compact-select', onChange: (e) => { selectedNode.zone = e.target.value; evalResult = null; draw(); } }, ZONES.map((z) => el('option', { value: z.id, selected: selectedNode.zone === z.id }, isAr ? z.ar : z.en)))
                ),
                selectedNode.type === 'server'
                  ? el(
                      'label',
                      { className: 'auth-field' },
                      el('span', { className: 'auth-label' }, isAr ? 'الخدمة والمنفذ:' : 'Service & Port:'),
                      el('select', { className: 'ctf-compact-select', onChange: (e) => { selectedNode.service = e.target.value; evalResult = null; draw(); } }, [
                        el('option', { value: 'https_443', selected: selectedNode.service === 'https_443' }, 'Web HTTPS (:443)'),
                        el('option', { value: 'http_80', selected: selectedNode.service === 'http_80' }, 'Web HTTP Plaintext (:80)'),
                        el('option', { value: 'mysql_3306', selected: selectedNode.service === 'mysql_3306' }, 'MySQL Database (:3306)')
                      ])
                    )
                  : null,
                selectedNode.type === 'firewall'
                  ? el(
                      'label',
                      { className: 'auth-field' },
                      el('span', { className: 'auth-label' }, isAr ? 'سياسة الجدار الناري:' : 'Firewall Policy:'),
                      el('select', { className: 'ctf-compact-select', onChange: (e) => { selectedNode.fwPolicy = e.target.value; evalResult = null; draw(); } }, [
                        el('option', { value: 'strict', selected: selectedNode.fwPolicy === 'strict' }, isAr ? 'Strict: السماح بـ 443 فقط وحجب 3306' : 'Strict: Allow 443 / Block 3306'),
                        el('option', { value: 'allow_all', selected: selectedNode.fwPolicy === 'allow_all' }, isAr ? 'Allow All (مكشوف وغير آمن)' : 'Allow All (Unsafe)')
                      ])
                    )
                  : null,
                availablePeers.length > 0
                  ? el(
                      'label',
                      { className: 'auth-field' },
                      el('span', { className: 'auth-label' }, isAr ? 'توصيل سريع بـ:' : 'Quick Connect To:'),
                      el(
                        'select',
                        {
                          className: 'ctf-compact-select',
                          onChange: (e) => {
                            const targetId = e.target.value;
                            if (!targetId) return;
                            links.push({ from: selectedNode.id, to: targetId });
                            evalResult = null;
                            draw();
                          }
                        },
                        el('option', { value: '' }, isAr ? '-- اختر جهازًا للربط --' : '-- Pick device to link --'),
                        ...availablePeers.map((p) => el('option', { value: p.id }, `${p.label} (${p.zone.toUpperCase()})`))
                      )
                    )
                  : null,
                el(
                  'div',
                  { className: 'nb-links-list' },
                  el('span', { className: 'ret-note-text' }, isAr ? `الكابلات المتصلة (${nodeLinks.length}):` : `Active Cables (${nodeLinks.length}):`),
                  nodeLinks.length === 0
                    ? el('span', { className: 'ret-note-text' }, isAr ? 'غير متصل — اربطه بجهاز آخر.' : 'Unlinked — connect above.')
                    : nodeLinks.map((lk) => {
                        const peerId = lk.from === selectedNode.id ? lk.to : lk.from;
                        const peer = nodes.find((n) => n.id === peerId);
                        return el(
                          'div',
                          { className: 'nb-link-chip' },
                          el('span', { className: 'text-mono' }, `⚡ ${peer?.label || peerId}`),
                          el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': 'Unlink', onClick: () => { links = links.filter((x) => x !== lk); evalResult = null; draw(); } }, createIcon('x'))
                        );
                      })
                )
              ]
            : [el('p', { className: 'ret-note-text' }, isAr ? 'اضغط على أي جهاز في الخريطة لتعديل خصائصه.' : 'Click any device on the map to configure it.')]
        )
      ),

      evalResult
        ? el(
            'section',
            { className: evalResult.passed ? 'cyber-card p2-writeup-box' : 'cyber-card ctf-hint-box', role: 'status' },
            el('strong', {}, evalResult.passed ? (isAr ? `تصميم شبكي محصّن 100%! (+${sc.xp} XP)` : `Secure Network Architecture Verified 100%! (+${sc.xp} XP)`) : (isAr ? `درجة الأمان: ${evalResult.securityScore}% — تنبيهات يجب إصلاحها:` : `Security Score: ${evalResult.securityScore}% — Fix these issues:`)),
            !evalResult.passed
              ? el('ul', { className: 'attack-defense-list' }, evalResult.issues.map((iss) => el('li', {}, iss)))
              : null
          )
        : null
    );
    refreshIcons();
  };

  draw();
  return root;
}