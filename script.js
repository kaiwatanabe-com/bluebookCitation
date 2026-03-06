document.addEventListener("DOMContentLoaded", () => {
  // Constants
  const ANIMATION_DURATION_MS = 300
  const NOTIFICATION_DISPLAY_MS = 3000
  const STAGGER_DELAY_MS = 100

  // --- Security Utilities ---
  // All user input is sanitized via escapeHTML before being used in citation output.
  // Only code-generated HTML tags (<i>, &sect;) are used in innerHTML — never raw user input.

  function escapeHTML(str) {
    const div = document.createElement("div")
    div.textContent = str
    return div.innerHTML
  }

  function getField(id) {
    const el = document.getElementById(id)
    if (!el) return ""
    return escapeHTML(el.value.trim())
  }

  // --- Particles.js Init ---

  if (typeof particlesJS !== "undefined") {
    particlesJS("particles-js", {
      particles: {
        number: {
          value: 40,
          density: { enable: true, value_area: 800 },
        },
        color: {
          value: ["#f5f5f7", "#a1a1a6", "#d2d2d7"],
        },
        shape: {
          type: "circle",
          stroke: {
            width: 0,
            color: "#000000",
          },
        },
        opacity: {
          value: 0.3,
          random: true,
          anim: {
            enable: true,
            speed: 0.3,
            opacity_min: 0.1,
            sync: false,
          },
        },
        size: {
          value: 2,
          random: true,
          anim: {
            enable: true,
            speed: 0.5,
            size_min: 0.1,
            sync: false,
          },
        },
        line_linked: {
          enable: true,
          distance: 150,
          color: "#a1a1a6",
          opacity: 0.2,
          width: 1,
        },
        move: {
          enable: true,
          speed: 1,
          direction: "none",
          random: false,
          straight: false,
          out_mode: "out",
          bounce: false,
        },
      },
      interactivity: {
        detect_on: "canvas",
        events: {
          onhover: {
            enable: true,
            mode: "grab",
          },
          onclick: {
            enable: true,
            mode: "push",
          },
          resize: true,
        },
        modes: {
          grab: {
            distance: 140,
            line_linked: {
              opacity: 0.4,
            },
          },
          push: {
            particles_nb: 2,
          },
        },
      },
      retina_detect: true,
    })
  } else {
    console.error("particlesJS is not defined. Make sure the particles.js library is included.")
  }

  // --- Flatpickr Init (Bluebook date format: "June 15, 2024") ---

  if (typeof flatpickr !== "undefined") {
    flatpickr(
      "#newspaper-date, #internet-date, #fed-register-date",
      {
        dateFormat: "F j, Y",
        animate: true,
        disableMobile: false,
      }
    )
  } else {
    console.error("flatpickr is not defined. Make sure the Flatpickr library is included.")
  }

  // --- Bluebook Month Abbreviations ---

  const bluebookMonths = {
    January: "Jan.", February: "Feb.", March: "Mar.", April: "Apr.",
    May: "May", June: "June", July: "July", August: "Aug.",
    September: "Sept.", October: "Oct.", November: "Nov.", December: "Dec."
  }

  function abbreviateDate(dateStr) {
    if (!dateStr) return ""
    for (const [full, abbr] of Object.entries(bluebookMonths)) {
      if (dateStr.includes(full)) {
        return dateStr.replace(full, abbr)
      }
    }
    return dateStr
  }

  // --- Field Visibility ---

  function hideAllFields() {
    document.querySelectorAll(".citation-fields").forEach((field) => {
      field.style.opacity = "0"
      setTimeout(() => {
        field.style.display = "none"
      }, ANIMATION_DURATION_MS)
    })
  }
  hideAllFields()

  function showRelevantFields(sourceType) {
    hideAllFields()
    const selectedFields = document.getElementById(sourceType + "-fields")
    if (selectedFields) {
      setTimeout(() => {
        selectedFields.style.display = "block"
        selectedFields.offsetHeight
        selectedFields.style.opacity = "1"
      }, ANIMATION_DURATION_MS)
    }
  }

  document.getElementById("source-type").addEventListener("change", function () {
    showRelevantFields(this.value)
  })

  // --- Citation Output Helper ---
  // Safely sets citation output. All values passed here have already been
  // escaped via getField/escapeHTML. The only raw HTML is code-generated
  // formatting tags (<i>) and entities (&sect;).

  function setCitationOutput(htmlString) {
    document.getElementById("generated-citation").innerHTML = htmlString
  }

  // --- Citation Generators (dispatch map) ---

  const citationGenerators = {
    // Cases (B10)
    "case": () => {
      const caseName = getField("case-name")
      const volume = getField("case-volume")
      const reporter = getField("case-reporter")
      const page = getField("case-page")
      const pincite = getField("case-pincite")
      const court = getField("case-court")
      const year = getField("case-year")

      if (!caseName || !volume || !reporter || !page || !year) return ""

      let citation = `<i>${caseName}</i>, ${volume} ${reporter} ${page}`
      if (pincite) citation += `, ${pincite}`
      citation += ` (`
      if (court) citation += `${court} `
      citation += `${year}).`
      return citation
    },

    // Constitutions (B11)
    "constitution": () => {
      const jurisdiction = getField("constitution-jurisdiction")
      const partType = getField("constitution-part-type")
      const partNumber = getField("constitution-part-number")
      const section = getField("constitution-section")
      const clause = getField("constitution-clause")

      if (!jurisdiction || !partType || !partNumber) return ""

      let citation = `${jurisdiction} Const. ${partType} ${partNumber}`
      if (section) citation += `, &sect; ${section}`
      if (clause) citation += `, cl. ${clause}`
      citation += `.`
      return citation
    },

    // Statutes (B12)
    "statute": () => {
      const title = getField("statute-title")
      const code = getField("statute-code")
      const section = getField("statute-section")
      const subsection = getField("statute-subsection")
      const year = getField("statute-year")

      if (!code || !section || !year) return ""

      let citation = ``
      if (title) citation += `${title} `
      citation += `${code} &sect; ${section}`
      if (subsection) citation += `${subsection}`
      citation += ` (${year}).`
      return citation
    },

    // Federal Regulations (B14)
    "federal-regulation": () => {
      const title = getField("fed-reg-title")
      const code = getField("fed-reg-code")
      const section = getField("fed-reg-section")
      const year = getField("fed-reg-year")

      if (!title || !code || !section || !year) return ""

      return `${title} ${code} &sect; ${section} (${year}).`
    },

    // Federal Register (B14)
    "federal-register": () => {
      const volume = getField("fed-register-volume")
      const page = getField("fed-register-page")
      const pincite = getField("fed-register-pincite")
      const date = getField("fed-register-date")

      if (!volume || !page || !date) return ""

      let citation = `${volume} Fed. Reg. ${page}`
      if (pincite) citation += `, ${pincite}`
      citation += ` (${abbreviateDate(date)}).`
      return citation
    },

    // Bills / Resolutions (B13)
    "bill": () => {
      const type = getField("bill-type")
      const number = getField("bill-number")
      const congress = getField("bill-congress")
      const year = getField("bill-year")

      if (!type || !number || !congress || !year) return ""

      return `${type} ${number}, ${congress} (${year}).`
    },

    // Committee Reports (B13)
    "committee-report": () => {
      const chamber = getField("report-chamber")
      const reportNumber = getField("report-congress-number")
      const page = getField("report-page")
      const year = getField("report-year")

      if (!chamber || !reportNumber || !year) return ""

      let citation = `${chamber} Rep. No. ${reportNumber}`
      if (page) citation += `, at ${page}`
      citation += ` (${year}).`
      return citation
    },

    // Hearings (B13)
    "hearing": () => {
      const title = getField("hearing-title")
      const committee = getField("hearing-committee")
      const congress = getField("hearing-congress")
      const year = getField("hearing-year")
      const witness = getField("hearing-witness")

      if (!title || !committee || !congress || !year) return ""

      let citation = `<i>${title}</i>: Hearing Before the ${committee}, ${congress} (${year})`
      if (witness) citation += ` (statement of ${witness})`
      citation += `.`
      return citation
    },

    // Books (B15)
    "book": () => {
      const author = getField("book-author")
      const title = getField("book-title")
      const page = getField("book-page")
      const edition = getField("book-edition")
      const publisher = getField("book-publisher")
      const year = getField("book-year")

      if (!author || !title || !year) return ""

      let citation = `${author}, <i>${title}</i>`
      if (page) citation += ` ${page}`
      citation += ` (`
      const parenthetical = []
      if (edition) parenthetical.push(edition)
      if (publisher) parenthetical.push(publisher)
      if (parenthetical.length > 0) {
        citation += parenthetical.join(", ") + " "
      }
      citation += `${year}).`
      return citation
    },

    // Journal Articles (B16)
    "journal": () => {
      const author = getField("journal-author")
      const title = getField("journal-title")
      const volume = getField("journal-volume")
      const journalName = getField("journal-name")
      const page = getField("journal-page")
      const pincite = getField("journal-pincite")
      const year = getField("journal-year")

      if (!author || !title || !volume || !journalName || !page || !year) return ""

      let citation = `${author}, <i>${title}</i>, ${volume} ${journalName} ${page}`
      if (pincite) citation += `, ${pincite}`
      citation += ` (${year}).`
      return citation
    },

    // Newspaper Articles (B16)
    "newspaper": () => {
      const author = getField("newspaper-author")
      const title = getField("newspaper-title")
      const name = getField("newspaper-name")
      const date = getField("newspaper-date")
      const page = getField("newspaper-page")

      if (!title || !name || !date) return ""

      let citation = ``
      if (author) citation += `${author}, `
      citation += `<i>${title}</i>, ${name}, ${abbreviateDate(date)}`
      if (page) citation += `, at ${page}`
      citation += `.`
      return citation
    },

    // Internet Sources (B18)
    "internet": () => {
      const author = getField("internet-author")
      const title = getField("internet-title")
      const website = getField("internet-website")
      const date = getField("internet-date")
      const url = getField("internet-url")

      if (!title || !website || !url) return ""

      let citation = ``
      if (author) citation += `${author}, `
      citation += `<i>${title}</i>, ${website}`
      if (date) citation += ` (${abbreviateDate(date)})`
      citation += `, ${url}.`
      return citation
    },

    // Court Documents (B17)
    "court-document": () => {
      const docType = getField("court-doc-type")
      const page = getField("court-doc-page")
      const caseName = getField("court-doc-case")
      const docket = getField("court-doc-docket")
      const court = getField("court-doc-court")

      if (!docType || !caseName || !docket || !court) return ""

      let citation = `${docType}`
      if (page) citation += ` at ${page}`
      citation += `, <i>${caseName}</i>, No. ${docket} (${court}).`
      return citation
    },
  }

  // --- Main Generate Function ---

  window.generateCitation = () => {
    const sourceType = document.getElementById("source-type").value

    if (!sourceType) {
      showNotification("Please select a source type.", "error")
      return
    }

    const generator = citationGenerators[sourceType]
    if (!generator) return

    const citation = generator()

    if (!citation) {
      showNotification("Please fill in all required fields.", "error")
      return
    }

    const citationResult = document.getElementById("citation-result")
    citationResult.style.opacity = "0"
    citationResult.style.transform = "translateY(10px)"

    setTimeout(() => {
      setCitationOutput(citation)
      document.getElementById("copy-citation").style.display = "inline-block"
      citationResult.style.opacity = "1"
      citationResult.style.transform = "translateY(0)"
    }, ANIMATION_DURATION_MS)
  }

  // --- Copy to Clipboard ---

  window.copyCitation = () => {
    const citationEl = document.getElementById("generated-citation")
    const plainText = citationEl.textContent || citationEl.innerText

    if (!plainText || plainText.trim() === "") {
      showNotification("No citation to copy.", "error")
      return
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(plainText).then(() => {
        showNotification("Citation copied to clipboard!", "success")
      }).catch(() => {
        fallbackCopy(plainText)
      })
    } else {
      fallbackCopy(plainText)
    }
  }

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea")
    textarea.value = text
    textarea.style.position = "fixed"
    textarea.style.opacity = "0"
    document.body.appendChild(textarea)
    textarea.select()
    try {
      document.execCommand("copy")
      showNotification("Citation copied to clipboard!", "success")
    } catch (err) {
      showNotification("Failed to copy citation.", "error")
    }
    document.body.removeChild(textarea)
  }

  // --- Notifications (CSS-class based) ---

  function showNotification(message, type = "error") {
    const notification = document.createElement("div")
    notification.className = `notification notification--${type}`
    notification.textContent = message
    document.body.appendChild(notification)

    // Force reflow
    notification.offsetHeight
    notification.classList.add("show")

    setTimeout(() => {
      notification.classList.remove("show")
      setTimeout(() => {
        document.body.removeChild(notification)
      }, ANIMATION_DURATION_MS)
    }, NOTIFICATION_DISPLAY_MS)
  }

  // --- Save Citation ---

  window.saveCitation = () => {
    const citation = document.getElementById("generated-citation").innerHTML
    if (citation && citation.trim() !== "") {
      const citations = JSON.parse(localStorage.getItem("bluebook-citations")) || []
      citations.push(citation)
      localStorage.setItem("bluebook-citations", JSON.stringify(citations))
      displaySavedCitations()
      clearForm()
      showNotification("Citation saved!", "success")
    } else {
      showNotification("Cannot save an empty citation.", "error")
    }
  }

  // --- Display Saved Citations ---

  function displaySavedCitations() {
    const citations = JSON.parse(localStorage.getItem("bluebook-citations")) || []
    const citationList = document.getElementById("citation-list")
    citationList.innerHTML = ""

    citations.forEach((citation, index) => {
      const li = document.createElement("li")
      li.style.opacity = "0"
      li.style.transform = "translateX(-20px)"

      const citationText = document.createElement("span")
      citationText.innerHTML = citation

      const deleteButton = document.createElement("button")
      deleteButton.textContent = "Delete"
      deleteButton.className = "delete-button"
      deleteButton.setAttribute("aria-label", "Delete citation")
      deleteButton.onclick = () => {
        deleteCitation(index)
      }

      li.appendChild(citationText)
      li.appendChild(deleteButton)
      citationList.appendChild(li)

      // Stagger animation
      setTimeout(() => {
        li.style.opacity = "1"
        li.style.transform = "translateX(0)"
      }, index * STAGGER_DELAY_MS)
    })
  }

  // --- Clear Form ---

  function clearForm() {
    document.getElementById("citation-form").reset()

    const citationResult = document.getElementById("citation-result")
    citationResult.style.opacity = "0"
    citationResult.style.transform = "translateY(10px)"

    setTimeout(() => {
      document.getElementById("generated-citation").innerHTML = ""
      document.getElementById("copy-citation").style.display = "none"
      citationResult.style.opacity = "1"
      citationResult.style.transform = "translateY(0)"
      hideAllFields()
    }, ANIMATION_DURATION_MS)
  }

  // --- Delete Citation ---

  function deleteCitation(index) {
    const citations = JSON.parse(localStorage.getItem("bluebook-citations")) || []
    const citationList = document.getElementById("citation-list")
    const li = citationList.children[index]

    li.style.opacity = "0"
    li.style.transform = "translateX(20px)"

    setTimeout(() => {
      citations.splice(index, 1)
      localStorage.setItem("bluebook-citations", JSON.stringify(citations))
      displaySavedCitations()
    }, ANIMATION_DURATION_MS)
  }

  // --- Export Citations ---

  window.exportCitations = () => {
    const citations = JSON.parse(localStorage.getItem("bluebook-citations")) || []
    if (citations.length > 0) {
      const plainTextCitations = citations
        .map((citation) => {
          return citation
            .replace(/<\/?i>/g, "")
            .replace(/<\/?b>/g, "")
            .replace(/<\/?u>/g, "")
            .replace(/&sect;/g, "\u00A7")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&amp;/g, "&")
            .replace(/&quot;/g, '"')
            .replace(/&#039;/g, "'")
        })
        .join("\n\n")

      const blob = new Blob([plainTextCitations], { type: "text/plain" })
      const a = document.createElement("a")
      a.href = URL.createObjectURL(blob)
      a.download = "bluebook-citations.txt"
      a.click()

      showNotification("Citations exported successfully!", "success")
    } else {
      showNotification("No citations to export.", "error")
    }
  }

  // --- Clear All Citations ---

  window.clearCitations = () => {
    if (confirm("Are you sure you want to clear all saved citations?")) {
      localStorage.removeItem("bluebook-citations")

      const citationList = document.getElementById("citation-list")
      Array.from(citationList.children).forEach((li, index) => {
        setTimeout(() => {
          li.style.opacity = "0"
          li.style.transform = "translateX(20px)"
        }, index * 50)
      })

      setTimeout(() => {
        displaySavedCitations()
      }, ANIMATION_DURATION_MS)
    }
  }

  // --- Modal Handling ---

  function closeModal(modal) {
    modal.classList.remove("show")
    setTimeout(() => {
      modal.style.display = "none"
    }, ANIMATION_DURATION_MS)
  }

  function openModal(modal) {
    modal.style.display = "flex"
    modal.offsetHeight
    modal.classList.add("show")
  }

  function setupModalClose(modalId) {
    const modal = document.getElementById(modalId)
    const closeBtn = modal.querySelector("button")

    closeBtn.addEventListener("click", () => closeModal(modal))

    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal(modal)
    })
  }

  function bindModalLink(linkId, modalId) {
    const link = document.getElementById(linkId)
    const modal = document.getElementById(modalId)
    if (!link || !modal) return

    link.addEventListener("click", (event) => {
      event.preventDefault()
      openModal(modal)
    })
  }

  setupModalClose("privacy-policy-modal")
  setupModalClose("equity-statement-modal")
  setupModalClose("disclaimer-modal")

  bindModalLink("privacy-policy-link", "privacy-policy-modal")
  bindModalLink("equity-statement-link", "equity-statement-modal")
  bindModalLink("disclaimer-link", "disclaimer-modal")
  bindModalLink("disclaimer-link-top", "disclaimer-modal")

  // Escape key handler for modals
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelectorAll(".modal.show").forEach((m) => closeModal(m))
    }
  })

  // --- Initialize Saved Citations Display ---

  displaySavedCitations()
})
