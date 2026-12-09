import { describe, expect, it } from 'vitest'
import { analyzeMessage } from './analyzeMessage'
import { SIGNAL_RULES } from './messageRules'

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
    expect(result.summary).toMatch(/send money before any loan is disbursed/i)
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

describe('channel alone', () => {
  it('treats an unsolicited WhatsApp offer as a reason to look', () => {
    const result = analyzeMessage({ text: '', channel: 'whatsapp', lang: 'bn' })
    expect(result.hasInput).toBe(true)
    expect(result.score).toBeGreaterThan(0)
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
