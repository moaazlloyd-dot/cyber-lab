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
  { id: 'public', ar: 'عامة (Internet)', en: 'Public / Edge' },
  { id: 'dmz', ar: 'منطقة منزوعة السلاح (DMZ)', en: 'DMZ Zone' },
  { id: 'lan', ar: 'الشبكة الداخلية (LAN)', en: 'Internal LAN' },
  { id: 'db', ar: 'منطقة البيانات المعزولة (DB)', en: 'Isolated DB Zone' }
];

const SCENARIOS = [
  {
    id: 'net-dmz',
    xp: 60,
    ar: {
      title: 'السيناريو 1: تأمين خادم الويب وقاعدة البيانات (DMZ)',
      goal: 'ابنِ شبكة تتكون من Router ← Firewall ← Server (HTTPS 443 في DMZ) + Server (MySQL 3306 في Isolated DB)، واضبط الجدار الناري لمنع الوصول الخارجي لـ 3306.'
    },
    en: {
      title: 'Scenario 1: Web & Database Segmentation (DMZ)',
      goal: 'Build a topology with Router -> Firewall -> Web Server (HTTPS 443 in DMZ) + DB Server (MySQL 3306 in Isolated DB), and set Firewall to Block External 3306.'
    },
    starterNodes: [
      { id: 'n1', type: 'router', label: 'Edge-Router', zone: 'public', service: 'gateway', fwPolicy: 'allow_all', x: 14, y: 50 },
      { id: 'n2', type: 'server', label: 'Web-App', zone: 'dmz', service: 'https_443', fwPolicy: 'allow_all', x: 58, y: 26 },
      { id: 'n3', type: 'server', label: 'Finance-DB', zone: 'public', service: 'mysql_3306', fwPolicy: 'allow_all', x: 84, y: 74 }
    ],
    starterLinks: [
      { from: 'n1', to: 'n3' }
    ]
  },
  {
    id: 'net-corp',
    xp: 70,
    ar: {
      title: 'السيناريو 2: شبكة الشركة المحمية (Router + Firewall + Switch + PC)',
      goal: 'صمّم شبكة شركة تبدأ بـ Router يتصل بـ Firewall (سياسة Default Deny + 443)، ثم Switch في LAN متصل بجهاز موظف (PC) وخادم داخلي.'
    },
    en: {
      title: 'Scenario 2: Hardened Corporate LAN',
      goal: 'Connect Router -> Firewall (Strict Policy) -> Switch (LAN) -> Workstation PC + Internal Server.'
    },
    starterNodes: [
      { id: 'n1', type: 'router', label: 'ISP-Router', zone: 'public', service: 'gateway', fwPolicy: 'allow_all', x: 12, y: 50 },
      { id: 'n2', type: 'switch', label: 'Core-Switch', zone: 'lan', service: 'switching', fwPolicy: 'allow_all', x: 60, y: 50 },
      { id: 'n3', type: 'pc', label: 'Staff-PC-01', zone: 'lan', service: 'client', fwPolicy: 'allow_all', x: 86, y: 28 }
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
        svgEl('path', { d: 'M9 14 H19 M14 9 V19 M16.5 11.5 L19 14 L16.5 16.5 M11.5 11.5 L9 14 L11.5 16.5', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round' })
      );
    case 'firewall':
      return svgEl(
        'svg',
        { viewBox: '0 0 28 28', className: 'nb-dev-svg', 'aria-hidden': 'true' },
        svgEl('rect', { x: 4, y: 5, width: 20, height: 18, rx: 3, fill: 'rgba(255,184,0,0.16)', stroke: 'currentColor', 'stroke-width': 1.8 }),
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
        svgEl('circle', { cx: 8, cy: 14, r: 1.6, fill: 'currentColor' }),
        svgEl('circle', { cx: 14, cy: 14, r: 1.6, fill: 'currentColor' }),
        svgEl('circle', { cx: 20, cy: 14, r: 1.6, fill: 'currentColor' })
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
        svgEl('rect', { x: 4, y: 5, width: 20, height: 14, rx: 2.5, fill: 'rgba(0,240,255,0.15)', stroke: 'currentColor', 'stroke-width': 1.8 }),
        svgEl('line', { x1: 10, y1: 23, x2: 18, y2: 23, stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }),
        svgEl('line', { x1: 14, y1: 19, x2: 14, y2: 23, stroke: 'currentColor', 'stroke-width': 1.8 })
      );
  }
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
  const routers = nodes.filter((n) => n.type === 'router');
  const firewalls = nodes.filter((n) => n.type === 'firewall');
  const switches = nodes.filter((n) => n.type === 'switch');
  const servers = nodes.filter((n) => n.type === 'server');
  const pcs = nodes.filter((n) => n.type === 'pc');

  if (routers.length === 0) {
    issues.push(isAr ? 'أضف موجّهًا (Router) كبوابة للشبكة.' : 'Add a Router as the network edge gateway.');
  }
  if (firewalls.length === 0) {
    issues.push(isAr ? 'الشبكة بدون جدار حماية (Firewall)! أضفه لعزل الهجمات.' : 'Missing Firewall! Add a Firewall to filter untrusted traffic.');
  } else {
    const weakFw = firewalls.find((f) => f.fwPolicy === 'allow_all');
    if (weakFw) {
      issues.push(isAr ? `الجدار الناري (${weakFw.label}) على وضع Allow All — غيّره إلى Strict (حظر 3306 والسماح بـ 443).` : `Firewall (${weakFw.label}) is set to Allow All — switch to Strict policy.`);
    }
  }

  const routerIds = routers.map((r) => r.id);
  const serverIds = servers.map((s) => s.id);
  const pcIds = pcs.map((p) => p.id);

  if (routerIds.length && serverIds.length && canReachWithoutFirewall(routerIds, serverIds, nodes, links)) {
    issues.push(isAr ? 'خطر حرج: الخادم متصل بالراوتر بدون المرور عبر جدار الحماية!' : 'Critical: A Server is reachable from the Router bypassing the Firewall!');
  }
  if (routerIds.length && pcIds.length && canReachWithoutFirewall(routerIds, pcIds, nodes, links)) {
    issues.push(isAr ? 'خطر: أجهزة المستخدمين متصلة مباشرة بالراوتر بدون حماية Firewall.' : 'Warning: Workstations reach the Router without passing through a Firewall.');
  }

  const httpPlain = servers.find((s) => s.service === 'http_80');
  if (httpPlain) {
    issues.push(isAr ? `الخادم (${httpPlain.label}) يعمل بـ HTTP 80 غير المشفر — حوّله إلى HTTPS 443.` : `Server (${httpPlain.label}) uses plaintext HTTP 80 — upgrade to HTTPS 443.`);
  }

  if (scenarioId === 'net-dmz') {
    const webSrv = servers.find((s) => s.service === 'https_443');
    const dbSrv = servers.find((s) => s.service === 'mysql_3306');
    if (!webSrv) issues.push(isAr ? 'تأكد من وجود خادم ويب على خدمة HTTPS (:443).' : 'Ensure a Web Server runs HTTPS (:443).');
    else if (webSrv.zone !== 'dmz') issues.push(isAr ? 'انقل خادم الويب إلى منطقة DMZ لفصله عن الشبكة الداخلية.' : 'Place the Web Server inside the DMZ zone.');
    if (!dbSrv) issues.push(isAr ? 'تأكد من وجود خادم قاعدة بيانات (MySQL :3306).' : 'Ensure a Database Server (MySQL :3306) exists.');
    else if (dbSrv.zone !== 'db') issues.push(isAr ? 'قاعدة البيانات يجب أن تكون في المنطقة المعزولة (Isolated DB Zone) وليس public.' : 'Move the Database Server into the Isolated DB Zone.');
    if (routerIds.length && webSrv && !canReachAny(routerIds, [webSrv.id], nodes, links)) {
      issues.push(isAr ? 'صِل خادم الويب بالجدار الناري المتصل بالراوتر لكي يعمل الموقع.' : 'Connect the Web Server to the Firewall linked to the Router.');
    }
    if (routerIds.length && dbSrv && !canReachAny(routerIds, [dbSrv.id], nodes, links)) {
      issues.push(isAr ? 'صِل قاعدة البيانات عبر الجدار الناري بالشكل الآمن.' : 'Connect the Database Server behind the Firewall.');
    }
  } else {
    if (switches.length === 0) issues.push(isAr ? 'أضف Switch لتوصيل أجهزة الشبكة الداخلية (LAN).' : 'Add a Switch to connect Internal LAN devices.');
    if (pcs.length === 0) issues.push(isAr ? 'أضف جهاز حاسوب (PC) داخل الشبكة.' : 'Add at least one Computer (PC) inside LAN.');
    if (servers.length === 0) issues.push(isAr ? 'أضف خادمًا داخليًا (Server) متصلًا بالـ Switch.' : 'Add an internal Server connected to the Switch.');
    if (routerIds.length && switches.length && !canReachAny(routerIds, switches.map((s) => s.id), nodes, links)) {
      issues.push(isAr ? 'اربط الـ Switch بالـ Firewall المتصل بالـ Router.' : 'Connect the Switch behind the Firewall.');
    }
  }

  return { passed: issues.length === 0, issues };
}

export function createNetworkBuilderSim({ lang = 'ar', onStateChange } = {}) {
  const isAr = lang === 'ar';
  let scenarioIdx = 0;
  let nodes = structuredClone(SCENARIOS[0].starterNodes);
  let links = structuredClone(SCENARIOS[0].starterLinks);
  let selectedId = nodes[0]?.id || null;
  let connectMode = false;
  let linkStartId = null;
  let simActive = false;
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
    simActive = false;
    evalResult = null;
    draw();
  };

  const addDevice = (typeId, xPct = null, yPct = null) => {
    nodeSeq += 1;
    const meta = DEVICE_TYPES.find((d) => d.id === typeId) || DEVICE_TYPES[0];
    const id = `n${nodeSeq}`;
    const defaultZone = typeId === 'router' ? 'public' : typeId === 'firewall' ? 'dmz' : typeId === 'server' ? 'dmz' : 'lan';
    nodes.push({
      id,
      type: typeId,
      label: `${typeId.toUpperCase()}-${nodeSeq}`,
      zone: defaultZone,
      service: typeId === 'server' ? 'https_443' : typeId === 'router' ? 'gateway' : 'client',
      fwPolicy: typeId === 'firewall' ? 'strict' : 'allow_all',
      x: xPct !== null ? Math.max(8, Math.min(92, xPct)) : 28 + ((nodes.length * 11) % 52),
      y: yPct !== null ? Math.max(12, Math.min(88, yPct)) : 25 + ((nodes.length * 17) % 50)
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
    const isSolved = solvedList.includes(sc.id);
    const selectedNode = nodes.find((n) => n.id === selectedId) || null;

    // SVG Wire Layer
    const wiresSvg = svgEl('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', className: 'nb-wires-svg', 'aria-hidden': 'true' });
    links.forEach((lk, idx) => {
      const a = nodes.find((n) => n.id === lk.from);
      const b = nodes.find((n) => n.id === lk.to);
      if (!a || !b) return;
      const isFirewallWire = a.type === 'firewall' || b.type === 'firewall';
      const strokeColor = simActive ? (isFirewallWire ? '#10e88a' : '#00f0ff') : 'rgba(56, 189, 248, 0.55)';

      wiresSvg.append(
        svgEl('line', {
          x1: a.x, y1: a.y, x2: b.x, y2: b.y,
          stroke: strokeColor,
          'stroke-width': simActive ? '1.1' : '0.75',
          'stroke-dasharray': simActive ? '2.2 1.6' : null,
          className: simActive ? 'nb-wire-flow' : null
        })
      );

      if (simActive) {
        wiresSvg.append(
          svgEl('circle', { r: '1.35', fill: isFirewallWire ? '#10e88a' : '#ffb800' },
            svgEl('animateMotion', {
              dur: `${1.3 + (idx % 3) * 0.35}s`,
              repeatCount: 'indefinite',
              path: `M ${a.x} ${a.y} L ${b.x} ${b.y}`
            })
          )
        );
      }
    });

    // Interactive Topology Board
    const boardEl = el('div', {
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
    }, wiresSvg);

    nodes.forEach((node) => {
      const meta = DEVICE_TYPES.find((d) => d.id === node.type) || DEVICE_TYPES[0];
      const isSel = node.id === selectedId;
      const isLinkSrc = connectMode && linkStartId === node.id;

      const nodeBtn = el(
        'button',
        {
          type: 'button',
          className: [
            'nb-node',
            isSel ? 'nb-node--selected' : '',
            isLinkSrc ? 'nb-node--linking' : ''
          ].filter(Boolean).join(' '),
          style: { left: `${node.x}%`, top: `${node.y}%`, '--dev-color': meta.color },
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
              node.y = Math.max(12, Math.min(88, origY + (dy / rect.height) * 100));
              nodeBtn.style.left = `${node.x}%`;
              nodeBtn.style.top = `${node.y}%`;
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
        el('div', { className: 'nb-node__icon' }, createDeviceSvg(node.type)),
        el('span', { className: 'nb-node__label text-mono' }, node.label),
        el('span', { className: 'nb-node__zone text-mono' }, node.zone.toUpperCase())
      );
      boardEl.append(nodeBtn);
    });

    const nodeLinks = selectedNode
      ? links.filter((l) => l.from === selectedNode.id || l.to === selectedNode.id)
      : [];

    root.append(
      // Scenario Switcher Header
      el(
        'section',
        { className: 'cyber-card nb-header-card' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el(
            'div',
            {},
            el('div', { className: 'cluster' }, el('span', { className: 'cyber-badge cyber-badge--cyan' }, isAr ? 'منشئ الشبكات التفاعلي' : 'Network Builder'), isSolved ? el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? 'مُجتاز ✓' : 'Passed ✓') : el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--purple text-mono' }, `+${sc.xp} XP`)),
            el('h3', { className: 'ret-section-heading', style: { marginTop: '0.35rem' } }, scInfo.title)
          ),
          el('div', { className: 'cluster' }, SCENARIOS.map((s, i) =>
            el('button', { type: 'button', className: i === scenarioIdx ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => loadScenario(i) }, isAr ? `سيناريو ${i + 1}` : `Scenario ${i + 1}`)
          ))
        ),
        el('p', { className: 'ret-note-text' }, scInfo.goal)
      ),

      // Device Palette + Toolbar
      el(
        'div',
        { className: 'nb-toolbar' },
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: 'ret-note-text' }, isAr ? 'اسحب أو اضغط للإضافة:' : 'Drag or click to add:'),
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
          { className: 'cluster' },
          el(
            'button',
            {
              type: 'button',
              className: connectMode ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => { connectMode = !connectMode; linkStartId = null; draw(); }
            },
            createIcon('network'),
            el('span', {}, connectMode ? (linkStartId ? (isAr ? 'اختر الجهاز الثاني...' : 'Pick 2nd node...') : (isAr ? 'اختر الجهاز الأول...' : 'Pick 1st node...')) : (isAr ? 'ربط جهازين' : 'Connect Nodes'))
          ),
          el(
            'button',
            {
              type: 'button',
              className: simActive ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => { simActive = !simActive; draw(); }
            },
            createIcon('play'),
            el('span', {}, simActive ? (isAr ? 'إيقاف التدفق' : 'Stop Traffic') : (isAr ? 'محاكاة الترافيك' : 'Simulate Traffic'))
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
            createIcon('check'),
            el('span', {}, isAr ? 'تقييم التصميم' : 'Evaluate Design')
          )
        )
      ),

      // Canvas + Properties Inspector Split
      el(
        'div',
        { className: 'nb-workspace-grid' },
        el('div', { className: 'nb-canvas-wrap' }, boardEl),
        el(
          'aside',
          { className: 'cyber-card nb-inspector' },
          selectedNode
            ? [
                el('div', { className: 'cyber-card__header' }, el('strong', { className: 'ret-section-heading' }, isAr ? `خصائص: ${selectedNode.label}` : `Config: ${selectedNode.label}`), el('button', { type: 'button', className: 'cyber-btn cyber-btn--danger cyber-btn--sm', onClick: () => { links = links.filter((l) => l.from !== selectedNode.id && l.to !== selectedNode.id); nodes = nodes.filter((n) => n.id !== selectedNode.id); selectedId = nodes[0]?.id || null; evalResult = null; draw(); } }, createIcon('x'), el('span', {}, isAr ? 'حذف' : 'Remove'))),
                el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isAr ? 'المنطقة الشبكية (Zone / Segment):' : 'Network Zone:'), el('select', { className: 'ctf-compact-select', onChange: (e) => { selectedNode.zone = e.target.value; evalResult = null; draw(); } }, ZONES.map((z) => el('option', { value: z.id, selected: selectedNode.zone === z.id }, isAr ? z.ar : z.en)))),
                selectedNode.type === 'server'
                  ? el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isAr ? 'الخدمة والمنفذ:' : 'Service & Port:'), el('select', { className: 'ctf-compact-select', onChange: (e) => { selectedNode.service = e.target.value; evalResult = null; draw(); } }, [
                      el('option', { value: 'https_443', selected: selectedNode.service === 'https_443' }, 'Web HTTPS (:443)'),
                      el('option', { value: 'http_80', selected: selectedNode.service === 'http_80' }, 'Web HTTP Plaintext (:80)'),
                      el('option', { value: 'mysql_3306', selected: selectedNode.service === 'mysql_3306' }, 'MySQL Database (:3306)')
                    ]))
                  : null,
                selectedNode.type === 'firewall'
                  ? el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isAr ? 'سياسة الجدار الناري:' : 'Firewall Rule Policy:'), el('select', { className: 'ctf-compact-select', onChange: (e) => { selectedNode.fwPolicy = e.target.value; evalResult = null; draw(); } }, [
                      el('option', { value: 'strict', selected: selectedNode.fwPolicy === 'strict' }, isAr ? 'Strict: السماح بـ 443 فقط وحجب 3306' : 'Strict: Allow 443 Only / Block 3306'),
                      el('option', { value: 'allow_all', selected: selectedNode.fwPolicy === 'allow_all' }, isAr ? 'Allow All (غير آمن)' : 'Allow All (Unsafe)')
                    ]))
                  : null,
                el(
                  'div',
                  { className: 'nb-links-list' },
                  el('span', { className: 'ret-note-text' }, isAr ? `التوصيلات (${nodeLinks.length}):` : `Connections (${nodeLinks.length}):`),
                  nodeLinks.length === 0
                    ? el('span', { className: 'ret-note-text' }, isAr ? 'غير متصل — اضغط "ربط جهازين" بالأعلى.' : 'Unlinked — click "Connect Nodes" above.')
                    : nodeLinks.map((lk) => {
                        const peerId = lk.from === selectedNode.id ? lk.to : lk.from;
                        const peer = nodes.find((n) => n.id === peerId);
                        return el(
                          'div',
                          { className: 'nb-link-chip' },
                          el('span', { className: 'text-mono' }, `↔ ${peer?.label || peerId}`),
                          el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': 'Unlink', onClick: () => { links = links.filter((x) => x !== lk); evalResult = null; draw(); } }, createIcon('x'))
                        );
                      })
                )
              ]
            : [el('p', { className: 'ret-note-text' }, isAr ? 'اضغط على أي جهاز في المخطط لتعديل خصائصه.' : 'Click any node on the canvas to configure it.')]
        )
      ),

      evalResult
        ? el(
            'section',
            { className: evalResult.passed ? 'cyber-card p2-writeup-box' : 'cyber-card ctf-hint-box', role: 'status' },
            el('strong', {}, evalResult.passed ? (isAr ? `تصميم شبكي محصّن بنجاح! (+${sc.xp} XP)` : `Secure Network Architecture Verified! (+${sc.xp} XP)`) : (isAr ? 'ملاحظات أمان مكتشفة في التصميم:' : 'Configuration Issues Detected:')),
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