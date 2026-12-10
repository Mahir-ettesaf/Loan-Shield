import { useEffect, useRef, useState } from 'preact/hooks'
import { tr, useLang } from '../i18n'
import {
  ACCEPTED_TYPES,
  disposeOcr,
  OcrError,
  readScreenshot,
  validateImage,
  type OcrProgress,
} from '../ocr/reader'
import { AlertTriangleIcon, CheckIcon, ImageIcon, LockIcon } from './ui'

type Status = 'empty' | 'reading' | 'done' | 'error'

const ERROR_TEXT: Record<string, Record<'bn' | 'en', string>> = {
  unsupported: {
    bn: 'এই ফাইলটি পড়া যায় না। PNG, JPEG বা WebP ছবি বেছে নিন।',
    en: 'This file cannot be read. Choose a PNG, JPEG or WebP image.',
  },
  tooLarge: {
    bn: 'ছবিটি ৮ MB-এর চেয়ে বড়। ছোট করে বা ক্রপ করে আবার চেষ্টা করুন।',
    en: 'The image is larger than 8 MB. Resize or crop it and try again.',
  },
  empty: {
    bn: 'ফাইলটি খালি। আরেকটি স্ক্রিনশট বেছে নিন।',
    en: 'That file is empty. Choose another screenshot.',
  },
  failed: {
    bn: 'ছবির লেখা পড়া যায়নি। পরিষ্কার বা কাছ থেকে তোলা স্ক্রিনশট দিয়ে আবার চেষ্টা করুন, অথবা লেখাটি হাতে লিখুন।',
    en: 'The text could not be read. Try a sharper or closer screenshot, or type the message instead.',
  },
}

