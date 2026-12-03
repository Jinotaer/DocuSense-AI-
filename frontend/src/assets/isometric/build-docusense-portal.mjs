import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  defineDrawing,
  box,
  cbox,
  cyl,
  prism,
  textLines,
  render,
  toSvg,
} from '/home/ownij/.gemini/config/skills/isometric/kit/dist/index.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outSvgPath = path.join(__dirname, 'docusense-portal-duotone.svg')
const outTsxPath = path.resolve(
  __dirname,
  '../../components/auth/DocuSenseWorkflowIso.tsx'
)

const check = (x, y, s = 0.1, stroke = true) => ({
  t: 'line',
  pts: [
    [x, y],
    [x + s * 0.4, y + s * 0.4],
    [x + s, y - s * 0.45],
  ],
  stroke,
  width: 1.2,
})

const POINTER = [
  [0, 0],
  [0, 0.62],
  [0.15, 0.5],
  [0.26, 0.74],
  [0.36, 0.7],
  [0.25, 0.46],
  [0.44, 0.44],
]

/* Monitor / Browser Window */
const PW = { x: 0, y: 0.16, z: 0, w: 8.8, h: 5.9, d: 0.28 }
const PW_FRONT = PW.z + PW.d
const CARD = { w: 2.45, x: (k) => 0.6 + k * 2.8, bottom: 0.38, d: 0.14 }
const CARD_H = [2.9, 3.35, 2.9]
const POP = 0.28
const TOGGLE = { x: 4.06, v: 1.36, w: 0.68, h: 0.3 }
const ppy = (v) => PW.y + PW.h - v

const monitorDecals = [
  { t: 'rect', x: 0.12, y: 0.12, w: PW.w - 0.24, h: 0.44, r: 0.08, fill: 'face', stroke: 'soft' },
  ...[0.36, 0.6, 0.84].map((cx) => ({ t: 'circle', cx, cy: 0.34, r: 0.07, fill: 'detail', stroke: 'soft' })),
  { t: 'rect', x: 2.2, y: 0.23, w: 4.4, h: 0.22, r: 0.11, fill: 'body', stroke: 'soft' },
  { t: 'circle', cx: 2.38, cy: 0.34, r: 0.05, fill: 'ink' },
  { t: 'bar', x: 2.52, y: 0.31, w: 1.4, h: 0.07 },
  // Nav & portal header
  { t: 'circle', cx: 0.5, cy: 0.86, r: 0.13, fill: 'detail' },
  ...[0, 1, 2, 3].map((k) => ({ t: 'bar', x: 5.2 + k * 0.62, y: 0.83, w: 0.42, h: 0.07, fill: k === 2 ? 'ink' : 'soft' })),
  { t: 'bar', x: PW.w / 2 - 1.4, y: 0.82, w: 2.8, h: 0.2, fill: 'detail' },
  { t: 'bar', x: PW.w / 2 - 1.05, y: 1.12, w: 2.1, h: 0.07, fill: 'soft' },
  // AI Auto-Classify Toggle
  { t: 'bar', x: TOGGLE.x - 0.75, y: TOGGLE.v + 0.12, w: 0.6, h: 0.07, fill: 'soft' },
  { t: 'rect', x: TOGGLE.x, y: TOGGLE.v, w: TOGGLE.w, h: TOGGLE.h, r: TOGGLE.h / 2, fill: 'detail', stroke: true },
  { t: 'bar', x: TOGGLE.x + TOGGLE.w + 0.15, y: TOGGLE.v + 0.12, w: 0.55, h: 0.07, fill: 'ink' },
  { t: 'rect', x: TOGGLE.x + TOGGLE.w + 0.82, y: TOGGLE.v + 0.03, w: 0.6, h: 0.24, r: 0.12, stroke: true },
  { t: 'bar', x: TOGGLE.x + TOGGLE.w + 0.94, y: TOGGLE.v + 0.12, w: 0.36, h: 0.06, fill: 'ink' },
  // Bottom hairline
  { t: 'segs', segs: [[0.6, PW.h - 0.2, PW.w - 0.6, PW.h - 0.2]], stroke: 'soft' },
]

