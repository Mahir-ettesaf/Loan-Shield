/**
 * Message rules for Loan Shield.
 *
 * Pure data: every pattern is matched locally against the pasted text.
 * Nothing here opens, follows or fetches a link — a URL in the text is only
 * ever read as characters.
 *
 * The list covers English, Bangla script, and Roman-Bangla (Banglish), because
 * scam offers in Bangladesh routinely mix all three.
 */

export type SignalId =
  | 'upfrontPayment'
  | 'credentialRequest'
  | 'threat'
  | 'instantApproval'
  | 'urgency'
  | 'link'

export type ChannelId = 'sms' | 'whatsapp' | 'facebook' | 'apk' | 'other' | 'notsure'

export interface SignalRule {
  id: SignalId
  /** Applied once per message, no matter how many phrases hit. */
  weight: number
  patterns: RegExp[]
}

/** Score at or above this is High-Risk Pattern. */
export const HIGH_THRESHOLD = 55
/** Score at or above this is Caution. */
export const CAUTION_THRESHOLD = 22

/** Fewer words than this and we refuse to call anything "lower risk". */
export const MIN_WORDS_FOR_LOWER_RISK = 8

export const SIGNAL_RULES: SignalRule[] = [
  {
    id: 'upfrontPayment',
    weight: 40,
    patterns: [
      /ফি\s*(?:আগে|আগেই)/,
      /আগে\s*(?:ফি|টাকা|পেমেন্ট|চার্জ)/,
      /(?:প্রসেসিং|প্রসেস|রেজিস্ট্রেশন|সার্ভিস|অ্যাডভান্স|অগ্রিম|এন্ট্রি)\s*(?:ফি|চার্জ|মাশুল)/,
      /আগে\s*টাকা\s*পাঠান/,
      /টাকা\s*পাঠাতে\s*হবে/,
      /টাকা\s*পাঠান/,
      /টাকা\s*দিতে\s*হবে/,
      /যোগাযোগ\s*করার\s*আগে/,
      /advance\s*(?:fee|payment)/i,
      /processing\s*(?:fee|charge)/i,
      /registration\s*(?:fee|charge)/i,
      /service\s*charge/i,
      /pay\s*(?:first|before|upfront)/i,
      /send\s*(?:money|taka|cash|tk)/i,
      /deposit\s*(?:first|before)/i,
      /(?:age|aage)\s*(?:fe|fee|taka|tk)\s*(?:din|den|dite|patha)/i,
      /(?:fe|fee)\s*(?:age|aage)/i,
      /taka\s*(?:patha|pathate|dite)/i,
      /advance\s*(?:taka|tk)/i,
    ],
  },
  {
    id: 'credentialRequest',
    weight: 45,
    patterns: [
      /ওটিপি/,
      /ও\s*টি\s*পি/,
      /পিন\s*(?:কোড|নম্বর|নাম্বার|দিন|বলুন|শেয়ার)?/,
      /পাসওয়ার্ড/,
      /ভেরিফিকেশন\s*কোড/,
      /গোপন\s*কোড/,
      /\botp\b/i,
      /\bpin\b/i,
      /password/i,
      /verification\s*code/i,
      /\bcvv\b/i,
      /pin\s*(?:code|number|dao|din|bolun)/i,
      /\botp\b\s*(?:dao|din|bolun|share)/i,
    ],
  },
  {
    id: 'threat',
    weight: 40,
    patterns: [
      /পরিবারকে\s*(?:জানানো|পাঠানো|ফোন)/,
      /বন্ধুদের\s*(?:জানানো|পাঠানো|মেসেজ)/,
      /ফোনবুক/,
      /কল\s*লিস্ট/,
      /ছবি\s*(?:ছড়িয়ে|পাঠিয়ে|পাবলিশ)/,
      /ভিডিও\s*(?:ছড়িয়ে|পাঠিয়ে|পাবলিশ)/,
      /সবাইকে\s*জানিয়ে/,
      /বদনাম/,
      /\bblackmail/i,
      /\bexpose/i,
      /(?:contact|phonebook)\s*(?:list|share)/i,
      /send\s*(?:your\s*)?photos?\s*to/i,
    ],
  },
  {
    id: 'instantApproval',
    weight: 26,
    patterns: [
      /কোনো?\s*ডকুমেন্ট/,
      /ডকুমেন্ট\s*ছাড়া/,
      /কাগজপত্র\s*ছাড়া/,
      /জামানত\s*ছাড়া/,
      /গ্যারান্টি/,
      /নিশ্চিত\s*অনুমোদন/,
      /সাথে\s*সাথে\s*অনুমোদন/,
      /তাৎক্ষণিক\s*(?:অনুমোদন|লোন|ঋণ)/,
      /কোনো\s*চেক\s*ছাড়া/,
      /guarantee/i,
      /no\s*documents?/i,
      /without\s*documents?/i,
      /no\s*paperwork/i,
      /instant\s*approval/i,
      /100\s*%\s*approval/i,
      /no\s*credit\s*check/i,
      /anyone\s*can\s*(?:get|apply)/i,
      /kono\s*document/i,
      /document\s*chara/i,
      /jam(d|a)nat\s*chara/i,
      /garanti/i,
      /sathe\s*sathe/i,
    ],
  },
  {
    id: 'urgency',
    weight: 24,
    patterns: [
      /(?:[০-৯0-9]{1,2}\s*)?মিনিটের\s*মধ্যে/,
      /এখনই/,
      /এখনো\s*আবেদন/,
      /আজই/,
      /শেষ\s*সুযোগ/,
      /দ্রুত/,
      /তাড়াতাড়ি/,
      /সময়\s*নেই/,
      /শেষ\s*তারিখ/,
      /সীমিত\s*সময়/,
      /within\s*\d+\s*(?:minutes?|mins?|hours?)/i,
      /\burgent(?:ly)?\b/i,
      /\bact\s*now\b/i,
      /\blast\s*chance\b/i,
      /\btoday\s*only\b/i,
      /\bimmediate(?:ly)?\b/i,
      /\bhurry\b/i,
      /\bdeadline\b/i,
      /ekhon/i,
      /ajkei/i,
      /drupto/i,
      /taratari/i,
      /sesh\s*sujog/i,
      /shimito\s*somoy/i,
    ],
  },
  {
    id: 'link',
    weight: 8,
    patterns: [
      /https?:\/\/\S+/i,
      /\bwww\.\S+/i,
      /\b[a-z0-9][a-z0-9-]*\.(?:com|net|org|xyz|top|info|site|online|app|link|click|vip|icu|bd|ly|gl|me|cc)\b/i,
      /\bt\.me\/\S+/i,
      /\bbit\.ly\/\S+/i,
    ],
  },
]

export interface ChannelRule {
  id: ChannelId
  weight: number
}

/**
 * Where the offer arrived matters on its own: licensed lenders contact people
 * through their own app or helpline, not through an unsolicited WhatsApp number.
 */
export const CHANNEL_RULES: ChannelRule[] = [
  { id: 'sms', weight: 10 },
  { id: 'whatsapp', weight: 25 },
  { id: 'facebook', weight: 25 },
  { id: 'apk', weight: 32 },
  { id: 'other', weight: 18 },
  { id: 'notsure', weight: 22 },
]

export function channelWeight(channel: ChannelId): number {
  return CHANNEL_RULES.find((rule) => rule.id === channel)?.weight ?? 0
}
