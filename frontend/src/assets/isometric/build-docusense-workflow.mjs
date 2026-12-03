import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  defineDrawing,
  box,
  cbox,
  cyl,
  textLines,
  render,
  toSvg,
  toTsx,
} from '/home/ownij/.agents/skills/isometric/kit/dist/index.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outTsxPath = path.resolve(
  __dirname,
  '../../components/auth/DocuSenseWorkflowIso.tsx'
)

const docTopDecals = [
  ...textLines(0.18, 0.2, 0.72, [0.9, 0.65, 0.8, 0.5], 0.16, 0.06),
]

const verifiedDocDecals = [
  { t: 'circle', cx: 0.78, cy: 0.28, r: 0.14, fill: 'accent', stroke: true },
  ...textLines(0.16, 0.22, 0.45, [1.0, 0.8, 0.9], 0.18, 0.06),
]

const model = defineDrawing({
  id: 'docusense-workflow',
  name: 'DocuSense AI Classification & Parallel Routing Pipeline',
  category: 'ai',
  tags: ['ai', 'ocr', 'classification', 'routing', 'audit-ledger', 'docusense'],
  kind: 'scene',
  prompt:
    '/isometric animated DocuSense AI pipeline: SK documents enter an optical AI classifier arch, split into parallel LGU office routes, and lock into a hash-chained audit ledger',
  description:
    'An animated isometric pipeline showing incoming documents entering the DocuSense AI classification scanner, dispatching in parallel to LGU offices, and recording into a hash-chained audit ledger.',
  createdAt: '2026-12-03',
  parts: [
    // 1. Intake conveyor track (Left)
    box([-4.8, 0, -0.75], [3.8, 0.14, 1.5], {
      id: 'intake-track',
      r: 0.08,
      role: 'detail',
    }),

    // Incoming SK Document Stack (Far Left)
    box([-4.7, 0.14, -0.58], [1.15, 0.1, 1.16], {
      id: 'stack-1',
      r: 0.04,
      role: 'face',
    }),
    box([-4.68, 0.24, -0.56], [1.11, 0.1, 1.12], {
      id: 'stack-2',
      r: 0.04,
      role: 'face',
      decals: { top: docTopDecals },
    }),

    // Animated Incoming Document sliding toward AI Scanner
    box([-3.15, 0.14, -0.52], [1.1, 0.1, 1.04], {
      id: 'moving-doc-in',
      r: 0.04,
      role: 'face',
      group: 'doc-in',
      decals: { top: docTopDecals },
    }),

    // 2. Center DocuSense AI Classification Arch & Scanner Core
    // Back pillar & front pillar
    box([-0.9, 0, -1.15], [1.8, 2.15, 0.35], {
      id: 'arch-back',
      r: 0.08,
      role: 'body',
    }),
    box([-0.9, 0, 0.8], [1.8, 2.15, 0.35], {
      id: 'arch-front',
      r: 0.08,
      role: 'body',
      decals: {
        front: [
          { t: 'bar', x: 0.25, y: 0.35, w: 1.3, h: 0.12, fill: 'soft' },
          { t: 'circle', cx: 0.38, cy: 0.72, r: 0.08, fill: 'accent' },
          { t: 'circle', cx: 0.62, cy: 0.72, r: 0.08, fill: 'detail' },
          { t: 'circle', cx: 0.86, cy: 0.72, r: 0.08, fill: 'detail' },
        ],
      },
    }),
    // Top roof bridge of AI arch
    box([-0.95, 2.15, -1.2], [1.9, 0.36, 2.4], {
      id: 'arch-roof',
      r: 0.1,
      role: 'face',
    }),
    // Violet AI Core Processor Module on top of arch (accent)
    cbox(0, 2.51, 0, [1.05, 0.38, 1.05], {
      id: 'ai-core',
      r: 0.12,
      role: 'accent',
      group: 'ai-core',
    }),
    // Animated Scanner Beam Bar beneath roof
    box([-0.55, 1.85, -0.75], [1.1, 0.14, 1.5], {
      id: 'scanner-bar',
      r: 0.05,
      role: 'accent',
      group: 'scanner',
    }),
    // Center floor bed under arch
    box([-0.9, 0, -0.8], [1.8, 0.14, 1.6], {
      id: 'arch-bed',
      r: 0.05,
      role: 'detail',
    }),

    // 3. Parallel Multi-Office Routing Tracks (Right: 2 simultaneous branches!)
    // Upper-back branch (LGU Planning Office)
    box([1.0, 0, -1.75], [3.6, 0.14, 1.25], {
      id: 'route-track-a',
      r: 0.08,
      role: 'detail',
    }),
    // Lower-front branch (Budget / Mayor's Office)
    box([1.0, 0, 0.5], [3.6, 0.14, 1.25], {
      id: 'route-track-b',
      r: 0.08,
      role: 'detail',
    }),

    // Animated Routed Document A (Upper Parallel Branch)
    box([1.2, 0.14, -1.6], [1.05, 0.1, 0.95], {
      id: 'routed-doc-a',
      r: 0.04,
      role: 'face',
      group: 'doc-out-a',
      decals: { top: verifiedDocDecals },
    }),

    // Animated Routed Document B (Lower Parallel Branch)
    box([1.2, 0.14, 0.65], [1.05, 0.1, 0.95], {
      id: 'routed-doc-b',
      r: 0.04,
      role: 'face',
      group: 'doc-out-b',
      decals: { top: verifiedDocDecals },
    }),

    // Destination LGU Office Receiving Terminals (Right Ends)
    box([4.25, 0.14, -1.75], [0.42, 0.95, 1.25], {
      id: 'office-tray-a',
      r: 0.06,
      role: 'body',
    }),
    box([4.25, 0.14, 0.5], [0.42, 0.95, 1.25], {
      id: 'office-tray-b',
      r: 0.06,
      role: 'body',
    }),

    // 4. Hash-Chained Audit Ledger Blocks (Front-Left to Front-Center)
    box([-3.1, 0, 2.05], [0.9, 0.68, 0.9], {
      id: 'ledger-1',
      r: 0.08,
      role: 'body',
    }),
    box([-2.2, 0.24, 2.42], [0.5, 0.16, 0.16], {
      id: 'chain-1-2',
      r: 0.04,
      role: 'detail',
    }),
    box([-1.7, 0, 2.05], [0.9, 0.68, 0.9], {
      id: 'ledger-2',
      r: 0.08,
      role: 'body',
    }),
    box([-0.8, 0.24, 2.42], [0.5, 0.16, 0.16], {
      id: 'chain-2-3',
      r: 0.04,
      role: 'detail',
    }),
    // Newest Hash Block (Accent, pulses cleanly into lock)
    box([-0.3, 0, 2.05], [0.9, 0.68, 0.9], {
      id: 'ledger-3',
      r: 0.08,
      role: 'accent',
      group: 'ledger-block',
    }),

    // 5. Confidence Signal Cylinders (Back-Left of AI Arch)
    cyl([-2.3, 0, -2.15], 0.22, 0.55, { role: 'detail', id: 'conf-bar-1' }),
    cyl([-1.75, 0, -2.15], 0.22, 0.95, { role: 'body', id: 'conf-bar-2' }),
    cyl([-1.2, 0, -2.15], 0.22, 1.4, { role: 'accent', id: 'conf-bar-3' }),
  ],
  motion: {
    duration: 3.8,
    mode: 'loop',
    label:
      'incoming document glides into the AI scanner, dispatches in parallel to LGU offices, and seals a hash-chained ledger block',
    tracks: [
      { group: 'doc-in', t: [1.85, 0, 0], from: 0, to: 0.42, ease: 'inOut' },
      { group: 'scanner', t: [0, -0.35, 0], from: 0.3, to: 0.56, ease: 'inOut' },
      { group: 'ai-core', t: [0, 0.16, 0], from: 0.34, to: 0.6, ease: 'inOut' },
      { group: 'doc-out-a', t: [1.75, 0, 0], from: 0.52, to: 0.94, ease: 'inOut' },
      { group: 'doc-out-b', t: [1.75, 0, 0], from: 0.52, to: 0.94, ease: 'inOut' },
      { group: 'ledger-block', t: [0, 0.24, 0], from: 0.66, to: 0.96, ease: 'back' },
    ],
  },
})

const opts = {
  style: 'two-tone',
  theme: 'light',
  tokens: {
    ink: '#2d2a45',
    face: '#ffffff',
    accent: '#7c69ef',
  },
  weight: 1.1,
  frames: 14,
}

// Audit rest + all animation frames for zero depth cycles
const restAudit = render(model, opts).audit
if (restAudit.cycles > 0) {
  throw new Error(`Rest frame depth cycles: ${restAudit.cycles}`)
}
for (let i = 0; i < opts.frames; i++) {
  const frAudit = render(model, { ...opts, phase: i / opts.frames }).audit
  if (frAudit.cycles > 0) {
    throw new Error(`Frame ${i} depth cycles: ${frAudit.cycles}`)
  }
}

const svg = toSvg(model, opts)
const tsx = toTsx(model, opts)

fs.writeFileSync(path.join(__dirname, 'docusense-workflow.svg'), svg, 'utf8')
fs.writeFileSync(outTsxPath, tsx, 'utf8')

console.log(
  `Exported animated DocuSenseWorkflowIso.tsx cleanly! 0 depth cycles across all ${opts.frames} frames.`
)
