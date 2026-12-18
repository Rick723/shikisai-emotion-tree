import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["dialog", "link"]

  highlight(event) {
    this.mark(event.currentTarget.dataset.recordId)
  }

  clear() {
    this.mark(null)
  }

  mark(id) {
    for (const link of this.linkTargets) {
      link.classList.toggle("is-highlighted", link.dataset.recordId === id)
    }
  }

  open() {
    this.dialogTarget.showModal()
  }

  close() {
    this.dialogTarget.close()
  }
}
