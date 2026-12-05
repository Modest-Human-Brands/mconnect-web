/**
 * Opens the browser's print dialog for an email, where it can be saved as a PDF. The HTML comes from
 * outside, so it is loaded in a sandboxed frame that is not allowed to run scripts.
 */
export function printHtml(html: string): void {
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', 'allow-same-origin allow-modals')
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:800px;height:1100px;border:0'
  frame.srcdoc = html
  frame.addEventListener('load', () => {
    const target = frame.contentWindow
    if (!target) return frame.remove()
    target.addEventListener('afterprint', () => frame.remove())
    target.focus()
    target.print()
  })
  document.body.append(frame)
}