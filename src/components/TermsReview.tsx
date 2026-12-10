import { useMemo, useState } from 'preact/hooks'
import { formatMoney, formatNumber, formatPercent } from '../domain/digits'
import type { LoanCostResult } from '../domain/loanCost'
import {
  buildQuestions,
  formatQuestions,
  type FeeState,
  type TermField,
  type TermsExtraction,
} from '../domain/offerTerms'
import { checkDraft, separateAdvance, type TermsDraft } from '../domain/termsDraft'
import { tr, useLang } from '../i18n'
import { AlertTriangleIcon, ArrowRightIcon, CheckIcon, CoinsIcon, InfoIcon } from './ui'

const FIELD_META: Array<{
  field: TermField
  label: Record<'bn' | 'en', string>
  suffix?: Record<'bn' | 'en', string>
  placeholder: string
}> = [
  {
    field: 'approvedAmount',
    label: { bn: 'অনুমোদিত ঋণ', en: 'Approved loan' },
    placeholder: '5000',
  },
  {
    field: 'feeAmount',
    label: { bn: 'ফি যত টাকা', en: 'Fee amount' },
    placeholder: '750',
  },
  {
    field: 'totalRepayment',
    label: { bn: 'মোট ফেরত', en: 'Total repayment' },
    placeholder: '5000',
  },
  {
    field: 'loanDays',
    label: { bn: 'মেয়াদ (দিন)', en: 'Period (days)' },
    suffix: { bn: 'দিন', en: 'days' },
    placeholder: '7',
  },
]

const FEE_STATES: Array<{ id: FeeState; label: Record<'bn' | 'en', string>; hint: Record<'bn' | 'en', string> }> = [
  {
    id: 'deducted',
    label: { bn: 'লোনের টাকা থেকে কেটে নেবে', en: 'Deducted from the loan' },
    hint: {
      bn: 'হাতে কম টাকা আসবে, কিন্তু আলাদা করে কিছু পাঠাতে হবে না।',
      en: 'You receive less cash, but you send nothing extra.',
    },
  },
  {
    id: 'requestedSeparate',
    label: { bn: 'আগে আলাদা করে পাঠাতে হবে', en: 'Paid separately, before payout' },
    hint: {
      bn: 'লোন পাওয়ার আগেই টাকা চলে যাচ্ছে — এটি সবচেয়ে ঝুঁকির ধরন।',
      en: 'Money leaves your hand before the loan exists — the riskiest pattern.',
    },
  },
  {
    id: 'none',
    label: { bn: 'কোনো ফি নেই', en: 'No fee' },
    hint: {
      bn: 'শুধু তখনই বেছে নিন যখন বার্তায় স্পষ্ট লেখা আছে যে ফি নেই।',
      en: 'Only choose this when the message says plainly that there is no fee.',
    },
  },
  {
    id: 'unclear',
    label: { bn: 'এখনো পরিষ্কার নয়', en: 'Still unclear' },
    hint: {
      bn: 'বার্তায় ফি-র উল্লেখ আছে কিন্তু কীভাবে নেওয়া হবে তা নেই।',
      en: 'A fee is mentioned, but how it is collected is not stated.',
    },
  },
]

function statusFor(
  field: TermField | 'feeState',
  draft: TermsDraft,
  terms: TermsExtraction,
): 'suggested' | 'needsCheck' | 'missing' | 'conflict' {
  if (field === 'feeState') {
    if (!draft.feeState || draft.feeState === 'unclear') return 'needsCheck'
    return 'suggested'
  }
  const suggested = terms[field] !== null
  const value = field === 'loanDays' ? draft.loanDays : draft[field]
  if (terms.conflicts.includes(field)) return 'conflict'
  if (terms.ambiguous.includes(field)) return 'needsCheck'
  if (value.trim() === '') return suggested ? 'suggested' : 'missing'
  return 'suggested'
}

const STATUS_LABEL: Record<string, Record<'bn' | 'en', string>> = {
  suggested: { bn: 'বার্তা থেকে', en: 'From the message' },
  needsCheck: { bn: 'যাচাই দরকার', en: 'Needs a check' },
  missing: { bn: 'পাওয়া যায়নি', en: 'Not found' },
  conflict: { bn: 'দ্বিমত আছে', en: 'Conflicting' },
}

