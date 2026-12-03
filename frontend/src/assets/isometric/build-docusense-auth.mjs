import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  defineDrawing,
  box,
  cbox,
  cyl,
  ball,
  prism,
  textLines,
  render,
  toSvg,
} from '/home/ownij/.agents/skills/isometric/kit/dist/index.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Monitor dimensions (center-right)
const W = 5.4
const H = 3.8
const D = 0.24
const monX = -0.8
const monZ = -1.35

const monitorChrome = [
  // Top window bar
  { t: 'rect', x: 0.14, y: 0.14, w: W - 0.28, h: 0.36, r: 0.08, fill: 'face', stroke: 'soft' },
  { t: 'circle', cx: 0.36, cy: 0.32, r: 0.06, fill: 'detail', stroke: 'soft' },
  { t: 'circle', cx: 0.56, cy: 0.32, r: 0.06, fill: 'detail', stroke: 'soft' },
  { t: 'circle', cx: 0.76, cy: 0.32, r: 0.06, fill: 'detail', stroke: 'soft' },
  { t: 'rect', x: 1.15, y: 0.22, w: 2.8, h: 0.2, r: 0.1, fill: 'body', stroke: 'soft' },
  // Left sidebar indicator bars
  ...textLines(0.32, 0.9, 1.05, [0.8, 1.0, 0.7, 0.85, 0.6], 0.28, 0.11),
]

const cardW = 2.45
const cardH = 2.75
const cardX = monX + 1.85
const cardY = 0.72
const cardZ = monZ + D

const cardDecals = [
  { t: 'bar', x: 0.32, y: 0.32, w: 1.15, h: 0.13, fill: 'soft' },
  { t: 'rect', x: 0.32, y: 0.7, w: cardW - 0.64, h: 0.34, r: 0.07, fill: 'face', stroke: true },
  { t: 'bar', x: 0.45, y: 0.82, w: 0.95, h: 0.09 },
  { t: 'rect', x: 0.32, y: 1.22, w: cardW - 0.64, h: 0.34, r: 0.07, fill: 'face', stroke: true },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({
    t: 'circle',
    cx: 0.5 + i * 0.18,
    cy: 1.39,
    r: 0.042,
    fill: 'ink',
  })),
]

// U-shaped shackle profile (x, y), extruded along z
const shackleProfile = [
  [0, 0], [0.14, 0], [0.14, 0.44], [0.18, 0.55], [0.27, 0.62], [0.45, 0.62], [0.54, 0.55], [0.58, 0.44], [0.58, 0],
  [0.72, 0], [0.72, 0.5], [0.66, 0.66], [0.54, 0.76], [0.18, 0.76], [0.06, 0.66], [0, 0.5],
]

// Envelope decals (top face)
const envDecals = [
  { t: 'line', pts: [[0.08, 0.08], [0.95, 0.68], [1.82, 0.08]], stroke: 'soft' },
  { t: 'circle', cx: 0.95, cy: 0.68, r: 0.2, fill: 'face', stroke: true },
  { t: 'line', pts: [[0.86, 0.69], [0.93, 0.76], [1.05, 0.61]], stroke: true },
]

// ID Card decals (top face)
const idDecals = [
  { t: 'rect', x: 0.16, y: 0.18, w: 0.55, h: 0.62, r: 0.06, fill: 'body', stroke: 'soft' },
  { t: 'circle', cx: 0.435, cy: 0.42, r: 0.13, fill: 'detail' },
  ...textLines(0.86, 0.24, 0.85, [1.0, 0.75, 0.88, 0.55], 0.17, 0.07),
]

