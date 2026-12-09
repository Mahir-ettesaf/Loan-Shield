import { formatPercent } from '../domain/digits'
import type { MessageAnalysis } from '../domain/analyzeMessage'
import type { PermissionReview } from '../domain/permissions'
import { permissionDefinition } from '../domain/permissions'
import type { LoanCostResult } from '../domain/loanCost'
import { signalLabel } from '../domain/messageSummary'
import type { OverallVerdict } from '../domain/verdict'
import { tr, useLang } from '../i18n'
import { LevelBadge } from './ui'

const CHANNEL_TEXT: Record<string, Record<'bn' | 'en', string>> = {
  sms: { bn: 'অচেনা নম্বরের SMS', en: 'an SMS from an unknown number' },
  whatsapp: { bn: 'WhatsApp', en: 'WhatsApp' },
  facebook: { bn: 'ফেসবুক বা ইনস্টাগ্রাম বিজ্ঞাপন', en: 'a Facebook or Instagram ad' },
  apk: { bn: 'অচেনা APK লিংক', en: 'an unknown APK link' },
  other: { bn: 'অন্য একটি চ্যানেল', en: 'another channel' },
  notsure: { bn: 'যে চ্যানেল আপনি নিশ্চিত নন', en: 'a channel you are not sure about' },
}

const MISSING_TEXT = (area: string, key: string, lang: 'bn' | 'en'): string => {
  if (area === 'message') {
    if (key === 'notChecked') return tr(lang, 'বার্তাটি এখনো যাচাই করা হয়নি', 'The message has not been checked yet')
    if (key === 'tooShort') return tr(lang, 'বার্তাটি খুব ছোট — আরও লেখা দরকার', 'The message is too short to read')
  }
  if (area === 'permissions') {
    if (key === 'notChecked') return tr(lang, 'অনুমতির তালিকা এখনো দেখা হয়নি', 'The permission list has not been checked')
    if (key === 'unknownOnly') return tr(lang, 'কিছু অনুমতি “দেখিনি” হিসেবে আছে', 'Some permissions are still marked “not checked”')
    if (key === 'partial') return tr(lang, 'কয়েকটি অনুমতি এখনো দেখা হয়নি', 'A few permissions are still unconfirmed')
  }
  if (area === 'cost') {
    if (key === 'notChecked') return tr(lang, 'ঋণের অঙ্ক ও মেয়াদ দেওয়া হয়নি', 'The loan amounts and duration are not filled in')
    const labels: Record<string, Record<'bn' | 'en', string>> = {
      promisedAmount: { bn: 'অনুমোদিত অঙ্ক', en: 'promised amount' },
      upfrontDeduction: { bn: 'আগে কাটা টাকা', en: 'upfront deduction' },
      totalRepayment: { bn: 'মোট ফেরতের অঙ্ক', en: 'total repayment' },
      loanDays: { bn: 'ফেরত দেওয়ার মেয়াদ (দিন)', en: 'duration in days' },
      deductionTooLarge: { bn: 'আগে কাটা টাকার সঠিক অঙ্ক', en: 'a valid upfront deduction' },
      daysTooSmall: { bn: 'সঠিক মেয়াদ (দিন)', en: 'a valid duration' },
      repaymentTooLow: { bn: 'সঠিক ফেরতের অঙ্ক', en: 'a valid repayment amount' },
      notANumber: { bn: 'সঠিক সংখ্যা', en: 'a valid number' },
      mustBePositive: { bn: 'শূন্যের বেশি অঙ্ক', en: 'an amount above zero' },
    }
    return labels[key]?.[lang] ?? tr(lang, 'আরও তথ্য', 'more information')
  }
  return tr(lang, 'আরও তথ্য', 'more information')
}

