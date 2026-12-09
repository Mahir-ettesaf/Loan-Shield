import { useMemo } from 'react'
import { analyzeMessage } from '../domain/analyzeMessage'
import { formatMoney, formatPercent } from '../domain/digits'
import { reviewLoanCost } from '../domain/loanCost'
import { tr, useLang } from '../i18n'
import { DEMO_CHANNEL, DEMO_COST, DEMO_MESSAGE } from '../content/demo'
import { HighlightedText } from './HighlightedText'
import { CheckIcon, ClockIcon, LockIcon, LevelBadge } from './ui'

export function Hero({ onTryExample }: { onTryExample: () => void }) {
  const lang = useLang()

  const preview = useMemo(() => {
    const text = DEMO_MESSAGE[lang]
    const analysis = analyzeMessage({ text, channel: DEMO_CHANNEL, lang })
    const cost = reviewLoanCost(DEMO_COST)
    return { text, analysis, cost }
  }, [lang])

  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        <div>
          <p className="hero-badge">
            <span aria-hidden="true">✦</span>
            {tr(lang, 'BCS ICT Fest 2026 · টিম সতর্ক', 'BCS ICT Fest 2026 · Team Sotorko')}
          </p>

          <h1>{tr(lang, 'ঋণের অফার যাচাই করুন', 'Check a loan offer')}</h1>

          <p className="hero-lead">
            {tr(
              lang,
              'অচেনা অ্যাপ ইনস্টল করার আগে, ব্যক্তিগত তথ্য শেয়ার করার আগে বা টাকা ধার করার আগে — যে অফারটি এসেছে সেটি এক মিনিটে যাচাই করে নিন।',
              'Before you install an unfamiliar app, share personal information or borrow money — check the offer you received, in about a minute.',
            )}
          </p>

          <p className="hero-slogan">{tr(lang, 'থামুন। যাচাই করুন। তারপর নিন।', 'Check before you borrow.')}</p>

          <div className="hero-actions">
            <a className="btn btn--primary" href="#check-message">
              {tr(lang, 'অফার যাচাই করুন', 'Check an offer')}
            </a>
            <button type="button" className="btn btn--ghost-gold" onClick={onTryExample}>
              {tr(lang, 'উদাহরণ দেখুন', 'Try an example')}
            </button>
          </div>

          <ul className="trust-row">
            <li>
              <ClockIcon size={15} />
              {tr(lang, '৬০ সেকেন্ডে ফলাফল', 'Result in under 60 seconds')}
            </li>
            <li>
              <LockIcon size={15} />
              {tr(lang, 'কিছুই কোথাও পাঠানো হয় না', 'Nothing is sent anywhere')}
            </li>
            <li>
              <CheckIcon size={15} />
              {tr(lang, 'লগইন নেই, বিজ্ঞাপন নেই', 'No login, no ads')}
            </li>
          </ul>
        </div>

        <aside className="preview" aria-label={tr(lang, 'উদাহরণের ফলাফল', 'Example result')}>
          <div className="preview-head">
            <span>{tr(lang, 'একটি নমুনা বার্তা', 'A sample message')}</span>
            <span>{tr(lang, 'যাচাই চলছে', 'Result')}</span>
          </div>

          <p className="preview-msg" lang={lang === 'bn' ? 'bn' : 'en'}>
            <HighlightedText text={preview.text} ranges={preview.analysis.highlights} />
          </p>

          <div className="preview-verdict">
            <LevelBadge level={preview.analysis.level} />
            <span style={{ fontWeight: 500, fontSize: '0.82rem' }}>
              {tr(lang, 'যা পাওয়া গেল', 'what we found')}
            </span>
          </div>

          <div className="preview-figures">
            <div className="figure">
              <b>{formatMoney(preview.cost.actualReceived ?? 0, lang)}</b>
              <span>{tr(lang, 'হাতে আসে', 'cash received')}</span>
            </div>
            <div className="figure">
              <b>{formatPercent(preview.cost.periodCostPercent ?? 0, 1, lang)}</b>
              <span>{tr(lang, '৭ দিনের খরচ', 'cost in 7 days')}</span>
            </div>
            <div className="figure">
              <b>~{formatPercent(preview.cost.annualizedPercent ?? 0, 0, lang)}</b>
              <span>{tr(lang, 'বছরে (সরল)', 'per year (simple)')}</span>
            </div>
          </div>

          <p className="preview-note">
            {tr(
              lang,
              'নমুনা অঙ্ক: ৳৫,০০০ অনুমোদিত, ৳৭৫০ আগেই কাটা, ৭ দিন পরে ৳৫,০০০ ফেরত।',
              'Sample figures: ৳5,000 approved, ৳750 deducted first, ৳5,000 repaid after 7 days.',
            )}
          </p>
        </aside>
      </div>
    </section>
  )
}
