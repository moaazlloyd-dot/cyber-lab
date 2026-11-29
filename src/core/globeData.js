// Realistic continent polygons [lat, lon] with refined coastlines
export const WORLD_CONTINENT_POLYGONS = [
  // North & Central America
  [
    [71, -157], [70, -141], [69, -125], [68, -108], [64, -93], [60, -79],
    [59, -66], [53, -55], [47, -53], [44, -66], [42, -70], [40, -74],
    [35, -75], [31, -81], [25, -80], [29, -84], [29, -90], [26, -97],
    [21, -97], [21, -87], [16, -88], [13, -83], [9, -79], [8, -83],
    [13, -89], [16, -96], [20, -105], [24, -107], [29, -113], [32, -117],
    [38, -123], [45, -124], [49, -126], [56, -134], [60, -148], [61, -162], [66, -167]
  ],
  // Greenland
  [
    [83, -34], [79, -18], [72, -22], [65, -39], [60, -44], [67, -53], [75, -59], [81, -54]
  ],
  // South America
  [
    [11, -75], [10, -62], [6, -53], [1, -49], [-5, -35], [-13, -38],
    [-22, -41], [-26, -48], [-34, -53], [-41, -63], [-48, -66], [-55, -67],
    [-53, -74], [-43, -74], [-33, -71], [-20, -70], [-12, -77], [-5, -81],
    [2, -78], [8, -77]
  ],
  // Africa
  [
    [36, -6], [37, 10], [33, 12], [31, 19], [31, 32], [28, 34],
    [20, 38], [13, 43], [12, 51], [3, 46], [-4, 40], [-11, 40],
    [-19, 35], [-26, 33], [-34, 26], [-34, 18], [-27, 15], [-16, 12],
    [-6, 12], [4, 9], [5, -4], [8, -13], [15, -17], [22, -17],
    [28, -13], [33, -8]
  ],
  // Madagascar
  [
    [-12, 49], [-18, 49], [-25, 47], [-25, 44], [-17, 44]
  ],
  // Europe
  [
    [36, -9], [43, -9], [44, -2], [48, -4], [51, 2], [54, 8],
    [58, 7], [63, 8], [70, 20], [70, 32], [66, 42], [56, 42],
    [47, 38], [44, 30], [41, 28], [38, 23], [40, 19], [45, 14],
    [41, 14], [44, 8], [41, 2], [36, -5]
  ],
  // UK & Ireland
  [
    [50, -5], [52, 1], [58, -3], [57, -6], [53, -4]
  ],
  // Middle East & Arabian Peninsula
  [
    [41, 27], [42, 40], [38, 48], [30, 48], [26, 56], [22, 59],
    [16, 53], [13, 44], [20, 40], [29, 35], [33, 35], [37, 35], [37, 27]
  ],
  // Asia
  [
    [68, 42], [72, 70], [76, 104], [73, 134], [68, 176], [62, 168],
    [53, 158], [58, 146], [54, 136], [44, 135], [39, 127], [35, 129],
    [39, 121], [31, 122], [23, 116], [20, 106], [12, 109], [9, 105],
    [13, 100], [3, 103], [10, 98], [18, 95], [22, 90], [16, 81],
    [8, 77], [18, 73], [24, 66], [26, 56], [30, 48], [38, 48],
    [42, 42], [48, 44], [56, 42]
  ],
  // Japan
  [
    [31, 130], [35, 136], [38, 141], [44, 144], [43, 140], [37, 137], [33, 130]
  ],
  // Sumatra & Java
  [
    [5, 96], [0, 103], [-6, 106], [-3, 101]
  ],
  // Borneo
  [
    [6, 116], [2, 118], [-3, 115], [-2, 110], [2, 110]
  ],
  // New Guinea
  [
    [-1, 132], [-5, 142], [-9, 148], [-8, 138], [-4, 133]
  ],
  // Australia
  [
    [-12, 131], [-12, 136], [-15, 136], [-16, 141], [-11, 142], [-18, 146],
    [-26, 153], [-34, 151], [-38, 147], [-36, 138], [-32, 132], [-34, 121],
    [-34, 115], [-26, 113], [-21, 116], [-16, 123]
  ],
  // New Zealand
  [
    [-35, 173], [-39, 178], [-46, 168], [-42, 171]
  ]
];

