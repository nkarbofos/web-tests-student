import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
    this.popup = page.locator('[data-marker="login-modal"]');
    this.emailInput = this.popup.locator('[data-marker="email-input"]');
    this.passwordInput = this.popup.locator('[data-marker="password-input"]');
    this.submitButton = this.popup.locator('[data-marker="login-submit-button"]');
    this.emailError = this.popup.locator('[data-marker="email-error"]');
    this.passwordError = this.popup.locator('[data-marker="password-error"]');
    this.registrationLink = this.popup.locator('[data-marker="login-modal-register-link"]');
  }

  async fillEmail(email) {
    await this.emailInput.fill(email);
  }

  async submit() {
    await this.submitButton.click();
  }

  async openRegistration() {
    await this.registrationLink.click();
  }
}
