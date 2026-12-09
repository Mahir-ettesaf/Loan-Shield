import { describe, expect, it } from 'vitest'
import { analyzeMessage, isNegated } from './analyzeMessage'
import { CHANNEL_IDS, SIGNAL_RULES } from './messageRules'

const ids = (text: string, channel: Parameters<typeof analyzeMessage>[0]['channel'] = null) =>
  analyzeMessage({ text, channel, lang: 'bn' }).findings.map((finding) => finding.id)

describe('Bangla message signals', () => {
  it('flags a demand to pay within minutes as both upfront payment and time pressure', () => {
    const result = analyzeMessage({ text: '১০ মিনিটের মধ্যে ৫০০ টাকা পাঠান', lang: 'bn' })

    expect(result.findings.map((f) => f.id)).toContain('upfrontPayment')
    expect(result.findings.map((f) => f.id)).toContain('urgency')
    expect(result.level).toBe('high')
  })

  it('explains the pressure to pay quickly and tells the user to verify the lender', () => {
    const result = analyzeMessage({ text: '১০ মিনিটের মধ্যে ৫০০ টাকা পাঠান', lang: 'bn' })

    expect(result.summary).toContain('টাকা পাঠান')
    expect(result.summary).toContain('১০ মিনিটের মধ্যে')
    expect(result.summary).toContain('যাচাই')
  })

  it('detects an OTP or PIN request', () => {
    expect(ids('আপনার OTP দিন, তারপর কিস্তি চালু হবে')).toContain('credentialRequest')
    expect(ids('বিকাশ পিন কোড দেন')).toContain('credentialRequest')
  })

  it('detects hidden-term promises', () => {
    const found = ids('কোনো ডকুমেন্ট লাগবে না, ১০০% গ্যারান্টি অনুমোদন')
    expect(found).toContain('instantApproval')
  })

  it('accepts Bangla digits and keeps matched phrases for highlighting', () => {
    const text = 'মাত্র ১০ মিনিটের মধ্যে টাকা পাঠান'
    const result = analyzeMessage({ text, lang: 'bn' })

    for (const match of result.findings.flatMap((finding) => finding.matches)) {
      expect(text.slice(match.start, match.end)).toBe(match.phrase)
    }
    expect(result.highlights.length).toBeGreaterThan(0)
    for (const range of result.highlights) {
      expect(range.start).toBeLessThan(range.end)
      expect(range.end).toBeLessThanOrEqual(text.length)
    }
  })
})

describe('English message signals', () => {
  const text =
    'Guaranteed approval with no documents! Send 500 taka processing fee within 10 minutes to activate. https://fast-loan.example/apply'

  it('detects upfront fee, guaranteed approval, urgency and a link', () => {
    const found = ids(text)
    expect(found).toEqual(
      expect.arrayContaining(['upfrontPayment', 'instantApproval', 'urgency', 'link']),
    )
  })

  it('reaches the high bracket', () => {
    expect(analyzeMessage({ text, channel: 'sms', lang: 'en' }).level).toBe('high')
  })

  it('writes an English summary when asked in English', () => {
    const result = analyzeMessage({ text, lang: 'en' })
    expect(result.summary).toMatch(/separate payment before the loan is released/i)
    // Specific explanation followed by a verification step, not a blanket claim.
    expect(result.summary).toMatch(/verify the lender/i)
    expect(result.summary).toMatch(/in writing/i)
  })

  it('names the separate payment and asks for written confirmation in Bangla too', () => {
    const result = analyzeMessage({
      text: 'লোন ছাড়ার আগে ৭৫০ টাকা ফি আগে বিকাশে পাঠান, ১০ মিনিটের মধ্যে।',
      lang: 'bn',
    })

    expect(result.summary).toContain('আলাদা করে টাকা পাঠাতে')
    expect(result.summary).toContain('লিখিতভাবে')
    // The old blanket claim about licensed lenders must be gone.
    expect(result.summary).not.toContain('বৈধ ঋণদাতা অনুমোদিত ঋণের টাকা থেকে ফি কেটে নেয়')
  })
})

describe('Roman-Bangla (Banglish) signals', () => {
  it('matches mixed spelling from real ad copy', () => {
    const found = ids('kono document chara instant loan, age fee din bKash e')
    expect(found).toContain('instantApproval')
    expect(found).toContain('upfrontPayment')
  })
})

describe('links never establish risk on their own', () => {
  it('keeps a bare link out of the high bracket and never claims it is safe', () => {
    const result = analyzeMessage({ text: 'https://example-loan.test/apply', lang: 'bn' })

    expect(result.findings.map((f) => f.id)).toEqual(['link'])
    expect(result.level).not.toBe('high')
    expect(result.insufficientInfo).toBe(true)
    expect(result.level).toBe('caution')
  })

  it('does not open or resolve the link (analysis is text only)', () => {
    const result = analyzeMessage({ text: 'visit https://evil.example/x.apk now', lang: 'en' })
    expect(result.findings.find((f) => f.id === 'link')?.matches[0].phrase).toContain(
      'https://evil.example/x.apk',
    )
  })
})

