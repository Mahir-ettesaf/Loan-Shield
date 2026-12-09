import type { JSX } from 'preact'
import {
  PERMISSIONS,
  permissionDefinition,
  type PermissionAnswer,
  type PermissionId,
  type PermissionReview,
} from '../domain/permissions'
import { tr, useLang } from '../i18n'
import {
  CallIcon,
  CameraIcon,
  ImageIcon,
  LevelBadge,
  MessageIcon,
  MicIcon,
  PinIcon,
  StepHead,
  UsersIcon,
} from './ui'

const ICONS: Record<PermissionId, (props: { size?: number }) => JSX.Element> = {
  contacts: UsersIcon,
  sms: MessageIcon,
  photos: ImageIcon,
  callLogs: CallIcon,
  location: PinIcon,
  camera: CameraIcon,
  microphone: MicIcon,
}

const ANSWER_LABEL: Record<PermissionAnswer, Record<'bn' | 'en', string>> = {
  granted: { bn: 'অ্যাপটি চাইছে', en: 'It asks for this' },
  notChecked: { bn: 'দেখিনি', en: "I haven't checked" },
  noneObserved: { bn: 'কিছু চায়নি', en: 'None observed' },
}

export function PermissionChecker({
  answers,
  result,
  onAnswer,
  onFillAll,
  onClear,
}: {
  answers: Partial<Record<PermissionId, PermissionAnswer>>
  result: PermissionReview
  onAnswer: (id: PermissionId, answer: PermissionAnswer) => void
  onFillAll: (answer: PermissionAnswer) => void
  onClear: () => void
}) {
  const lang = useLang()

  return (
    <section className="section section--tint" id="check-permissions" aria-labelledby="check-permissions-title">
      <div className="wrap">
        <StepHead
          step={2}
          optional
          title={tr(lang, 'অ্যাপটি কী কী অনুমতি চাইছে?', 'What does the app ask for?')}
          hint={tr(
            lang,
            'ইনস্টল করার আগে বা পরে দেখা যায়। প্রতিটি অনুমতি কেন গুরুত্বপূর্ণ, তা নিচে লেখা আছে — আপনার উত্তর ব্রাউজারের বাইরে যায় না।',
            'You can see this before or after installing. Each permission explains why it matters — your answers never leave the browser.',
          )}
        />

        <div className="card step-card">
          <div className="row-actions" style={{ marginTop: 0 }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onFillAll('notChecked')}>
              {tr(lang, 'সবগুলো “দেখিনি”', 'Mark all “not checked”')}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onFillAll('noneObserved')}>
              {tr(lang, 'সবগুলো “কিছু চায়নি”', 'Mark all “none observed”')}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onClear}>
              {tr(lang, 'উত্তর মুছুন', 'Clear answers')}
            </button>
          </div>

          <div className="perm-grid">
            {PERMISSIONS.map((permission) => {
              const Icon = ICONS[permission.id]
              const answer = answers[permission.id]
              return (
                <div className="perm" key={permission.id} data-answer={answer ?? 'unset'}>
                  <div className="perm-top">
                    <span className="perm-name">
                      <Icon size={16} />
                      {permission.label[lang]}
                    </span>
                    {answer === 'granted' ? (
                      <span className="level-badge level-badge--high" style={{ padding: '3px 9px', fontSize: '0.7rem' }}>
                        {tr(lang, 'ঝুঁকি', 'risk')}
                      </span>
                    ) : null}
                  </div>

                  <div className="perm-answers" role="group" aria-label={permission.label[lang]}>
                    {(['granted', 'notChecked', 'noneObserved'] as PermissionAnswer[]).map((value) => (
                      <button
                        key={value}
                        type="button"
                        data-value={value}
                        aria-pressed={answer === value}
                        onClick={() => onAnswer(permission.id, value)}
                      >
                        {ANSWER_LABEL[value][lang]}
                      </button>
                    ))}
                  </div>

                  <p className="perm-why">{permission.why[lang]}</p>
                </div>
              )
            })}
          </div>

          <div aria-live="polite" className="result">
            <div className="result-panel">
              <LevelBadge
                level={result.level}
                pending={result.level === null}
                pendingText={
                  result.status === 'unanswered'
                    ? tr(lang, 'কোনো উত্তর দেওয়া হয়নি', 'No answers yet')
                    : tr(lang, 'অনুমতির তালিকা এখনো পুরো দেখা হয়নি', 'Not checked fully yet')
                }
              />
              <p className="result-summary">
                {result.status === 'assessed'
                  ? tr(
                      lang,
                      `যেসব অনুমতি চাওয়া হয়েছে তার মোট ঝুঁকি-স্কোর ${result.granted.length}টি অনুমতিতে ${result.score}। কনটাক্ট, ছবি বা SMS চাওয়া মানে কিস্তি বাকি থাকলে আপনার ব্যক্তিগত জীবন ও পরিচিতদের ওপর চাপ আসতে পারে।`,
                      `The permissions you selected add up to a score of ${result.score} across ${result.granted.length} permissions. Contacts, photos or SMS mean pressure can reach your private life and the people you know if a payment is late.`,
                    )
                  : result.status === 'noneObserved'
                    ? tr(
                        lang,
                        'সব অনুমতি দেখা হয়েছে এবং অ্যাপটি এর কোনোটি চায়নি — এটি একটি ভালো লক্ষণ।',
                        'You checked every permission and the app asks for none of them — that is a good sign.',
                      )
                    : tr(
                        lang,
                        '“দেখিনি” আর “কিছু চায়নি” আলাদা উত্তর। যতক্ষণ না নিজে দেখে নিশ্চিত হচ্ছেন, আমরা এটিকে নিরাপদ ধরছি না।',
                        '“I have not checked” and “none observed” are different answers. Until you have looked, we do not treat it as safe.',
                      )}
              </p>

              {result.granted.length > 0 ? (
                <ul className="signal-list">
                  {result.granted.map((id) => (
                    <li key={id}>
                      <span>
                        <span className="signal-quote">{permissionDefinition(id).label[lang]}</span>
                        {' — '}
                        {permissionDefinition(id).why[lang]}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
