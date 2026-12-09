import { tr, useLang } from '../i18n'
import { CheckIcon, LockIcon, SectionHeading } from './ui'

export function PrivacySection() {
  const lang = useLang()

  const points: Array<Record<'bn' | 'en', string>> = [
    {
      bn: 'যা লিখছেন তা শুধু আপনার ব্রাউজারের মেমরিতে থাকে। কোনো সার্ভারে পাঠানো হয় না, কোথাও সংরক্ষণ করা হয় না, কোনো অ্যাকাউন্ট লাগে না।',
      en: 'What you type stays in your browser’s memory. It is not uploaded, not stored and needs no account.',
    },
    {
      bn: 'বার্তায় থাকা কোনো লিংক আমরা খুলি না বা যাচাই করি না — লিংক আছে কি নেই, শুধু লেখা হিসেবে দেখি।',
      en: 'We never open or verify a link found in a message — we only read whether one is present, as text.',
    },
    {
      bn: 'কোনো ট্র্যাকার, বিজ্ঞাপন বা বিশ্লেষণ স্ক্রিপ্ট নেই, তৃতীয় পক্ষের কোনো স্ক্রিপ্টও নেই। শুধু লেখার ফন্টটি Google Fonts থেকে আসে — সেটি ব্লক করলেও সাইট ঠিকঠাক চলে।',
      en: 'No trackers, no ads, no analytics scripts and no third-party scripts. Only the typeface comes from Google Fonts, and the site still works if that request is blocked.',
    },
    {
      bn: 'ট্যাব বন্ধ করলে বা “সব মুছে আবার শুরু করুন” চাপলে সব উত্তর সাথে সাথে মুছে যায়।',
      en: 'Close the tab or press “Clear and start again” and every answer is gone immediately.',
    },
    {
      bn: 'এটি অফলাইনেও চলে; ধীর ইন্টারনেট আর কম দামের ফোনেও কাজ করে।',
      en: 'It keeps working offline; it is built for slow connections and low-cost phones.',
    },
  ]

  return (
    <section className="section section--tint" id="privacy" aria-labelledby="privacy-title">
      <div className="wrap">
        <SectionHeading
          eyebrow={tr(lang, 'প্রাইভেসি', 'Privacy')}
          title={tr(lang, 'আপনার তথ্য আপনার কাছেই থাকে', 'Your information stays with you')}
          id="privacy-title"
          intro={tr(
            lang,
            'যে টুল ডেটা চুরির বিরুদ্ধে সতর্ক করে, সেই টুলের নিজের হাতে ডেটা থাকা চলবে না। তাই লোন শিল্ডে কোনো ব্যাকএন্ড নেই।',
            'A tool that warns about data theft should not collect data itself. That is why Loan Shield has no backend at all.',
          )}
        />

        <div className="grid-2">
          <div className="info-card">
            <h3>
              <LockIcon size={17} />
              {tr(lang, 'কী থাকে না', 'What is not there')}
            </h3>
            <p>
              {tr(
                lang,
                'অ্যাকাউন্ট নেই, ডেটাবেস নেই, অ্যানালিটিক্স নেই, ইনপুট সংরক্ষণ নেই। কোনো তথ্য নিয়ে আমরা কারও সাথে যোগাযোগ করি না।',
                'No accounts, no database, no analytics, no stored input. We contact nobody about what you typed.',
              )}
            </p>
            <ul className="signal-list" style={{ marginTop: 10 }}>
              {points.map((point) => (
                <li key={point.en}>
                  <span>{point[lang]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="info-card">
            <h3>
              <CheckIcon size={17} />
              {tr(lang, 'কী কোথায় চলে', 'Where it runs')}
            </h3>
            <p>
              {tr(
                lang,
                'সব হিসাব ও নিয়ম আপনার ফোন বা কম্পিউটারেই চলে — জাভাস্ক্রিপ্ট দিয়ে লেখা ছোট একটি সাইট। ইনস্টল করতে হয় না, পারমিশন চায় না।',
                'All rules and arithmetic run on your own phone or computer — a small site written in JavaScript. Nothing to install, no permissions requested.',
              )}
            </p>
            <p>
              {tr(
                lang,
                'একটি কথা মনে রাখুন: কোনো অফিসিয়াল প্রতিষ্ঠান, ব্যাংক বা এমএফএস কখনো ফোনে বা চ্যাটে OTP, PIN বা পাসওয়ার্ড চায় না।',
                'One rule to remember: no official institution, bank or MFS provider ever asks for an OTP, PIN or password over a call or chat.',
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
