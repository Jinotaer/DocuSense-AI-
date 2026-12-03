import { DocuSenseLogo } from '@/components/brand/DocuSenseLogo'
import DocusenseWorkflow from '@/components/auth/DocuSenseWorkflowIso'

const ISO_TOKENS = {
  bg: '#f8f8f5',
  ink: '#2d2a45',
  face: '#ffffff',
  accent: '#6b73e8',
}

export function AuthShell({ title, subtitle, children, footerNote }) {

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8f8f5] text-foreground dark:bg-background">
      {/* Architectural blueprint & technical drafting background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none fixed inset-0 h-full w-full text-slate-500/35 dark:text-slate-400/20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="auth-dots"
            x="0"
            y="0"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1.1" fill="currentColor" />
          </pattern>
          <pattern
            id="auth-hatch"
            width="8"
            height="16"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(28)"
          >
            <line x1="0" y1="0" x2="0" y2="16" stroke="currentColor" strokeWidth="1.2" />
          </pattern>
          <marker
            id="auth-arrow"
            viewBox="0 0 8 8"
            refX="6"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M1 1.5 L6.5 4 L1 6.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </marker>
        </defs>

        {/* Top-left compass arcs, diagonal axis & dimension lines */}
        <g fill="none" stroke="currentColor">
          <circle cx="0" cy="0" r="115" strokeWidth="1.1" />
          <circle cx="0" cy="0" r="175" strokeWidth="0.9" />
          <circle cx="0" cy="0" r="235" strokeWidth="0.8" strokeDasharray="5 5" />
          <line x1="0" y1="0" x2="215" y2="215" strokeWidth="0.9" />
          <line x1="120" y1="74" x2="320" y2="74" strokeWidth="0.9" markerEnd="url(#auth-arrow)" />
          <line x1="168" y1="0" x2="168" y2="128" strokeWidth="0.75" strokeDasharray="3 4" />
          <circle cx="115" cy="115" r="3" fill="currentColor" />
          {/* Left margin vertical ruler & ticks */}
          <line x1="48" y1="240" x2="48" y2="540" strokeWidth="0.85" />
          <line x1="42" y1="260" x2="54" y2="260" strokeWidth="0.9" />
          <line x1="44" y1="330" x2="52" y2="330" strokeWidth="0.8" />
          <line x1="42" y1="400" x2="54" y2="400" strokeWidth="0.9" />
          <line x1="44" y1="470" x2="52" y2="470" strokeWidth="0.8" />
          <line x1="42" y1="540" x2="54" y2="540" strokeWidth="0.9" />
        </g>

        {/* Top-center calibration arc & drop axis */}
        <g fill="none" stroke="currentColor">
          <circle cx="645" cy="-12" r="108" strokeWidth="1" />
          <circle cx="645" cy="-12" r="134" strokeWidth="0.8" strokeDasharray="4 5" />
          <line x1="645" y1="0" x2="645" y2="178" strokeWidth="0.9" />
          <line x1="560" y1="122" x2="730" y2="122" strokeWidth="0.8" />
          <circle cx="645" cy="122" r="2.8" fill="currentColor" />
        </g>

        {/* Top-right dot grid, hatch strip & architectural guide lines */}
        <rect x="1110" y="18" width="295" height="210" fill="url(#auth-dots)" opacity="0.75" />
        <rect x="1296" y="198" width="84" height="16" fill="url(#auth-hatch)" opacity="0.8" />
        <g fill="none" stroke="currentColor">
          <line x1="1265" y1="276" x2="1440" y2="276" strokeWidth="0.9" markerStart="url(#auth-arrow)" />
          <line x1="1396" y1="245" x2="1396" y2="445" strokeWidth="0.9" markerEnd="url(#auth-arrow)" />
          <line x1="1215" y1="398" x2="1440" y2="398" strokeWidth="0.85" />
          <circle cx="1396" cy="276" r="2.8" fill="currentColor" />
          <circle cx="1396" cy="398" r="2.8" fill="currentColor" />
        </g>

        {/* Bottom-left layered topographic contour waves */}
        <g fill="none" stroke="currentColor">
          <path
            d="M -20 580 C 65 600, 95 660, 155 710 C 215 760, 275 805, 320 920"
            strokeWidth="1.05"
          />
          <path
            d="M -20 618 C 58 638, 86 694, 140 742 C 194 790, 248 830, 286 920"
            strokeWidth="0.95"
          />
          <path
            d="M -20 656 C 50 676, 76 728, 124 774 C 172 820, 218 855, 250 920"
            strokeWidth="0.9"
          />
          <path
            d="M -20 694 C 42 714, 66 762, 108 806 C 150 850, 188 878, 214 920"
            strokeWidth="0.85"
          />
          <path
            d="M -20 734 C 32 752, 54 796, 90 836 C 126 876, 156 896, 176 920"
            strokeWidth="0.8"
          />
          <line x1="138" y1="540" x2="138" y2="900" strokeWidth="0.75" strokeDasharray="3 5" />
        </g>

        {/* Bottom-right compass circle, horizontal guide & diagonal hatch */}
        <rect x="1308" y="758" width="92" height="16" fill="url(#auth-hatch)" opacity="0.8" />
        <g fill="none" stroke="currentColor">
          <circle cx="1090" cy="855" r="128" strokeWidth="1.05" strokeDasharray="5 5" />
          <circle cx="1090" cy="855" r="90" strokeWidth="0.85" />
          <line x1="920" y1="848" x2="1440" y2="848" strokeWidth="0.9" />
          <line x1="1090" y1="710" x2="1090" y2="900" strokeWidth="0.8" strokeDasharray="3 4" />
          <circle cx="1090" cy="848" r="3" fill="currentColor" />
        </g>

        {/* Precision '+' registration crosshairs across canvas */}
        <g stroke="currentColor" strokeWidth="1.15" strokeLinecap="round">
          <path d="M 55 154 h 12 M 61 148 v 12" />
          <path d="M 594 56 h 10 M 599 51 v 10" />
          <path d="M 1138 206 h 12 M 1144 200 v 12" />
          <path d="M 64 534 h 10 M 69 529 v 10" />
          <path d="M 206 862 h 12 M 212 856 v 12" />
          <path d="M 862 820 h 10 M 867 815 v 10" />
          <path d="M 1344 532 h 10 M 1349 527 v 10" />
        </g>
      </svg>

      {/* Main 2-Column Content */}
      <div className="relative z-10 mx-auto grid min-h-screen max-w-[1440px] items-center gap-6 px-6 py-10 lg:grid-cols-12 lg:px-10">
        {/* Left: Brand + Centered Auth Card */}
        <div className="flex flex-col items-center lg:col-span-5">
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-3">
              <DocuSenseLogo variant="tile" className="h-11 w-11 shrink-0 drop-shadow-xs" />
              <div className="text-left">
                <p className="text-xl font-extrabold tracking-tight text-foreground">
                  DocuSense <span className="text-primary">AI</span>
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  LYDO · Cabanglasan, Bukidnon
                </p>
              </div>
            </div>

            <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>

          <div className="relative mt-6 w-full max-w-[420px] rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7">
            {children}
          </div>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            {footerNote ||
              'Authorized use only. Activity is recorded in the hash-chained audit ledger.'}
          </p>
        </div>

        {/* Right: Animated Duotone DocuSense AI Monitor, Folder Tray & Documents */}
        <div className="hidden flex-col items-center justify-center lg:col-span-7 lg:flex">
          <div className="w-full max-w-[740px]">
            <DocusenseWorkflow
              animate="loop"
              tokens={ISO_TOKENS}
              weight={1.2}
              title="DocuSense AI Portal — Document Classification, Folder Tray, and Verification"
              className="block aspect-[324/289] w-full"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs text-muted-foreground">
            <span className="rounded-full border border-border bg-card/85 px-3 py-1 font-medium shadow-xs">
              1. Intake &amp; OCR
            </span>
            <span className="rounded-full border border-border bg-card/85 px-3 py-1 font-medium shadow-xs">
              2. TF-IDF + Logistic Regression
            </span>
            <span className="rounded-full border border-border bg-card/85 px-3 py-1 font-medium shadow-xs">
              3. Parallel Routing &amp; Hash Ledger
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
