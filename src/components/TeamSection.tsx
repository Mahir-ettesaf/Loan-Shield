import { tr, useLang } from '../i18n'
import { SectionHeading } from './ui'

const MEMBERS = [
  { name: 'Fathama Akther Munia', initials: 'FM' },
  { name: 'Mahir Ettesaf', initials: 'ME' },
]

const SdgCard = ({ tag, title, body }: { tag: string; title: string; body: string }) => (
  <div className="sdg">
    <span className="sdg-tag">{tag}</span>
    <b style={{ fontSize: '0.88rem' }}>{title}</b>
    <p>{body}</p>
  </div>
)

export function TeamSection() {
  const lang = useLang()
  const cse = tr(lang, 'কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং', 'Computer Science & Engineering')
  const seu = tr(lang, 'সাউথইস্ট ইউনিভার্সিটি', 'Southeast University')

  return (
    <section className="section section--tint" id="team" aria-labelledby="team-title">
      <div className="wrap">
        <SectionHeading
          eyebrow={tr(lang, 'টিম সতর্ক', 'Team Sotorko')}
          title={tr(lang, 'কে বানিয়েছে', 'Who built this')}
          id="team-title"
          intro={tr(
            lang,
            'টিম সতর্কের তৈরি একটি বিনামূল্যের হাতিয়ার। এটি কোনো তথ্য সংগ্রহ করে না এবং কোনো প্রতিষ্ঠানের বিরুদ্ধে অভিযোগ করে না।',
            'A free tool built by Team Sotorko. It collects nothing about you and accuses no institution.',
          )}
        />

        <div className="team-row">
          {MEMBERS.map((member) => (
            <div className="member" key={member.name}>
              <span className="avatar" aria-hidden="true">
                {member.initials}
              </span>
              <span>
                <b>{member.name}</b>
                <span>
                  {cse}, {seu}
                </span>
              </span>
            </div>
          ))}
        </div>

        <p className="team-meta">
          {tr(
            lang,
            'টিম সতর্ক · সাউথইস্ট ইউনিভার্সিটি, ঢাকা',
            'Team Sotorko · Southeast University, Dhaka',
          )}
        </p>

        <h3 style={{ marginTop: 28, fontSize: '1rem' }}>
          {tr(lang, 'এসডিজি সংযোগ', 'SDG alignment')}
        </h3>
        <div className="sdg-row">
          <SdgCard
            tag="SDG 1"
            title={tr(lang, 'দারিদ্র্য বিমোচন', 'No Poverty')}
            body={tr(
              lang,
              'লুকানো ফি-সহ ৭ দিনের ঋণ একটি পরিবারকে আরও গভীর ঋণে ফেলে। আসল খরচটি আগে দেখতে পেলে সেই পতন এড়ানো যায়।',
              'A seven-day loan with hidden fees pushes a family deeper into debt. Seeing the real cost first is what prevents that slide.',
            )}
          />
          <SdgCard
            tag="SDG 10"
            title={tr(lang, 'বৈষম্য হ্রাস', 'Reduced Inequalities')}
            body={tr(
              lang,
              'অনানুষ্ঠানিক খাতের শ্রমিক, গ্রামের ব্যবহারকারী ও কম-স্বাক্ষরতার মানুষ সবচেয়ে বেশি লক্ষ্যবস্তু হন — তাই টুলটি বাংলায়, বিনামূল্যে এবং সাধারণ ফোনেও চলে।',
              'Informal workers, rural users and people with limited literacy are targeted most — so the tool is in Bangla, free, and works on ordinary phones.',
            )}
          />
          <SdgCard
            tag="SDG 16"
            title={tr(lang, 'শান্তি, ন্যায়বিচার ও শক্তিশালী প্রতিষ্ঠান', 'Peace, Justice and Strong Institutions')}
            body={tr(
              lang,
              'ব্ল্যাকমেইল ও ফোনবুকে হেনস্তা বিশ্বাস ও গোপনীয়তার অপব্যবহার। আগাম সতর্কতা আর স্পষ্ট অভিযোগের ধাপ বিচারের পথ সহজ করে।',
              'Blackmail and phonebook harassment abuse trust and privacy. Early warning and clear reporting steps make the path to justice shorter.',
            )}
          />
        </div>
      </div>
    </section>
  )
}
