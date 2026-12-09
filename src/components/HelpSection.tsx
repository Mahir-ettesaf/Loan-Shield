import { tr, useLang } from '../i18n'
import { AlertTriangleIcon, PhoneIcon, SectionHeading } from './ui'

/**
 * Official contacts and verification links, checked against government sources
 * before publishing (December 2026):
 *
 *  999                        — national emergency service (bb.org.bd hotline list)
 *  16236 / bb.cipc@bb.org.bd  — Bangladesh Bank, Customer Interest Protection Centre
 *  01320-010148 / cyber@police.gov.bd — CID Cyber Police Centre (cid.gov.bd/public/cpc)
 *  bb.org.bd/…/financialactivity/bankfi — licensed banks and finance companies
 *  bb.org.bd/fnansys/paymentsys/mfs_provider.pdf — licensed MFS providers
 *
 * Deliberately not linked: unofficial "cybercrime" domains that imitate the
 * police portal, and any page that asks for an advance fee to recover money.
 */

const THREAT_STEPS: Array<Record<'bn' | 'en', string>> = [
  {
    bn: 'হুমকি দিয়ে টাকা চাইলে সেই দাবি মেটাতে নতুন করে টাকা পাঠাবেন না। ভয় দেখিয়ে চাওয়া টাকা সাধারণত একবারে থামে না — প্রতিটি পেমেন্ট নতুন দাবির সুযোগ করে দেয়।',
    en: 'When money is demanded through threats, do not send fresh money to meet that demand. Money extracted under threat rarely stops at one payment — every payment makes the next demand easier.',
  },
  {
    bn: 'বৈধ ঋণের কিস্তি আর হুমকির দাবি — এই দুইটা আলাদা করে দেখুন। অনুমোদিত প্রতিষ্ঠান থেকে নেওয়া ঋণের নিয়মিত কিস্তি সময়মতো দেওয়া চালিয়ে যান; ঋণখেলাপ করলে সুদ-জরিমানা ও আইনি ঝামেলা বাড়ে।',
    en: 'Separate a legitimate instalment from a threat demand. Keep paying the normal instalments of a loan you took from a licensed institution — defaulting adds interest, penalties and legal trouble.',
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
    <section className="section" id="help" aria-labelledby="help-title">
      <div className="wrap">
        <SectionHeading
          eyebrow={tr(lang, 'সাহায্য', 'Get help')}
          title={tr(lang, 'হুমকি দিয়ে টাকা চাইলে কী করবেন', 'If money is demanded through threats')}
          id="help-title"
          intro={tr(
            lang,
            'ব্ল্যাকমেইল আর ভয় দেখিয়ে টাকা আদায় ঠেকানোর উপায় টাকা দেওয়া নয়। নিচের ধাপগুলো ক্রম অনুসারে দেখুন।',
            'Paying is not how blackmail is stopped. Work through these steps in order.',
          )}
        />

        <div className="grid-2">
          <div className="info-card">
            <h3>{tr(lang, 'ধাপে ধাপে', 'Step by step')}</h3>
            <ul className="help-list">
              {THREAT_STEPS.map((step, index) => (
                <li key={index}>
                  <b>{tr(lang, `ধাপ ${index + 1}`, `Step ${index + 1}`)}</b>
                  {step[lang]}
                </li>
              ))}
            </ul>

            <p className="help-caution">
              <AlertTriangleIcon size={16} />
              <span>
                {tr(
                  lang,
                  'যেকোনো প্রতিষ্ঠান বা ব্যক্তি “টাকা ফেরত পেতে আগে ফি দিন” বললে সেটি কখনোই অফিসিয়াল হয় না। কোনো সরকারি সংস্থা টাকা ফেরানোর বাবদ আগে পেমেন্ট চায় না।',
                  'No institution or individual asking for “a fee first to recover your money” is official. No government agency charges an advance fee to return money to you.',
                )}
              </span>
            </p>
          </div>

          <div className="info-card">
            <h3>
              <PhoneIcon size={17} />
              {tr(lang, 'অফিসিয়াল যোগাযোগ', 'Official contacts')}
            </h3>
            <ul className="help-list">
              <li>
                <b>{tr(lang, 'জরুরি সেবা', 'National emergency service')}</b>
                {tr(lang, 'হুমকি, ভয়ভীতি বা তাৎক্ষণিক বিপদে।', 'Threats, intimidation or immediate danger.')}
                <br />
                <a className="num" href="tel:999">
                  999
                </a>
              </li>
              <li>
                <b>{tr(lang, 'বাংলাদেশ ব্যাংক — গ্রাহক অভিযোগ (CIPC)', 'Bangladesh Bank — customer complaints (CIPC)')}</b>
                {tr(
                  lang,
                  'ব্যাংক, ফিন্যান্স কোম্পানি ও MFS নিয়ে অভিযোগ। প্রকাশিত নিয়ম অনুযায়ী আগে প্রতিষ্ঠানের লিখিত জবাব নেওয়ার পরামর্শ দেওয়া হয়।',
                  'Complaints about banks, finance companies and MFS providers. The published procedure asks you to obtain the provider’s written response first.',
                )}
                <br />
                <a className="num" href="tel:16236">
                  16236
                </a>
                {' · '}
                <a className="num" href="mailto:bb.cipc@bb.org.bd">
                  bb.cipc@bb.org.bd
                </a>
              </li>
              <li>
                <b>{tr(lang, 'সিআইডি সাইবার পুলিশ সেন্টার', 'CID Cyber Police Centre')}</b>
                {tr(
                  lang,
                  'অনলাইন প্রতারণা, হ্যাকিং ও ব্ল্যাকমেইলিং সংক্রান্ত অভিযোগ।',
                  'Complaints about online fraud, hacking and blackmail.',
                )}
                <br />
                <a className="num" href="tel:+8801320010148">
                  01320-010148
                </a>
                {' · '}
                <a className="num" href="mailto:cyber@police.gov.bd">
                  cyber@police.gov.bd
                </a>
              </li>
            </ul>

            <h3 style={{ marginTop: 18 }}>
              {tr(lang, 'ঋণদাতা বৈধ কিনা যাচাই', 'Is the lender licensed?')}
            </h3>
            <ul className="help-list">
              <li>
                <b>{tr(lang, 'ব্যাংক ও ফিন্যান্স কোম্পানি', 'Banks and finance companies')}</b>
                {tr(
                  lang,
                  'বাংলাদেশ ব্যাংকের তালিকায় প্রতিষ্ঠানের নাম মিলিয়ে দেখুন।',
                  'Match the institution’s name against Bangladesh Bank’s published list.',
                )}
                <br />
                <a
                  className="num"
                  href="https://www.bb.org.bd/en/index.php/financialactivity/bankfi"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  bb.org.bd · Banks &amp; FCs
                </a>
              </li>
              <li>
                <b>{tr(lang, 'মোবাইল ফাইন্যান্সিয়াল সার্ভিস (MFS)', 'Mobile financial services (MFS)')}</b>
                {tr(
                  lang,
                  'বাংলাদেশ ব্যাংকের অনুমোদিত MFS প্রতিষ্ঠানের তালিকা (PDF)।',
                  'Bangladesh Bank’s list of authorised MFS providers (PDF).',
                )}
                <br />
                <a
                  className="num"
                  href="https://www.bb.org.bd/fnansys/paymentsys/mfs_provider.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  bb.org.bd · MFS providers
                </a>
              </li>
            </ul>

            <p className="help-warning">
              {tr(
                lang,
                'যোগাযোগ ও লিংকগুলো বাংলাদেশ ব্যাংক (bb.org.bd) ও সিআইডি (cid.gov.bd) — এই দুই অফিসিয়াল সাইট থেকে ডিসেম্বর ২০২৬-এ যাচাই করা। সন্দেহ হলে নিজে ওই সাইটে গিয়ে নম্বর মিলিয়ে নিন। অনানুষ্ঠানিক “cybercrime” ঠিকানা বা পুলিশি পোর্টালের নকল সাইটে ব্যক্তিগত তথ্য পাঠাবেন না।',
                'These contacts and links were checked against Bangladesh Bank (bb.org.bd) and CID (cid.gov.bd) in December 2026. When in doubt, confirm the numbers on those official sites yourself. Do not send personal information to unofficial “cybercrime” addresses or sites that imitate the police portal.',
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
