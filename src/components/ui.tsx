import type { ComponentChildren, JSX } from 'preact'
import type { RiskLevel } from '../domain/types'
import { tr, useLang } from '../i18n'

/* ------------------------------------------------------------------ icons */

type IconProps = { size?: number }

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: 'false',
})

export const ShieldCheckIcon = ({ size = 18 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M12 3l7 3v6c0 4.5-3 8-7 9.5C8 20 5 16.5 5 12V6l7-3z" />
    <path d="M9 12.5l2 2 4-4.5" />
  </svg>
)

export const AlertTriangleIcon = ({ size = 18 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M12 4.5l8.5 15h-17L12 4.5z" />
    <path d="M12 10v4" />
    <path d="M12 17h.01" />
  </svg>
)

export const OctagonAlertIcon = ({ size = 18 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2L8.2 3z" />
    <path d="M12 8v5" />
    <path d="M12 16.5h.01" />
  </svg>
)

export const InfoIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5" />
    <path d="M12 8h.01" />
  </svg>
)

export const LockIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 018 0v2.5" />
  </svg>
)

export const ClockIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 2" />
  </svg>
)

export const CheckIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M5 12.5l4 4L19 7" />
  </svg>
)

export const PhoneIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.2 2A16.5 16.5 0 014.5 5.7 2 2 0 016.5 3.5z" />
  </svg>
)

export const SparkIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
  </svg>
)

export const CoinsIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <ellipse cx="12" cy="6.5" rx="7" ry="3" />
    <path d="M5 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" />
    <path d="M5 11.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" />
  </svg>
)

export const ArrowRightIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M4.5 12h14" />
    <path d="M13 6.5l5.5 5.5L13 17.5" />
  </svg>
)

export const PinIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M12 21s-6-5.2-6-10a6 6 0 0112 0c0 4.8-6 10-6 10z" />
    <circle cx="12" cy="11" r="2.2" />
  </svg>
)

export const UsersIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 20c0-3.2 2.5-5.2 5.5-5.2s5.5 2 5.5 5.2" />
    <path d="M16.5 5.5a3 3 0 010 5.8" />
    <path d="M18 14.4c2 .6 3.4 2.3 3.4 4.6" />
  </svg>
)

export const MessageIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M4 5.5h16v11H9.5L4 20V5.5z" />
    <path d="M8 9h8M8 12.5h5" />
  </svg>
)

export const ImageIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M4.5 17l4.5-4 3.5 3 3-2.5 4.5 3.5" />
  </svg>
)

export const CameraIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M4 8.5h3l1.5-2h7L17 8.5h3v10H4v-10z" />
    <circle cx="12" cy="13" r="3" />
  </svg>
)

export const MicIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <rect x="9" y="3.5" width="6" height="10" rx="3" />
    <path d="M6 11.5a6 6 0 0012 0" />
    <path d="M12 17.5V21" />
  </svg>
)

export const CallIcon = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M5 4.5h2.5l1.3 3.4-1.7 1.3a10 10 0 005.2 5.2l1.3-1.7 3.4 1.3V17a1.8 1.8 0 01-2 1.8A14.5 14.5 0 013.2 6.5 1.8 1.8 0 015 4.5z" />
  </svg>
)

/* ------------------------------------------------------------------ levels */

export interface LevelMeta {
  label: Record<'bn' | 'en', string>
  className: string
  Icon: (props: IconProps) => JSX.Element
}

export const LEVEL_META: Record<RiskLevel, LevelMeta> = {
  lower: {
    label: { bn: 'কম দেখা যাওয়া ঝুঁকি', en: 'Lower Observed Risk' },
    className: 'lower',
    Icon: ShieldCheckIcon,
  },
  caution: {
    label: { bn: 'সতর্ক থাকুন', en: 'Caution' },
    className: 'caution',
    Icon: AlertTriangleIcon,
  },
  high: {
    label: { bn: 'উচ্চ-ঝুঁকির ধরন', en: 'High-Risk Pattern' },
    className: 'high',
    Icon: OctagonAlertIcon,
  },
}

export function LevelBadge({
  level,
  pending = false,
  pendingText,
}: {
  level: RiskLevel | null
  pending?: boolean
  pendingText?: string
}) {
  const lang = useLang()

  if (!level || pending) {
    return (
      <span className="level-badge level-badge--pending">
        <InfoIcon size={16} />
        {pendingText ?? tr(lang, 'এখনো যাচাই শুরু হয়নি', 'Nothing checked yet')}
      </span>
    )
  }

  const meta = LEVEL_META[level]
  return (
    <span className={`level-badge level-badge--${meta.className}`}>
      <meta.Icon size={17} />
      {meta.label[lang]}
    </span>
  )
}

/* ------------------------------------------------------------------ layout */

export function SectionHeading({
  eyebrow,
  title,
  intro,
  id,
}: {
  eyebrow: string
  title: string
  intro?: ComponentChildren
  id?: string
}) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="section-title" id={id}>
        {title}
      </h2>
      {intro ? <p className="section-intro">{intro}</p> : null}
    </div>
  )
}

export function StepHead({
  step,
  title,
  hint,
  optional = false,
}: {
  step: number
  title: string
  hint: string
  optional?: boolean
}) {
  const lang = useLang()
  return (
    <div className="step-head">
      <span className="step-num" aria-hidden="true">
        {lang === 'bn' ? ['১', '২', '৩', '৪', '৫'][step - 1] ?? step : step}
      </span>
      <div>
        <h3 className="step-title">
          {title}
          {optional ? (
            <span className="step-optional">{tr(lang, 'ঐচ্ছিক', 'optional')}</span>
          ) : null}
        </h3>
        <p className="step-hint">{hint}</p>
      </div>
    </div>
  )
}
