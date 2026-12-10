import { formatMoney, formatNumber, formatPercent } from '../domain/digits'
import { compareOffers, type OfferSnapshot } from '../domain/offerSnapshot'
import { tr, useLang } from '../i18n'
import { AlertTriangleIcon, ArrowRightIcon, CoinsIcon, InfoIcon } from './ui'

const UNKNOWN = { bn: 'অজানা', en: 'Unknown' }

const FEE_LABEL: Record<string, Record<'bn' | 'en', string>> = {
  deducted: { bn: 'লোন থেকে কাটা', en: 'Deducted from loan' },
  requestedSeparate: { bn: 'আগে আলাদা পাঠাতে হবে', en: 'Paid separately first' },
  none: { bn: 'ফি নেই', en: 'No fee' },
  unclear: { bn: 'পরিষ্কার নয়', en: 'Unclear' },
  '': { bn: 'জানা যায়নি', en: 'Not stated' },
}

const WARNING_LABEL: Record<string, Record<'bn' | 'en', string>> = {
  separateAdvance: { bn: 'আগে টাকা চাওয়া', en: 'Money asked upfront' },
  feeUnclear: { bn: 'ফি অস্পষ্ট', en: 'Fee unclear' },
  noFeeStated: { bn: 'ফি নেই বলা', en: 'No fee stated' },
  costHigh: { bn: 'খরচ বেশি', en: 'High cost' },
  costCaution: { bn: 'খরচ মাঝারি', en: 'Mid cost' },
  repaymentBelowLoan: { bn: 'ফেরত লোনের চেয়ে কম', en: 'Repayment below loan' },
}

function value(text: string | null): string {
  return text ?? ''
}

