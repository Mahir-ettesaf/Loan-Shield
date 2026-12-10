import { tr, useLang } from '../i18n'
import { ArrowRightIcon, PhoneIcon, SectionHeading } from './ui'

/**
 * Official contacts, checked against government sources in December 2026:
 *  999                                  — national emergency service
 *  16236 / bb.cipc@bb.org.bd            — Bangladesh Bank, Customer Interest Protection Centre
 *  01320-010148 / cyber@police.gov.bd   — CID Cyber Police Centre (cid.gov.bd/public/cpc)
 *  bb.org.bd/en/index.php/financialactivity/bankfi      — licensed banks and finance companies
 *  bb.org.bd/fnansys/paymentsys/mfs_provider.pdf        — licensed MFS providers
 *
 * Deliberately not linked: unofficial “cybercrime” domains that imitate the
 * police portal, and any page that charges an advance fee to recover money.
 * There is no owner-contact panel: no project email has been approved for
 * publication yet.
 */

const STEPS: Array<Record<'bn' | 'en', string>> = [
  {
    bn: 'হুমকি দিয়ে টাকা চাইলে সেই দাবি মেটাতে নতুন করে টাকা পাঠাবেন না — ভয় দেখিয়ে চাওয়া টাকা সাধারণত একবারে থামে না।',
    en: 'When money is demanded through threats, do not send fresh money to meet that demand — it rarely stops at one payment.',
  },
  {
    bn: 'বৈধ ঋণের কিস্তি আর হুমকির দাবি আলাদা করে দেখুন। অনুমোদিত প্রতিষ্ঠানের নিয়মিত কিস্তি সময়মতো দেওয়া চালিয়ে যান; ঋণখেলাপে সুদ-জরিমানা ও আইনি ঝামেলা বাড়ে।',
    en: 'Separate a legitimate instalment from a threat demand. Keep paying normal instalments to a licensed lender — defaulting adds interest, penalties and legal trouble.',
  },
  {
    bn: 'প্রমাণ সংরক্ষণ করুন — মেসেজ, স্ক্রিনশট, কল রেকর্ড, ট্রানজেকশন আইডি। কোনো কিছু মুছে ফেলবেন না।',
    en: 'Save the evidence — messages, screenshots, call recordings, transaction IDs. Do not delete anything.',
  },
  {
    bn: 'অ্যাপের অনুমতি বন্ধ করুন — ফোনের সেটিংস → অ্যাপ → অনুমতি থেকে কনটাক্ট, SMS, ছবি, কল লগ বন্ধ করুন। সম্ভব হলে অ্যাপটি আনইনস্টল করুন।',
    en: 'Revoke the app’s permissions — phone Settings → Apps → Permissions, then turn off contacts, SMS, photos and call logs. Uninstall the app if you can.',
  },
  {
    bn: 'পরিবার ও কাছের মানুষকে আগেই জানিয়ে দিন — “আমার নামে কোনো মেসেজ বা ছবি এলে বিশ্বাস করবেন না”। এতে হুমকির চাপ অনেক কমে যায়।',
    en: 'Tell your family and close contacts in advance — “if a message or photo with my name reaches you, do not believe it.” This removes most of the threat’s power.',
  },
  {
    bn: 'অফিসিয়াল চ্যানেলে অভিযোগ করুন — জরুরি অবস্থায় ৯৯৯, ব্যাংক বা এমএফএস সংক্রান্ত অভিযোগে বাংলাদেশ ব্যাংকের ১৬২৩৬, সাইবার প্রতারণা ও ব্ল্যাকমেইলে সিআইডি সাইবার পুলিশ সেন্টার।',
    en: 'Report through official channels — 999 in an emergency, Bangladesh Bank’s 16236 for bank or MFS complaints, and the CID Cyber Police Centre for online fraud and blackmail.',
  },
]

