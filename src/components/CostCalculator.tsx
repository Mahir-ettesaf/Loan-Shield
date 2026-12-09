import { formatMoney, formatNumber, formatPercent } from '../domain/digits'
import type { CostErrorCode, LoanCostInput, LoanCostResult, LoanField } from '../domain/loanCost'
import { tr, useLang } from '../i18n'
import { COST_EXAMPLE_LABEL, EXAMPLES_DIFFER_NOTE } from '../content/demo'
import { AlertTriangleIcon, StepHead } from './ui'

const ERROR_TEXT: Record<CostErrorCode, Record<'bn' | 'en', string>> = {
  required: { bn: 'এই তথ্যটি দরকার', en: 'This figure is needed' },
  notANumber: {
    bn: 'শুধু সংখ্যা লিখুন — বাংলা বা ইংরেজি অঙ্ক চলবে',
    en: 'Numbers only — Bangla or English digits both work',
  },
  mustBePositive: { bn: 'শূন্যের বেশি হতে হবে', en: 'Must be more than zero' },
  deductionTooLarge: {
    bn: 'আগে কাটা টাকা অনুমোদিত ঋণের চেয়ে কম হতে হবে',
    en: 'The upfront deduction must be less than the promised amount',
  },
  daysTooSmall: { bn: 'দিন অন্তত ১ হতে হবে', en: 'Must be at least 1 day' },
  repaymentTooLow: {
    bn: 'ফেরতের মোট টাকা হাতে পাওয়া টাকার চেয়ে কম হতে পারে না',
    en: 'Total repayment cannot be less than the cash you actually receive',
  },
}

const FIELDS: Array<{
  field: LoanField
  label: Record<'bn' | 'en', string>
  hint: Record<'bn' | 'en', string>
  inputMode: 'numeric' | 'decimal'
}> = [
  {
    field: 'promisedAmount',
    label: { bn: 'কত টাকা ঋণ বলা হয়েছে?', en: 'How much is promised?' },
    hint: { bn: 'যে অঙ্ক “অনুমোদিত” বলা হচ্ছে', en: 'The amount described as approved' },
    inputMode: 'decimal',
  },
  {
    field: 'upfrontDeduction',
    label: { bn: 'আগেই কত কাটা হচ্ছে?', en: 'How much is deducted upfront?' },
    hint: {
      bn: 'ফি বা চার্জ যা টাকা দেওয়ার আগেই কেটে নেওয়া হয়। না থাকলে খালি রাখুন',
      en: 'The fee taken out before the money reaches you. Leave blank if there is none',
    },
    inputMode: 'decimal',
  },
  {
    field: 'totalRepayment',
    label: { bn: 'সব মিলিয়ে কত ফেরত দিতে হবে?', en: 'What must you repay in total?' },
    hint: { bn: 'সব কিস্তি মিলিয়ে মোট অঙ্ক', en: 'All instalments added together' },
    inputMode: 'decimal',
  },
  {
    field: 'loanDays',
    label: { bn: 'কত দিনের মধ্যে ফেরত দিতে হবে?', en: 'How many days do you have?' },
    hint: { bn: 'যেমন ৭, ১৫ বা ৩০', en: 'For example 7, 15 or 30' },
    inputMode: 'numeric',
  },
]

const FIELD_LABEL: Record<LoanField, Record<'bn' | 'en', string>> = {
  promisedAmount: { bn: 'কত টাকা ঋণ বলা হয়েছে', en: 'promised amount' },
  upfrontDeduction: { bn: 'আগেই কত কাটা হচ্ছে', en: 'upfront deduction' },
  totalRepayment: { bn: 'মোট কত ফেরত দিতে হবে', en: 'total repayment' },
  loanDays: { bn: 'কত দিনের মধ্যে ফেরত দিতে হবে', en: 'loan duration in days' },
}