export function ScreenshotReader({
  resetKey,
  onUseText,
  onFallback,
}: {
  resetKey: number
  onUseText: (text: string) => void
  onFallback: () => void
}) {
  const lang = useLang()
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('empty')
  const [progress, setProgress] = useState<OcrProgress>({ stage: 'loading', progress: 0 })
  const [text, setText] = useState('')
  const [confidence, setConfidence] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [confirmed, setConfirmed] = useState(false)
  const runRef = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const urlRef = useRef<string | null>(null)

  const revoke = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current)
      urlRef.current = null
    }
  }

  const reset = () => {
    runRef.current += 1
    revoke()
    setUrl(null)
    setFile(null)
    setText('')
    setConfidence(null)
    setError(null)
    setStatus('empty')
    setZoom(1)
    setConfirmed(false)
  }

  // Clear everything (and any running read) when the checker is reset.
  useEffect(() => {
    if (resetKey === 0) return
    reset()
    void disposeOcr()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey])

  useEffect(() => () => revoke(), [])

  const startRead = async (target: File) => {
    const run = runRef.current + 1
    runRef.current = run
    setStatus('reading')
    setError(null)
    setConfirmed(false)
    setProgress({ stage: 'loading', progress: 0 })
    try {
      const result = await readScreenshot(target, (next) => {
        if (runRef.current === run) setProgress(next)
      })
      if (runRef.current !== run) return // replaced or reset while reading
      setText(result.text)
      setConfidence(result.confidence)
      setStatus('done')
    } catch (caught) {
      if (runRef.current !== run) return
      const kind = caught instanceof OcrError ? caught.kind : 'failed'
      setError(ERROR_TEXT[kind]?.[lang] ?? ERROR_TEXT.failed[lang])
      setStatus('error')
    }
  }

  const accept = (next: File | null) => {
    if (!next) return
    try {
      validateImage(next)
    } catch (caught) {
      const kind = caught instanceof OcrError ? caught.kind : 'failed'
      setFile(next)
      revoke()
      setUrl(null)
      setError(ERROR_TEXT[kind]?.[lang] ?? ERROR_TEXT.failed[lang])
      setStatus('error')
      return
    }
    revoke()
    const objectUrl = URL.createObjectURL(next)
    urlRef.current = objectUrl
    setFile(next)
    setUrl(objectUrl)
    setZoom(1)
    void startRead(next)
  }

  const useText = () => {
    const clean = text.trim()
    if (clean === '') return
    setConfirmed(true)
    onUseText(clean)
  }

  const stageText =
    progress.stage === 'loading'
      ? tr(lang, 'রিডার প্রস্তুত হচ্ছে…', 'Getting the reader ready…')
      : tr(lang, 'লেখা পড়া হচ্ছে…', 'Reading the text…')

  return (
    <div className="shot-shell">
      {!file ? (
        <label className="shot-drop">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(',')}
            className="sr-only"
            onChange={(event) => {
              accept(event.currentTarget.files?.[0] ?? null)
              event.currentTarget.value = ''
            }}
          />
          <span className="shot-drop__icon" aria-hidden="true">
            <ImageIcon size={22} />
          </span>
          <span className="shot-drop__title">{tr(lang, 'স্ক্রিনশট বেছে নিন', 'Choose a screenshot')}</span>
          <span className="shot-drop__hint">
            {tr(lang, 'PNG, JPEG বা WebP · সর্বোচ্চ ৮ MB', 'PNG, JPEG or WebP · up to 8 MB')}
          </span>
          <span className="btn btn--primary btn--sm shot-drop__cta">
            {tr(lang, 'ফাইল বাছুন', 'Pick a file')}
          </span>
        </label>
      ) : (
        <div className="shot-work">
          <div className="shot-preview">
            <div className="shot-preview__bar">
              <span className="shot-preview__name" title={file.name}>
                {file.name}
              </span>
              <span className="shot-zoom" role="group" aria-label={tr(lang, 'জুম', 'Zoom')}>
                <button
                  type="button"
                  onClick={() => setZoom((value) => Math.max(0.6, Math.round((value - 0.2) * 10) / 10))}
                  aria-label={tr(lang, 'ছোট করুন', 'Zoom out')}
                >
                  −
                </button>
                <b>{Math.round(zoom * 100)}%</b>
                <button
                  type="button"
                  onClick={() => setZoom((value) => Math.min(2.4, Math.round((value + 0.2) * 10) / 10))}
                  aria-label={tr(lang, 'বড় করুন', 'Zoom in')}
                >
                  +
                </button>
              </span>
            </div>
            <div className="shot-canvas">
              {url ? (
                <img src={url} alt={tr(lang, 'আপলোড করা স্ক্রিনশট', 'Uploaded screenshot')} style={{ transform: `scale(${zoom})` }} />
              ) : (
                <div className="shot-canvas__bad">
                  <AlertTriangleIcon size={18} />
                  {tr(lang, 'এই ফাইলটি দেখানো যায় না', 'This file cannot be shown')}
                </div>
              )}
            </div>
            <div className="shot-actions">
              <button type="button" className="btn btn--quiet btn--sm" onClick={() => inputRef.current?.click()}>
                {tr(lang, 'অন্য ছবি', 'Replace')}
              </button>
              {status === 'reading' ? (
                <button type="button" className="btn btn--quiet btn--sm" onClick={() => {
                  runRef.current += 1
                  setStatus('empty')
                  reset()
                }}>
                  {tr(lang, 'বাতিল', 'Cancel')}
                </button>
              ) : (
                <button type="button" className="btn btn--quiet btn--sm" onClick={() => file && void startRead(file)}>
                  {tr(lang, 'আবার পড়ুন', 'Read again')}
                </button>
              )}
              <button type="button" className="btn btn--quiet btn--sm" onClick={reset}>
                {tr(lang, 'ছবি মুছুন', 'Remove')}
              </button>
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_TYPES.join(',')}
                className="sr-only"
                onChange={(event) => {
                  accept(event.currentTarget.files?.[0] ?? null)
                  event.currentTarget.value = ''
                }}
              />
            </div>
          </div>

          <div className="shot-text">
            {status === 'reading' ? (
              <div className="shot-progress" aria-live="polite">
                <p className="shot-progress__label">{stageText}</p>
                <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress.progress * 100)}>
                  <span style={{ width: `${Math.round(progress.progress * 100)}%` }} />
                </div>
                <p className="shot-progress__hint">
                  {tr(
                    lang,
                    'সবকিছু আপনার ব্রাউজারে হচ্ছে — ছবি কোথাও পাঠানো হচ্ছে না।',
                    'All of this runs in your browser — the image is not sent anywhere.',
                  )}
                </p>
              </div>
            ) : null}

            {status === 'error' && error ? (
              <div className="shot-error" role="alert">
                <AlertTriangleIcon size={17} />
                <div>
                  <p>{error}</p>
                  <div className="shot-error__actions">
                    <button type="button" className="btn btn--quiet btn--sm" onClick={() => file && void startRead(file)}>
                      {tr(lang, 'আবার চেষ্টা করুন', 'Try again')}
                    </button>
                    <button type="button" className="btn btn--quiet btn--sm" onClick={onFallback}>
                      {tr(lang, 'লেখাটি হাতে লিখব', 'Type it instead')}
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {status === 'done' ? (
              <>
                <label className="shot-text__field">
                  <span className="shot-text__label">
                    {tr(lang, 'ছবি থেকে পড়া লেখা — মিলিয়ে দেখুন', 'Text read from the image — check it')}
                  </span>
                  <span className="shot-text__hint">
                    {tr(
                      lang,
                      'যা ভুল পড়া হয়েছে সেটি এখানেই ঠিক করে নিন। এই লেখাটিই ঝুঁকি যাচাইয়ে যাবে।',
                      'Correct anything that was misread. This text is what the risk check will use.',
                    )}
                  </span>
                  <textarea
                    className="paste-area shot-text__area"
                    value={text}
                    onInput={(event) => {
                      setText(event.currentTarget.value)
                      setConfirmed(false)
                    }}
                    rows={7}
                    lang={lang === 'bn' ? 'bn' : 'en'}
                  />
                </label>

                {confidence !== null ? (
                  <p className={`shot-confidence${confidence < 70 ? ' shot-confidence--low' : ''}`}>
                    {confidence < 70
                      ? tr(
                          lang,
                          `পড়ার নিশ্চয়তা প্রায় ${confidence}% — অঙ্কগুলো বিশেষভাবে মিলিয়ে নিন।`,
                          `Reading confidence is about ${confidence}% — check the figures carefully.`,
                        )
                      : tr(
                          lang,
                          `পড়ার নিশ্চয়তা প্রায় ${confidence}%। তবুও অঙ্কগুলো একবার দেখে নিন।`,
                          `Reading confidence is about ${confidence}%. Still, glance over the figures.`,
                        )}
                  </p>
                ) : null}

                <div className="shot-text__actions">
                  <button type="button" className="btn btn--primary btn--sm" onClick={useText} disabled={text.trim() === ''}>
                    {tr(lang, 'এই লেখা দিয়ে যাচাই করুন', 'Check this text')}
                  </button>
                  {confirmed ? (
                    <span className="shot-confirm">
                      <CheckIcon size={14} />
                      {tr(lang, 'ফলাফল নিচে দেখানো হচ্ছে', 'The result is shown below')}
                    </span>
                  ) : null}
                </div>

                <p className="shot-caveat">
                  <LockIcon size={14} />
                  {tr(
                    lang,
                    'ছবি পড়ার অর্থ শুধু দেখা যাওয়া লেখাটুকু পড়া — ঋণদাতা কে, তা এটি যাচাই করে না। প্রতিষ্ঠানের নাম ও অনুমোদন আলাদাভাবে মিলিয়ে নিন।',
                    'Reading a screenshot only covers the visible text — it does not verify who the lender is. Check the institution’s name and licence separately.',
                  )}
                </p>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
