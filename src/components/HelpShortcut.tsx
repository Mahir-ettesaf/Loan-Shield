import { tr, useLang } from '../i18n'
import { ArrowRightIcon, LockIcon, MessageIcon, PhoneIcon, ShieldCheckIcon } from './ui'

const PATHS = [
  {
    id: 'help-sent',
    Icon: PhoneIcon,
    title: { bn: 'টাকা পাঠিয়ে ফেলেছি', en: 'I sent money' },
    hint: {
      bn: 'টাকা ফেরাতে নতুন করে ফি দেবেন না — প্রমাণ রাখুন, তারপর অভিযোগ করুন।',
      en: 'Do not pay a new fee to recover it — keep the evidence, then report.',
    },
  },
  {
    id: 'help-code',
    Icon: MessageIcon,
    title: { bn: 'কোড বা OTP দিয়ে ফেলেছি', en: 'I shared a code or OTP' },
    hint: {
      bn: 'আগে অ্যাকাউন্ট বন্ধ করুন বা পিন বদলান, তারপর প্রতিষ্ঠানকে জানান।',
      en: 'Lock the account or change the PIN first, then tell the provider.',
    },
  },
  {
    id: 'help-app',
    Icon: LockIcon,
    title: { bn: 'অ্যাপ ইনস্টল করে ফেলেছি', en: 'I installed the app' },
    hint: {
      bn: 'অনুমতি বন্ধ করুন, প্রমাণ রাখুন, অ্যাপটি সরিয়ে ফেলুন।',
      en: 'Revoke permissions, save the evidence, then remove the app.',
    },
  },
]

/**
 * The three “already happened” paths. Every option goes straight to its own
 * guidance in Help & Reporting — no dead links, no general helpline list.
 */
export function HelpShortcut({ compact = false }: { compact?: boolean }) {
  const lang = useLang()

  return (
    <div className={`help-shortcut${compact ? ' help-shortcut--compact' : ''}`}>
      <div className="help-shortcut__head">
        <span className="help-shortcut__label">
          <ShieldCheckIcon size={14} />
          {tr(lang, 'উদ্বেগের কিছু হয়ে গেছে?', 'Something already happened?')}
        </span>
        <h3 className="help-shortcut__title">
          {tr(lang, 'ইতিমধ্যে টাকা বা তথ্য দিয়ে ফেলেছেন?', 'Already sent money or shared information?')}
        </h3>
        <p className="help-shortcut__intro">
          {tr(
            lang,
            'যে কাজটি হয়ে গেছে সেটি বেছে নিন — সংশ্লিষ্ট ধাপগুলোই দেখানো হবে।',
            'Pick the thing that already happened and you will land on those exact steps.',
          )}
        </p>
      </div>

      <div className="help-shortcut__paths">
        {PATHS.map((path) => (
          <a key={path.id} href={`#${path.id}`} className="help-path">
            <span className="help-path__icon" aria-hidden="true">
              <path.Icon size={17} />
            </span>
            <span className="help-path__text">
              <strong>{path.title[lang]}</strong>
              <span>{path.hint[lang]}</span>
            </span>
            <ArrowRightIcon size={15} />
          </a>
        ))}
      </div>
    </div>
  )
}
