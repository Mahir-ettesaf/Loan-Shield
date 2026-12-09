import { tr, useLang } from '../i18n'
import { ShieldCheckIcon } from './ui'

export function SiteFooter() {
  const lang = useLang()

  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <span className="footer-mark" aria-hidden="true">
            <ShieldCheckIcon size={18} />
          </span>
          <div>
            <b>{tr(lang, 'লোন শিল্ড', 'Loan Shield')}</b>
            <p>
              {tr(
                lang,
                'ঋণ নেওয়ার আগে, পরে নয়। কোনো প্রতিষ্ঠানের বিরুদ্ধে আইনি রায় নয় — সিদ্ধান্ত সবসময় আপনার।',
                'Before you borrow, not after. Not a legal verdict on any institution — the decision is always yours.',
              )}
            </p>
          </div>
        </div>

        <nav className="footer-links" aria-label={tr(lang, 'ফুটার', 'Footer')}>
          <a href="#check-message">{tr(lang, 'যাচাই করুন', 'Check an offer')}</a>
          <a href="#how-it-works">{tr(lang, 'কীভাবে কাজ করে', 'How it works')}</a>
          <a href="#help">{tr(lang, 'সাহায্য ও অভিযোগ', 'Help & Reporting')}</a>
          <a href="#privacy">{tr(lang, 'প্রাইভেসি', 'Privacy')}</a>
        </nav>
      </div>

      <div className="wrap footer-base">
        <p>{tr(lang, 'কোনো ডেটা সংগ্রহ করা হয় না।', 'No data is collected.')}</p>
        <p>{tr(lang, 'শেষ যাচাই: ডিসেম্বর ২০২৬', 'Contacts last verified: December 2026')}</p>
      </div>
    </footer>
  )
}
