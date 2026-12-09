import { tr, type Lang } from '../i18n'
import { ShieldCheckIcon } from './ui'

const NAV = [
  { href: '#check-message', label: { bn: 'যাচাই করুন', en: 'Check' } },
  { href: '#how-it-works', label: { bn: 'কীভাবে কাজ করে', en: 'How it works' } },
  { href: '#help', label: { bn: 'সাহায্য', en: 'Get help' } },
  { href: '#privacy', label: { bn: 'প্রাইভেসি', en: 'Privacy' } },
  { href: '#team', label: { bn: 'টিম', en: 'Team' } },
]

export function SiteHeader({ lang, onLang }: { lang: Lang; onLang: (lang: Lang) => void }) {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a className="brand" href="#top" aria-label={tr(lang, 'লোন শিল্ড — শুরুতে ফিরুন', 'Loan Shield — back to top')}>
          <span className="brand-mark" aria-hidden="true">
            <ShieldCheckIcon size={19} />
          </span>
          <span>
            <span className="brand-name">{tr(lang, 'লোন শিল্ড', 'Loan Shield')}</span>
            <span className="brand-sub">{tr(lang, 'থামুন। যাচাই করুন। তারপর নিন।', 'Check before you borrow')}</span>
          </span>
        </a>

        <nav className="header-nav" aria-label={tr(lang, 'মূল মেনু', 'Main')}>
          {NAV.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label[lang]}
            </a>
          ))}
        </nav>

        <div className="lang-toggle" role="group" aria-label={tr(lang, 'ভাষা', 'Language')}>
          <button type="button" aria-pressed={lang === 'bn'} onClick={() => onLang('bn')} lang="bn">
            বাংলা
          </button>
          <button type="button" aria-pressed={lang === 'en'} onClick={() => onLang('en')}>
            EN
          </button>
        </div>
      </div>
    </header>
  )
}
