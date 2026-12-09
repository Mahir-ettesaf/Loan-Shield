import type { MessageAnalysis } from '../domain/analyzeMessage'
import type { ChannelId, SignalId } from '../domain/messageRules'
import { signalLabel } from '../domain/messageSummary'
import { SIGNAL_EXAMPLE } from '../content/signalExamples'
import { tr, useLang } from '../i18n'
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

export function MessageChecker({
  text,
  channel,
  checklist,
  result,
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
  onText: (value: string) => void
  onChannel: (value: ChannelId | null) => void
  onChecklist: (id: SignalId) => void
  onTryExample: () => void
  onClear: () => void
}) {
  const lang = useLang()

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
            <span className="field-label">{tr(lang, 'অফারের লেখা', 'The offer text')}</span>
            <span className="field-help">
              {tr(
                lang,
                'নিজের নাম, ফোন নম্বর বা অ্যাকাউন্ট নম্বর থাকলে পেস্ট করার আগে মুছে ফেলুন। এই লেখা কোথাও পাঠানো হয় না — আপনার ব্রাউজারেই যাচাই হয়।',
                'Remove your name, phone number or account number before pasting. This text is never sent anywhere — it is checked inside your browser.',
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
              rows={5}
              lang={lang === 'bn' ? 'bn' : 'en'}
              aria-describedby="message-privacy"
            />
          </label>

          <div className="field">
            <span className="field-label">{tr(lang, 'কোথা থেকে এসেছে?', 'Where did it come from?')}</span>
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

          <details className="mt-lg">
            <summary
              style={{
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.9rem',
                color: 'var(--brand-2)',
              }}
            >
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
                    <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                      {SIGNAL_EXAMPLE[id][lang]}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </details>

          <p className="privacy-note" id="message-privacy">
            <LockIcon size={15} />
            <span>
              {tr(
                lang,
                'কোনো লিংক খোলা হয় না, কোনো সার্ভারে লেখা যায় না, কোনো অ্যাকাউন্ট লাগে না। ট্যাব বন্ধ করলেই লেখাটি মুছে যায়।',
                'No link is opened, no text is uploaded, no account is needed. Close the tab and the text is gone.',
              )}
            </span>
          </p>

          <div className="row-actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={onTryExample}>
              <SparkIcon size={15} />
              {tr(lang, 'উদাহরণ দেখুন', 'Try an example')}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onClear}>
              {tr(lang, 'সব মুছে আবার শুরু করুন', 'Clear and start again')}
            </button>
          </div>

          <div aria-live="polite" className="result">
            {result.hasInput ? (
              <div className={`result-panel result-panel--${result.level ?? 'caution'}`}>
                <LevelBadge level={result.level} />
                <p className="result-summary">{result.summary}</p>

                {result.hasText && result.highlights.length > 0 ? (
                  <details style={{ marginTop: 10 }}>
                    <summary style={{ cursor: 'pointer', fontSize: '0.83rem', color: 'var(--brand-2)', fontWeight: 600 }}>
                      {tr(lang, 'যে শব্দগুলো চিহ্নিত হয়েছে', 'Words that were flagged')}
                    </summary>
                    <p className="preview-msg" style={{ marginTop: 8 }} lang={lang === 'bn' ? 'bn' : 'en'}>
                      <HighlightedText text={text} ranges={result.highlights} />
                    </p>
                  </details>
                ) : null}

                {result.findings.length > 0 ? (
                  <ul className="signal-list">
                    {result.findings.map((finding) => (
                      <li key={finding.id}>
                        <span>
                          <span className="signal-quote">{signalLabel(finding.id, lang)}</span>
                          {finding.matches.length > 0 ? (
                            <>
                              {' — '}
                              {finding.matches
                                .slice(0, 2)
                                .map((match) => `“${match.phrase}”`)
                                .join(', ')}
                            </>
                          ) : null}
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
            ) : (
              <div className="result-panel result-panel--pending">
                <LevelBadge level={null} pendingText={tr(lang, 'এখনো যাচাই শুরু হয়নি', 'Not checked yet')} />
                <p className="result-summary">
                  {tr(
                    lang,
                    'উপরের বাক্সে অফারের লেখা দিলেই এখানে সাথে সাথে বাংলায় ফলাফল দেখাবে। অনুমতি বা ঋণের অঙ্ক না দিলেও এই ফলাফল পাবেন।',
                    'Paste the offer above and a plain-language result appears here straight away. You get it even without filling in permissions or loan amounts.',
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
