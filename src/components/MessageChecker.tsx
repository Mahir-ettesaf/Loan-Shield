import { useRef } from 'preact/hooks'
import type { MessageAnalysis } from '../domain/analyzeMessage'
import type { ChannelId, SignalId } from '../domain/messageRules'
import { signalLabel } from '../domain/messageSummary'
import { hasTerms, type TermsExtraction } from '../domain/offerTerms'
import type { LoanCostResult } from '../domain/loanCost'
import type { TermsDraft } from '../domain/termsDraft'
import { SIGNAL_EXAMPLE } from '../content/signalExamples'
import { EXAMPLES_DIFFER_NOTE, MESSAGE_EXAMPLE_LABEL } from '../content/demo'
import { tr, useLang } from '../i18n'
import type { RiskLevel } from '../domain/types'
import { HighlightedText } from './HighlightedText'
import { ScreenshotReader } from './ScreenshotReader'
import { TermsReview } from './TermsReview'
import { HelpShortcut } from './HelpShortcut'
import {
  ArrowRightIcon,
  CheckIcon,
  ImageIcon,
  LevelBadge,
  LockIcon,
  MessageIcon,
  SparkIcon,
  StepHead,
} from './ui'

const CHANNELS: Array<{ id: ChannelId; label: Record<'bn' | 'en', string> }> = [
  { id: 'sms', label: { bn: 'SMS', en: 'SMS' } },
  { id: 'whatsapp', label: { bn: 'WhatsApp', en: 'WhatsApp' } },
  { id: 'facebook', label: { bn: 'ফেসবুক বিজ্ঞাপন', en: 'Facebook ad' } },
  { id: 'apk', label: { bn: 'APK লিংক', en: 'APK link' } },
  { id: 'other', label: { bn: 'অন্য কোথাও', en: 'Somewhere else' } },
  { id: 'notsure', label: { bn: 'নিশ্চিত নই', en: "I'm not sure" } },
]

/** Checklist order mirrors how people describe an offer to a friend. */
const CHECKLIST: SignalId[] = [
  'upfrontPayment',
  'credentialRequest',
  'instantApproval',
  'urgency',
  'threat',
  'link',
]

const NEXT_STEP: Record<RiskLevel, Record<'bn' | 'en', string>> = {
  high: {
    bn: 'টাকা পাঠাবেন না, অ্যাপ ইনস্টল করবেন না — আগে ঋণদাতার নাম বাংলাদেশ ব্যাংকের অনুমোদিত তালিকায় মিলিয়ে দেখুন।',
    en: 'Do not send money or install the app — first match the lender’s name against Bangladesh Bank’s licensed list.',
  },
  caution: {
    bn: 'টাকা পাঠানোর আগে ঋণদাতার অনুমোদন আর সব ফি লিখিতভাবে যাচাই করুন।',
    en: 'Before sending anything, verify the lender’s licence and every fee in writing.',
  },
  lower: {
    bn: 'শর্ত লিখিতভাবে নিন এবং শুরুর দিকে ছোট অঙ্কে থাকুন।',
    en: 'Get the terms in writing and keep early amounts small.',
  },
}

export type InputMode = 'paste' | 'screenshot'

