// Bold, blocky geometric icons for the service cards (64×64, one solid colour each)

type IconProps = { color: string; size?: number }

const Svg = ({ size = 64, children }: { size?: number; children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">{children}</svg>
)

/** Brand Strategy: a bold compass needle pointing the way */
export const StrategyIcon = ({ color, size }: IconProps) => (
  <Svg size={size}>
    <path fill={color} d="M56 8L40 40 24 24z" />
    <path fill={color} d="M8 56L24 24 40 40z" opacity="0.55" />
    <rect fill={color} x="4" y="4" width="14" height="14" />
    <rect fill={color} x="46" y="46" width="14" height="14" opacity="0.55" />
  </Svg>
)

/** Logo & Identity: a circle and a square locking together into one mark */
export const IdentityIcon = ({ color, size }: IconProps) => (
  <Svg size={size}>
    <circle fill={color} cx="22" cy="22" r="16" />
    <path fill={color} d="M30 30h28v28H30z" opacity="0.55" />
    <rect fill={color} x="38" y="38" width="12" height="12" />
  </Svg>
)

/** Print & Editorial: an open spread of two slabs */
export const PrintIcon = ({ color, size }: IconProps) => (
  <Svg size={size}>
    <path fill={color} d="M4 12l24 6v38L4 50z" />
    <path fill={color} d="M60 12l-24 6v38l24-6z" opacity="0.6" />
    <rect fill={color} x="42" y="26" width="12" height="4" />
    <rect fill={color} x="42" y="34" width="8" height="4" />
  </Svg>
)

/** Web Experiences: a chunky browser window with content blocks */
export const WebIcon = ({ color, size }: IconProps) => (
  <Svg size={size}>
    <path fill={color} fillRule="evenodd" d="M4 8h56v48H4zm6 14v28h44V22z" />
    <rect fill={color} x="16" y="28" width="14" height="16" />
    <rect fill={color} x="34" y="28" width="14" height="6" />
    <rect fill={color} x="34" y="38" width="10" height="6" />
  </Svg>
)

/** Digital Marketing & Social: rising bars with an arrow */
export const GrowthIcon = ({ color, size }: IconProps) => (
  <Svg size={size}>
    <rect fill={color} x="4" y="40" width="12" height="18" />
    <rect fill={color} x="20" y="30" width="12" height="28" />
    <rect fill={color} x="36" y="20" width="12" height="38" />
    <path fill={color} d="M40 4h20v20l-7-7-10 10-6-6 10-10z" />
  </Svg>
)

/** Design Systems: a grid of modules, one turned */
export const SystemIcon = ({ color, size }: IconProps) => (
  <Svg size={size}>
    <rect fill={color} x="6" y="6" width="22" height="22" />
    <rect fill={color} x="36" y="6" width="22" height="22" opacity="0.55" />
    <rect fill={color} x="6" y="36" width="22" height="22" opacity="0.55" />
    <rect fill={color} x="38" y="38" width="18" height="18" transform="rotate(45 47 47)" />
  </Svg>
)
