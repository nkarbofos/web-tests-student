import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
    this.myAdsLink = page.locator('[data-marker="my-ads-link"]');
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.advertisementCards = page.locator('[data-marker="advertisement-card"]');
  }

  async open() {
    await super.open('/');
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
  }

  async openMyAdvertisements() {
    await this.myAdsLink.click();
  }

  async search(query) {
    await this.searchInput.waitFor();
    await this.page.waitForLoadState('networkidle');

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const responsePromise = this.page.waitForResponse((response) => {
        if (response.request().method() !== 'GET') return false;
        const url = new URL(response.url());
        return url.pathname === '/api/v1/advertisements' && url.searchParams.get('search') === query;
      }, { timeout: 5000 }).catch(() => null);

      if (attempt === 0) {
        await this.searchInput.fill(query);
      } else {
        const retryButton = this.page.locator('[data-marker="error-retry-button"]');
        if (await retryButton.isVisible()) {
          await retryButton.click();
        } else {
          await this.searchInput.fill('');
          await this.searchInput.fill(query);
        }
      }

      const response = await responsePromise;
      if (response && response.ok()) return;
    }

    throw new Error(`Поиск «${query}» завершился с ошибкой`);
  }

  cardByTitle(title) {
    return this.advertisementCards.filter({
      has: this.page.getByRole('heading', { level: 3, name: title, exact: true }),
    });
  }

  cardTitle(card) {
    return card.locator('[data-marker="ad-card-title"]');
  }

  cardLink(card) {
    return card.locator('a[href^="/advertisements/"]');
  }

  favoriteButton(card) {
    return card.locator('[data-marker="favorite-button"]');
  }
}