const model = defineDrawing({
  id: 'docusense-auth',
  name: 'DocuSense AI Login Scene',
  category: 'interface',
  tags: ['login', 'documents', 'folder', 'padlock', 'envelope', 'id-card'],
  kind: 'scene',
  prompt: '/isometric DocuSense AI login scene with monitor, folder tray, envelope, ID card, padlock and plant',
  description:
    'Isometric desktop monitor showing a sign-in card beside a stacked document folder tray, verified envelope, youth ID card, padlock, and potted plant.',
  createdAt: '2026-12-03',
  parts: [
    // 1. Desktop Monitor Stand (central foot + neck)
    cbox(monX + W / 2, 0, monZ + D / 2, [1.55, 0.14, 1.15], { r: 0.1, role: 'detail', only: 'standing' }),
    cbox(monX + W / 2, 0.14, monZ + D / 2, [0.46, 0.42, 0.24], { r: 0.05, role: 'detail', only: 'standing' }),

    // 2. Monitor Body
    box([monX, 0.56, monZ], [W, H, D], {
      id: 'monitor',
      r: 0.14,
      axis: 'z',
      role: 'body',
      decals: { front: monitorChrome },
    }),

    // 3. Raised Sign-In Card on Monitor
    box([cardX, 0.56 + cardY, cardZ], [cardW, cardH, 0.12], {
      id: 'signin-card',
      r: 0.1,
      axis: 'z',
      role: 'face',
      decals: { front: cardDecals },
    }),

    // 4. Primary Violet Sign-In Button (accent)
    box([cardX + 0.32, 0.56 + cardY + 0.34, cardZ + 0.12], [cardW - 0.64, 0.36, 0.1], {
      id: 'signin-button',
      r: 0.07,
      axis: 'z',
      role: 'accent',
      decals: {
        front: [{ t: 'bar', x: (cardW - 0.64) / 2 - 0.35, y: 0.14, w: 0.7, h: 0.08, fill: 'face' }],
      },
    }),

    // 5. Document Folder Tray (top-left of monitor)
    box([-4.35, 0, -2.5], [2.4, 0.14, 2.0], { id: 'tray-base', r: 0.06, role: 'detail' }),
    box([-4.35, 0.14, -2.5], [0.14, 0.85, 2.0], { id: 'tray-left', r: 0.04, role: 'body' }),
    box([-2.09, 0.14, -2.5], [0.14, 0.85, 2.0], { id: 'tray-right', r: 0.04, role: 'body' }),
    box([-4.21, 0.14, -2.5], [2.12, 0.85, 0.14], { id: 'tray-back', r: 0.04, role: 'body' }),
    box([-4.21, 0.14, -0.64], [2.12, 0.42, 0.14], { id: 'tray-front', r: 0.04, role: 'body' }),

    // Stacked Documents & Accent Folder inside Tray
    box([-4.05, 0.14, -2.22], [1.8, 1.9, 0.12], { id: 'doc-1', r: 0.04, axis: 'z', role: 'face' }),
    box([-4.05, 0.14, -1.96], [1.8, 1.82, 0.12], { id: 'doc-2', r: 0.04, axis: 'z', role: 'face' }),
    box([-4.05, 0.14, -1.68], [1.8, 1.65, 0.14], { id: 'folder-mid', r: 0.05, axis: 'z', role: 'detail' }),
    box([-4.05, 0.14, -1.32], [1.8, 1.5, 0.16], { id: 'folder-accent', r: 0.06, axis: 'z', role: 'accent' }),
    box([-4.05, 1.64, -1.32], [0.68, 0.2, 0.16], { id: 'folder-tab', r: 0.04, axis: 'z', role: 'accent' }),

    // 6. Verified Envelope (bottom-left)
    box([-3.6, 0, 1.1], [1.9, 0.14, 1.32], {
      id: 'envelope',
      r: 0.04,
      role: 'face',
      decals: { top: envDecals },
    }),

    // 7. Youth / Staff ID Card (front of envelope)
    box([-2.25, 0, 2.65], [1.85, 0.1, 1.15], {
      id: 'id-card',
      r: 0.06,
      role: 'face',
      decals: { top: idDecals },
    }),

    // 8. Padlock (bottom-right)
    box([1.8, 0, 2.05], [1.05, 0.85, 0.56], {
      id: 'padlock-body',
      r: 0.1,
      axis: 'z',
      role: 'body',
      decals: {
        front: [
          { t: 'circle', cx: 0.525, cy: 0.34, r: 0.09, fill: 'ink' },
          { t: 'rect', x: 0.49, y: 0.38, w: 0.07, h: 0.2, r: 0.03, fill: 'ink' },
        ],
      },
    }),
    prism([1.965, 0.85, 2.2], shackleProfile, 0.26, {
      id: 'padlock-shackle',
      axis: 'z',
      role: 'detail',
    }),

    // 9. Potted Snake Plant (far right — pointed leaf prisms)
    cyl([4.25, 0, 1.35], 0.36, 0.66, { r2: 0.44, role: 'face', id: 'pot' }),
    cyl([4.25, 0.66, 1.35], 0.46, 0.07, { role: 'detail', id: 'pot-rim' }),
    prism([4.16, 0.72, 1.31], [[0, 0], [0.18, 0], [0.14, 0.72], [0.09, 1.05], [0.04, 0.72]], 0.07, {
      id: 'leaf-center',
      axis: 'z',
      role: 'detail',
    }),
    prism([3.95, 0.72, 1.24], [[0.06, 0], [0.2, 0], [0.12, 0.56], [0.0, 0.82], [0.02, 0.48]], 0.06, {
      id: 'leaf-left',
      axis: 'z',
      role: 'body',
    }),
    prism([4.32, 0.72, 1.38], [[0, 0], [0.14, 0], [0.22, 0.52], [0.2, 0.8], [0.08, 0.48]], 0.06, {
      id: 'leaf-right',
      axis: 'z',
      role: 'body',
    }),
  ],
})

const lightOpts = {
  style: 'two-tone',
  theme: 'light',
  tokens: {
    ink: '#2d2a45',
    face: '#ffffff',
    accent: '#7c69ef',
  },
  weight: 1.1,
}

const darkOpts = {
  style: 'two-tone',
  theme: 'dark',
  tokens: {
    ink: '#d7d5ec',
    face: '#1c1b2c',
    accent: '#8b7af7',
  },
  weight: 1.1,
}

const auditLight = render(model, lightOpts).audit
if (auditLight.cycles > 0) {
  throw new Error(`Depth cycles detected: ${auditLight.cycles}`)
}

const svgLight = toSvg(model, lightOpts)
const svgDark = toSvg(model, darkOpts)

fs.writeFileSync(path.join(__dirname, 'docusense-auth-light.svg'), svgLight, 'utf8')
fs.writeFileSync(path.join(__dirname, 'docusense-auth-dark.svg'), svgDark, 'utf8')

console.log(
  `Rendered docusense-auth successfully! cycles=${auditLight.cycles}, faces=${auditLight.faces}`
)
