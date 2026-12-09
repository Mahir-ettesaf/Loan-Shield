import { tr, useLang } from '../i18n'
import { PhoneIcon, SectionHeading } from './ui'

/**
 * Official contacts, checked against gov sources before publishing:
 *  999                     — national emergency service
 *  16236                   — Bangladesh Bank, Customer Interest Protection Centre
 *  bb.cipc@bb.org.bd       — Bangladesh Bank CIPC e-mail
 *  01320-010148 / -010146  — CID Cyber Police Centre hotline
 *  cyber@police.gov.bd     — CID Cyber Police Centre e-mail
 * Sources: bb.org.bd (CIPC), cid.gov.bd (Cyber Police Centre).
 */

const STEPS: Array<Record<'bn' | 'en', string>> = [
  {
    bn: 'টাকা দেওয়া বন্ধ করুন — কিস্তি দিতে দিতে ঋণ কখনো শেষ হয় না, আর প্রতিটি পেমেন্ট নতুন দাবির প্রমাণ হয়ে যায়।',
    en: 'Stop paying — instalments never end a blackmail cycle, and each payment becomes evidence you can be squeezed again.',
  },
  {
    bn: 'প্রমাণ সংরক্ষণ করুন — মেসেজ, স্ক্রিনশট, কল রেকর্ড, ট্রানজেকশন আইডি। মুছে ফেলবেন না।',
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
    bn: 'অফিসিয়াল চ্যানেলে অভিযোগ করুন। জরুরি অবস্থায় ৯৯৯, ব্যাংক বা এমএফএস সংক্রান্ত অভিযোগে বাংলাদেশ ব্যাংকের ১৬২৩৬, সাইবার প্রতারণা ও ব্ল্যাকমেইলে সিআইডি সাইবার পুলিশ সেন্টার।',
    en: 'Report through official channels. In an emergency call 999; for bank or MFS complaints use Bangladesh Bank’s 16236; for cyber fraud and blackmail use the CID Cyber Police Centre.',
  },
]

export function HelpSection() {
  const lang = useLang()

  return (
    <section className="section" id="help" aria-labelledby="help-title">
      <div className="wrap">
        <SectionHeading
          eyebrow={tr(lang, 'সাহায্য', 'Get help')}
          title={tr(lang, 'ইতিমধ্যে চাপে আছেন?', 'Already under pressure?')}
          id="help-title"
          intro={tr(
            lang,
            'টাকা পাঠিয়ে সমস্যা থামানো যায় না — থামে প্রতিটি পেমেন্ট নতুন দাবির জন্ম দেয়। নিচের ধাপগুলো ক্রম অনুসারে করুন।',
            'Paying does not end the problem — every payment creates a new demand. Work through these steps in order.',
          )}
        />

        <div className="grid-2">
          <div className="info-card">
            <h3>{tr(lang, 'প্রথম পাঁচ ধাপ', 'The first five steps')}</h3>
            <ul className="help-list">
              {STEPS.map((step, index) => (
                <li key={index}>
                  <b>{tr(lang, `ধাপ ${index + 1}`, `Step ${index + 1}`)}</b>
                  {step[lang]}
                </li>
              ))}
            </ul>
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
                  'ব্যাংক, ফিন্যান্স কোম্পানি ও MFS নিয়ে অভিযোগ। আগে প্রতিষ্ঠানের লিখিত জবাব নেওয়ার পরামর্শ দেওয়া হয়।',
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
              <li>
                <b>{tr(lang, 'ঋণদাতা বৈধ কিনা যাচাই', 'Is the lender licensed?')}</b>
                {tr(
                  lang,
                  'বাংলাদেশ ব্যাংকের ওয়েবসাইটে অনুমোদিত ব্যাংক, ফিন্যান্স কোম্পানি ও MFS প্রতিষ্ঠানের তালিকা আছে। নাম মিলিয়ে দেখুন।',
                  'Bangladesh Bank publishes the list of licensed banks, finance companies and MFS providers. Match the name against it.',
                )}
                <br />
                <a className="num" href="https://www.bb.org.bd/" target="_blank" rel="noopener noreferrer">
                  bb.org.bd
                </a>
              </li>
            </ul>

            <p className="help-warning">
              {tr(
                lang,
                'এই যোগাযোগগুলো অফিসিয়াল সূত্র (bb.org.bd, cid.gov.bd) থেকে যাচাই করা হয়েছে। তবুও প্রয়োজনে নিজে অফিসিয়াল সাইটে দেখে নিন। কোনো প্রতিষ্ঠান টাকা ফেরানোর জন্য “আগে ফি” চাইলে তা কখনোই অফিসিয়াল হয় না।',
                'These contacts were checked against official sources (bb.org.bd, cid.gov.bd) before publishing. Still, confirm on the official site yourself. No agency ever asks for an “advance fee” to recover your money.',
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