export function HelpSection() {
  const lang = useLang()

  return (
    <section className="section section--help" id="help" aria-labelledby="help-title">
      <div className="wrap">
        <SectionHeading
          eyebrow={tr(lang, 'সাহায্য ও অভিযোগ', 'Help & Reporting')}
          title={tr(lang, 'হুমকি দিয়ে টাকা চাইলে কী করবেন', 'If money is demanded through threats')}
          id="help-title"
          intro={tr(
            lang,
            'ব্ল্যাকমেইল থামানোর উপায় টাকা দেওয়া নয়। নিচের ধাপগুলো ক্রম অনুসারে দেখুন।',
            'Paying is not how blackmail is stopped. Work through these steps in order.',
          )}
        />

        <div className="urgent">
          <div className="urgent__text">
            <span className="urgent__label">{tr(lang, 'জরুরি অবস্থায়', 'In an emergency')}</span>
            <p>
              {tr(
                lang,
                'হুমকি, ভয়ভীতি বা তাৎক্ষণিক বিপদে ৯৯৯-এ ফোন করুন। ছবি ছড়িয়ে দেওয়ার হুমকি এলে আগে প্রমাণ রাখুন, তারপর অভিযোগ করুন।',
                'Call 999 for threats, intimidation or immediate danger. If someone threatens to publish photos, save the evidence first, then report.',
              )}
            </p>
          </div>
          <a className="btn btn--danger" href="tel:999">
            <PhoneIcon size={16} />
            999
          </a>
        </div>

        {/* Three direct routes for people who acted before reading this page. */}
        <div className="help-paths" id="help-now">
          <h3 className="help-paths__title">{tr(lang, 'ইতিমধ্যে কিছু হয়ে গেলে', 'If something already happened')}</h3>

          <article className="help-path-block" id="help-sent">
            <h4>{tr(lang, 'টাকা পাঠিয়ে ফেলেছি', 'I sent money')}</h4>
            <ol>
              <li>
                {tr(
                  lang,
                  'টাকা ফেরাতে নতুন করে কোনো “রিকভারি ফি” বা “প্রসেসিং চার্জ” দেবেন না — এটি দ্বিতীয় প্রতারণার সবচেয়ে সাধারণ ধরন।',
                  'Do not pay a “recovery fee” or “processing charge” to get the money back — that is the most common second scam.',
                )}
              </li>
              <li>
                {tr(
                  lang,
                  'প্রমাণ রাখুন: ট্রানজেকশন আইডি, প্রাপকের নম্বর, মেসেজের স্ক্রিনশট, কল রেকর্ড।',
                  'Keep the evidence: transaction ID, the recipient’s number, screenshots of the message, call recordings.',
                )}
              </li>
              <li>
                {tr(
                  lang,
                  'যে MFS বা ব্যাংক দিয়ে পাঠিয়েছেন, তাদের অ্যাপ বা হেল্পলাইন থেকে লেনদেনটি রিপোর্ট করুন এবং প্রতিষ্ঠানের লিখিত জবাব নিন।',
                  'Report the transaction through the MFS or bank you used and keep their written reply.',
                )}
              </li>
              <li>
                {tr(
                  lang,
                  'অভিযোগ: বাংলাদেশ ব্যাংক সিআইপিসি ১৬২৩৬ (ব্যাংক/এমএফএস), সিআইডি সাইবার পুলিশ সেন্টার ০১৩২০-০১০১৪৮। হুমকি এলে ৯৯৯।',
                  'Report to Bangladesh Bank CIPC 16236 (bank/MFS) and the CID Cyber Police Centre 01320-010148. Call 999 if you are threatened.',
                )}
              </li>
            </ol>
          </article>

          <article className="help-path-block" id="help-code">
            <h4>{tr(lang, 'কোড বা OTP দিয়ে ফেলেছি', 'I shared a code or OTP')}</h4>
            <ol>
              <li>
                {tr(
                  lang,
                  'সঙ্গে সঙ্গে অ্যাকাউন্টের পিন/পাসওয়ার্ড বদলান; অ্যাপে “সব ডিভাইস থেকে লগ আউট” থাকলে সেটি চালু করুন।',
                  'Change the account PIN/password immediately, and use “log out of all devices” if the app offers it.',
                )}
              </li>
              <li>
                {tr(
                  lang,
                  'সম্ভব হলে ওই নম্বরের SIM ব্লক বা বদল করুন — OTP যেখানে যাচ্ছে সেটি বন্ধ না হলে পিন বদলও যথেষ্ট নয়।',
                  'If you can, block or replace that SIM — changing a PIN is not enough while the OTPs still arrive there.',
                )}
              </li>
              <li>
                {tr(
                  lang,
                  'MFS/ব্যাংকের অফিসিয়াল হেল্পলাইনে জানান যে কোড শেয়ার হয়ে গেছে; লেনদেন বন্ধ করার অনুরোধ লিখিতভাবে নিন।',
                  'Tell the MFS or bank’s official helpline that a code was shared, and ask in writing for the transactions to be stopped.',
                )}
              </li>
              <li>
                {tr(
                  lang,
                  'টাকা চলে গেলে সিআইপিসি ১৬২৩৬ ও সিআইডি সাইবার পুলিশ সেন্টার ০১৩২০-০১০১৪৮-এ অভিযোগ করুন।',
                  'If money has moved, report to CIPC 16236 and the CID Cyber Police Centre 01320-010148.',
                )}
              </li>
            </ol>
          </article>

          <article className="help-path-block" id="help-app">
            <h4>{tr(lang, 'অ্যাপ ইনস্টল করে ফেলেছি', 'I installed the app')}</h4>
            <ol>
              <li>
                {tr(
                  lang,
                  'ফোনের সেটিংস → অ্যাপ → অনুমতি থেকে কনটাক্ট, SMS, ছবি ও কল লগ বন্ধ করুন।',
                  'Phone Settings → Apps → Permissions: turn off contacts, SMS, photos and call logs.',
                )}
              </li>
              <li>
                {tr(
                  lang,
                  'অ্যাপটি আনইনস্টল করুন, এবং ডিভাইস অ্যাডমিন হিসেবে আছে কি না দেখে বন্ধ করুন।',
                  'Uninstall the app, and revoke it if it was granted device-admin rights.',
                )}
              </li>
              <li>
                {tr(
                  lang,
                  'কেউ আপনার পরিচিতদের কাছে মেসেজ পাঠালে বা ছবি দিয়ে হুমকি দিলে সবকিছুর স্ক্রিনশট রাখুন — কিছু মুছবেন না।',
                  'If anyone messages your contacts or threatens you with photos, screenshot everything — delete nothing.',
                )}
              </li>
              <li>
                {tr(
                  lang,
                  'হুমকি বা ব্ল্যাকমেইল হলে ৯৯৯ এবং সিআইডি সাইবার পুলিশ সেন্টার ০১৩২০-০১০১৪৮।',
                  'For threats or blackmail call 999 and the CID Cyber Police Centre 01320-010148.',
                )}
              </li>
            </ol>
          </article>
        </div>

        <ol className="help-steps">
          {STEPS.map((step, index) => (
            <li key={index}>
              <span className="help-steps__num" aria-hidden="true">
                {lang === 'bn' ? ['১', '২', '৩', '৪', '৫', '৬'][index] : index + 1}
              </span>
              <p>{step[lang]}</p>
            </li>
          ))}
        </ol>

        <div className="links-panel">
          <h3 className="links-panel__title">
            {tr(lang, 'অফিসিয়াল অভিযোগ ও যাচাই', 'Official reporting and verification')}
          </h3>

          <ul>
            <li>
              <div>
                <strong>{tr(lang, 'বাংলাদেশ ব্যাংক — গ্রাহক অভিযোগ (CIPC)', 'Bangladesh Bank — customer complaints (CIPC)')}</strong>
                <span>
                  {tr(
                    lang,
                    'ব্যাংক, ফিন্যান্স কোম্পানি ও MFS নিয়ে অভিযোগ। প্রকাশিত নিয়ম অনুযায়ী আগে প্রতিষ্ঠানের লিখিত জবাব নিন।',
                    'Complaints about banks, finance companies and MFS. The published procedure asks for the provider’s written reply first.',
                  )}
                </span>
              </div>
              <div className="links-panel__links">
                <a href="tel:16236">16236</a>
                <a href="mailto:bb.cipc@bb.org.bd">bb.cipc@bb.org.bd</a>
              </div>
            </li>

            <li>
              <div>
                <strong>{tr(lang, 'সিআইডি সাইবার পুলিশ সেন্টার', 'CID Cyber Police Centre')}</strong>
                <span>
                  {tr(
                    lang,
                    'অনলাইন প্রতারণা, হ্যাকিং ও ব্ল্যাকমেইলিং সংক্রান্ত অভিযোগ।',
                    'Complaints about online fraud, hacking and blackmail.',
                  )}
                </span>
              </div>
              <div className="links-panel__links">
                <a href="tel:+8801320010148">01320-010148</a>
                <a href="mailto:cyber@police.gov.bd">cyber@police.gov.bd</a>
              </div>
            </li>

            <li>
              <div>
                <strong>{tr(lang, 'ব্যাংক ও ফিন্যান্স কোম্পানির তালিকা', 'Licensed banks and finance companies')}</strong>
                <span>
                  {tr(
                    lang,
                    'ঋণদাতা বৈধ কিনা বাংলাদেশ ব্যাংকের তালিকায় নাম মিলিয়ে দেখুন।',
                    'Check whether the lender’s name appears on Bangladesh Bank’s list.',
                  )}
                </span>
              </div>
              <div className="links-panel__links">
                <a href="https://www.bb.org.bd/en/index.php/financialactivity/bankfi" target="_blank" rel="noopener noreferrer">
                  bb.org.bd <ArrowRightIcon size={13} />
                </a>
              </div>
            </li>

            <li>
              <div>
                <strong>{tr(lang, 'অনুমোদিত MFS প্রতিষ্ঠানের তালিকা', 'Licensed MFS providers')}</strong>
                <span>
                  {tr(
                    lang,
                    'বাংলাদেশ ব্যাংকের অনুমোদিত মোবাইল ফাইন্যান্সিয়াল সার্ভিস প্রতিষ্ঠানের তালিকা (PDF)।',
                    'Bangladesh Bank’s list of authorised mobile financial service providers (PDF).',
                  )}
                </span>
              </div>
              <div className="links-panel__links">
                <a
                  href="https://www.bb.org.bd/fnansys/paymentsys/mfs_provider.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  PDF <ArrowRightIcon size={13} />
                </a>
              </div>
            </li>
          </ul>

          <p className="links-panel__note">
            {tr(
              lang,
              'যোগাযোগ ও লিংকগুলো বাংলাদেশ ব্যাংক (bb.org.bd) ও সিআইডি (cid.gov.bd) থেকে যাচাই করা। সন্দেহ হলে নিজে ওই সাইটে নম্বর মিলিয়ে নিন। “টাকা ফেরাতে আগে ফি” চাওয়া কোনো প্রতিষ্ঠানই অফিসিয়াল নয়।',
              'These contacts and links were checked against bb.org.bd and cid.gov.bd. When in doubt, confirm the numbers there yourself. No institution that asks for a fee first to recover your money is official.',
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
