declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>
      registerCustomer(): Chainable<void>
    }
  }
}

Cypress.Commands.add("login", (email: string, password: string) => {
  cy.request("POST", "http://localhost:8000/auth/login", { email, password })
    .then((response) => {
      window.localStorage.setItem("token", response.body.access_token)
    })
})

Cypress.Commands.add("registerCustomer", () => {
  cy.visit("/register")
  cy.get('form').within(() => {
    cy.get('input').filter(':visible').eq(0).type("Test")
    cy.get('input').filter(':visible').eq(1).type("User")
    cy.get('input[type="email"]').type(`test${Date.now()}@test.com`)
    cy.get('input[type="password"]').type("Test@1234")
    cy.get('button[type="submit"]').click()
  })
})
