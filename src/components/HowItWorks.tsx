import type { JSX } from 'preact'
import { tr, useLang } from '../i18n'
import { ArrowRightIcon, CoinsIcon, MessageIcon, SectionHeading, ShieldCheckIcon, UsersIcon } from './ui'

type Tone = 'mint' | 'sky' | 'lavender' | 'periwinkle' | 'peach'

const STEPS: Array<{
  tone: Tone
  Icon: (props: { size?: number }) => JSX.Element
  title: Record<'bn' | 'en', string>
  body: Record<'bn' | 'en', string>
}> = [
  {
    tone: 'mint',
    Icon: MessageIcon,
    title: { bn: 'বার্তা', en: 'Message' },
    body: {
      bn: 'SMS, WhatsApp বা বিজ্ঞাপনের লেখা পেস্ট করুন — অথবা লেখা পেস্ট করতে না পারলে চেকলিস্টে টিক দিন।',
      en: 'Paste the SMS, WhatsApp text or ad — or tick the checklist if you cannot paste.',
    },
  },
  {
    tone: 'sky',
    Icon: UsersIcon,
    title: { bn: 'অনুমতি', en: 'Permissions' },
    body: {
      bn: 'অ্যাপটি কনটাক্ট, SMS, ছবি, কল লগ, লোকেশন, ক্যামেরা বা মাইক চাইছে কিনা জানান।',
      en: 'Say whether the app asks for contacts, SMS, photos, call logs, location, camera or mic.',
    },
  },
  {
    tone: 'lavender',
    Icon: CoinsIcon,
    title: { bn: 'খরচ', en: 'Cost' },
    body: {
      bn: 'অনুমোদিত অঙ্ক, কেটে নেওয়া ফি, মোট ফেরত আর মেয়াদ দিন — আসল খরচ বেরিয়ে আসবে।',
      en: 'Enter the approved amount, the fee taken, the total repaid and the period — the real cost falls out.',
    },
  },
  {
    tone: 'periwinkle',
    Icon: ShieldCheckIcon,
    title: { bn: 'ফলাফল', en: 'Result' },
    body: {
      bn: 'একটি পাঠযোগ্য ফলাফল: কম দেখা যাওয়া ঝুঁকি, সতর্কতা বা উচ্চ-ঝুঁকির ধরন — সাথে কারণ।',
      en: 'One readable result: Lower Observed Risk, Caution or High-Risk Pattern — with the reasons.',
    },
  },
  {
    tone: 'peach',
    Icon: ArrowRightIcon,
    title: { bn: 'পরের ধাপ', en: 'Next steps' },
    body: {
      bn: 'ঋণদাতা যাচাই করুন, শর্ত লিখিতভাবে নিন, আর চাপে পড়লে কোথায় সাহায্য নেবেন জেনে রাখুন।',
      en: 'Verify the lender, get the terms in writing, and know where to get help if pressure starts.',
    },
  },
]

const NUMERALS = ['১', '২', '৩', '৪', '৫']

export function HowItWorks() {
  const lang = useLang()

  return (
    <section className="section section--how" id="how-it-works" aria-labelledby="how-title">
      <div className="wrap">
        <SectionHeading
          eyebrow={tr(lang, 'পাঁচ ধাপ', 'Five steps')}
          title={tr(lang, 'কীভাবে কাজ করে', 'How it works')}
          id="how-title"
          intro={tr(
            lang,
            'পুরো যাচাই আপনার ব্রাউজারেই চলে — কোনো সার্ভার নেই, কোনো ক্লাউড এআই নেই। নিয়মগুলো পড়া যায়, তাই প্রতিটি ফলাফলের কারণ ব্যাখ্যা করা সম্ভব।',
            'The whole check runs in your browser — no server, no cloud AI. The rules are readable, so every result can be explained.',
          )}
        />

        <ol className="steps">
          {STEPS.map((step, index) => (
            <li className={`step-card step-card--${step.tone}`} key={step.tone}>
              <div className="step-card__top">
                <span className="step-card__num" aria-hidden="true">
                  {lang === 'bn' ? NUMERALS[index] : index + 1}
                </span>
                <span className="step-card__icon" aria-hidden="true">
                  <step.Icon size={19} />
                </span>
              </div>
              <h3>{step.title[lang]}</h3>
              <p>{step.body[lang]}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
