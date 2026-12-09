import { useMemo } from 'preact/hooks'
import { analyzeMessage } from '../domain/analyzeMessage'
import { formatMoney, formatPercent } from '../domain/digits'
import { reviewLoanCost } from '../domain/loanCost'
import { tr, useLang } from '../i18n'
import {
  COST_EXAMPLE,
  COST_EXAMPLE_LABEL,
  COST_EXAMPLE_STEP_LABEL,
  COST_EXAMPLE_STEPS,
  EXAMPLES_DIFFER_NOTE,
  MESSAGE_EXAMPLE,
  MESSAGE_EXAMPLE_CHANNEL,
  MESSAGE_EXAMPLE_LABEL,
} from '../content/demo'
import { HighlightedText } from './HighlightedText'
import { CheckIcon, ClockIcon, LevelBadge, LockIcon } from './ui'

export function Hero({ onTryExample }: { onTryExample: () => void }) {
  const lang = useLang()

  const preview = useMemo(() => {
    const text = MESSAGE_EXAMPLE[lang]
    return {
      text,
      analysis: analyzeMessage({ text, channel: MESSAGE_EXAMPLE_CHANNEL, lang }),
      cost: reviewLoanCost(COST_EXAMPLE),
    }
  }, [lang])

  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        <div>
          <p className="hero-badge">
            <span aria-hidden="true">✦</span>
            {tr(lang, 'বিনামূল্যে · লগইন ছাড়াই', 'Free to use · no login')}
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
              {tr(lang, 'আপনার বার্তা এই ব্রাউজারেই যাচাই হয়', 'Your message is checked in this browser')}
            </li>
            <li>
              <CheckIcon size={15} />
              {tr(lang, 'লগইন নেই, বিজ্ঞাপন নেই', 'No login, no ads')}
            </li>
          </ul>
        </div>

        <aside className="preview" aria-label={tr(lang, 'দুটি আলাদা উদাহরণ', 'Two separate examples')}>
          {/* Example 1 — the fictional message, used for the upfront-payment warning */}
          <div className="preview-card">
            <div className="preview-head">
              <span className="example-label">{MESSAGE_EXAMPLE_LABEL[lang]}</span>
              <LevelBadge level={preview.analysis.level} />
            </div>

            <p className="preview-msg" lang={lang === 'bn' ? 'bn' : 'en'}>
              <HighlightedText text={preview.text} ranges={preview.analysis.highlights} />
            </p>

            <p className="preview-note">
              {tr(
                lang,
                'এই বার্তাটি লোন ছাড়ার আগে আলাদা করে ৭৫০ টাকা পাঠাতে বলছে — সেটাই এখানে চিহ্নিত ঝুঁকি।',
                'This message asks for a separate ৳750 payment before the loan is released — that is the risk being flagged.',
              )}
            </p>
          </div>

          {/* Example 2 — the cost calculation, with the fee deducted from the loan */}
          <div className="preview-card">
            <div className="preview-head">
              <span className="example-label">{COST_EXAMPLE_LABEL[lang]}</span>
            </div>

            <ol className="seq">
              {COST_EXAMPLE_STEPS.map((step) => (
                <li key={step.key} className={`seq-step seq-step--${step.key}`}>
                  <span>{COST_EXAMPLE_STEP_LABEL[step.key][lang]}</span>
                  <b>{formatMoney(step.amount, lang)}</b>
                </li>
              ))}
            </ol>

            <div className="preview-figures">
              <div className="figure">
                <b>{formatMoney(preview.cost.totalCost ?? 0, lang)}</b>
                <span>{tr(lang, 'মোট খরচ', 'total cost')}</span>
              </div>
              <div className="figure">
                <b>{formatPercent(preview.cost.periodCostPercent ?? 0, 1, lang)}</b>
                <span>{tr(lang, '৭ দিনে', 'in 7 days')}</span>
              </div>
              <div className="figure">
                <b>~{formatPercent(preview.cost.annualizedPercent ?? 0, 0, lang)}</b>
                <span>{tr(lang, 'বছরে (সরল)', 'per year (simple)')}</span>
              </div>
            </div>
          </div>

          <p className="preview-note preview-note--split">{EXAMPLES_DIFFER_NOTE[lang]}</p>
        </aside>
      </div>
    </section>
  )
}
