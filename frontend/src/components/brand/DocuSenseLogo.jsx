export function DocuSenseLogo({ variant = 'tile', className = 'h-10 w-10', title = 'DocuSense AI' }) {
  if (variant === 'mark') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        role="img"
        aria-label={title}
        className={className}
      >
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M 52 32 H 124 A 96 96 0 0 1 220 128 A 96 96 0 0 1 124 224 H 52 A 16 16 0 0 1 36 208 V 48 A 16 16 0 0 1 52 32 Z M 86 76 H 122 L 174 128 L 122 180 H 86 V 148 H 118 L 138 128 L 118 108 H 86 Z"
        />
      </svg>
    )
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      role="img"
      aria-label={title}
      className={className}
    >
      <rect x="0" y="0" width="256" height="256" rx="56" className="fill-primary" />
      <g transform="translate(45, 42) scale(0.67)" className="fill-primary-foreground">
        <path
          fillRule="evenodd"
          d="M 52 32 H 124 A 96 96 0 0 1 220 128 A 96 96 0 0 1 124 224 H 52 A 16 16 0 0 1 36 208 V 48 A 16 16 0 0 1 52 32 Z M 86 76 H 122 L 174 128 L 122 180 H 86 V 148 H 118 L 138 128 L 118 108 H 86 Z"
        />
      </g>
    </svg>
  )
}