export function CompareOffers({
  offers,
  onRemove,
  onReset,
  onGoToChecker,
}: {
  offers: OfferSnapshot[]
  onRemove: (id: string) => void
  onReset: () => void
  onGoToChecker: () => void
}) {
  const lang = useLang()
  const [a, b] = offers

  if (offers.length === 0) {
    return (
      <section className="section section--compare" id="compare" aria-labelledby="compare-title">
        <div className="wrap">
          <p className="eyebrow">{tr(lang, 'ঐচ্ছিক', 'Optional')}</p>
          <h2 className="section-title" id="compare-title">
            {tr(lang, 'দুইটি অফার পাশাপাশি দেখুন', 'Put two offers side by side')}
          </h2>
          <p className="section-intro">
            {tr(
              lang,
              'একটি অফার যাচাই করে নিশ্চিত করার পর “তুলনায় যোগ করুন” চাপুন, তারপর দ্বিতীয়টি যাচাই করুন।',
              'Confirm one offer, choose “Add this offer to the comparison”, then check a second one.',
            )}
          </p>
          <div className="compare-empty">
            <CoinsIcon size={20} />
            <p>
              {tr(
                lang,
                'এখনো কোনো অফার যোগ হয়নি। তুলনা শুধু এই ট্যাবে থাকে — বন্ধ করলে মুছে যায়।',
                'Nothing added yet. The comparison lives in this tab only — close it and it is gone.',
              )}
            </p>
            <button type="button" className="btn btn--secondary btn--sm" onClick={onGoToChecker}>
              {tr(lang, 'প্রথম অফার যাচাই করুন', 'Check the first offer')}
              <ArrowRightIcon size={14} />
            </button>
          </div>
        </div>
      </section>
    )
  }

  const notes = a && b ? compareOffers(a, b) : []

  const rows: Array<{ key: string; label: Record<'bn' | 'en', string>; render: (offer: OfferSnapshot) => string }> = [
    {
      key: 'received',
      label: { bn: 'হাতে পাবেন', en: 'Cash received' },
      render: (offer) => (offer.received === null ? '' : formatMoney(offer.received, lang)),
    },
    {
      key: 'fee',
      label: { bn: 'ফি কীভাবে', en: 'Fee handling' },
      render: (offer) =>
        `${FEE_LABEL[offer.feeState ?? '']?.[lang] ?? UNKNOWN[lang]}${
          offer.fee !== null ? ` · ${formatMoney(offer.fee, lang)}` : ''
        }`,
    },
    {
      key: 'repayment',
      label: { bn: 'মোট ফেরত', en: 'Total repayment' },
      render: (offer) => (offer.repayment === null ? '' : formatMoney(offer.repayment, lang)),
    },
    {
      key: 'cost',
      label: { bn: 'মোট খরচ', en: 'Borrowing cost' },
      render: (offer) => (offer.cost === null ? '' : formatMoney(offer.cost, lang)),
    },
    {
      key: 'term',
      label: { bn: 'মেয়াদ', en: 'Period' },
      render: (offer) =>
        offer.days === null ? '' : `${formatNumber(offer.days, 0, lang)} ${tr(lang, 'দিন', 'days')}`,
    },
    {
      key: 'yearly',
      label: { bn: 'বছরে সরল হিসাবে', en: 'Per year, simple' },
      render: (offer) => (offer.annualized === null ? '' : formatPercent(offer.annualized, 0, lang)),
    },
  ]

  return (
    <section className="section section--compare" id="compare" aria-labelledby="compare-title">
      <div className="wrap">
        <p className="eyebrow">{tr(lang, 'ঐচ্ছিক', 'Optional')}</p>
        <h2 className="section-title" id="compare-title">
          {tr(lang, 'দুইটি অফার পাশাপাশি', 'Two offers, side by side')}
        </h2>
        <p className="section-intro">
          {tr(
            lang,
            'একই ধরনের ঘর পাশাপাশি রাখা হয়েছে যাতে পার্থক্য চোখে পড়ে। এটি কোনো সুপারিশ নয় — কোনটি ভালো তা ঠিক করবে আপনার পরিস্থিতি।',
            'The same fields sit side by side so differences are easy to spot. This is not a recommendation — which offer suits you depends on your situation.',
          )}
        </p>

        <div className="compare-table">
          <div className="compare-head">
            <span className="compare-head__cell" />
            {[a, b].map((offer, index) =>
              offer ? (
                <div key={offer.id} className={`compare-head__offer compare-head__offer--${offer.slot.toLowerCase()}`}>
                  <span className="compare-head__slot">
                    {tr(lang, `অফার ${offer.slot}`, `Offer ${offer.slot}`)}
                  </span>
                  <button type="button" className="compare-head__remove" onClick={() => onRemove(offer.id)}>
                    {tr(lang, 'সরান', 'Remove')}
                  </button>
                </div>
              ) : (
                <div key={`empty-${index}`} className="compare-head__offer compare-head__offer--empty">
                  <span className="compare-head__slot">{tr(lang, `অফার ${index === 0 ? 'A' : 'B'}`, `Offer ${index === 0 ? 'A' : 'B'}`)}</span>
                  <button type="button" className="compare-head__remove" onClick={onGoToChecker}>
                    {tr(lang, 'যোগ করুন', 'Add one')}
                  </button>
                </div>
              ),
            )}
          </div>

          {rows.map((row) => (
            <div className="compare-row" key={row.key}>
              <span className="compare-row__label">{row.label[lang]}</span>
              {[a, b].map((offer, index) => {
                const text = offer ? row.render(offer) : ''
                const empty = value(text) === ''
                return (
                  <span
                    key={`${row.key}-${index}`}
                    className={`compare-row__value${empty ? ' compare-row__value--unknown' : ''}`}
                  >
                    {empty ? (offer ? UNKNOWN[lang] : '—') : text}
                  </span>
                )
              })}
            </div>
          ))}

          <div className="compare-row compare-row--warn">
            <span className="compare-row__label">{tr(lang, 'সতর্কতা', 'Warnings')}</span>
            {[a, b].map((offer, index) => (
              <span key={`warn-${index}`} className="compare-row__value">
                {offer && offer.warnings.length > 0 ? (
                  <span className="warn-chips">
                    {offer.warnings.map((warning) => (
                      <span key={warning} className="warn-chip">
                        <AlertTriangleIcon size={11} />
                        {WARNING_LABEL[warning]?.[lang] ?? warning}
                      </span>
                    ))}
                  </span>
                ) : offer ? (
                  <span className="compare-row__value--unknown">{tr(lang, 'কোনো সতর্কতা নেই', 'No warnings')}</span>
                ) : (
                  '—'
                )}
              </span>
            ))}
          </div>
        </div>

        {notes.length > 0 ? (
          <ul className="compare-notes">
            {notes.map((note) => (
              <li key={note} className="compare-note">
                <InfoIcon size={14} />
                <span>
                  {note === 'differentPeriods'
                    ? tr(
                        lang,
                        'মেয়াদ আলাদা — সরাসরি অঙ্ক মিলিয়ে দেখা যায় না, তাই “বছরে সরল” হিসাবটিও দেখুন।',
                        'The periods differ, so the raw figures are not directly comparable — look at the annualised line too.',
                      )
                    : note === 'unknownFigures'
                      ? tr(
                          lang,
                          'কিছু ঘর অজানা, তাই তুলনাটি অসম্পূর্ণ। যে শর্তগুলো এখনো জানা যায়নি, সেগুলো লিখিতভাবে চেয়ে নিন।',
                          'Some cells are unknown, so the comparison is incomplete. Ask for the missing terms in writing.',
                        )
                      : note === 'similarCost'
                        ? tr(
                            lang,
                            'দুই অফারের খরচ প্রায় একই।',
                            'The two offers cost about the same.',
                          )
                        : tr(
                            lang,
                            'একটি অফারের খরচ অন্যটির চেয়ে বেশি — এটি কোনো সুপারিশ নয়, শুধু একটি পর্যবেক্ষণ।',
                            'One offer costs more than the other — that is an observation, not a recommendation.',
                          )}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="compare-actions">
          <button type="button" className="btn btn--quiet btn--sm" onClick={onReset}>
            {tr(lang, 'তুলনা মুছে ফেলুন', 'Clear the comparison')}
          </button>
          <p>
            {tr(
              lang,
              'তুলনা শুধু এই ট্যাবে থাকে; অন্য কোথাও সংরক্ষণ হয় না।',
              'The comparison stays in this tab and is never stored anywhere.',
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
