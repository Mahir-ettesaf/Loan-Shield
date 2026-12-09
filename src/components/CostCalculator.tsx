import { formatMoney, formatNumber, formatPercent } from '../domain/digits'
import type { CostErrorCode, LoanCostInput, LoanCostResult, LoanField } from '../domain/loanCost'
import {
  COST_EXAMPLE_LABEL,
  COST_EXAMPLE_STEP_LABEL,
  COST_EXAMPLE_STEPS,
  EXAMPLES_DIFFER_NOTE,
} from '../content/demo'
import { tr, useLang } from '../i18n'
import { AlertTriangleIcon, StepHead } from './ui'

const ERROR_TEXT: Record<CostErrorCode, Record<'bn' | 'en', string>> = {
  required: { bn: 'এই তথ্যটি দরকার', en: 'This figure is needed' },
  notANumber: {
    bn: 'শুধু সংখ্যা লিখুন — বাংলা বা ইংরেজি অঙ্ক চলবে',
    en: 'Numbers only — Bangla or English digits both work',
  },
  mustBePositive: { bn: 'শূন্যের বেশি হতে হবে', en: 'Must be more than zero' },
  deductionTooLarge: {
    bn: 'কেটে নেওয়া টাকা অনুমোদিত ঋণের চেয়ে কম হতে হবে',
    en: 'The deduction must be less than the approved amount',
  },
  daysTooSmall: { bn: 'দিন অন্তত ১ হতে হবে', en: 'Must be at least 1 day' },
  repaymentTooLow: {
    bn: 'ফেরতের টাকা হাতে পাওয়া টাকার চেয়ে কম হতে পারে না',
    en: 'Repayment cannot be less than the cash you receive',
  },
}

const FIELDS: Array<{
  field: LoanField
  label: Record<'bn' | 'en', string>
  hint: Record<'bn' | 'en', string>
  unit: '৳' | 'days'
}> = [
  {
    field: 'promisedAmount',
    label: { bn: 'অনুমোদিত ঋণের পরিমাণ', en: 'Approved loan amount' },
    hint: { bn: 'যত টাকা দেওয়ার কথা বলা হয়েছে', en: 'The amount they say is approved' },
    unit: '৳',
  },
  {
    field: 'upfrontDeduction',
    label: { bn: 'আগেই কেটে নেওয়া ফি', en: 'Fee deducted upfront' },
    hint: { bn: 'টাকা দেওয়ার আগেই কেটে নেয়; না থাকলে খালি রাখুন', en: 'Taken before payout; leave blank if none' },
    unit: '৳',
  },
  {
    field: 'totalRepayment',
    label: { bn: 'মোট কত ফেরত দিতে হবে', en: 'Total you must repay' },
    hint: { bn: 'সব কিস্তি মিলিয়ে', en: 'All instalments together' },
    unit: '৳',
  },
  {
    field: 'loanDays',
    label: { bn: 'ফেরত দেওয়ার মেয়াদ', en: 'Repayment period' },
    hint: { bn: 'যেমন ৭, ১৫ বা ৩০', en: 'For example 7, 15 or 30' },
    unit: 'days',
  },
]

