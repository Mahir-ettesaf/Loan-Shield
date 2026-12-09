import { tr, useLang } from '../i18n'
import { HERO_EXAMPLE } from '../content/demo'
import { CheckIcon, ClockIcon, LevelBadge, LockIcon, ShieldCheckIcon } from './ui'

export function Hero({ onTryExample }: { onTryExample: () => void }) {
  const lang = useLang()

  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="hero-badge">
            <ShieldCheckIcon size={15} />
            {tr(lang, 'বিনামূল্যে · লগইন ছাড়াই', 'Free to use · no login')}
          </p>

          <h1>{tr(lang, 'ঋণের অফার যাচাই করুন', 'Check a loan offer')}</h1>

          <p className="hero-lead">
            {tr(
              lang,
              'লোনের এসএমএস, WhatsApp বার্তা বা বিজ্ঞাপন পেস্ট করুন। টাকা পাঠানোর আগেই সতর্কতার সংকেত, অ্যাপের অনুমতি আর ঋণের আসল খরচ বুঝে নিন।',
              'Paste a loan SMS, WhatsApp message or ad. Before you send money, see the warning signs, what the app asks for, and what the loan really costs.',
            )}
          </p>

          <div className="hero-actions">
            <a className="btn btn--primary" href="#check-message">
              {tr(lang, 'অফার যাচাই করুন', 'Check an offer')}
            </a>
            <button type="button" className="btn btn--secondary" onClick={onTryExample}>
              {tr(lang, 'উদাহরণ দেখুন', 'Try an example')}
            </button>
          </div>

          <p className="hero-slogan">{tr(lang, 'থামুন। যাচাই করুন। তারপর নিন।', 'Check before you borrow.')}</p>

          <ul className="trust-row">
            <li>
              <ClockIcon size={15} />
              {tr(lang, '৬০ সেকেন্ডে ফলাফল', 'Result in under 60 seconds')}
            </li>
            <li>
              <LockIcon size={15} />
              {tr(lang, 'এই ব্রাউজারেই যাচাই', 'Checked in this browser')}
            </li>
            <li>
              <CheckIcon size={15} />
              {tr(lang, 'লগইন নেই, বিজ্ঞাপন নেই', 'No login, no ads')}
            </li>
          </ul>
        </div>

        {/* One compact, clearly fictional example — message only, no calculator tiles. */}
        <aside className="example-card" aria-label={tr(lang, 'নমুনা যাচাই', 'Example check')}>
          <div className="example-card__head">
            <span className="example-card__label">{tr(lang, 'নমুনা যাচাই', 'Example check')}</span>
            <span className="example-card__fiction">{tr(lang, 'কাল্পনিক', 'fictional')}</span>
          </div>

          <blockquote className="example-quote" lang={lang === 'bn' ? 'bn' : 'en'}>
            {HERO_EXAMPLE[lang]}
          </blockquote>

          <div className="example-verdict">
            <LevelBadge level="high" />
          </div>

          <p className="example-reason">
            <b>{tr(lang, 'কারণ:', 'Why:')}</b>{' '}
            {tr(
              lang,
              'ঋণ দেওয়ার আগে আলাদা করে টাকা চাওয়া হয়েছে।',
              'A separate payment is demanded before the loan is released.',
            )}
          </p>

          <p className="example-next">
            <b>{tr(lang, 'পরের ধাপ:', 'Next step:')}</b>{' '}
            {tr(
              lang,
              'ঋণদাতার অনুমোদন যাচাই করুন এবং ফি লোন থেকেই কাটা হবে কিনা লিখিতভাবে নিশ্চিত করুন।',
              'Verify the lender’s licence and get written confirmation that the fee is deducted from the loan.',
            )}
          </p>
        </aside>
      </div>
    </section>
  )
}