export function VerdictCard({
  verdict,
  message,
  permissions,
  cost,
}: {
  verdict: OverallVerdict
  message: MessageAnalysis
  permissions: PermissionReview
  cost: LoanCostResult
}) {
  const lang = useLang()

  const headline: Record<'bn' | 'en', string> =
    verdict.level === 'high'
      ? {
          bn: 'আপনি যে তথ্য দিয়েছেন, তাতে এই অফারটি উচ্চ-ঝুঁকির ধরনের সাথে মেলে। টাকা পাঠাবেন না, অ্যাপ ইনস্টল করবেন না।',
          en: 'On the information you gave, this offer matches a high-risk pattern. Do not send money and do not install the app.',
        }
      : verdict.level === 'caution'
        ? {
            bn: 'কিছু সতর্কতার সংকেত মিলেছে, আর কিছু তথ্য এখনো অজানা। সিদ্ধান্তের আগে নিচের ধাপগুলো দেখে নিন।',
            en: 'Some cautionary signals matched and some information is still unknown. Read the next steps before deciding.',
          }
        : {
            bn: 'যা যাচাই করা হয়েছে, তাতে বড় ঝুঁকির সংকেত মেলেনি। এটি নিরাপত্তার নিশ্চয়তা নয়, তাই নিজে যাচাই চালিয়ে যান।',
            en: 'Nothing serious matched in what was checked. That is not a guarantee of safety, so keep verifying.',
          }

  const nextSteps: Record<'bn' | 'en', string[]> = {
    bn: [
      'ঋণদাতার প্রতিষ্ঠানের নাম ও অনুমোদন নম্বর লিখে রাখুন, এবং বাংলাদেশ ব্যাংকের অনুমোদিত প্রতিষ্ঠানের তালিকায় মিলিয়ে দেখুন।',
      'ফি, সুদ, কিস্তি ও জরিমানার সব শর্ত লিখিতভাবে বা স্ক্রিনশটে নিন — শুধু ফোনে বলা কথায় ভরসা করবেন না।',
      'OTP, PIN, পাসওয়ার্ড বা NID-র ছবি অচেনা কাউকে কোনো অবস্থাতেই দেবেন না।',
      'টাকা পাঠানোর আগে প্রাপকের নাম ও নম্বর যাচাই করুন এবং প্রতিটি লেনদেনের রসিদ বা ট্রানজেকশন আইডি রেখে দিন।',
      'চাপ বা হুমকি এলে টাকা দেওয়ার বদলে সাহায্য নিন — নিচের “ইতিমধ্যে চাপে আছেন?” অংশে ধাপগুলো আছে।',
    ],
    en: [
      'Write down the lender’s institution name and licence number, then match it against Bangladesh Bank’s list of licensed institutions.',
      'Get every term in writing or a screenshot — fees, interest, instalments, penalties. Do not rely on what was said over a call.',
      'Never share an OTP, PIN, password or a photo of your NID with anyone who contacted you first.',
      'Verify the recipient’s name and number before sending money, and keep a receipt or transaction ID for every payment.',
      'If you are being pressured or threatened, do not pay to make it stop — the “Already under pressure?” section below has the steps.',
    ],
  }

  const costReasons: string[] = []
  if (cost.ok && cost.periodCostPercent !== null && cost.annualizedPercent !== null) {
    costReasons.push(
      tr(
        lang,
        `${cost.values.loanDays ?? '?'} দিনে খরচ ${formatPercent(cost.periodCostPercent, 1, lang)} — বছরে সরল হিসাবে ${formatPercent(cost.annualizedPercent, 0, lang)}`,
        `${formatPercent(cost.periodCostPercent, 1, lang)} cost over ${cost.values.loanDays ?? '?'} days — ${formatPercent(cost.annualizedPercent, 0, lang)} per year on a simple basis`,
      ),
    )
  }
  if (cost.cashFirstWarning) {
    costReasons.push(
      tr(
        lang,
        'ঋণ ছাড়ার আগেই টাকা চাওয়া হচ্ছে (ফি অনুমোদিত অঙ্ক থেকে কাটা হচ্ছে বলে নিশ্চিত করা হয়নি)',
        'Money is demanded before disbursement (the fee is not confirmed to be deducted from the approved amount)',
      ),
    )
  }

  return (
    <section className="section section--tint" id="result" aria-labelledby="result-title">
      <div className="wrap">
        <p className="eyebrow">{tr(lang, 'সব মিলিয়ে', 'All checks combined')}</p>
        <h2 className="section-title" id="result-title">
          {tr(lang, 'বিস্তারিত ফলাফল ও পরের ধাপ', 'The full result and what to do next')}
        </h2>
        <p className="section-intro">
          {tr(
            lang,
            'ঐচ্ছিক দুটি ধাপ পূরণ করলে এখানে তিনটি যাচাই একসাথে দেখা যাবে। যেকোনো একটি ধাপ বাদ দিলে সেটি “অজানা” হিসেবে গণনা হয়, নিরাপদ হিসেবে নয়।',
            'Fill in the two optional steps and the three checks are shown together here. A step you skip counts as unknown, never as safe.',
          )}
        </p>

        <div className="card mt-lg">
          <div className="verdict-grid">
            <div>
              <LevelBadge
                level={verdict.level}
                pending={verdict.untouched}
                pendingText={tr(lang, 'এখনো যাচাই শুরু হয়নি', 'Not checked yet')}
              />
              <p className="verdict-headline" aria-live="polite">
                {verdict.untouched
                  ? tr(
                      lang,
                      'উপরের যেকোনো একটি ধাপ পূরণ করলেই ফলাফল দেখা যাবে। বার্তা যাচাই করাই সবচেয়ে দ্রুত পথ — অনুমতি বা ঋণের অঙ্ক লাগবে না।',
                      'Fill in any of the steps above to see a result. Checking a message is the fastest route — permissions and loan amounts are not needed.',
                    )
                  : headline[lang]}
              </p>

              <p className="verdict-headline" style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                {tr(
                  lang,
                  'তিনটি যাচাই একসাথে ধরলে সবচেয়ে খারাপ ফলাফলটিই দেখানো হয়। কোনো একটি ধাপ বাদ দিলে সেটি “অজানা” হিসেবে গণ্য হয়, নিরাপদ হিসেবে নয়।',
                  'The three checks are combined by taking the worst result. A step you skip counts as unknown, never as safe.',
                )}
              </p>
            </div>

            <div>
              <div className="verdict-block" style={{ marginTop: 0 }}>
                <h4>{tr(lang, 'যা দেখা গেছে', 'What was observed')}</h4>

                {message.findings.length > 0 || message.channel ? (
                  <div className="reason-group">
                    <p className="reason-group-title">{tr(lang, 'বার্তা থেকে', 'From the message')}</p>
                    <ul className="signal-list">
                      {message.findings.map((finding) => (
                        <li key={finding.id}>
                          <span>
                            <span className="signal-quote">{signalLabel(finding.id, lang)}</span>
                            {finding.matches.length > 0
                              ? ` — ${finding.matches.slice(0, 2).map((match) => `“${match.phrase}”`).join(', ')}`
                              : ''}
                          </span>
                        </li>
                      ))}
                      {message.channel ? (
                        <li>
                          <span>
                            {tr(lang, 'প্রসঙ্গ: এসেছে ', 'Context: arrived via ')}
                            <span className="signal-quote">{CHANNEL_TEXT[message.channel][lang]}</span>
                            {tr(lang, ' থেকে — মাধ্যম ঝুঁকির হিসাবে ধরা হয় না', ' — the channel is not scored')}
                          </span>
                        </li>
                      ) : null}
                    </ul>
                  </div>
                ) : null}

                {permissions.granted.length > 0 ? (
                  <div className="reason-group">
                    <p className="reason-group-title">{tr(lang, 'অনুমতি থেকে', 'From permissions')}</p>
                    <ul className="signal-list">
                      {permissions.granted.map((id) => (
                        <li key={id}>
                          <span>
                            <span className="signal-quote">{permissionDefinition(id).label[lang]}</span>
                            {' — '}
                            {permissionDefinition(id).why[lang]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {costReasons.length > 0 ? (
                  <div className="reason-group">
                    <p className="reason-group-title">{tr(lang, 'খরচের হিসাব থেকে', 'From the cost')}</p>
                    <ul className="signal-list">
                      {costReasons.map((reason) => (
                        <li key={reason}>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {verdict.untouched ? (
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                    {tr(
                      lang,
                      'এখনো কোনো তথ্য দেওয়া হয়নি — উপরের তিনটি ধাপ পূরণ করলে এখানে কারণগুলোর তালিকা দেখা যাবে।',
                      'Nothing has been entered yet — fill in the three steps above to see the list of reasons here.',
                    )}
                  </p>
                ) : null}
              </div>

              <div className="verdict-block">
                <h4>{tr(lang, 'যা এখনো জানা যায়নি', 'What is still unknown')}</h4>
                {verdict.missing.length === 0 ? (
                  <p className="missing-empty">
                    {tr(
                      lang,
                      'তিনটি ধাপই পূরণ হয়েছে — কোনো তথ্য বাকি নেই।',
                      'All three steps are filled in — nothing is missing.',
                    )}
                  </p>
                ) : (
                  <ul className="missing-list">
                    {verdict.missing.map((item) => (
                      <li key={`${item.area}-${item.key}`}>{MISSING_TEXT(item.area, item.key, lang)}</li>
                    ))}
                  </ul>
                )}
                {verdict.heldBack ? (
                  <p style={{ marginTop: 8, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    {tr(
                      lang,
                      'তথ্য অসম্পূর্ণ থাকায় “কম ঝুঁকি” দেখানো হয়নি।',
                      'Because information is missing, “Lower Observed Risk” is not shown.',
                    )}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="verdict-block">
            <h4>{tr(lang, 'এখন কী করবেন', 'What to do now')}</h4>
            <ol className="next-steps">
              {nextSteps[lang].map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="mt-lg">
              <a className="btn btn--primary btn--sm" href="#help">
                {tr(lang, 'ইতিমধ্যে চাপ বা হুমকিতে আছেন?', 'Already under pressure or threats?')}
              </a>
            </p>
          </div>

          <p className="disclaimer">
            {tr(
              lang,
              'এই ফলাফল শুধু দেখা যাওয়া সংকেতের ওপর নির্ভর করে — এটি কোনো ঋণদাতাকে যাচাই করে না এবং নিরাপত্তার নিশ্চয়তা দেয় না। এটি কোনো প্রতিষ্ঠান বা অ্যাপ সম্পর্কে আইনি রায়ও নয়; লোন শিল্ড কোনো অ্যাপের নাম ধরে অভিযোগ করে না, শুধু আচরণের ধরন দেখায়। চূড়ান্ত সিদ্ধান্ত আপনার; সন্দেহ থাকলে বাংলাদেশ ব্যাংকের অনুমোদিত প্রতিষ্ঠানের তালিকায় নাম মিলিয়ে দেখুন এবং প্রয়োজনে আইনজীবী বা গ্রাহক অধিকার সংস্থার পরামর্শ নিন।',
              'This result reflects observed signals only — it does not verify a lender and it does not guarantee safety. It is not a legal verdict on any institution or app either: Loan Shield never accuses a named app, it only points at patterns of behaviour. The final decision is yours; when in doubt, match the name against Bangladesh Bank’s list of licensed institutions and, if needed, ask a lawyer or a consumer rights organisation.',
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
