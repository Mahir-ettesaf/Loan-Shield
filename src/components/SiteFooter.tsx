import { tr, useLang } from '../i18n'

export function SiteFooter() {
  const lang = useLang()

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div>
          <b>{tr(lang, 'লোন শিল্ড · Loan Shield', 'Loan Shield · লোন শিল্ড')}</b>
          <p>
            {tr(
              lang,
              'ঋণ নেওয়ার আগে, পরে নয়। একটি শিক্ষামূলক হাতিয়ার — এটি কোনো প্রতিষ্ঠানের বিরুদ্ধে আইনি রায় দেয় না এবং কোনো অ্যাপের নাম ধরে অভিযোগ করে না। সিদ্ধান্ত সবসময় ব্যবহারকারীর।',
              'Before you borrow, not after. An educational tool — it gives no legal verdict and accuses no named app. The decision is always the user’s.',
            )}
          </p>
        </div>
        <div>
          <nav className="footer-links" aria-label={tr(lang, 'ফুটার', 'Footer')}>
            <a href="#check-message">{tr(lang, 'যাচাই করুন', 'Check')}</a>
            <a href="#how-it-works">{tr(lang, 'কীভাবে কাজ করে', 'How it works')}</a>
            <a href="#help">{tr(lang, 'সাহায্য', 'Help')}</a>
            <a href="#privacy">{tr(lang, 'প্রাইভেসি', 'Privacy')}</a>
            <a href="#team">{tr(lang, 'টিম', 'Team')}</a>
          </nav>
          <p style={{ marginTop: 10 }}>
            {tr(
              lang,
              'টিম সতর্ক · সাউথইস্ট ইউনিভার্সিটি · কোনো ডেটা সংগ্রহ করা হয় না।',
              'Team Sotorko · Southeast University · No data is collected.',
            )}
          </p>
        </div>
      </div>
    </footer>
  )
}
