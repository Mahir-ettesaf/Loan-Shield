import { tr, useLang } from '../i18n'
import { SectionHeading } from './ui'

const STEPS: Array<Record<'bn' | 'en', string>> = [
  {
    bn: 'বার্তাটি পেস্ট করুন — SMS, WhatsApp, ফেসবুক বিজ্ঞাপন যা-ই হোক। লেখা পেস্ট করতে না পারলে চেকলিস্টে টিক দিন।',
    en: 'Paste the message — SMS, WhatsApp or a Facebook ad. If you cannot paste, tick the checklist instead.',
  },
  {
    bn: 'অ্যাপটি কী কী অনুমতি চাইছে জানান: কনটাক্ট, SMS, ছবি, কল লগ, লোকেশন, ক্যামেরা বা মাইক্রোফোন।',
    en: 'Say what the app asks for: contacts, SMS, photos, call logs, location, camera or microphone.',
  },
  {
    bn: 'ঋণের চারটি সংখ্যা দিন — অনুমোদিত অঙ্ক, আগে কাটা টাকা, মোট ফেরত এবং মেয়াদ।',
    en: 'Give the four loan numbers — promised amount, upfront deduction, total repayment and duration.',
  },
  {
    bn: 'একটি ফলাফল পান: কম দেখা যাওয়া ঝুঁকি, সতর্কতা বা উচ্চ-ঝুঁকির ধরন — সাথে কারণগুলোর তালিকা।',
    en: 'Get one result: Lower Observed Risk, Caution or High-Risk Pattern — with the reasons listed.',
  },
  {
    bn: 'পরের ধাপ দেখুন — ঋণদাতা যাচাই, শর্ত লিখে নেওয়া, এবং চাপে পড়লে কোথায় সাহায্য নেবেন।',
    en: 'Follow the next steps — verify the lender, get the terms in writing, and know where to get help.',
  },
]

export function HowItWorks() {
  const lang = useLang()

  return (
    <section className="section" id="how-it-works" aria-labelledby="how-title">
      <div className="wrap">
        <SectionHeading
          eyebrow={tr(lang, 'পাঁচ ধাপ', 'Five steps')}
          title={tr(lang, 'কীভাবে কাজ করে', 'How it works')}
          id="how-title"
          intro={tr(
            lang,
            'পুরো যাচাইটি আপনার ব্রাউজারেই চলে। কোনো সার্ভার নেই, কোনো কৃত্রিম বুদ্ধিমত্তার সেবা নেই — শুধু পড়া যায় এমন নিয়ম, যাতে ফলাফলের কারণ ব্যাখ্যা করা যায়।',
            'The whole check runs inside your browser. There is no server and no cloud AI — only readable rules, so every result can be explained.',
          )}
        />

        <ol className="flow">
          {STEPS.map((step, index) => (
            <li key={index}>
              <b>
                {tr(lang, ['বার্তা', 'অনুমতি', 'খরচ', 'ফলাফল', 'পরের ধাপ'][index], [
                  'Message',
                  'Permissions',
                  'Cost',
                  'Result',
                  'Next steps',
                ][index])}
              </b>
              {step[lang]}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