export function TermsReview({
  terms,
  draft,
  cost,
  confirmed,
  added,
  comparisonFull,
  onDraft,
  onConfirm,
  onAddToComparison,
}: {
  terms: TermsExtraction
  draft: TermsDraft
  cost: LoanCostResult | null
  confirmed: boolean
  added: boolean
  comparisonFull: boolean
  onDraft: (patch: Partial<TermsDraft>) => void
  onConfirm: () => void
  onAddToComparison: () => void
}) {
  const lang = useLang()
  const check = checkDraft(draft)
  const advance = separateAdvance(draft)
  const [openQuestions, setOpenQuestions] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const [fallbackText, setFallbackText] = useState('')

  // Questions follow the draft, so an edit removes the matching question.
  const questions = useMemo(() => {
    const fromDraft: TermsExtraction = {
      ...terms,
      approvedAmount: draft.approvedAmount.trim() ? terms.approvedAmount ?? { field: 'approvedAmount', value: 0, evidence: '' } : null,
      feeAmount: draft.feeAmount.trim() ? terms.feeAmount ?? { field: 'feeAmount', value: 0, evidence: '' } : null,
      totalRepayment: draft.totalRepayment.trim()
        ? terms.totalRepayment ?? { field: 'totalRepayment', value: 0, evidence: '' }
        : null,
      loanDays: draft.loanDays.trim() ? terms.loanDays ?? { field: 'loanDays', value: 0, evidence: '' } : null,
      feeState: draft.feeState === '' ? 'unclear' : draft.feeState,
      conflicts: terms.conflicts,
    }
    return buildQuestions(fromDraft)
  }, [draft, terms])

  const [chosen, setChosen] = useState<string[]>(() => questions.map((question) => question.id))
  const chosenQuestions = questions.filter((question) => chosen.includes(question.id))

  const copy = async () => {
    const text = formatQuestions(chosenQuestions, lang)
    try {
      await navigator.clipboard.writeText(text)
      setCopyState('copied')
      setFallbackText('')
    } catch {
      setCopyState('failed')
      setFallbackText(text)
    }
  }

  return (
    <div className="terms">
      <div className="terms__head">
        <h4 className="terms__title">{tr(lang, 'শর্তগুলো একবার মিলিয়ে নিন', 'Check the terms once')}</h4>
        <p className="terms__intro">
          {tr(
            lang,
            'বার্তা থেকে যা পাওয়া গেছে তা নিচে বসানো হয়েছে। ভুল হলে লিখে ঠিক করুন — শূন্য ধরে নেওয়া হয় না, ফাঁকা থাকলে হিসাব আটকে থাকবে।',
            'What the message seems to say is filled in below. Correct anything wrong — an unknown figure is never treated as zero, it holds the maths back.',
          )}
        </p>
      </div>

      <div className="terms-grid">
        {FIELD_META.map((item) => {
          const status = statusFor(item.field, draft, terms)
          const evidence = terms[item.field]?.evidence
          return (
            <label className={`term term--${status}`} key={item.field}>
              <span className="term__top">
                <span className="term__label">{item.label[lang]}</span>
                <span className={`term__status term__status--${status}`}>
                  {status === 'conflict' ? <AlertTriangleIcon size={12} /> : status === 'missing' ? <InfoIcon size={12} /> : <CheckIcon size={12} />}
                  {STATUS_LABEL[status][lang]}
                </span>
              </span>
              <span className="input-wrap term__input">
                {item.field !== 'loanDays' ? <span className="unit unit--prefix">৳</span> : null}
                <input
                  type="text"
                  inputMode={item.field === 'loanDays' ? 'numeric' : 'decimal'}
                  value={draft[item.field]}
                  placeholder={item.placeholder}
                  onInput={(event) => onDraft({ [item.field]: event.currentTarget.value } as Partial<TermsDraft>)}
                  lang="en"
                />
                {item.suffix ? <span className="unit unit--suffix">{item.suffix[lang]}</span> : null}
              </span>
              {evidence ? (
                <span className="term__evidence" lang={lang === 'bn' ? 'bn' : 'en'}>
                  “{evidence}”
                </span>
              ) : (
                <span className="term__evidence term__evidence--none">
                  {tr(lang, 'বার্তায় সরাসরি পাওয়া যায়নি', 'Not stated in the message')}
                </span>
              )}
            </label>
          )
        })}
      </div>

      <fieldset className="fee-states">
        <legend>
          {tr(lang, 'ফি কীভাবে নেওয়া হচ্ছে?', 'How is the fee collected?')}
          <span className="choice-hint">{tr(lang, 'নিশ্চিত না হলে হিসাব আটকে থাকবে', 'the maths waits until you decide')}</span>
        </legend>
        <div className="fee-state-row">
          {FEE_STATES.map((state) => {
            const active = draft.feeState === state.id
            return (
              <button
                key={state.id}
                type="button"
                className="fee-state"
                aria-pressed={active}
                onClick={() => onDraft({ feeState: active ? '' : state.id })}
              >
                <span className="fee-state__label">
                  {active ? <CheckIcon size={13} /> : null}
                  {state.label[lang]}
                </span>
                <span className="fee-state__hint">{state.hint[lang]}</span>
              </button>
            )
          })}
        </div>
        {terms.feeState === 'unclear' && draft.feeState === '' ? (
          <p className="fee-state__note">
            <InfoIcon size={14} />
            {tr(
              lang,
              'বার্তায় ফি-র অঙ্ক আছে, কিন্তু কেটে নেওয়া হবে না আলাদা পাঠাতে হবে তা বলা নেই। তাই হিসাব এখনো শুরু হয়নি।',
              'The message gives a fee but does not say whether it is deducted or paid separately, so no receipt is shown yet.',
            )}
          </p>
        ) : null}
      </fieldset>

      {advance !== null ? (
        <div className="warning-strip">
          <AlertTriangleIcon size={17} />
          <div>
            <strong>{tr(lang, 'লোন পাওয়ার আগেই টাকা চাওয়া হচ্ছে।', 'Money is demanded before the loan exists.')}</strong>{' '}
            {tr(
              lang,
              `${formatMoney(advance, lang)} আলাদা করে পাঠাতে বলা হয়েছে — এটি কোনো ফি কাটা নয়, সরাসরি আপনার পকেট থেকে যাচ্ছে।`,
              `${formatMoney(advance, lang)} is asked for as a separate transfer — that is not a deduction, it leaves your pocket.`,
            )}
          </div>
        </div>
      ) : null}

      <div className="terms-actions">
        <button type="button" className="btn btn--primary" onClick={onConfirm} disabled={!check.ready}>
          <CoinsIcon size={16} />
          {tr(lang, 'নিশ্চিত করে হিসাব দেখুন', 'Confirm and calculate')}
        </button>
        <button
          type="button"
          className="btn btn--quiet"
          onClick={() => setOpenQuestions((value) => !value)}
          aria-expanded={openQuestions}
        >
          {tr(lang, 'যাচাইয়ের প্রশ্ন কপি করুন', 'Copy questions to ask the lender')}
          <ArrowRightIcon size={15} />
        </button>
      </div>

      {!check.ready ? (
        <p className="terms__blocked" role="status">
          {tr(lang, 'হিসাবের আগে এখনো যা দরকার: ', 'Still needed before the maths: ')}
          {Object.entries(check.issues)
            .map(([field, issue]) =>
              field === 'feeState'
                ? tr(lang, 'ফি কীভাবে নেওয়া হবে', 'how the fee is collected')
                : `${FIELD_META.find((item) => item.field === field)?.label[lang] ?? field}${
                    issue === 'invalid' ? tr(lang, ' (সংখ্যাটি ঠিক নয়)', ' (value is not a number)') : ''
                  }`,
            )
            .join(' · ')}
        </p>
      ) : null}

      {openQuestions ? (
        <div className="questions">
          <div className="questions__head">
            <h5>{tr(lang, 'ঋণদাতাকে এই প্রশ্নগুলো করুন', 'Ask the lender these')}</h5>
            <p>
              {tr(
                lang,
                'শুধু আপনার বেছে নেওয়া প্রশ্ন কপি হবে। মূল বার্তা, ফোন নম্বর, নাম বা কোনো কোড কপি হয় না।',
                'Only the questions you pick are copied. The original message, phone numbers, names and codes never are.',
              )}
            </p>
          </div>
          <ul className="questions__list">
            {questions.map((question) => (
              <li key={question.id}>
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={chosen.includes(question.id)}
                    onInput={() =>
                      setChosen((current) =>
                        current.includes(question.id)
                          ? current.filter((id) => id !== question.id)
                          : [...current, question.id],
                      )
                    }
                  />
                  <span>{lang === 'bn' ? question.bn : question.en}</span>
                </label>
              </li>
            ))}
          </ul>
          <div className="questions__actions">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => void copy()}
              disabled={chosenQuestions.length === 0}
            >
              {tr(lang, `কপি করুন (${chosenQuestions.length}টি)`, `Copy ${chosenQuestions.length}`)}
            </button>
            {copyState === 'copied' ? (
              <span className="questions__ok">
                <CheckIcon size={14} />
                {tr(lang, 'কপি হয়েছে', 'Copied')}
              </span>
            ) : null}
          </div>
          {copyState === 'failed' ? (
            <label className="questions__fallback">
              <span>
                {tr(
                  lang,
                  'ক্লিপবোর্ডে লেখা যায়নি। নিচের লেখাটি সিলেক্ট করে কপি করুন।',
                  'The clipboard did not work. Select the text below and copy it.',
                )}
              </span>
              <textarea readOnly rows={Math.min(8, chosenQuestions.length + 2)} value={fallbackText} />
            </label>
          ) : null}
        </div>
      ) : null}

      {confirmed && cost ? <OfferReceipt draft={draft} cost={cost} /> : null}

      {confirmed && cost ? (
        <div className="compare-cta">
          <button type="button" className="btn btn--secondary btn--sm" onClick={onAddToComparison} disabled={comparisonFull && added}>
            {added
              ? tr(lang, 'তুলনায় যোগ হয়েছে', 'Added to the comparison')
              : tr(lang, 'এই অফারটি তুলনায় যোগ করুন', 'Add this offer to the comparison')}
          </button>
          <p>
            {tr(
              lang,
              'দ্বিতীয় অফার পেলে সেটিও যাচাই করে পাশাপাশি দেখতে পারবেন।',
              'Check a second offer and place the two side by side.',
            )}
          </p>
        </div>
      ) : null}
    </div>
  )
}