export function CostCalculator({
  input,
  result,
  exampleLoaded,
  onChange,
  onFeeToggle,
  onTryExample,
}: {
  input: LoanCostInput
  result: LoanCostResult
  exampleLoaded: boolean
  onChange: (field: LoanField, value: string) => void
  onFeeToggle: (value: boolean) => void
  onTryExample: () => void
}) {
  const lang = useLang()

  return (
    <section className="section" id="check-cost" aria-labelledby="check-cost-title">
      <div className="wrap">
        <StepHead
          step={3}
          optional
          title={tr(lang, 'আসলে কত খরচ হচ্ছে?', 'What does it really cost?')}
          hint={tr(
            lang,
            'শুধু কিস্তির অঙ্ক নয় — হাতে কত টাকা আসছে আর মোট কত ফেরত দিতে হচ্ছে, সেটাই আসল খরচ।',
            'Not the headline amount — what actually reaches your hand versus what you must repay is the real cost.',
          )}
        />

        <div className="card step-card">
          {exampleLoaded ? (
            <div className="example-banner">
              <span className="example-chip">{COST_EXAMPLE_LABEL[lang]}</span>
              <p>{EXAMPLES_DIFFER_NOTE[lang]}</p>
            </div>
          ) : null}

          <div className="cost-grid">
            {FIELDS.map((item) => {
              const errorCode = result.errors[item.field]
              return (
                <label className="field" key={item.field} style={{ marginTop: 0 }}>
                  <span className="cost-input-label">{item.label[lang]}</span>
                  <span className="cost-input-hint">{item.hint[lang]}</span>
                  <input
                    type="text"
                    inputMode={item.inputMode}
                    value={input[item.field]}
                    onInput={(event) => onChange(item.field, event.currentTarget.value)}
                    placeholder={item.field === 'loanDays' ? '7' : '5000'}
                    aria-invalid={errorCode ? 'true' : 'false'}
                    aria-describedby={errorCode ? `err-${item.field}` : undefined}
                    lang="en"
                  />
                  {errorCode ? (
                    <span className="field-error" id={`err-${item.field}`}>
                      {ERROR_TEXT[errorCode][lang]}
                    </span>
                  ) : null}
                </label>
              )
            })}
          </div>

          <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 10 }}>
            {tr(
              lang,
              'টাকা পাঠানো হয়নি বা কোথাও জমা হয়নি — শুধু সংখ্যা লিখছেন।',
              'No money is sent or stored anywhere — you are only typing numbers.',
            )}
          </p>

          <div aria-live="polite">
            {result.cashFirstWarning ? (
              <div className="warning-strip">
                <AlertTriangleIcon size={17} />
                <div>
                  <b>{tr(lang, 'লোন ছাড়ার আগেই টাকা চাওয়া হচ্ছে।', 'Money is being asked for before the loan is released.')}</b>{' '}
                  {tr(
                    lang,
                    'বৈধ ঋণদাতা অনুমোদিত অঙ্ক থেকেই ফি কেটে নেয় — আলাদা করে আগে টাকা পাঠাতে বলে না। যদি আপনার ক্ষেত্রে ফি-টি সত্যিই অনুমোদিত ঋণ থেকেই কাটা হয়, তবে নিচের ঘরে টিক দিন।',
                    'A licensed lender deducts its fee from the approved amount instead of asking you to pay separately first. If the fee really is taken out of the approved amount in your case, tick the box below.',
                  )}
                </div>
              </div>
            ) : null}

            <label className="checkbox" style={{ marginTop: 8 }}>
              <input
                type="checkbox"
                checked={input.feeDeductedFromPromised}
                onInput={(event) => onFeeToggle(event.currentTarget.checked)}
              />
              <span>
                {tr(
                  lang,
                  'ফি-টি অনুমোদিত ঋণের টাকা থেকেই কাটা হচ্ছে — আলাদা করে দিতে হবে না।',
                  'The fee is deducted from the approved amount — I am not paying it separately.',
                )}
              </span>
            </label>

            {result.ok ? (
              <div className="cost-result">
                <div className="cost-row">
                  <span>{tr(lang, 'হাতে পাওয়া টাকা', 'Cash actually received')}</span>
                  <b>{formatMoney(result.actualReceived ?? 0, lang)}</b>
                </div>
                <div className="cost-row">
                  <span>{tr(lang, 'মোট খরচ (সুদ + ফি)', 'Total borrowing cost')}</span>
                  <b>{formatMoney(result.totalCost ?? 0, lang)}</b>
                </div>
                <div className="cost-row cost-row--strong">
                  <span>
                    {formatNumber(result.values.loanDays ?? 0, 0, lang)}{
                      lang === 'bn' ? ' দিনের খরচ' : ' days of cost'
                    }
                  </span>
                  <b>{formatPercent(result.periodCostPercent ?? 0, 1, lang)}</b>
                </div>
                <div className="cost-row cost-row--strong">
                  <span>{tr(lang, 'বছরে সরল হিসাবে', 'Per year, simple')}</span>
                  <b>{formatPercent(result.annualizedPercent ?? 0, 0, lang)}</b>
                </div>
                <p className="cost-caption">
                  {tr(
                    lang,
                    'সূত্র: হাতে পাওয়া টাকা = অনুমোদিত − আগে কাটা; মোট খরচ = ফেরত − হাতে পাওয়া; সময়ের খরচ % = মোট খরচ ÷ হাতে পাওয়া × ১০০। “বছরে সরল” = সময়ের খরচ % × ৩৬৫ ÷ দিন — এটি শুধু তুলনার জন্য সরল হিসাব, চক্রবৃদ্ধি ধরা হয়নি।',
                    'Formula: cash received = promised − deducted; total cost = repayment − cash received; period cost % = total cost ÷ cash received × 100. “Per year, simple” = period cost % × 365 ÷ days — a simple comparison only, not compounded.',
                  )}
                </p>
              </div>
            ) : result.hasInput ? (
              <div className="missing-list" style={{ marginTop: 14 }}>
                <p style={{ fontWeight: 600, color: 'var(--ink)' }}>
                  {tr(lang, 'হিসাব করতে এখনো যা দরকার:', 'Still needed to do the maths:')}
                </p>
                <ul style={{ margin: '6px 0 0', paddingInlineStart: 18 }}>
                  {result.missing.map((field) => (
                    <li key={field} style={{ fontSize: '0.85rem' }}>
                      {FIELD_LABEL[field][lang]}
                    </li>
                  ))}
                  {Object.keys(result.errors).length > 0 ? (
                    <li style={{ fontSize: '0.85rem' }}>
                      {tr(lang, 'উপরের লাল লেখা ঘরগুলো ঠিক করুন', 'Fix the fields marked in red above')}
                    </li>
                  ) : null}
                </ul>
                <button type="button" className="btn btn--ghost btn--sm" onClick={onTryExample} style={{ marginTop: 10 }}>
                  {tr(lang, 'খরচের উদাহরণ বসান', 'Use the cost example')}
                </button>
              </div>
            ) : (
              <div className="missing-list" style={{ marginTop: 14 }}>
                <p>
                  {tr(
                    lang,
                    'অফারে চারটি সংখ্যা থাকলে চারটি ঘর পূরণ করুন। বাকি তথ্য ছাড়াও প্রথম ধাপের ফলাফল আপনি পাচ্ছেন।',
                    'If the offer gives you four numbers, fill in four boxes. You still get the step-one result without any of this.',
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
