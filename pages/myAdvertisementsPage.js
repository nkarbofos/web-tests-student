import { BasePage } from './basePage.js';

export class MyAdvertisementsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="my-ads-title"]');
    this.cards = page.locator('[data-marker="my-ad-card"]');
  }

  cardByTitle(title) {
    return this.cards.filter({
      has: this.page.getByRole('heading', { level: 3, name: title, exact: true }),
    });
  }

  cardTitle(card) {
    return card.locator('[data-marker="my-ad-card-title"]');
  }
}