describe('missing information is respected', () => {
  it('refuses to report lower risk for a very short message', () => {
    const result = analyzeMessage({ text: 'লোন', lang: 'bn' })
    expect(result.insufficientInfo).toBe(true)
    expect(result.level).toBe('caution')
  })

  it('reports lower risk only for a substantial, clean message', () => {
    const result = analyzeMessage({
      text: 'পুরনো গ্রাহকদের জন্য আমাদের নতুন ঋণ সেবা চালু হয়েছে। বিস্তারিত জানতে নিকটস্থ শাখায় যোগাযোগ করুন।',
      channel: 'sms',
      lang: 'bn',
    })
    expect(result.findings).toHaveLength(0)
    expect(result.level).toBe('lower')
  })

  it('returns no level when nothing was entered', () => {
    const result = analyzeMessage({ text: '   ', lang: 'bn' })
    expect(result.hasInput).toBe(false)
    expect(result.level).toBeNull()
    expect(result.summary).toBe('')
  })
})

describe('manual checklist', () => {
  it('produces a result from ticks alone', () => {
    const result = analyzeMessage({
      text: '',
      checklist: ['upfrontPayment', 'credentialRequest'],
      lang: 'bn',
    })

    expect(result.hasInput).toBe(true)
    expect(result.level).toBe('high')
    expect(result.findings).toHaveLength(2)
    expect(result.summary.length).toBeGreaterThan(0)
  })
})

describe('negation: the same words can also be a reassurance', () => {
  it('does not count “কোনো গ্যারান্টি নেই” as a guarantee', () => {
    const result = analyzeMessage({
      text: 'আমাদের কোনো গ্যারান্টি নেই, তবে আমরা সময়মতো সব শর্ত লিখিতভাবে দিই এবং কোনো লুকানো চার্জ রাখি না।',
      lang: 'bn',
    })

    expect(result.findings.map((finding) => finding.id)).not.toContain('instantApproval')
    expect(result.negated).toContain('instantApproval')
    expect(result.level).not.toBe('high')
  })

  it('does not count “we will never ask for your PIN” as a request', () => {
    const result = analyzeMessage({
      text: 'We will never ask for your PIN or OTP over the phone, and no processing fee is needed to apply.',
      lang: 'en',
    })

    expect(result.findings.map((finding) => finding.id)).not.toContain('credentialRequest')
    expect(result.findings.map((finding) => finding.id)).not.toContain('upfrontPayment')
    expect(result.level).not.toBe('high')
  })

  it('does not count “ডকুমেন্ট ছাড়া” as a negation — it is the offer itself', () => {
    const result = analyzeMessage({ text: 'কোনো ডকুমেন্ট লাগবে না, শুধু ফোন নম্বর দিলেই হবে।', lang: 'bn' })
    expect(result.findings.map((finding) => finding.id)).toContain('instantApproval')
  })

  it('only looks outside the matched phrase when deciding', () => {
    const text = 'no documents needed'
    const match = { phrase: 'no documents', start: 0, end: 12 }
    expect(isNegated(text, match)).toBe(false)
  })
})

describe('genuine requests still warn', () => {
  it('treats a Bangla OTP request as high risk', () => {
    const result = analyzeMessage({ text: 'আপনার OTP দিন, তারপর কিস্তি চালু হবে।', lang: 'bn' })
    expect(result.findings.map((finding) => finding.id)).toContain('credentialRequest')
    expect(result.level).toBe('high')
  })

  it('treats an upfront fee demand as high risk', () => {
    const result = analyzeMessage({
      text: 'Send the 500 taka processing fee first and we will release the loan today.',
      lang: 'en',
    })
    expect(result.findings.map((finding) => finding.id)).toContain('upfrontPayment')
    expect(result.level).toBe('high')
  })
})

describe('the channel is context, not evidence', () => {
  const text = 'আপনার OTP দিন, তারপর কিস্তি চালু হবে।'

  it('warns identically on every channel', () => {
    const results = CHANNEL_IDS.map((channel) => analyzeMessage({ text, channel, lang: 'bn' }))
    expect(new Set(results.map((result) => result.level))).toEqual(new Set(['high']))
    expect(new Set(results.map((result) => result.score)).size).toBe(1)
  })

  it('adds no risk points on its own', () => {
    const result = analyzeMessage({ text: '', channel: 'whatsapp', lang: 'bn' })
    expect(result.hasInput).toBe(true)
    expect(result.score).toBe(0)
    expect(result.channel).toBe('whatsapp')
  })
})

describe('rule table sanity', () => {
  it('has no pattern without a global-safe source and a positive weight', () => {
    for (const rule of SIGNAL_RULES) {
      expect(rule.weight).toBeGreaterThan(0)
      expect(rule.patterns.length).toBeGreaterThan(0)
      for (const pattern of rule.patterns) {
        expect(() => new RegExp(pattern.source, pattern.flags)).not.toThrow()
      }
    }
  })
})
