import { useCallback, useEffect, useMemo, useState } from 'preact/hooks'
import { analyzeMessage } from './domain/analyzeMessage'
import {
  EMPTY_LOAN_COST_INPUT,
  reviewLoanCost,
  type LoanCostInput,
  type LoanField,
} from './domain/loanCost'
import type { ChannelId, SignalId } from './domain/messageRules'
import { extractTerms } from './domain/offerTerms'
import { addToComparison as addOffer, snapshotFrom, type OfferSnapshot } from './domain/offerSnapshot'
import { checkDraft, draftFromTerms, type TermsDraft } from './domain/termsDraft'
import { reviewPermissions, type PermissionAnswer, type PermissionId } from './domain/permissions'
import { buildVerdict } from './domain/verdict'
import { COST_EXAMPLE, MESSAGE_EXAMPLE, MESSAGE_EXAMPLE_CHANNEL } from './content/demo'
import { HTML_LANG, LangContext, tr, type Lang } from './i18n'
import { SiteHeader } from './components/SiteHeader'
import { Hero } from './components/Hero'
import { MessageChecker, type InputMode } from './components/MessageChecker'
import { PermissionChecker } from './components/PermissionChecker'
import { CostCalculator } from './components/CostCalculator'
import { CompareOffers } from './components/CompareOffers'
import { VerdictCard } from './components/VerdictCard'
import { HowItWorks } from './components/HowItWorks'
import { HelpSection } from './components/HelpSection'
import { PrivacySection } from './components/PrivacySection'
import { SiteFooter } from './components/SiteFooter'