export function MessageChecker({
  text,
  channel,
  checklist,
  result,
  messageExample,
  inputMode,
  terms,
  draft,
  cost,
  termsConfirmed,
  comparisonAdded,
  comparisonFull,
  shotResetKey,
  onMode,
  onText,
  onChannel,
  onChecklist,
  onTryExample,
  onClear,
  onDraft,
  onConfirmTerms,
  onAddToComparison,
}: {
  text: string
  channel: ChannelId | null
  checklist: SignalId[]
  result: MessageAnalysis
  messageExample: boolean
  inputMode: InputMode
  terms: TermsExtraction | null
  draft: TermsDraft | null
  cost: LoanCostResult | null
  termsConfirmed: boolean
  comparisonAdded: boolean
  comparisonFull: boolean
  shotResetKey: number
  onMode: (mode: InputMode) => void
  onText: (value: string) => void
  onChannel: (value: ChannelId | null) => void
  onChecklist: (id: SignalId) => void
  onTryExample: () => void
  onClear: () => void
  onDraft: (patch: Partial<TermsDraft>) => void
  onConfirmTerms: () => void
  onAddToComparison: () => void
}) {
  const lang = useLang()
  const checklistRef = useRef<HTMLDetailsElement>(null)
  const topReasons = result.findings.slice(0, 3)
  const hiddenReasons = Math.max(0, result.findings.length - topReasons.length)

  /** Clear closes the checklist as well, so the next visit starts clean. */
  const handleClear = () => {
    if (checklistRef.current) checklistRef.current.open = false
    onClear()
  }

  const showTerms = terms !== null && draft !== null && hasTerms(terms)

  return (
    <section className="section section--checker" id="check-message" aria-labelledby="check-message-title">
      <div className="wrap">
        <StepHead
          step={1}
          title={tr(lang, 'অফারটি যাচাই করুন', 'Check the offer')}
          hint={tr(
            lang,
            'লোনের এসএমএস, WhatsApp বার্তা বা বিজ্ঞাপন সেভাবেই দিন — অথবা স্ক্রিনশট দিলে সেখান থেকে লেখা পড়ে নেওয়া হবে।',
            'Paste the loan SMS, WhatsApp message or ad exactly as you got it — or give a screenshot and the text is read from it.',
          )}
        />

        <div className="card form-card">
          {/* two clearly separated ways in */}
          <div className="source-tabs" role="tablist" aria-label={tr(lang, 'ইনপুট বেছে নিন', 'Choose an input')}>
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === 'paste'}
              className="source-tab"
              onClick={() => onMode('paste')}
            >
              <span className="source-tab__icon" aria-hidden="true">
                <MessageIcon size={18} />
              </span>
              <span className="source-tab__text">
                <strong>{tr(lang, 'লেখা পেস্ট করুন', 'Paste text')}</strong>
                <span>{tr(lang, 'বার্তাটি কপি করে দিন', 'Copy the message in')}</span>
              </span>
              {inputMode === 'paste' ? <CheckIcon size={15} /> : null}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={inputMode === 'screenshot'}
              className="source-tab"
              onClick={() => onMode('screenshot')}
            >
              <span className="source-tab__icon" aria-hidden="true">
                <ImageIcon size={18} />
              </span>
              <span className="source-tab__text">
                <strong>{tr(lang, 'স্ক্রিনশট পড়ুন', 'Read a screenshot')}</strong>
                <span>{tr(lang, 'ছবি থেকে লেখা বের করা হবে', 'The text is read from the image')}</span>
              </span>
              {inputMode === 'screenshot' ? <CheckIcon size={15} /> : null}
            </button>
          </div>

          {inputMode === 'paste' ? (
            <label className="paste-field">
              <span className="paste-label">
                {tr(lang, 'অফারের লেখা', 'The offer text')}
                {messageExample ? <span className="tag tag--example">{MESSAGE_EXAMPLE_LABEL[lang]}</span> : null}
              </span>
              <span className="paste-help">
                {tr(
                  lang,
                  'পেস্ট করার আগে নিজের নাম, ফোন নম্বর বা অ্যাকাউন্ট নম্বর মুছে ফেলুন।',
                  'Remove your name, phone number or account number before pasting.',
                )}
              </span>
              <textarea
                className="paste-area"
                value={text}
                onInput={(event) => onText(event.currentTarget.value)}
                placeholder={tr(
                  lang,
                  'এখানে বার্তাটি পেস্ট করুন। যেমন: “অভিনন্দন! আপনার ৫,০০০ টাকা লোন অনুমোদিত। ফি আগে পাঠান…”',
                  'Paste the message here. For example: “Congratulations! Your ৳5,000 loan is approved. Send the fee first…”',
                )}
                rows={5}
                lang={lang === 'bn' ? 'bn' : 'en'}
                aria-describedby="message-privacy"
              />
            </label>
          ) : (
            <ScreenshotReader
              resetKey={shotResetKey}
              onUseText={(value) => onText(value)}
              onFallback={() => onMode('paste')}
            />
          )}

          <p className="privacy-note" id="message-privacy">
            <LockIcon size={15} />
            <span>
              {tr(
                lang,
                'আপনার লেখা ও স্ক্রিনশট এই ব্রাউজারেই প্রক্রিয়া হয় — কোথাও পাঠানো বা সংরক্ষণ করা হয় না। কোনো লিংক খোলা হয় না; লিংক শুধু লেখা হিসেবে দেখা হয়।',
                'Your text and screenshots are handled in this browser — not sent, not stored. No link is opened; a link is only read as text.',
              )}
            </span>
          </p>

          {/*
            The result sits directly under the active input and above every
            option, so a pasted message and a confirmed screenshot produce the
            same panel in the same place. It stays neutral while empty.
          */}
          <div className="result-block" aria-live="polite">
            {result.hasInput ? (
              <>
                <div className={`result-card result-card--${result.level ?? 'caution'}`}>
                  <div className="result-card__head">
                    <LevelBadge level={result.level} />
                    {result.findings.length > 0 ? (
                      <span className="result-count">
                        {tr(lang, `${result.findings.length}টি সংকেত`, `${result.findings.length} signals`)}
                      </span>
                    ) : null}
                  </div>

                  {topReasons.length > 0 ? (
                    <ul className="result-reasons">
                      {topReasons.map((finding) => (
                        <li key={finding.id}>
                          <span className="reason-label">{signalLabel(finding.id, lang)}</span>
                          {finding.matches.length > 0 ? (
                            <span className="reason-quote">
                              {finding.matches
                                .slice(0, 1)
                                .map((match) => `“${match.phrase}”`)
                                .join('')}
                            </span>
                          ) : null}
                        </li>
                      ))}
                      {hiddenReasons > 0 ? (
                        <li className="reason-more">
                          {tr(lang, `আরও ${hiddenReasons}টি`, `${hiddenReasons} more`)}
                        </li>
                      ) : null}
                    </ul>
                  ) : null}

                  <p className="result-next">
                    <ArrowRightIcon size={16} />
                    <span>
                      <b>{tr(lang, 'পরের ধাপ:', 'Next step:')}</b>{' '}
                      {NEXT_STEP[result.level ?? 'caution'][lang]}
                    </span>
                  </p>

                  {/* the quoted message follows, so verdict, reasons and the
                      next step all sit in the first screen of the card */}
                  {result.hasText && result.highlights.length > 0 ? (
                    <p className="result-quote" lang={lang === 'bn' ? 'bn' : 'en'}>
                      <HighlightedText text={text} ranges={result.highlights} />
                    </p>
                  ) : null}
                </div>

                <details className="why">
                  <summary>{tr(lang, 'কেন এই ফলাফল?', 'Why this result?')}</summary>
                  <div className="why-body">
                    <p className="result-summary">{result.summary}</p>

                    {result.findings.length > 0 ? (
                      <ul className="signal-list">
                        {result.findings.map((finding) => (
                          <li key={finding.id}>
                            <span>
                              <strong>{signalLabel(finding.id, lang)}</strong>
                              {finding.matches.length > 0
                                ? ` — ${finding.matches
                                    .slice(0, 2)
                                    .map((match) => `“${match.phrase}”`)
                                    .join(', ')}`
                                : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {result.negated.length > 0 ? (
                      <p className="negation-note">
                        {tr(
                          lang,
                          `“নেই / না / never” দিয়ে বাতিল হওয়া বাক্যাংশ হিসাবে ধরা হয়নি: ${result.negated
                            .map((id) => signalLabel(id, lang))
                            .join(', ')}।`,
                          `Phrases cancelled by “no / not / never” were not counted: ${result.negated
                            .map((id) => signalLabel(id, lang))
                            .join(', ')}.`,
                        )}
                      </p>
                    ) : null}
                  </div>
                </details>

                {result.level === 'high' || result.level === 'caution' ? (
                  <HelpShortcut compact />
                ) : null}
              </>
            ) : (
              <div className="result-card result-card--empty">
                <LevelBadge
                  level={null}
                  pendingText={tr(lang, 'এখনো যাচাই শুরু হয়নি', 'Not checked yet')}
                />
                <p className="result-empty-text">
                  {tr(
                    lang,
                    'উপরের বাক্সে অফারের লেখা দিলেই এখানে ফলাফল দেখাবে — অনুমতি বা ঋণের অঙ্ক না দিলেও।',
                    'Paste the offer above and the result appears here — even without permissions or loan amounts.',
                  )}
                </p>
                {/* the details stay available even while the panel is neutral */}
                <details className="why">
                  <summary>{tr(lang, 'কেন এই ফলাফল?', 'Why this result?')}</summary>
                  <div className="why-body">
                    <p className="result-summary">
                      {tr(
                        lang,
                        'এখনো কিছু যাচাই হয়নি। লেখা পেস্ট করলে বা চেকলিস্টে টিক দিলে এখানে প্রতিটি সংকেতের কারণ দেখা যাবে।',
                        'Nothing has been checked yet. Paste a message or tick the checklist and each signal is explained here.',
                      )}
                    </p>
                  </div>
                </details>
              </div>
            )}
          </div>

          <fieldset className="choice-group">
            <legend>
              {tr(lang, 'কোথা থেকে এসেছে?', 'Where did it come from?')}
              <span className="choice-hint">{tr(lang, 'ফলাফল বদলায় না', 'does not change the result')}</span>
            </legend>
            <div className="chip-row">
              {CHANNELS.map((item) => {
                const active = channel === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="chip"
                    aria-pressed={active}
                    onClick={() => onChannel(active ? null : item.id)}
                  >
                    {active ? <CheckIcon size={13} /> : null}
                    {item.label[lang]}
                  </button>
                )
              })}
            </div>
          </fieldset>

          {/* Collapsed by default: a single, easy-to-tap route to the checklist. */}
          <details className="checklist" ref={checklistRef}>
            <summary>
              {tr(
                lang,
                'লেখা পেস্ট করতে পারছেন না? চেকলিস্ট ব্যবহার করুন',
                'Cannot paste the text? Use the checklist',
              )}
            </summary>
            <div className="checklist-items">
              {CHECKLIST.map((id) => (
                <label className="checkbox" key={id}>
                  <input
                    type="checkbox"
                    checked={checklist.includes(id)}
                    onInput={() => onChecklist(id)}
                  />
                  <span>
                    {signalLabel(id, lang)}
                    <span className="checkbox-hint">{SIGNAL_EXAMPLE[id][lang]}</span>
                  </span>
                </label>
              ))}
            </div>
          </details>

          <div className="form-actions">
            <button type="button" className="btn btn--secondary btn--sm" onClick={onTryExample}>
              <SparkIcon size={15} />
              {tr(lang, 'উদাহরণ দেখুন', 'Try an example')}
            </button>
            <button type="button" className="btn btn--quiet btn--sm" onClick={handleClear}>
              {tr(lang, 'সব মুছে আবার শুরু করুন', 'Clear and start again')}
            </button>
          </div>

          {result.hasInput ? (
            <p className="optional-link">
              {tr(lang, 'আরও নিশ্চিত হতে ঐচ্ছিক দুটি ধাপ দেখুন: ', 'Two optional follow-up checks: ')}
              <a href="#check-permissions">{tr(lang, 'অনুমতি', 'permissions')}</a>
              <span aria-hidden="true"> · </span>
              <a href="#check-cost">{tr(lang, 'আসল খরচ', 'true cost')}</a>
            </p>
          ) : null}

          <p className="example-caption">{EXAMPLES_DIFFER_NOTE[lang]}</p>
        </div>

        {showTerms ? (
          <div className="card terms-card">
            <TermsReview
              terms={terms}
              draft={draft}
              cost={cost}
              confirmed={termsConfirmed}
              added={comparisonAdded}
              comparisonFull={comparisonFull}
              onDraft={onDraft}
              onConfirm={onConfirmTerms}
              onAddToComparison={onAddToComparison}
            />
          </div>
        ) : null}
      </div>
    </section>
  )
}
