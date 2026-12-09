import { tr, useLang } from '../i18n'
import { SectionHeading } from './ui'

/**
 * Every claim here matches the deployed build: three same-origin requests
 * (document, stylesheet, script), two self-hosted font families, no analytics,
 * no service worker. Self-hosted fonts are why there is nothing third-party to
 * disclose.
 */
const FACTS: Array<{ title: Record<'bn' | 'en', string>; body: Record<'bn' | 'en', string> }> = [
  {
    title: { bn: 'এই ব্রাউজারেই যাচাই', en: 'Checked in this browser' },
    body: {
      bn: 'আপনার বার্তা কোনো সার্ভারে পাঠানো হয় না, কোথাও সংরক্ষণ করা হয় না, কোনো অ্যাকাউন্ট লাগে না। ট্যাব বন্ধ করলে সব উত্তর মুছে যায়।',
      en: 'Your message is not uploaded, not stored and needs no account. Close the tab and every answer is gone.',
    },
  },
  {
    title: { bn: 'লিংক শুধু লেখা', en: 'Links stay text' },
    body: {
      bn: 'বার্তায় থাকা কোনো লিংক আমরা খুলি না বা যাচাই করি না — শুধু লেখা হিসেবে দেখি যে লিংক আছে কি নেই।',
      en: 'We never open or verify a link found in a message — we only read whether one is present.',
    },
  },
  {
    title: { bn: 'কোনো ট্র্যাকিং নেই', en: 'No tracking' },
    body: {
      bn: 'কোনো ট্র্যাকার, বিজ্ঞাপন, অ্যানালিটিক্স বা তৃতীয় পক্ষের স্ক্রিপ্ট নেই। ফন্টও এই সাইট থেকেই আসে — বাইরের কোনো অনুরোধ নেই।',
      en: 'No trackers, ads, analytics or third-party scripts. Even the fonts are served from this site — there are no external requests.',
    },
  },
  {
    title: { bn: 'অফলাইন সম্পর্কে', en: 'About offline use' },
    body: {
      bn: 'সাইটটি হালকা ও ধীর ইন্টারনেটে চলে, তবে সম্পূর্ণ অফলাইনে নয় — প্রথমবার পাতাটি লোড হওয়া দরকার।',
      en: 'The site is light and works on slow connections, but not fully offline — the page has to load once.',
    },
  },
]

export function PrivacySection() {
  const lang = useLang()

  return (
    <section className="section section--privacy" id="privacy" aria-labelledby="privacy-title">
      <div className="wrap">
        <SectionHeading
          eyebrow={tr(lang, 'প্রাইভেসি', 'Privacy')}
          title={tr(lang, 'আপনার তথ্য আপনার কাছেই থাকে', 'Your information stays with you')}
          id="privacy-title"
          intro={tr(
            lang,
            'যে টুল ডেটা চুরির বিরুদ্ধে সতর্ক করে, তার নিজের হাতে ডেটা থাকা চলবে না। তাই লোন শিল্ডে কোনো ব্যাকএন্ড নেই।',
            'A tool that warns about data theft should not collect data itself. That is why Loan Shield has no backend at all.',
          )}
        />

        <ul className="fact-rows">
          {FACTS.map((fact) => (
            <li key={fact.title.en}>
              <h3>{fact.title[lang]}</h3>
              <p>{fact.body[lang]}</p>
            </li>
          ))}
        </ul>

        <p className="privacy-footnote">
          {tr(
            lang,
            'মনে রাখুন: কোনো অফিসিয়াল প্রতিষ্ঠান, ব্যাংক বা এমএফএস কখনো ফোনে বা চ্যাটে OTP, PIN বা পাসওয়ার্ড চায় না।',
            'One rule to remember: no official institution, bank or MFS provider ever asks for an OTP, PIN or password over a call or chat.',
          )}
        </p>
      </div>
    </section>
  )
}