const cardFront = (k) => {
  const lit = k === 1
  const rows = [4, 5, 3][k]
  return [
    { t: 'circle', cx: 0.4, cy: 0.42, r: 0.17, fill: lit ? 'ink' : 'detail' },
    { t: 'bar', x: 0.68, y: 0.38, w: [0.7, 0.9, 1.0][k], h: 0.09, fill: 'detail' },
    { t: 'bar', x: 0.25, y: 0.78, w: [0.65, 0.85, 1.0][k], h: 0.28, fill: lit ? 'ink' : 'detail' },
    { t: 'bar', x: 0.25 + [0.65, 0.85, 1.0][k] + 0.1, y: 0.95, w: 0.38, h: 0.07, fill: 'soft' },
    ...textLines(0.25, 1.22, CARD.w - 0.5, [1, 0.7], 0.16, 0.06, 'soft'),
    { t: 'segs', segs: [[0.25, 1.62, CARD.w - 0.25, 1.62]], stroke: 'soft' },
    ...Array.from({ length: rows }, (_, r) => [
      check(0.28, 1.86 + r * 0.24, 0.11, lit ? 'accent' : true),
      { t: 'bar', x: 0.5, y: 1.81 + r * 0.24, w: [1.2, 0.9, 1.4, 1.05, 1.25][r], h: 0.06, fill: 'soft' },
    ]).flat(),
  ]
}

const makeCard = (k) => {
  const lit = k === 1
  const h = CARD_H[k]
  const z = PW_FRONT + (lit ? POP : 0)
  const y = PW.y + CARD.bottom
  const group = lit ? 'featured' : undefined
  const parts = [
    box([CARD.x(k), y, z], [CARD.w, h, CARD.d], {
      id: `card${k}`,
      r: 0.12,
      axis: 'z',
      role: lit ? 'face' : 'body',
      group,
      decals: { front: cardFront(k) },
    }),
    box([CARD.x(k) + 0.25, y + 0.2, z + CARD.d], [CARD.w - 0.5, 0.36, 0.09], {
      id: `cta${k}`,
      r: 0.08,
      axis: 'z',
      role: lit ? 'accent' : 'detail',
      group,
      decals: {
        front: [
          { t: 'bar', x: (CARD.w - 0.5) / 2 - 0.4, y: 0.15, w: 0.8, h: 0.07, fill: 'face' },
        ],
      },
    }),
  ]
  if (lit) {
    parts.push(
      cbox(CARD.x(k) + CARD.w / 2, y + h - 0.2, z + CARD.d, [1.1, 0.38, 0.09], {
        id: 'badge',
        r: 0.19,
        axis: 'z',
        role: 'accent',
        group,
        decals: {
          front: [
            { t: 'circle', cx: 0.22, cy: 0.19, r: 0.06, fill: 'face' },
            { t: 'bar', x: 0.36, cy: 0.16, y: 0.16, w: 0.55, h: 0.07, fill: 'face' },
          ],
        },
      })
    )
    parts.push(
      prism(
        [CARD.x(k) + CARD.w / 2 + 0.45, y + 0.42, z + CARD.d + 0.09],
        POINTER.map(([u, v]) => [u, -v]),
        0.07,
        { id: 'pointer', axis: 'z', role: 'ink', group }
      )
    )
  }
  return parts
}

/* Folder Organizer Tray (Lalagyan) on the Left Side */
const FX = -2.25
const FZ = 1.65
const TW = 2.35 // tray width along x
const TD = 1.95 // tray depth along z
const WALL = 0.13
const BASE_H = 0.14
const SIDE_H = 0.82
const FRONT_H = 0.44

