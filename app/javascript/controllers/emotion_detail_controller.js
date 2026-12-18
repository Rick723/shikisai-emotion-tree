import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["dialog", "frame", "link", "error"]

  connect() {
    this.emptyFrame = this.frameTarget.cloneNode(false)
  }

  highlight(event) {
    if (!this.selectedId) this.mark(event.currentTarget.dataset.recordId)
  }

  clear() {
    if (!this.selectedId) this.mark(null)
  }

  mark(id) {
    for (const link of this.linkTargets) {
      link.classList.toggle("is-highlighted", link.dataset.recordId === id)
    }
  }

  start(event) {
    // Turbo resolves the target by ID after turbo:click. Give each request its
    // own element so even a pending render cannot overwrite a later selection.
    this.frameTarget.replaceWith(this.emptyFrame.cloneNode(false))
    this.errorTarget.hidden = true
    this.selectedId = event.currentTarget.dataset.recordId
    this.mark(this.selectedId)
  }

  async checkResponse(event) {
    const { fetchResponse } = event.detail
    const frame = event.target
    if (!fetchResponse.succeeded || fetchResponse.redirected || !fetchResponse.isHTML) {
      return this.fail(event)
    }

    // Turbo skips both frame-load and frame-missing for an empty body.
    const html = await fetchResponse.responseHTML.catch(() => null)
    if (!html && frame.isConnected && frame === this.frameTarget) this.showError()
  }

  open(event) {
    if (!this.selectedId || event.target !== this.frameTarget) return

    const content = this.frameTarget.firstElementChild
    if (content?.dataset.recordId !== this.selectedId) return this.fail(event)

    this.dialogTarget.showModal()
  }

  close() {
    this.dialogTarget.close()
  }

  closed() {
    // A queued close event can arrive after another request has started.
    if (!this.dialogTarget.open && this.frameTarget.firstElementChild) this.reset()
  }

  reset() {
    this.selectedId = null
    this.clear()
    this.frameTarget.replaceChildren()
  }

  beforeCache() {
    this.close()
    this.frameTarget.replaceWith(this.emptyFrame.cloneNode(false))
    this.reset()
    this.errorTarget.hidden = true
  }

  fail(event) {
    event.preventDefault()
    if (event.target === this.frameTarget) this.showError()
  }

  showError() {
    this.reset()
    this.errorTarget.textContent = "感情の詳細を取得できませんでした。ページを再読み込みしてください。"
    this.errorTarget.hidden = false
    this.errorTarget.scrollIntoView({ block: "nearest" })
  }
}
