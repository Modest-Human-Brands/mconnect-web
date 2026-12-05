import { afterEach, describe, expect, it } from 'vite-plus/test'

import { printHtml } from '../print'

afterEach(() => (document.body.innerHTML = ''))

describe('printHtml', () => {
  it('loads the email in a frame that cannot run scripts', () => {
    printHtml('<p>Invoice</p>')

    const frame = document.querySelector('iframe')
    expect(frame?.getAttribute('sandbox')).toBe('allow-same-origin allow-modals')
    expect(frame?.srcdoc).toBe('<p>Invoice</p>')
  })
})