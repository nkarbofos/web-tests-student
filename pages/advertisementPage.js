import { BasePage } from './basePage.js';

export class AdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="ad-title"]');
    this.description = page.locator('[data-marker="ad-description"]');
    this.price = page.locator('[data-marker="ad-price"]');
    this.quantity = page.locator('[data-marker="ad-quantity"]');
  }

  photo(title) {
    return this.page.getByRole('img', { name: `${title} - фото 1`, exact: true });
  }
}
