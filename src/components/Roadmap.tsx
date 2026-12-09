import { tr, useLang } from '../i18n'
import { SectionHeading, SparkIcon } from './ui'

const ITEMS: Array<Record<'bn' | 'en', string>> = [
  {
    bn: 'শেয়ার করে যাচাই — SMS বা WhatsApp থেকে সরাসরি বার্তা শেয়ার করে ফলাফল নেওয়া।',
    en: 'Share to check — send a message from SMS or WhatsApp straight into the checker.',
  },
  {
    bn: 'স্ক্রিনশট থেকে লেখা পড়া (OCR) — ছবি তুলে দিলেই অফারটি পড়ে নেবে।',
    en: 'Screenshot OCR — photograph the offer and let the tool read the text.',
  },
  {
    bn: 'বাংলা ভয়েস গাইডেন্স — লিখতে না পারলে শুনে শুনে উত্তর দেওয়া যাবে।',
    en: 'Bangla voice guidance — answer by listening when reading or typing is hard.',
  },
  {
    bn: 'অফিসিয়াল ঋণদাতা তালিকা সার্চ — বাংলাদেশ ব্যাংকের অনুমোদিত প্রতিষ্ঠানের নাম এক জায়গায় মিলিয়ে দেখা।',
    en: 'Official lender lookup — match a name against Bangladesh Bank’s licensed institutions in one place.',
  },
  {
    bn: 'সহায়তা করে ব্যবহার — ইউনিয়ন ডিজিটাল সেন্টার, এমএফএস এজেন্ট পয়েন্ট ও শ্রমিক গোষ্ঠীতে এক পাতা ছাপা নির্দেশিকা ও QR কোড।',
    en: 'Assisted use — a printed one-pager with a QR code for Union Digital Centres, MFS agent points and worker groups.',
  },
]

export function Roadmap() {
  const lang = useLang()

  return (
    <section className="section" aria-labelledby="next-title">
      <div className="wrap">
        <SectionHeading
          eyebrow={tr(lang, 'আগামী পরিকল্পনা', 'Roadmap')}
          title={tr(lang, 'এখনো যা বানানো হয়নি', 'What is not built yet')}
          id="next-title"
          intro={tr(
            lang,
            'এই সংস্করণে নেই এমন কাজগুলো এখানে আলাদা করে লেখা — যাতে কোনটি কাজ করছে আর কোনটি পরিকল্পনা, তা স্পষ্ট থাকে।',
            'Features that are not in this build are listed separately, so it is clear what works today and what is still a plan.',
          )}
        />

        <ul className="roadmap-list">
          {ITEMS.map((item) => (
            <li key={item.en}>
              <SparkIcon size={15} />
              <span>{item[lang]}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
