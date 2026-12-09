import { useCallback, useEffect, useMemo, useState } from 'react'
import { analyzeMessage } from './domain/analyzeMessage'
import { EMPTY_LOAN_COST_INPUT, reviewLoanCost, type LoanCostInput, type LoanField } from './domain/loanCost'
import type { ChannelId, SignalId } from './domain/messageRules'
import {
  reviewPermissions,
  type PermissionAnswer,
  type PermissionId,
} from './domain/permissions'
import { buildVerdict } from './domain/verdict'
import { DEMO_CHANNEL, DEMO_COST, DEMO_MESSAGE, DEMO_PERMISSIONS } from './content/demo'
import { HTML_LANG, LangContext, tr, type Lang } from './i18n'
import { SiteHeader } from './components/SiteHeader'
import { Hero } from './components/Hero'
import { MessageChecker } from './components/MessageChecker'
import { PermissionChecker } from './components/PermissionChecker'
import { CostCalculator } from './components/CostCalculator'
import { VerdictCard } from './components/VerdictCard'
import { HowItWorks } from './components/HowItWorks'
import { HelpSection } from './components/HelpSection'
import { PrivacySection } from './components/PrivacySection'
import { Roadmap } from './components/Roadmap'
import { TeamSection } from './components/TeamSection'
import { SiteFooter } from './components/SiteFooter'
import { SparkIcon } from './components/ui'

export default function App() {
  const [lang, setLang] = useState<Lang>('bn')
  const [text, setText] = useState('')
  const [channel, setChannel] = useState<ChannelId | null>(null)
  const [checklist, setChecklist] = useState<SignalId[]>([])
  const [answers, setAnswers] = useState<Partial<Record<PermissionId, PermissionAnswer>>>({})
  const [costInput, setCostInput] = useState<LoanCostInput>(EMPTY_LOAN_COST_INPUT)
  const [demoLoaded, setDemoLoaded] = useState(false)

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang]
  }, [lang])

  const analysis = useMemo(
    () => analyzeMessage({ text, channel, checklist, lang }),
    [text, channel, checklist, lang],
  )
  const permissions = useMemo(() => reviewPermissions(answers), [answers])
  const cost = useMemo(() => reviewLoanCost(costInput), [costInput])
  const verdict = useMemo(
    () => buildVerdict({ message: analysis, permissions, cost }),
    [analysis, permissions, cost],
  )

  const scrollToCheck = useCallback(() => {
    document.getElementById('check-message')?.scrollIntoView({ block: 'start' })
  }, [])

  /** Fills the fictional message, the ৳5,000 scenario and the demo permissions. */
  const loadExample = useCallback(() => {
    setText(DEMO_MESSAGE[lang])
    setChannel(DEMO_CHANNEL)
    setChecklist([])
    setAnswers(DEMO_PERMISSIONS)
    setCostInput(DEMO_COST)
    setDemoLoaded(true)
    scrollToCheck()
  }, [lang, scrollToCheck])

  const fillCostExample = useCallback(() => {
    setCostInput(DEMO_COST)
  }, [])

  const clearAll = useCallback(() => {
    setText('')
    setChannel(null)
    setChecklist([])
    setAnswers({})
    setCostInput(EMPTY_LOAN_COST_INPUT)
    setDemoLoaded(false)
    scrollToCheck()
  }, [scrollToCheck])

  const toggleChecklist = useCallback((id: SignalId) => {
    setChecklist((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }, [])

  const setAnswer = useCallback((id: PermissionId, answer: PermissionAnswer) => {
    setAnswers((current) => ({ ...current, [id]: answer }))
  }, [])

  const fillAllPermissions = useCallback((answer: PermissionAnswer) => {
    setAnswers({
      contacts: answer,
      sms: answer,
      photos: answer,
      callLogs: answer,
      location: answer,
      camera: answer,
      microphone: answer,
    })
  }, [])

  const setCostField = useCallback((field: LoanField, value: string) => {
    setCostInput((current) => ({ ...current, [field]: value }))
  }, [])

  return (
    <LangContext.Provider value={lang}>
      <a href="#check-message" className="sr-only">
        {tr(lang, 'মূল যাচাইয়ে যান', 'Skip to the checker')}
      </a>

      <SiteHeader lang={lang} onLang={setLang} />

      <main>
        <Hero onTryExample={loadExample} />

        {demoLoaded ? (
          <div className="wrap">
            <p className="privacy-note" role="status">
              <SparkIcon size={15} />
              <span>
                {tr(
                  lang,
                  'নমুনা তথ্য বসানো হয়েছে — বার্তাটি কাল্পনিক এবং ঋণের অঙ্কগুলো ৳৫,০০০ উদাহরণ থেকে নেওয়া। নিজের তথ্য দিয়ে বদলে দেখতে পারেন।',
                  'Example data is filled in — the message is fictional and the numbers come from the ৳5,000 scenario. Replace them with your own to compare.',
                )}
              </span>
            </p>
          </div>
        ) : null}

        <MessageChecker
          text={text}
          channel={channel}
          checklist={checklist}
          result={analysis}
          onText={(value) => {
            setText(value)
            setDemoLoaded(false)
          }}
          onChannel={setChannel}
          onChecklist={toggleChecklist}
          onTryExample={loadExample}
          onClear={clearAll}
        />

        <PermissionChecker
          answers={answers}
          result={permissions}
          onAnswer={setAnswer}
          onFillAll={fillAllPermissions}
          onClear={() => setAnswers({})}
        />

        <CostCalculator
          input={costInput}
          result={cost}
          onChange={setCostField}
          onFeeToggle={(value) => setCostInput((current) => ({ ...current, feeDeductedFromPromised: value }))}
          onTryExample={fillCostExample}
        />

        <VerdictCard verdict={verdict} message={analysis} permissions={permissions} cost={cost} />

        <HowItWorks />
        <HelpSection />
        <PrivacySection />
        <Roadmap />
        <TeamSection />
      </main>

      <SiteFooter />
    </LangContext.Provider>
  )
}
