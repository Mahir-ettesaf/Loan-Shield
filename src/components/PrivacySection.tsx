import { tr, useLang } from '../i18n'
import { CheckIcon, LockIcon, SectionHeading } from './ui'

export function PrivacySection() {
  const lang = useLang()

  /**
   * These claims match what the deployed build actually does: three same-origin
   * requests (document, stylesheet, script) and nothing else — no web fonts,
   * no CDNs, no analytics, no service worker.
   */
  const points: Array<Record<'bn' | 'en', string>> = [
    {
      bn: 'আপনার বার্তা এই ব্রাউজারেই যাচাই হয় — কোনো সার্ভারে পাঠানো হয় না, কোথাও সংরক্ষণ করা হয় না, কোনো অ্যাকাউন্ট লাগে না।',
      en: 'Your message is checked in this browser — it is not uploaded, not stored, and needs no account.',
    },
    {
      bn: 'বার্তায় থাকা কোনো লিংক আমরা খুলি না বা যাচাই করি না — লিংক আছে কি নেই, শুধু লেখা হিসেবে দেখি।',
      en: 'We never open or verify a link found in a message — we only read whether one is present, as text.',
    },
    {
      bn: 'কোনো ট্র্যাকার, বিজ্ঞাপন, অ্যানালিটিক্স বা তৃতীয় পক্ষের স্ক্রিপ্ট নেই। এই পাতাটি শুধু নিজের তিনটি ফাইল লোড করে — একটি HTML, একটি CSS, একটি JavaScript। কোনো ওয়েব ফন্টও লোড হয় না; লেখা আপনার ফোনে বা কম্পিউটারে থাকা ফন্টে দেখা যায়।',
      en: 'No trackers, no ads, no analytics, no third-party scripts. The page loads only its own three files — one HTML, one CSS, one JavaScript. No web fonts are fetched either; text renders in the fonts already on your device.',
    },
    {
      bn: 'ট্যাব বন্ধ করলে বা “সব মুছে আবার শুরু করুন” চাপলে সব উত্তর সাথে সাথে মুছে যায়।',
      en: 'Close the tab or press “Clear and start again” and every answer is gone immediately.',
    },
    {
      bn: 'ধীর ইন্টারনেট আর কম দামের ফোনের জন্য হালকা। তবে এটি সম্পূর্ণ অফলাইনে চলে না — প্রথমবার পাতাটি লোড হওয়া দরকার।',
      en: 'Light on slow connections and low-cost phones. It does not run fully offline, though — the page has to load once.',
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
