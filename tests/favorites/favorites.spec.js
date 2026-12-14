import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { generateTitle } from '../../helpers/testData.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

function advertisementFields(title, overrides = {}) {
  return {
    title,
    description: `Описание объявления ${title}`,
    price: 500,
    quantity: 1,
    ...overrides,
  };
}

test('F1 Пустое избранное показывает заголовок и сообщение об отсутствии карточек', async ({ page }) => {
  const favoritesPage = new FavoritesPage(page);

  await favoritesPage.open();

  await expect(favoritesPage.heading).toHaveText('Избранное');
  await expect(favoritesPage.emptyMessage).toBeVisible();
  await expect(favoritesPage.cards).toHaveCount(0);
});

test('F2 Добавление объявления в избранное из каталога', async ({ page, ownedAds }) => {
  const created = await ownedAds.create(advertisementFields(generateTitle('F2')));
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);

  await mainPage.open();
  await mainPage.search(created.title);
  const catalogCard = mainPage.cardByTitle(created.title);
  await expect(catalogCard).toHaveCount(1);

  await mainPage.favoriteButton(catalogCard).click();
  await expect(mainPage.favoriteButton(catalogCard)).toHaveAttribute('data-favorited', 'true');
  await expect(mainPage.favoriteButton(catalogCard)).toHaveAttribute('aria-pressed', 'true');

  await favoritesPage.open();
  const favoriteCard = favoritesPage.cardById(created.id);
  await expect(favoriteCard).toHaveCount(1);
  await expect(favoritesPage.cardTitle(favoriteCard)).toHaveText(created.title);
  await expect(favoritesPage.cardLink(favoriteCard)).toHaveAttribute('href', `/advertisements/${created.id}`);
});

test('F3 Избранное сохраняется после обновления страницы', async ({ page, ownedAds }) => {
  const created = await ownedAds.create(advertisementFields(generateTitle('F3')));
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);

  await mainPage.open();
  await mainPage.search(created.title);
  const catalogCard = mainPage.cardByTitle(created.title);
  await expect(catalogCard).toHaveCount(1);
  await mainPage.favoriteButton(catalogCard).click();
  await expect(mainPage.favoriteButton(catalogCard)).toHaveAttribute('data-favorited', 'true');

  await favoritesPage.open();
  await page.reload();

  const favoriteCard = favoritesPage.cardById(created.id);
  await expect(favoriteCard).toHaveCount(1);
  await expect(favoritesPage.cardTitle(favoriteCard)).toHaveText(created.title);
  await expect(favoritesPage.cardLink(favoriteCard)).toHaveAttribute('href', `/advertisements/${created.id}`);
  await expect(favoritesPage.favoriteButton(favoriteCard)).toHaveAttribute('data-favorited', 'true');
  await expect(favoritesPage.favoriteButton(favoriteCard)).toHaveAttribute('aria-pressed', 'true');
});

test('F4 Удаление объявления из избранного на странице избранного', async ({ page, ownedAds }) => {
  const created = await ownedAds.create(advertisementFields(generateTitle('F4')));
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);

  await mainPage.open();
  await mainPage.search(created.title);
  const catalogCard = mainPage.cardByTitle(created.title);
  await expect(catalogCard).toHaveCount(1);
  await mainPage.favoriteButton(catalogCard).click();
  await expect(mainPage.favoriteButton(catalogCard)).toHaveAttribute('data-favorited', 'true');

  await favoritesPage.open();
  const favoriteCard = favoritesPage.cardById(created.id);
  await expect(favoriteCard).toHaveCount(1);
  await favoritesPage.favoriteButton(favoriteCard).click();

  await expect(favoritesPage.cardById(created.id)).toHaveCount(0);
  await expect(favoritesPage.cards).toHaveCount(0);
  await expect(favoritesPage.emptyMessage).toBeVisible();

  await mainPage.open();
  await mainPage.search(created.title);
  const cardAfterRemoval = mainPage.cardByTitle(created.title);
  await expect(cardAfterRemoval).toHaveCount(1);
  await expect(mainPage.favoriteButton(cardAfterRemoval)).toHaveAttribute('data-favorited', 'false');
  await expect(mainPage.favoriteButton(cardAfterRemoval)).toHaveAttribute('aria-pressed', 'false');
});

test('F5 Поиск без совпадений в избранном не удаляет выбранные объявления', async ({ page, ownedAds }) => {
  const stamp = Date.now();
  const first = await ownedAds.create(advertisementFields(`F5 первое ${stamp}`, { price: 700 }));
  const second = await ownedAds.create(advertisementFields(`F5 второе ${stamp}`, { price: 800 }));
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);

  await mainPage.open();
  for (const created of [first, second]) {
    await mainPage.search(created.title);
    const catalogCard = mainPage.cardByTitle(created.title);
    await expect(catalogCard).toHaveCount(1);
    await mainPage.favoriteButton(catalogCard).click();
    await expect(mainPage.favoriteButton(catalogCard)).toHaveAttribute('data-favorited', 'true');
  }

  await favoritesPage.open();
  await expect(favoritesPage.cards).toHaveCount(2);
  await favoritesPage.search(`nomatch-${stamp}`);

  await expect(favoritesPage.cards).toHaveCount(0);
  await expect(favoritesPage.emptyMessage).toBeVisible();

  await favoritesPage.clearSearch();
  for (const created of [first, second]) {
    const favoriteCard = favoritesPage.cardById(created.id);
    await expect(favoriteCard).toHaveCount(1);
    await expect(favoritesPage.cardTitle(favoriteCard)).toHaveText(created.title);
    await expect(favoritesPage.cardLink(favoriteCard)).toHaveAttribute('href', `/advertisements/${created.id}`);
    await expect(favoritesPage.favoriteButton(favoriteCard)).toHaveAttribute('data-favorited', 'true');
    await expect(favoritesPage.favoriteButton(favoriteCard)).toHaveAttribute('aria-pressed', 'true');
  }
});
