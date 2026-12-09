import { tr, type Lang } from '../i18n'
import { ShieldCheckIcon } from './ui'

export function SiteHeader({ lang, onLang }: { lang: Lang; onLang: (lang: Lang) => void }) {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a className="brand" href="#top" aria-label={tr(lang, 'লোন শিল্ড — শুরুতে ফিরুন', 'Loan Shield — back to top')}>
          <span className="brand-mark" aria-hidden="true">
            <ShieldCheckIcon size={20} />
          </span>
          <span className="brand-text">
            <span className="brand-name">{tr(lang, 'লোন শিল্ড', 'Loan Shield')}</span>
            <span className="brand-sub">{tr(lang, 'থামুন। যাচাই করুন।', 'Check before you borrow')}</span>
          </span>
        </a>

        <nav className="header-nav" aria-label={tr(lang, 'মূল মেনু', 'Main')}>
          <a href="#check-message">
            <span className="nav-full">{tr(lang, 'যাচাই করুন', 'Check an offer')}</span>
            <span className="nav-short">{tr(lang, 'যাচাই', 'Check')}</span>
          </a>
          <a href="#help">
            <span className="nav-full">{tr(lang, 'সাহায্য ও অভিযোগ', 'Help & Reporting')}</span>
            <span className="nav-short">{tr(lang, 'সাহায্য', 'Help')}</span>
          </a>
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
