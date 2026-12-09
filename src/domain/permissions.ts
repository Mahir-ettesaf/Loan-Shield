/**
 * Permission review. The user ticks what an app asks for; we explain why each
 * one matters and score the pattern. Nothing is read from the device.
 */

import type { Lang, RiskLevel } from './types'

export type PermissionId =
  | 'contacts'
  | 'sms'
  | 'photos'
  | 'callLogs'
  | 'location'
  | 'camera'
  | 'microphone'

/**
 * `notChecked` (I have not looked) and `noneObserved` (I looked, it asked for
 * nothing) are deliberately different answers: one is unknown, one is evidence.
 */
export type PermissionAnswer = 'granted' | 'notChecked' | 'noneObserved'

export interface PermissionDef {
  id: PermissionId
  label: Record<Lang, string>
  weight: number
  why: Record<Lang, string>
}

export const PERMISSIONS: PermissionDef[] = [
  {
    id: 'contacts',
    weight: 40,
    label: { bn: 'কনটাক্ট', en: 'Contacts' },
    why: {
      bn: 'পুরো ফোনবুক দেখা যায়। কিস্তি বাকি থাকলে পরিচিতদের মেসেজ পাঠিয়ে, কখনো এডিট করা ছবি দিয়ে, চাপ দেওয়ার ঘটনা এখানেই ঘটে।',
      en: 'Full access to your phonebook. This is the permission behind message campaigns to relatives and friends when a payment is late, sometimes with edited photos.',
    },
  },
  {
    id: 'sms',
    weight: 40,
    label: { bn: 'SMS', en: 'SMS' },
    why: {
      bn: 'SMS পড়া গেলে ব্যাংক বা বিকাশের OTP, ব্যালান্স আর লেনদেনের বার্তা দেখা যায় — অ্যাকাউন্ট দখলের সবচেয়ে সহজ পথ।',
      en: 'Reading SMS exposes OTPs, balance alerts and bank transaction messages — the simplest route to taking over an account.',
    },
  },
  {
    id: 'photos',
    weight: 45,
    label: { bn: 'ছবি ও মিডিয়া', en: 'Photos & media' },
    why: {
      bn: 'গ্যালারির সব ছবি ও ভিডিও পড়া যায়। ব্যক্তিগত ছবি হাতে পেলে তা ছড়িয়ে দেওয়ার হুমকি দেওয়া হয়।',
      en: 'Access to every photo and video in your gallery. Private images are exactly what gets threatened with public release.',
    },
  },
  {
    id: 'callLogs',
    weight: 25,
    label: { bn: 'কল লগ', en: 'Call logs' },
    why: {
      bn: 'কাকে ফোন করছেন আর কে করছে — এই তালিকা দেখে বোঝা যায় আপনার পরিবার কে, কাকে ভয় দেখিয়ে টাকা আদায় করা যাবে।',
      en: 'A map of who you call and who calls you, which is how a collector works out who in your life can be pressured.',
    },
  },
  {
    id: 'location',
    weight: 15,
    label: { bn: 'লোকেশন', en: 'Location' },
    why: {
      bn: 'আপনি কোথায় আছেন তা জানা যায়; বাসা বা কাজের জায়গার কাছাকাছি এসে চাপ দেওয়ার ঝুঁকি থাকে।',
      en: 'Your whereabouts, which allows pressure at your home or workplace. Many ordinary apps ask for this too, so weigh it with the rest.',
    },
  },
  {
    id: 'camera',
    weight: 15,
    label: { bn: 'ক্যামেরা', en: 'Camera' },
    why: {
      bn: 'ঋণের আবেদনে সেলফি বা NID ছবি লাগতেই পারে, কিন্তু ক্যামেরা চালু রেখে পেছনের ছবি বা ভিডিও নেওয়াও সম্ভব।',
      en: 'A selfie or NID photo may genuinely be needed, but a camera left usable can also capture the room around you.',
    },
  },
  {
    id: 'microphone',
    weight: 15,
    label: { bn: 'মাইক্রোফোন', en: 'Microphone' },
    why: {
      bn: 'আশপাশের কথা রেকর্ড করা যায়। ঋণের যাচাইয়ের জন্য মাইক্রোফোন কখনো দরকার হয় না।',
      en: 'Nearby conversation can be recorded. Verifying a loan never needs the microphone.',
    },
  },
]

export const PERMISSION_IDS = PERMISSIONS.map((permission) => permission.id)

export type PermissionStatus = 'unanswered' | 'unknownOnly' | 'assessed' | 'noneObserved'

export interface PermissionReview {
  /** True when the user answered anything at all. */
  touched: boolean
  status: PermissionStatus
  score: number
  level: RiskLevel | null
  granted: PermissionId[]
  notChecked: PermissionId[]
  noneObserved: PermissionId[]
  /** Unanswered or marked "I have not checked" — unknown, never treated as safe. */
  unknown: PermissionId[]
  missing: boolean
}

const HIGH_THRESHOLD = 55
const CAUTION_THRESHOLD = 20

export function reviewPermissions(
  answers: Partial<Record<PermissionId, PermissionAnswer>>,
): PermissionReview {
  const granted: PermissionId[] = []
  const notChecked: PermissionId[] = []
  const noneObserved: PermissionId[] = []

  for (const permission of PERMISSIONS) {
    const answer = answers[permission.id]
    if (answer === 'granted') granted.push(permission.id)
    else if (answer === 'notChecked') notChecked.push(permission.id)
    else if (answer === 'noneObserved') noneObserved.push(permission.id)
  }

  const answeredCount = granted.length + notChecked.length + noneObserved.length
  // Unknown = never checked, or explicitly "I have not checked".
  const unknown = PERMISSION_IDS.filter(
    (id) => !granted.includes(id) && !noneObserved.includes(id),
  )
  const touched = answeredCount > 0

  const score = PERMISSIONS.filter((permission) => granted.includes(permission.id)).reduce(
    (total, permission) => total + permission.weight,
    0,
  )

  let status: PermissionStatus
  let level: RiskLevel | null = null

  if (!touched) {
    status = 'unanswered'
  } else if (granted.length > 0) {
    status = 'assessed'
    if (score >= HIGH_THRESHOLD) level = 'high'
    else if (score >= CAUTION_THRESHOLD) level = 'caution'
    else level = 'lower'

    // A light permission alone is not a finding of safety while the rest of
    // the list is still unknown.
    if (level === 'lower' && unknown.length > 0) level = 'caution'
  } else if (noneObserved.length === PERMISSION_IDS.length) {
    status = 'noneObserved'
    level = 'lower'
  } else {
    // Nothing granted, but part of the list is still unknown: no verdict.
    status = 'unknownOnly'
  }

  return {
    touched,
    status,
    score,
    level,
    granted,
    notChecked,
    noneObserved,
    unknown,
    missing: level === null && status !== 'noneObserved',
  }
}

export const permissionDefinition = (id: PermissionId): PermissionDef =>
  PERMISSIONS.find((permission) => permission.id === id) as PermissionDef