const FIELD_LABEL: Record<LoanField, Record<'bn' | 'en', string>> = {
  promisedAmount: { bn: 'অনুমোদিত ঋণের পরিমাণ', en: 'approved amount' },
  upfrontDeduction: { bn: 'আগেই কেটে নেওয়া ফি', en: 'upfront deduction' },
  totalRepayment: { bn: 'মোট ফেরতের অঙ্ক', en: 'total repayment' },
  loanDays: { bn: 'ফেরত দেওয়ার মেয়াদ (দিন)', en: 'repayment period in days' },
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
    <section className="section section--cost" id="check-cost" aria-labelledby="check-cost-title">
      <div className="wrap">
        <StepHead
          step={3}
          optional
          title={tr(lang, 'আসলে কত খরচ হচ্ছে?', 'What does it really cost?')}
          hint={tr(
            lang,
            'কিস্তির অঙ্ক নয় — হাতে কত টাকা আসছে আর মোট কত ফেরত দিতে হচ্ছে, সেটাই আসল খরচ।',
            'Not the headline figure — what actually reaches your hand versus what you repay is the real cost.',
          )}
        />

        <div className="cost-layout">
          <div className="cost-form">
            {exampleLoaded ? (
              <div className="example-banner">
                <div className="example-banner__head">
                  <span className="tag tag--example">{COST_EXAMPLE_LABEL[lang]}</span>
                </div>
                <ol className="seq">
                  {COST_EXAMPLE_STEPS.map((step) => (
                    <li key={step.key} className={`seq-step seq-step--${step.key}`}>
                      <span>{COST_EXAMPLE_STEP_LABEL[step.key][lang]}</span>
                      <b>{formatMoney(step.amount, lang)}</b>
                    </li>
                  ))}
                </ol>
                <p>{EXAMPLES_DIFFER_NOTE[lang]}</p>
              </div>
            ) : null}

            <div className="cost-grid">
              {FIELDS.map((item) => {
                const errorCode = result.errors[item.field]
                return (
                  <label className="field" key={item.field}>
                    <span className="cost-input-label">{item.label[lang]}</span>
                    <span className="cost-input-hint">{item.hint[lang]}</span>
                    <span className="input-wrap">
                      {item.unit === '৳' ? <span className="unit unit--prefix">৳</span> : null}
                      <input
                        type="text"
                        inputMode={item.unit === '৳' ? 'decimal' : 'numeric'}
                        value={input[item.field]}
                        onInput={(event) => onChange(item.field, event.currentTarget.value)}
                        placeholder={item.unit === '৳' ? '5000' : '7'}
                        aria-invalid={errorCode ? 'true' : 'false'}
                        aria-describedby={errorCode ? `err-${item.field}` : undefined}
                        lang="en"
                      />
                      {item.unit === 'days' ? (
                        <span className="unit unit--suffix">{tr(lang, 'দিন', 'days')}</span>
                      ) : null}
                    </span>
                    {errorCode ? (
                      <span className="field-error" id={`err-${item.field}`}>
                        {ERROR_TEXT[errorCode][lang]}
                      </span>
                    ) : null}
                  </label>
                )
              })}
            </div>

            {result.cashFirstWarning ? (
              <div className="warning-strip">
                <AlertTriangleIcon size={17} />
                <div>
                  <strong>
                    {tr(lang, 'লোন ছাড়ার আগেই টাকা চাওয়া হচ্ছে।', 'Money is asked for before the loan is released.')}
                  </strong>{' '}
                  {tr(
                    lang,
                    'যদি ফি-টি সত্যিই অনুমোদিত ঋণ থেকেই কাটা হয়, তবে নিচের ঘরে টিক দিন।',
                    'If the fee really is deducted from the approved loan, tick the box below.',
                  )}
                </div>
              </div>
            ) : null}

            <label className="checkbox checkbox--inline">
              <input
                type="checkbox"
                checked={input.feeDeductedFromPromised}
                onInput={(event) => onFeeToggle(event.currentTarget.checked)}
              />
              <span>
                {tr(
                  lang,
                  'ফি-টি অনুমোদিত ঋণের টাকা থেকেই কাটা হচ্ছে — আলাদা করে দিতে হবে না।',
                  'The fee is deducted from the approved loan — I am not paying it separately.',
                )}
              </span>
            </label>
          </div>

          {/* receipt-style results panel; on phones it stacks right after the inputs */}
          <aside className="receipt" aria-live="polite">
            <div className="receipt__head">
              <span className="receipt__title">{tr(lang, 'হিসাবের রসিদ', 'The numbers')}</span>
              <span className="receipt__badge">{tr(lang, 'আসল খরচ', 'true cost')}</span>
            </div>

            {result.ok ? (
              <>
                <div className="receipt__row receipt__row--hero">
                  <span>{tr(lang, 'আপনি হাতে পাবেন', 'You receive')}</span>
                  <b>{formatMoney(result.actualReceived ?? 0, lang)}</b>
                </div>
                <div className="receipt__row">
                  <span>{tr(lang, 'মোট ফেরত দিতে হবে', 'You repay')}</span>
                  <b>{formatMoney(result.values.totalRepayment ?? 0, lang)}</b>
                </div>
                <div className="receipt__row receipt__row--cost">
                  <span>{tr(lang, 'মোট খরচ (সুদ ও ফি)', 'Total borrowing cost')}</span>
                  <b>{formatMoney(result.totalCost ?? 0, lang)}</b>
                </div>

                <div className="receipt__sep" aria-hidden="true" />

                <div className="receipt__row receipt__row--primary">
                  <span>
                    {formatNumber(result.values.loanDays ?? 0, 0, lang)}
                    {tr(lang, ' দিনের খরচ', ' days of cost')}
                  </span>
                  <b>{formatPercent(result.periodCostPercent ?? 0, 1, lang)}</b>
                </div>
                <div className="receipt__row receipt__row--secondary">
                  <span>{tr(lang, 'বছরে সরল হিসাবে', 'Per year, simple')}</span>
                  <b>{formatPercent(result.annualizedPercent ?? 0, 0, lang)}</b>
                </div>

                <p className="receipt__note">
                  {tr(
                    lang,
                    '“বছরে সরল” = সময়ের খরচ % × ৩৬৫ ÷ দিন — শুধু তুলনার জন্য, চক্রবৃদ্ধি ধরা হয়নি।',
                    '“Per year, simple” = period cost % × 365 ÷ days — a comparison only, not compounded.',
                  )}
                </p>
              </>
            ) : (
              <div className="receipt__empty">
                <p>
                  {result.hasInput
                    ? tr(lang, 'হিসাব করতে এখনো যা দরকার:', 'Still needed to do the maths:')
                    : tr(
                        lang,
                        'অফারে চারটি সংখ্যা থাকলে ডান দিকের ঘরগুলো পূরণ করুন।',
                        'If the offer gives four numbers, fill in the fields on the left.',
                      )}
                </p>
                {result.hasInput ? (
                  <ul>
                    {result.missing.map((field) => (
                      <li key={field}>{FIELD_LABEL[field][lang]}</li>
                    ))}
                    {Object.keys(result.errors).length > 0 ? (
                      <li>{tr(lang, 'লাল লেখা ঘরগুলো ঠিক করুন', 'Fix the fields marked in red')}</li>
                    ) : null}
                  </ul>
                ) : null}
                <button type="button" className="btn btn--quiet btn--sm" onClick={onTryExample}>
                  {tr(lang, 'খরচের উদাহরণ বসান', 'Use the cost example')}
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  )
}
