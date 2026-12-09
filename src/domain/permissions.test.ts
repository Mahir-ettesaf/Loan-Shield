import { describe, expect, it } from 'vitest'
import { PERMISSION_IDS, reviewPermissions, type PermissionAnswer, type PermissionId } from './permissions'

const all = (answer: PermissionAnswer) =>
  Object.fromEntries(PERMISSION_IDS.map((id) => [id, answer])) as Record<PermissionId, PermissionAnswer>

describe('permission review', () => {
  it('treats contacts and photos access as a high-risk pattern', () => {
    const review = reviewPermissions({ contacts: 'granted', photos: 'granted' })
    expect(review.level).toBe('high')
    expect(review.granted).toEqual(['contacts', 'photos'])
  })

  it('treats one heavy permission as a reason for caution', () => {
    expect(reviewPermissions({ contacts: 'granted' }).level).toBe('caution')
  })

  it('does not score an ordinary location or camera request as high risk', () => {
    const review = reviewPermissions({ location: 'granted', camera: 'granted' })
    expect(review.level).toBe('caution')
    expect(review.score).toBe(30)
  })

  it('does not call one light permission safe while the rest are unknown', () => {
    const review = reviewPermissions({ location: 'granted' })
    expect(review.score).toBe(15)
    expect(review.level).toBe('caution')
    expect(review.unknown.length).toBeGreaterThan(0)
  })

  it('reports lower risk only when every permission was actually checked', () => {
    const review = reviewPermissions(all('noneObserved'))
    expect(review.status).toBe('noneObserved')
    expect(review.level).toBe('lower')
    expect(review.missing).toBe(false)
  })

  it('keeps "I have not checked" distinct from "none observed"', () => {
    const unknown = reviewPermissions(all('notChecked'))
    expect(unknown.status).toBe('unknownOnly')
    expect(unknown.level).toBeNull()
    expect(unknown.missing).toBe(true)
    expect(unknown.notChecked).toHaveLength(PERMISSION_IDS.length)

    const none = reviewPermissions(all('noneObserved'))
    expect(none.noneObserved).toHaveLength(PERMISSION_IDS.length)
    expect(none.level).toBe('lower')
  })

  it('gives no verdict when only some permissions were checked and none granted', () => {
    const review = reviewPermissions({ contacts: 'notChecked', photos: 'noneObserved' })
    expect(review.status).toBe('unknownOnly')
    expect(review.level).toBeNull()
    expect(review.unknown).toEqual(expect.arrayContaining(['contacts', 'sms', 'callLogs']))
    expect(review.unknown).not.toContain('photos')
  })

  it('is untouched when nothing was answered', () => {
    const review = reviewPermissions({})
    expect(review.touched).toBe(false)
    expect(review.status).toBe('unanswered')
    expect(review.level).toBeNull()
  })
})