const folderParts = [
  // Tray bottom base
  box([FX, 0, FZ], [TW, BASE_H, TD], {
    id: 'tray-base',
    r: 0.06,
    role: 'detail',
  }),
  // Back wall
  box([FX, BASE_H, FZ], [TW, SIDE_H, WALL], {
    id: 'tray-back',
    r: 0.04,
    role: 'body',
  }),
  // Left side wall (between back & front walls so zero overlap)
  box([FX, BASE_H, FZ + WALL], [WALL, SIDE_H, TD - WALL * 2], {
    id: 'tray-left',
    r: 0.04,
    role: 'body',
  }),
  // Right side wall
  box([FX + TW - WALL, BASE_H, FZ + WALL], [WALL, SIDE_H, TD - WALL * 2], {
    id: 'tray-right',
    r: 0.04,
    role: 'body',
  }),
  // Back tall document sheet 1
  box([FX + 0.24, BASE_H, FZ + 0.28], [TW - 0.48, 2.05, 0.12], {
    id: 'tray-doc-1',
    r: 0.05,
    axis: 'z',
    role: 'face',
  }),
  // Back tall document sheet 2 (gently rises during animation)
  box([FX + 0.24, BASE_H, FZ + 0.56], [TW - 0.48, 1.95, 0.12], {
    id: 'tray-doc-2',
    r: 0.05,
    axis: 'z',
    role: 'face',
    group: 'folder-sheet',
    decals: {
      front: [
        { t: 'bar', x: 0.2, y: 0.22, w: 0.85, h: 0.08, fill: 'detail' },
        ...textLines(0.2, 0.42, 1.35, [1, 0.8, 0.65], 0.16, 0.05, 'soft'),
      ],
    },
  }),
  // Middle secondary folder divider
  box([FX + 0.24, BASE_H, FZ + 0.86], [TW - 0.48, 1.72, 0.13], {
    id: 'tray-folder-mid',
    r: 0.05,
    axis: 'z',
    role: 'detail',
  }),
  // Front accent folder + top tab
  box([FX + 0.24, BASE_H, FZ + 1.18], [TW - 0.48, 1.56, 0.14], {
    id: 'tray-folder-accent',
    r: 0.06,
    axis: 'z',
    role: 'accent',
    decals: {
      front: [
        { t: 'bar', x: 0.24, y: 0.58, w: 0.9, h: 0.08, fill: 'face' },
        { t: 'bar', x: 0.24, y: 0.74, w: 0.55, h: 0.06, fill: 'face' },
      ],
    },
  }),
  box([FX + 0.34, BASE_H + 1.56, FZ + 1.18], [0.78, 0.22, 0.14], {
    id: 'tray-folder-tab',
    r: 0.05,
    axis: 'z',
    role: 'accent',
  }),
  // Lower front lip wall
  box([FX, BASE_H, FZ + TD - WALL], [TW, FRONT_H, WALL], {
    id: 'tray-front',
    r: 0.04,
    role: 'body',
  }),
]

/* Verified Envelope & 3-Sheet Classified Document Stack in Front of the Monitor */
const DX = 4.05
const DZ = 3.15
const frontDocsParts = [
  // Verified Envelope (sits neatly behind/above the document stack)
  box([3.1, 0, 1.48], [2.25, 0.14, 1.48], {
    id: 'verified-envelope',
    r: 0.08,
    role: 'face',
    decals: {
      top: [
        {
          t: 'line',
          pts: [
            [0.08, 0.08],
            [1.125, 0.78],
            [2.17, 0.08],
          ],
          stroke: 'soft',
          width: 1.1,
        },
        {
          t: 'circle',
          cx: 1.125,
          cy: 0.78,
          r: 0.26,
          fill: 'accent',
          stroke: true,
        },
        check(1.0, 0.79, 0.22, 'face'),
      ],
    },
  }),
  // 3-Sheet Classified Document Stack sitting neatly in front/below the envelope
  box([DX, 0, DZ], [1.95, 0.08, 1.45], {
    id: 'doc-bottom',
    r: 0.07,
    role: 'body',
  }),
  box([DX + 0.1, 0.08, DZ + 0.1], [1.95, 0.08, 1.45], {
    id: 'doc-mid',
    r: 0.07,
    role: 'face',
  }),
  box([DX + 0.2, 0.16, DZ + 0.2], [1.95, 0.08, 1.45], {
    id: 'doc-top',
    r: 0.07,
    role: 'face',
    decals: {
      top: [
        { t: 'bar', x: 0.2, y: 0.2, w: 0.85, h: 0.1, fill: 'ink' },
        { t: 'circle', cx: 1.62, cy: 0.34, r: 0.16, fill: 'accent', stroke: true },
        ...textLines(0.2, 0.46, 1.2, [1, 0.85, 0.92, 0.65], 0.18, 0.06, 'soft'),
        { t: 'rect', x: 0.2, y: 1.16, w: 0.65, h: 0.14, r: 0.06, fill: 'detail' },
      ],
    },
  }),
]

