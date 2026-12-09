import type { MessageAnalysis } from '../domain/analyzeMessage'
import type { ChannelId, SignalId } from '../domain/messageRules'
import { signalLabel } from '../domain/messageSummary'
import { SIGNAL_EXAMPLE } from '../content/signalExamples'
import { EXAMPLES_DIFFER_NOTE, MESSAGE_EXAMPLE_LABEL } from '../content/demo'
import { tr, useLang } from '../i18n'
import type { RiskLevel } from '../domain/types'
import { HighlightedText } from './HighlightedText'
import { LevelBadge, LockIcon, SparkIcon, StepHead } from './ui'

const CHANNELS: Array<{ id: ChannelId; label: Record<'bn' | 'en', string> }> = [
  { id: 'sms', label: { bn: 'SMS', en: 'SMS' } },
  { id: 'whatsapp', label: { bn: 'WhatsApp', en: 'WhatsApp' } },
  { id: 'facebook', label: { bn: 'ফেসবুক / ইনস্টাগ্রাম বিজ্ঞাপন', en: 'Facebook / Instagram ad' } },
  { id: 'apk', label: { bn: 'অচেনা APK লিংক', en: 'Unknown APK link' } },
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

/** One practical next step, kept to a single line for the scanning view. */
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

export function MessageChecker({
  text,
  channel,
  checklist,
  result,
  messageExample,
  onText,
  onChannel,
  onChecklist,
  onTryExample,
  onClear,
}: {
  text: string
  channel: ChannelId | null
  checklist: SignalId[]
  result: MessageAnalysis
  messageExample: boolean
  onText: (value: string) => void
  onChannel: (value: ChannelId | null) => void
  onChecklist: (id: SignalId) => void
  onTryExample: () => void
  onClear: () => void
}) {
  const lang = useLang()
  const topReasons = result.findings.slice(0, 3)
  const hiddenReasons = Math.max(0, result.findings.length - topReasons.length)

  return (
    <section className="section" id="check-message" aria-labelledby="check-message-title">
      <div className="wrap">
        <StepHead
          step={1}
          title={tr(lang, 'বার্তাটি পেস্ট করুন', 'Paste the message')}
          hint={tr(
            lang,
            'লোনের এসএমএস, WhatsApp বা ফেসবুক বিজ্ঞাপন — যেভাবে পেয়েছেন সেভাবেই দিন। দরকার হলে নিচের চেকলিস্ট ব্যবহার করুন।',
            'A loan SMS, a WhatsApp message or a Facebook ad — paste it exactly as you received it. If you cannot paste, use the checklist below.',
          )}
        />

        <div className="card step-card">
          <label className="field">
            <span className="field-label">
              {tr(lang, 'অফারের লেখা', 'The offer text')}
              {messageExample ? (
                <span className="example-chip">{MESSAGE_EXAMPLE_LABEL[lang]}</span>
              ) : null}
            </span>
            <span className="field-help">
              {tr(
                lang,
                'নিজের নাম, ফোন নম্বর বা অ্যাকাউন্ট নম্বর থাকলে পেস্ট করার আগে মুছে ফেলুন।',
                'Remove your name, phone number or account number before pasting.',
              )}
            </span>
            <textarea
              value={text}
              onInput={(event) => onText(event.currentTarget.value)}
              placeholder={tr(
                lang,
                'যেমন: অভিনন্দন! আপনার লোন অনুমোদিত হয়েছে। ফি আগে পাঠান…',
                'For example: Congratulations! Your loan is approved. Send the fee first…',
              )}
              rows={4}
              lang={lang === 'bn' ? 'bn' : 'en'}
              aria-describedby="message-privacy"
            />
          </label>

          <p className="privacy-note" id="message-privacy">
            <LockIcon size={15} />
            <span>
              {tr(
                lang,
                'আপনার বার্তা এই ব্রাউজারেই যাচাই হয় — কোনো সার্ভারে পাঠানো হয় না, কোনো অ্যাকাউন্ট লাগে না। কোনো লিংক খোলা হয় না; লিংক শুধু লেখা হিসেবেই দেখা হয়।',
                'Your message is checked in this browser — it is not uploaded and no account is needed. No link is opened; a link is only read as text.',
              )}
            </span>
          </p>

          {/* Result sits directly under the input so it is visible without hunting. */}
          <div aria-live="polite" className="result">
            {result.hasInput ? (
              <>
                <div className={`result-panel result-panel--${result.level ?? 'caution'}`}>
                  <div className="scan-head">
                    <LevelBadge level={result.level} />
                    {result.findings.length > 0 ? (
                      <span className="scan-count">
                        {tr(lang, `${result.findings.length}টি সংকেত`, `${result.findings.length} signals`)}
                      </span>
                    ) : null}
                  </div>

                  {result.hasText && result.highlights.length > 0 ? (
                    <p className="preview-msg scan-msg" lang={lang === 'bn' ? 'bn' : 'en'}>
                      <HighlightedText text={text} ranges={result.highlights} />
                    </p>
                  ) : null}

                  {topReasons.length > 0 ? (
                    <ul className="scan-list">
                      {topReasons.map((finding) => (
                        <li key={finding.id}>
                          <span className="signal-quote">{signalLabel(finding.id, lang)}</span>
                          {finding.matches.length > 0 ? (
                            <span className="scan-quote">
                              {finding.matches
                                .slice(0, 1)
                                .map((match) => `“${match.phrase}”`)
                                .join('')}
                            </span>
                          ) : null}
                        </li>
                      ))}
                      {hiddenReasons > 0 ? (
                        <li className="scan-more">
                          {tr(lang, `আরও ${hiddenReasons}টি`, `${hiddenReasons} more`)}
                        </li>
                      ) : null}
                    </ul>
                  ) : null}

                  <p className="scan-next">
                    <b>{tr(lang, 'পরের ধাপ:', 'Next step:')}</b>{' '}
                    {NEXT_STEP[result.level ?? 'caution'][lang]}
                  </p>
                </div>

                <details className="why-details">
                  <summary className="details-summary">
                    {tr(lang, 'কেন এই ফলাফল?', 'Why this result?')}
                  </summary>
                  <p className="result-summary">{result.summary}</p>

                  {result.findings.length > 0 ? (
                    <ul className="signal-list">
                      {result.findings.map((finding) => (
                        <li key={finding.id}>
                          <span>
                            <span className="signal-quote">{signalLabel(finding.id, lang)}</span>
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
                </details>

                <p className="optional-link">
                  {tr(
                    lang,
                    'আরও নিশ্চিত হতে ঐচ্ছিক দুটি ধাপ দেখুন: ',
                    'For a fuller picture, two optional follow-up checks: ',
                  )}
                  <a href="#check-permissions">{tr(lang, 'অনুমতি', 'permissions')}</a>
                  {' · '}
                  <a href="#check-cost">{tr(lang, 'আসল খরচ', 'true cost')}</a>
                </p>
              </>
            ) : (
              <div className="result-panel result-panel--pending">
                <LevelBadge level={null} pendingText={tr(lang, 'এখনো যাচাই শুরু হয়নি', 'Not checked yet')} />
                <p className="result-summary">
                  {tr(
                    lang,
                    'উপরের বাক্সে অফারের লেখা দিলেই এখানে সাথে সাথে ফলাফল দেখাবে। অনুমতি বা ঋণের অঙ্ক না দিলেও এই ফলাফল পাবেন।',
                    'Paste the offer above and a result appears here straight away. You get it even without filling in permissions or loan amounts.',
                  )}
                </p>
              </div>
            )}
          </div>

          {/* Context, not evidence: the channel changes nothing in the result,
              so it sits after it rather than pushing the result down the page. */}
          <div className="field">
            <span className="field-label">
              {tr(
                lang,
                'কোথা থেকে এসেছে? (ফলাফল বদলায় না)',
                'Where did it come from? (does not change the result)',
              )}
            </span>
            <div className="chip-row" role="group" aria-label={tr(lang, 'বার্তার মাধ্যম', 'Message channel')}>
              {CHANNELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip"
                  aria-pressed={channel === item.id}
                  onClick={() => onChannel(channel === item.id ? null : item.id)}
                >
                  {item.label[lang]}
                </button>
              ))}
            </div>
            <p className="channel-context">
              {tr(
                lang,
                'মাধ্যম শুধু প্রসঙ্গ — যে চ্যানেলেই আসুক, আগে টাকা চাওয়া বা OTP চাওয়ার সতর্কতা একই থাকে।',
                'The channel is context only — a demand for upfront money or an OTP warns the same way whatever channel it arrived through.',
              )}
            </p>
          </div>

          <details>
            <summary className="details-summary">
              {tr(
                lang,
                'লেখা পেস্ট করতে পারছেন না? চেকলিস্টে টিক দিন',
                'Cannot paste the text? Tick the checklist instead',
              )}
            </summary>
            <div style={{ marginTop: 8 }}>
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

          <div className="row-actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={onTryExample}>
              <SparkIcon size={15} />
              {tr(lang, 'উদাহরণ দেখুন', 'Try an example')}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onClear}>
              {tr(lang, 'সব মুছে আবার শুরু করুন', 'Clear and start again')}
            </button>
          </div>
          <p className="example-caption">{EXAMPLES_DIFFER_NOTE[lang]}</p>
        </div>
      </div>
    </section>
  )
}
