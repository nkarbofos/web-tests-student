import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Профиль и настройки' });
    this.email = page.getByText('Email:', { exact: true }).locator('xpath=following-sibling::span[1]');
  }
}