const model = defineDrawing({
  id: 'docusense-portal-duotone',
  name: 'DocuSense AI Portal',
  category: 'interface',
  tags: ['docusense', 'portal', 'documents', 'folder', 'monitor', 'duotone'],
  kind: 'scene',
  prompt:
    '/isometric Duotone browser monitor with three floating workflow cards, an open document folder on the left, and classified document sheets in front of the monitor',
  description:
    'A Duotone isometric browser monitor displaying three DocuSense AI workflow cards, paired with an open document folder on the left and a neat stack of classified documents in front of the monitor.',
  createdAt: '2026-12-03',
  parts: [
    // Monitor stand feet
    cbox(PW.x + 1.3, 0, PW.z + PW.d / 2, [0.9, 0.16, 1.5], { id: 'foot-l', r: 0.12, role: 'detail', only: 'standing' }),
    cbox(PW.x + PW.w - 1.3, 0, PW.z + PW.d / 2, [0.9, 0.16, 1.5], { id: 'foot-r', r: 0.12, role: 'detail', only: 'standing' }),
    // Monitor screen
    box([PW.x, PW.y, PW.z], [PW.w, PW.h, PW.d], { id: 'window', r: 0.16, axis: 'z', decals: { front: monitorDecals } }),
    // Toggle knob
    cyl([TOGGLE.x + TOGGLE.h / 2, ppy(TOGGLE.v + TOGGLE.h / 2), PW_FRONT], 0.12, 0.08, {
      id: 'toggle',
      axis: 'z',
      role: 'face',
      n: 20,
      group: 'toggle',
    }),
    // 3 workflow cards
    ...makeCard(0),
    ...makeCard(1),
    ...makeCard(2),
    // Folder on the left
    ...folderParts,
    // Document sheets in front of monitor
    ...frontDocsParts,
  ],
  motion: {
    duration: 3.0,
    label: 'the AI toggle flips, the verification card lifts, and a document rises from the folder',
    tracks: [
      { group: 'toggle', t: [TOGGLE.w - TOGGLE.h, 0, 0], from: 0, to: 0.38, ease: 'back' },
      { group: 'featured', t: [0, 0.2, 0.18], from: 0.25, to: 0.85, ease: 'inOut' },
      { group: 'folder-sheet', t: [0, 0.28, 0], from: 0.15, to: 0.75, ease: 'inOut' },
    ],
  },
})

const opts = {
  style: 'duotone',
  theme: 'light',
  colors: 'vars',
  tokens: {
    bg: '#f8f8f5',
    ink: '#2d2a45',
    face: '#ffffff',
    accent: '#6b73e8',
  },
  weight: 1.05,
}

const FRAME_COUNT = 12

// Audit every frame for zero depth cycles
const restRes = render(model, opts)
if (restRes.audit.cycles > 0) {
  throw new Error(`Rest frame depth cycles: ${restRes.audit.cycles}`)
}

// Save static preview SVG
fs.writeFileSync(outSvgPath, toSvg(model, { ...opts, colors: undefined }), 'utf8')

// Render all animation frames and extract deduplicated paths for native React TSX
const pathPool = []
const pathIndex = new Map()
const tokenPool = ['none']
const tokenIndex = new Map([['none', 0]])
const clsMap = { '': 0, s: 1, o: 2, d: 3 }

function getPathIdx(d) {
  let idx = pathIndex.get(d)
  if (idx === undefined) {
    idx = pathPool.length
    pathPool.push(d)
    pathIndex.set(d, idx)
  }
  return idx
}

function getTokenIdx(val) {
  if (!val || val === 'none') return 0
  const clean = val.replace(/^var\(--iso-/, '').replace(/\)$/, '')
  let idx = tokenIndex.get(clean)
  if (idx === undefined) {
    idx = tokenPool.length
    tokenPool.push(clean)
    tokenIndex.set(clean, idx)
  }
  return idx
}

let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
const frameData = []

for (let i = 0; i < FRAME_COUNT; i++) {
  const phase = i / FRAME_COUNT
  const res = render(model, { ...opts, phase })
  if (res.audit.cycles > 0) {
    throw new Error(`Frame ${i} depth cycles: ${res.audit.cycles}`)
  }
  const [vx, vy, vw, vh] = Array.isArray(res.viewBox)
    ? res.viewBox
    : String(res.viewBox).split(/\s+/).map(Number)
  minX = Math.min(minX, vx)
  minY = Math.min(minY, vy)
  maxX = Math.max(maxX, vx + vw)
  maxY = Math.max(maxY, vy + vh)

  const items = []
  const re = /<path\s+d="([^"]+)"(?:\s+fill="([^"]+)")?(?:\s+stroke="([^"]+)")?(?:\s+class="([^"]+)")?\s*\/>/g
  let match
  while ((match = re.exec(res.body)) !== null) {
    items.push([
      getPathIdx(match[1]),
      getTokenIdx(match[2]),
      getTokenIdx(match[3]),
      clsMap[match[4] || ''] ?? 0,
    ])
  }
  frameData.push(items)
}

const unionVB = `${minX.toFixed(2)} ${minY.toFixed(2)} ${(maxX - minX).toFixed(2)} ${(maxY - minY).toFixed(2)}`
const slotsExprs = restRes.exprs

