const API = "http://localhost:8000"

describe("Authentication", () => {
  beforeEach(() => {
    cy.clearLocalStorage()
    cy.clearCookies()
  })

  it("shows error on invalid login", () => {
    cy.intercept("POST", `${API}/auth/login`, {
      statusCode: 401,
      body: { detail: "invalid_credentials" },
    }).as("loginFail")

    cy.visit("/login")
    cy.contains("Sign in").should("be.visible")
    cy.get('input[type="email"]').type("wrong@test.com")
    cy.get('input[type="password"]').type("Wrong@1234")
    cy.get('button[type="submit"]').click()
    cy.wait("@loginFail")
    cy.contains(/invalid/i).should("be.visible")
  })

  it("logs in with valid customer credentials", () => {
    cy.visit("/login")
    cy.get('input[type="email"]').type("test@lp.com")
    cy.get('input[type="password"]').type("Test@1234")
    cy.get('button[type="submit"]').click()
    cy.location("pathname", { timeout: 20000 }).should("eq", "/")
  })

  it("logs in with valid professional credentials", () => {
    cy.visit("/login")
    cy.get('input[type="email"]').type("balazs.plumber@example.com")
    cy.get('input[type="password"]').type("Test@1234")
    cy.get('button[type="submit"]').click()
    cy.location("pathname", { timeout: 20000 }).should("eq", "/profile/edit")
  })

  it("loads register page and shows role selection", () => {
    cy.visit("/register")
    cy.contains(/create account/i).should("be.visible")
    cy.contains("button", /customer/i).should("be.visible")
    cy.contains("button", /professional/i).should("be.visible")
  })

  it("registers a new customer successfully", () => {
    const uniqueEmail = `test${Date.now()}@test.com`

    cy.intercept("POST", `${API}/auth/register/request-otp`, {
      statusCode: 200,
      body: { message: "OTP sent" },
    }).as("registerOtp")
    cy.intercept("POST", `${API}/auth/register/verify-otp`, {
      statusCode: 201,
      body: { access_token: "token" },
    }).as("verifyRegisterOtp")

    cy.visit("/register")
    cy.contains(/create account/i).should("be.visible")
    cy.get('input[placeholder="John"]').type("Test")
    cy.get('input[placeholder="Smith"]').type("User")
    cy.get('input[placeholder="you@example.com"]').type(uniqueEmail)
    cy.get('input[placeholder="Min 8 characters"]').type("Test@1234")
    cy.get('button[type="submit"]').click()
    cy.wait("@registerOtp")
    cy.get('input[type="text"][inputmode="numeric"]').type("123456")
    cy.get('button[type="submit"]').click()
    cy.wait("@verifyRegisterOtp")
    cy.location("pathname", { timeout: 20000 }).should("eq", "/login")
  })

  it("registers a new professional successfully", () => {
    const uniqueEmail = `pro${Date.now()}@example.com`

    cy.intercept("POST", `${API}/auth/register/request-otp`, {
      statusCode: 200,
      body: { message: "OTP sent" },
    }).as("registerOtp")
    cy.intercept("POST", `${API}/auth/register/verify-otp`, {
      statusCode: 201,
      body: { access_token: "token" },
    }).as("verifyRegisterOtp")

    cy.visit("/register")
    cy.contains(/create account/i).should("be.visible")
    cy.contains("button", /Offer services/i).click()
    cy.contains("button", /Offer services/i).should("have.class", "border-primary")
    cy.get("#firstName").should("be.visible").type("Jane")
    cy.get("#lastName").should("be.visible").type("Smith")
    cy.get("#email").should("be.visible").type(uniqueEmail)
    cy.get("#password").should("be.visible").type("Test@1234")
    cy.get('button[type="submit"]').click()
    cy.wait("@registerOtp")
    cy.get('input[type="text"][inputmode="numeric"]').type("123456")
    cy.get('button[type="submit"]').click()
    cy.wait("@verifyRegisterOtp")
    cy.location("pathname", { timeout: 30000 }).should("eq", "/login")
  })
})