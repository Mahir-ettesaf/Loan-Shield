/**
 * Screenshot text recognition, entirely on this device.
 *
 * Tesseract.js, the wasm core and the `ben`/`eng` models are served from this
 * site (public/ocr). Nothing is uploaded: the worker reads the bitmap in the
 * page and returns text. The library is imported on demand, so the paste flow
 * never pays for it.
 */

export type OcrStage = 'loading' | 'recognising'

export interface OcrProgress {
  stage: OcrStage
  /** 0–1 within the current stage. */
  progress: number
}

export type OcrErrorKind = 'unsupported' | 'tooLarge' | 'empty' | 'failed'

export class OcrError extends Error {
  kind: OcrErrorKind
  constructor(kind: OcrErrorKind, message?: string) {
    super(message ?? kind)
    this.kind = kind
    this.name = 'OcrError'
  }
}

export const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp']
export const MAX_BYTES = 8 * 1024 * 1024
const MAX_EDGE = 2200

const asset = (path: string): string => new URL(path, document.baseURI).href

interface Sink {
  (progress: OcrProgress): void
}

let progressSink: Sink | null = null
let workerPromise: Promise<unknown> | null = null

type AnyWorker = {
  recognize: (image: Blob | string) => Promise<{ data: { text: string; confidence?: number } }>
  terminate: () => Promise<unknown>
}

async function getWorker(): Promise<AnyWorker> {
  if (!workerPromise) {
    workerPromise = (async () => {
      const mod = (await import('tesseract.js')) as unknown as {
        createWorker: (
          langs: string[],
          oem: number,
          options: Record<string, unknown>,
        ) => Promise<AnyWorker>
      }
      return mod.createWorker(['ben', 'eng'], 1, {
        workerPath: asset('ocr/worker.min.js'),
        corePath: asset('ocr/'),
        langPath: asset('ocr/lang'),
        gzip: true,
        cacheMethod: 'readOnly',
        logger: (message: { status?: string; progress?: number }) => {
          if (!progressSink) return
          const status = message.status ?? ''
          if (/recogni/i.test(status)) {
            progressSink({ stage: 'recognising', progress: clamp01(message.progress ?? 0) })
          } else if (/load|initiali|core|lang/i.test(status)) {
            progressSink({ stage: 'loading', progress: clamp01(message.progress ?? 0) })
          }
        },
      })
    })().catch((error) => {
      workerPromise = null
      throw error
    })
  }
  return workerPromise as Promise<AnyWorker>
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(1, Math.max(0, value))
}

export function validateImage(file: File): void {
  if (!ACCEPTED_TYPES.includes(file.type)) throw new OcrError('unsupported')
  if (file.size > MAX_BYTES) throw new OcrError('tooLarge')
  if (file.size === 0) throw new OcrError('empty')
}

/**
 * Prepares the bitmap for the engine: small screenshots are upscaled (the
 * model reads type far better at ~1600 px), large ones are capped, and the
 * result is greyscale with stretched contrast. This is what makes Bangla
 * digits survive a phone screenshot.
 */
async function prepare(blob: Blob): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(blob)
    const longEdge = Math.max(bitmap.width, bitmap.height)
    let scale = 1
    if (longEdge > MAX_EDGE) scale = MAX_EDGE / longEdge
    else if (longEdge < 1500) scale = Math.min(2.4, 1600 / longEdge)

    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) {
      bitmap.close?.()
      return blob
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close?.()

    const image = context.getImageData(0, 0, canvas.width, canvas.height)
    const data = image.data
    let min = 255
    let max = 0
    for (let i = 0; i < data.length; i += 4) {
      const grey = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) | 0
      data[i] = grey
      if (grey < min) min = grey
      if (grey > max) max = grey
    }
    const range = Math.max(1, max - min)
    for (let i = 0; i < data.length; i += 4) {
      const stretched = ((data[i] - min) / range) * 255
      // gentle S-curve: push ink towards black, paper towards white
      const curved = stretched < 128 ? stretched * 0.82 : 255 - (255 - stretched) * 0.82
      data[i] = data[i + 1] = data[i + 2] = Math.max(0, Math.min(255, curved))
      data[i + 3] = 255
    }
    context.putImageData(image, 0, 0)

    const prepared = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((result) => resolve(result), 'image/png'),
    )
    return prepared ?? blob
  } catch {
    return blob
  }
}

export interface OcrResult {
  text: string
  /** 0–100 as reported by the engine. */
  confidence: number
}

/** Reads one screenshot. The caller decides whether the result is still wanted. */
export async function readScreenshot(blob: Blob, onProgress?: Sink): Promise<OcrResult> {
  const prepared = await prepare(blob)
  progressSink = onProgress ?? null
  try {
    const worker = await getWorker()
    const { data } = await worker.recognize(prepared)
    const text = (data.text ?? '').trim()
    if (text === '') throw new OcrError('failed', 'empty')
    return { text, confidence: Math.round(clamp01((data.confidence ?? 0) / 100) * 100) }
  } catch (error) {
    if (error instanceof OcrError) throw error
    throw new OcrError('failed', error instanceof Error ? error.message : undefined)
  } finally {
    progressSink = null
  }
}

/** Stops the worker (used on reset so no engine stays alive in the tab). */
export async function disposeOcr(): Promise<void> {
  const pending = workerPromise
  workerPromise = null
  progressSink = null
  if (!pending) return
  try {
    const worker = (await pending) as AnyWorker
    await worker.terminate()
  } catch {
    /* the worker never started — nothing to release */
  }
}
