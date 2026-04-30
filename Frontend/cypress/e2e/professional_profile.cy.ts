const API_BASE_URL = "http://localhost:8000"

function getFirstProfessionalId() {
  return cy
    .request(`${API_BASE_URL}/professionals/search?page=1&page_size=1&sort=rating_desc`)
    .its("body")
    .then((payload) => {
      expect(payload.items).to.have.length.greaterThan(0)
      return payload.items[0].user_id as number
    })
}

describe("Professional Profile", () => {
  beforeEach(() => {
    cy.clearLocalStorage()
    cy.clearCookies()
  })  
  it("loads professional profile page", () => {
    getFirstProfessionalId().then((professionalId) => {
      cy.visit(`/professionals/${professionalId}`)
      cy.get("h1", { timeout: 10000 }).should("be.visible")
      cy.contains(/Professional not found/i).should("not.exist")
    })
  })  
})