export const GLOBAL_CITY_HUBS = [
  { lat: 30, lon: 31, color: '#00f0ff' },
  { lat: 25, lon: 55, color: '#ffb800' },
  { lat: 24, lon: 46, color: '#10e88a' },
  { lat: 51, lon: 0, color: '#10e88a' },
  { lat: 48, lon: 2, color: '#10e88a' },
  { lat: 52, lon: 13, color: '#00f0ff' },
  { lat: 40, lon: -74, color: '#a855f7' },
  { lat: 37, lon: -122, color: '#a855f7' },
  { lat: -23, lon: -46, color: '#ff2a5f' },
  { lat: 35, lon: 139, color: '#00f0ff' },
  { lat: 37, lon: 127, color: '#a855f7' },
  { lat: 1, lon: 103, color: '#ffb800' },
  { lat: -33, lon: 151, color: '#00f0ff' },
  { lat: 19, lon: 72, color: '#ffb800' }
];

// Distinct signature color per Lab / Feature
export const GLOBE_LAB_NODES = [
  {
    id: 'dashboard',
    lat: 30,
    lon: 31,
    color: '#00f0ff',
    icon: 'shield-check',
    xPct: 50,
    yPct: 48
  },
  {
    id: 'network',
    lat: 48,
    lon: 10,
    color: '#10e88a',
    icon: 'network',
    xPct: 85,
    yPct: 35
  },
  {
    id: 'phishing',
    lat: 24,
    lon: 54,
    color: '#ffb800',
    icon: 'mail-warning',
    xPct: 84,
    yPct: 79
  },
  {
    id: 'password',
    lat: 40,
    lon: -74,
    color: '#a855f7',
    icon: 'key-round',
    xPct: 15,
    yPct: 43
  },
  {
    id: 'ctf',
    lat: -22,
    lon: -44,
    color: '#ff2a5f',
    icon: 'flag',
    xPct: 17,
    yPct: 81
  }
];

export const ATTACK_ARCS = [
  { from: [40, -74], to: [30, 31], color: '#a855f7', speed: 0.007, offset: 0.0 },
  { from: [48, 10], to: [25, 55], color: '#10e88a', speed: 0.0062, offset: 0.2 },
  { from: [35, 139], to: [30, 31], color: '#ffb800', speed: 0.0066, offset: 0.45 },
  { from: [-23, -46], to: [51, 0], color: '#ff2a5f', speed: 0.0058, offset: 0.65 },
  { from: [1, 103], to: [-33, 151], color: '#00f0ff', speed: 0.0072, offset: 0.32 },
  { from: [52, 13], to: [37, -122], color: '#10e88a', speed: 0.006, offset: 0.8 },
  { from: [19, 72], to: [48, 2], color: '#ffb800', speed: 0.0065, offset: 0.12 },
  { from: [-33, 26], to: [35, 139], color: '#ff2a5f', speed: 0.0055, offset: 0.55 },
  { from: [40, -74], to: [-23, -46], color: '#00f0ff', speed: 0.0068, offset: 0.9 }
];

// RFC 5737 safe documentation IP ranges
export const SAFE_LIVE_THREATS = [
  { tag: 'BLOCKED', tone: 'danger', text: '[BLOCKED] SQLi probe 198.51.100.42 -> WAF' },
  { tag: 'ISOLATED', tone: 'warning', text: '[ISOLATED] Spoofed URL paypa1.example' },
  { tag: 'VERIFIED', tone: 'success', text: '[VERIFIED] TLS 1.3 tunnel 203.0.113.18' },
  { tag: 'CRYPTO', tone: 'purple', text: '[CRYPTO] 256-bit key verified locally' },
  { tag: 'BLOCKED', tone: 'cyan', text: '[BLOCKED] SSH brute-force 192.0.2.77' }
];