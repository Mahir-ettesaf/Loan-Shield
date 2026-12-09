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
  AlertTriangleIcon,
  CallIcon,
  CameraIcon,
  CheckIcon,
  ImageIcon,
  InfoIcon,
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

const ANSWER: Record<
  PermissionAnswer,
  { label: Record<'bn' | 'en', string>; short: string; Icon: (p: { size?: number }) => JSX.Element }
> = {
  granted: {
    label: { bn: 'চাইছে', en: 'Requested' },
    short: '!',
    Icon: AlertTriangleIcon,
  },
  notChecked: {
    label: { bn: 'জানি না', en: 'Unknown' },
    short: '?',
    Icon: InfoIcon,
  },
  noneObserved: {
    label: { bn: 'চায়নি', en: 'Not requested' },
    short: '✓',
    Icon: CheckIcon,
  },
}

const ANSWER_ORDER: PermissionAnswer[] = ['granted', 'notChecked', 'noneObserved']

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
    <section className="section section--perm" id="check-permissions" aria-labelledby="check-permissions-title">
      <div className="wrap">
        <StepHead
          step={2}
          optional
          title={tr(lang, 'অ্যাপটি কী কী অনুমতি চাইছে?', 'What does the app ask for?')}
          hint={tr(
            lang,
            'প্রতিটি অনুমতি কেন গুরুত্বপূর্ণ তা নিচে লেখা আছে। আপনার উত্তর ব্রাউজারের বাইরে যায় না।',
            'Each permission explains why it matters. Your answers never leave the browser.',
          )}
        />

        <div className="card">
          <div className="quick-actions">
            <button type="button" className="btn btn--quiet btn--sm" onClick={() => onFillAll('notChecked')}>
              {tr(lang, 'সবগুলো “জানি না”', 'All “unknown”')}
            </button>
            <button type="button" className="btn btn--quiet btn--sm" onClick={() => onFillAll('noneObserved')}>
              {tr(lang, 'সবগুলো “চায়নি”', 'All “not requested”')}
            </button>
            <button type="button" className="btn btn--quiet btn--sm" onClick={onClear}>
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
                      <Icon size={17} />
                      {permission.label[lang]}
                    </span>
                    {answer === 'granted' ? (
                      <span className="perm-flag">{tr(lang, 'ঝুঁকি', 'risk')}</span>
                    ) : null}
                  </div>

                  <div className="perm-answers" role="group" aria-label={permission.label[lang]}>
                    {ANSWER_ORDER.map((value) => {
                      const meta = ANSWER[value]
                      const active = answer === value
                      return (
                        <button
                          key={value}
                          type="button"
                          data-value={value}
                          aria-pressed={active}
                          onClick={() => onAnswer(permission.id, value)}
                        >
                          {active ? <meta.Icon size={13} /> : null}
                          {meta.label[lang]}
                        </button>
                      )
                    })}
                  </div>

                  <p className="perm-why">{permission.why[lang]}</p>
                </div>
              )
            })}
          </div>

          <div aria-live="polite" className="inline-result">
            <LevelBadge
              level={result.level}
              pending={result.level === null}
              pendingText={
                result.status === 'unanswered'
                  ? tr(lang, 'কোনো উত্তর দেওয়া হয়নি', 'No answers yet')
                  : tr(lang, 'তালিকা এখনো পুরো দেখা হয়নি', 'Not checked fully yet')
              }
            />
            <p>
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
                      '“জানি না” আর “চায়নি” আলাদা উত্তর। যতক্ষণ না নিজে দেখে নিশ্চিত হচ্ছেন, আমরা এটিকে নিরাপদ ধরছি না।',
                      '“Unknown” and “not requested” are different answers. Until you have looked, we do not treat it as safe.',
                    )}
            </p>

            {result.granted.length > 0 ? (
              <ul className="signal-list">
                {result.granted.map((id) => (
                  <li key={id}>
                    <span>
                      <strong>{permissionDefinition(id).label[lang]}</strong>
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
    </section>
  )
}