/** The receipt: the payoff of the whole flow. */
export function OfferReceipt({ draft, cost }: { draft: TermsDraft; cost: LoanCostResult }) {
  const lang = useLang()
  const advance = separateAdvance(draft)
  if (!cost.ok) return null

  return (
    <div className="receipt2" aria-live="polite">
      <div className="receipt2__head">
        <span className="receipt2__title">{tr(lang, 'ঋণের রসিদ', 'Loan receipt')}</span>
        <span className="receipt2__badge">{tr(lang, 'আসল খরচ', 'true cost')}</span>
      </div>

      <div className="receipt2__pair">
        <div className="receipt2__big">
          <span>{tr(lang, 'হাতে পাবেন', 'You receive')}</span>
          <b>{formatMoney(cost.actualReceived ?? 0, lang)}</b>
        </div>
        <div className="receipt2__big receipt2__big--out">
          <span>{tr(lang, 'ফেরত দেবেন', 'You repay')}</span>
          <b>{formatMoney(cost.values.totalRepayment ?? 0, lang)}</b>
        </div>
      </div>

      <div className="receipt2__rows">
        <div className="receipt2__row">
          <span>{tr(lang, 'মোট খরচ (ফি + সুদ)', 'Total borrowing cost')}</span>
          <b>{formatMoney(cost.totalCost ?? 0, lang)}</b>
        </div>
        <div className="receipt2__row">
          <span>
            {formatNumber(cost.values.loanDays ?? 0, 0, lang)}
            {tr(lang, ' দিনের মেয়াদে খরচ', '-day cost')}
          </span>
          <b>{formatPercent(cost.periodCostPercent ?? 0, 1, lang)}</b>
        </div>
        <div className="receipt2__row receipt2__row--quiet">
          <span>{tr(lang, 'বছরে সরল হিসাবে', 'Per year, simple')}</span>
          <b>{formatPercent(cost.annualizedPercent ?? 0, 0, lang)}</b>
        </div>
      </div>

      {advance !== null ? (
        <p className="receipt2__warn">
          <AlertTriangleIcon size={15} />
          {tr(
            lang,
            `এর বাইরে ${formatMoney(advance, lang)} আলাদা করে পাঠাতে বলা হয়েছে — এই হিসাবে সেটি ধরা নেই।`,
            `A further ${formatMoney(advance, lang)} is asked for separately — it is not part of this receipt.`,
          )}
        </p>
      ) : null}

      <p className="receipt2__note">
        {tr(
          lang,
          '“বছরে সরল” = সময়ের খরচ % × ৩৬৫ ÷ দিন। এটি তুলনার জন্য, চক্রবৃদ্ধি ধরা হয়নি।',
          '“Per year, simple” = period cost % × 365 ÷ days. A comparison only, not compounded.',
        )}
      </p>
    </div>
  )
}
