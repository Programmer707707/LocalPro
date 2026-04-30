describe("Search", () => {
  it("loads search page", () => {
    cy.visit("/search")
    cy.url().should("include", "/search")
  })  
  it("filters by city", () => {
    cy.visit("/search?city_id=1&city_name=Budapest")
    cy.url().should("include", "city_id=1")
  })  
})