export default function App() {
  const [lang, setLang] = useState<Lang>('bn')
  const [text, setText] = useState('')
  const [channel, setChannel] = useState<ChannelId | null>(null)
  const [checklist, setChecklist] = useState<SignalId[]>([])
  const [answers, setAnswers] = useState<Partial<Record<PermissionId, PermissionAnswer>>>({})
  const [costInput, setCostInput] = useState<LoanCostInput>(EMPTY_LOAN_COST_INPUT)
  // The two examples are tracked separately: they are different scenarios.
  const [messageExample, setMessageExample] = useState(false)
  const [costExample, setCostExample] = useState(false)

  // New: the input route, the screenshot reader's reset counter and the
  // reviewed terms that link the message to the calculator.
  const [inputMode, setInputMode] = useState<InputMode>('paste')
  const [shotResetKey, setShotResetKey] = useState(0)
  const [draft, setDraft] = useState<TermsDraft | null>(null)
  const [termsConfirmed, setTermsConfirmed] = useState(false)
  const [comparison, setComparison] = useState<OfferSnapshot[]>([])
  const [lastAddedId, setLastAddedId] = useState<string | null>(null)
  const [offerSeq, setOfferSeq] = useState(0)

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang]
  }, [lang])

  // Keep the fictional message in the language on screen while it is untouched.
  useEffect(() => {
    if (messageExample) setText(MESSAGE_EXAMPLE[lang])
  }, [lang, messageExample])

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

  /** Same extraction for pasted text and confirmed screenshot text. */
  const terms = useMemo(() => (text.trim() === '' ? null : extractTerms(text)), [text])

  // A new message resets the review to that message's own suggestions; edits
  // made to the draft itself never re-trigger this.
  useEffect(() => {
    setDraft(terms ? draftFromTerms(terms) : null)
    setTermsConfirmed(false)
  }, [terms])

  /**
   * Brings the checker into view only when it is still off screen. Once the
   * checker is already on screen, clearing or loading an example leaves the
   * page exactly where it is — nothing scrolls and nothing takes focus.
   */
  const scrollToCheck = useCallback(() => {
    const section = document.getElementById('check-message')
    if (!section) return
    const { top } = section.getBoundingClientRect()
    if (top >= -80 && top <= window.innerHeight * 0.45) return
    section.scrollIntoView({ block: 'start' })
  }, [])

  /** Fills the fictional message and the cost scenario — each clearly labelled. */
  const loadExample = useCallback(() => {
    setText(MESSAGE_EXAMPLE[lang])
    setChannel(MESSAGE_EXAMPLE_CHANNEL)
    setCostInput(COST_EXAMPLE)
    setMessageExample(true)
    setCostExample(true)
    setInputMode('paste')
    scrollToCheck()
  }, [lang, scrollToCheck])

  const fillCostExample = useCallback(() => {
    setCostInput(COST_EXAMPLE)
    setCostExample(true)
  }, [])

  const clearAll = useCallback(() => {
    setText('')
    setChannel(null)
    setChecklist([])
    setAnswers({})
    setCostInput(EMPTY_LOAN_COST_INPUT)
    setMessageExample(false)
    setCostExample(false)
    setDraft(null)
    setTermsConfirmed(false)
    setShotResetKey((value) => value + 1)
    setLastAddedId(null)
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
    setCostExample(false)
    setCostInput((current) => ({ ...current, [field]: value }))
  }, [])

  const setFeeToggle = useCallback((value: boolean) => {
    setCostExample(false)
    setCostInput((current) => ({ ...current, feeDeductedFromPromised: value }))
  }, [])

  const patchDraft = useCallback((patch: Partial<TermsDraft>) => {
    setDraft((current) => (current ? { ...current, ...patch } : current))
    setTermsConfirmed(false)
    setLastAddedId(null)
  }, [])

  /** The one action that hands the reviewed terms to the existing calculator. */
  const confirmTerms = useCallback(() => {
    if (!draft) return
    const check = checkDraft(draft)
    if (!check.input) return
    setCostInput(check.input)
    setCostExample(false)
    setTermsConfirmed(true)
  }, [draft])

  const addCurrentOffer = useCallback(() => {
    if (!draft) return
    const check = checkDraft(draft)
    const draftCost = check.input ? reviewLoanCost(check.input) : null
    const id = `offer-${offerSeq + 1}`
    const snapshot = snapshotFrom(id, 'A', draft, draftCost)
    setComparison((current) => addOffer(current, snapshot))
    setOfferSeq((value) => value + 1)
    setLastAddedId(id)
  }, [draft, offerSeq])

  const comparisonAdded = lastAddedId !== null && comparison.some((offer) => offer.id === lastAddedId)

  return (
    <LangContext.Provider value={lang}>
      <a href="#check-message" className="sr-only">
        {tr(lang, 'মূল যাচাইয়ে যান', 'Skip to the checker')}
      </a>

      <SiteHeader lang={lang} onLang={setLang} />

      <main>
        <Hero onTryExample={loadExample} />

        <MessageChecker
          text={text}
          channel={channel}
          checklist={checklist}
          result={analysis}
          messageExample={messageExample}
          inputMode={inputMode}
          terms={terms}
          draft={draft}
          cost={termsConfirmed ? cost : null}
          termsConfirmed={termsConfirmed}
          comparisonAdded={comparisonAdded}
          comparisonFull={comparison.length >= 2}
          shotResetKey={shotResetKey}
          onMode={setInputMode}
          onText={(value) => {
            setText(value)
            setMessageExample(false)
          }}
          onChannel={setChannel}
          onChecklist={toggleChecklist}
          onTryExample={loadExample}
          onClear={clearAll}
          onDraft={patchDraft}
          onConfirmTerms={confirmTerms}
          onAddToComparison={addCurrentOffer}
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
          exampleLoaded={costExample}
          onChange={setCostField}
          onFeeToggle={setFeeToggle}
          onTryExample={fillCostExample}
        />

        <CompareOffers
          offers={comparison}
          onRemove={(id) => {
            setComparison((current) => current.filter((offer) => offer.id !== id))
            setLastAddedId(null)
          }}
          onReset={() => {
            setComparison([])
            setLastAddedId(null)
          }}
          onGoToChecker={scrollToCheck}
        />

        <VerdictCard verdict={verdict} message={analysis} permissions={permissions} cost={cost} />

        <HowItWorks />
        <HelpSection />
        <PrivacySection />
      </main>

      <SiteFooter />
    </LangContext.Provider>
  )
}