const tsxOut = `import * as React from 'react'

type Tokens = {
  ink?: string
  face?: string
  plinth?: string
  accent?: string
  bg?: string
}

export interface DocusenseWorkflowProps
  extends Omit<React.SVGProps<SVGSVGElement>, 'ref'> {
  size?: number | string
  tokens?: Tokens
  weight?: number
  animate?: 'hover' | 'loop' | false
  title?: string
}

const BASE: Required<Tokens> = {
  bg: '#f8f8f5',
  ink: '#2d2a45',
  face: '#ffffff',
  plinth: '#c7d7c3',
  accent: '#6b73e8',
}

const SLOTS: Record<string, string> = ${JSON.stringify(slotsExprs, null, 2)}

function mix(a: string, b: string, t: number): string {
  const parse = (hex: string) => {
    let h = hex.replace('#', '')
    if (h.length === 3) h = h.split('').map((c) => c + c).join('')
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  }
  const A = parse(a)
  const B = parse(b)
  return (
    '#' +
    A.map((v, i) =>
      Math.round(Math.min(255, Math.max(0, v + (B[i] - v) * t)))
        .toString(16)
        .padStart(2, '0')
    ).join('')
  )
}

function resolveSlot(expr: string, base: Record<string, string>): string {
  const m = /^([a-z]+)(?:([<>])([\\d.]+)|~([a-z]+):([\\d.]+))?$/.exec(expr)
  if (!m) return base.face
  const c = base[m[1]]
  if (m[2] === '>') return mix(c, '#000000', +m[3])
  if (m[2] === '<') return mix(c, '#ffffff', +m[3])
  if (m[4]) return mix(c, base[m[4]], +m[5])
  return mix(c, c, 0)
}

const TOKEN_KEYS: readonly string[] = ${JSON.stringify(tokenPool)}
const PATHS: readonly string[] = ${JSON.stringify(pathPool)}
const FRAMES: readonly (readonly [number, number, number, number][])[] = ${JSON.stringify(frameData)}

export default function DocusenseWorkflow({
  size,
  tokens,
  weight = 1.05,
  animate = 'loop',
  title = 'DocuSense AI Portal — Document Classification, Folder Intake, and Verification',
  style,
  className,
  ...rest
}: DocusenseWorkflowProps) {
  const titleId = React.useId()
  const [frameIdx, setFrameIdx] = React.useState(0)
  const [hovered, setHovered] = React.useState(false)

  const shouldPlay = animate === 'loop' || (animate === 'hover' && hovered)

  React.useEffect(() => {
    if (!shouldPlay) {
      setFrameIdx(0)
      return
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const timer = window.setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % FRAMES.length)
    }, 250)
    return () => window.clearInterval(timer)
  }, [shouldPlay])

  const palette = React.useMemo(() => {
    const base = { ...BASE, ...tokens } as Record<string, string>
    return TOKEN_KEYS.map((key) => {
      if (key === 'none') return 'none'
      const expr = SLOTS[key]
      return expr ? resolveSlot(expr, base) : base.ink
    })
  }, [tokens?.bg, tokens?.ink, tokens?.face, tokens?.plinth, tokens?.accent])

  const strokeWidths = React.useMemo(
    () => [undefined, 0.9, weight, weight * 0.75],
    [weight]
  )

  const currentFrame = FRAMES[frameIdx] || FRAMES[0]

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="${unionVB}"
      role="img"
      aria-labelledby={titleId}
      width={size ?? '100%'}
      className={className}
      style={{ display: 'block', width: size ?? '100%', height: 'auto', ...style }}
      onMouseEnter={animate === 'hover' ? () => setHovered(true) : undefined}
      onMouseLeave={animate === 'hover' ? () => setHovered(false) : undefined}
      {...rest}
    >
      <title id={titleId}>{title}</title>
      <g strokeLinecap="round" strokeLinejoin="round">
        {currentFrame.map(([pIdx, fIdx, sIdx, cIdx], idx) => (
          <path
            key={idx}
            d={PATHS[pIdx]}
            fill={palette[fIdx]}
            stroke={palette[sIdx]}
            strokeWidth={strokeWidths[cIdx]}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    </svg>
  )
}
`

fs.writeFileSync(outTsxPath, tsxOut, 'utf8')
console.log(
  `Built Duotone DocuSenseWorkflowIso.tsx! viewBox="${unionVB}", frames=${FRAME_COUNT}, uniquePaths=${pathPool.length}, bytes=${tsxOut.length}`
)
