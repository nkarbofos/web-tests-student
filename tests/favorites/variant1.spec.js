import { expect, test } from '../../fixtures/advertisements.fixture.js';
import { advertisementFields, generateTitle } from '../../helpers/testData.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';
import { MainPage } from '../../pages/mainPage.js';

test('V1.1 Повторное нажатие сердечка убирает объявление из избранного', async ({ page, ownedAds }) => {
  const created = await ownedAds.create(advertisementFields(generateTitle('V1.1')));
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);

  await mainPage.open();
  await mainPage.search(created.title);
  const catalogCard = mainPage.cardByTitle(created.title);
  await expect(catalogCard).toHaveCount(1);

  const favoriteButton = mainPage.favoriteButton(catalogCard);
  await favoriteButton.click();
  await expect(favoriteButton).toHaveAttribute('data-favorited', 'true');
  await expect(favoriteButton).toHaveAttribute('aria-pressed', 'true');

  await favoriteButton.click();
  await expect(favoriteButton).toHaveAttribute('data-favorited', 'false');
  await expect(favoriteButton).toHaveAttribute('aria-pressed', 'false');

  await favoritesPage.open();
  await expect(favoritesPage.cardById(created.id)).toHaveCount(0);
  await expect(favoritesPage.cards).toHaveCount(0);
  await expect(favoritesPage.emptyMessage).toBeVisible();
});

test('V1.2 Удаление одного из двух объявлений сохраняет второе в избранном', async ({ page, ownedAds }) => {
  const first = await ownedAds.create(advertisementFields(generateTitle('V1.2 first')));
  const second = await ownedAds.create(advertisementFields(generateTitle('V1.2 second')));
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
  await expect(favoritesPage.cardById(first.id)).toHaveCount(1);
  await expect(favoritesPage.cardById(second.id)).toHaveCount(1);

  await favoritesPage.favoriteButton(favoritesPage.cardById(first.id)).click();

  await expect(favoritesPage.cardById(first.id)).toHaveCount(0);
  const remainingCard = favoritesPage.cardById(second.id);
  await expect(remainingCard).toHaveCount(1);
  await expect(favoritesPage.cardTitle(remainingCard)).toHaveText(second.title);
  await expect(favoritesPage.cardLink(remainingCard)).toHaveAttribute('href', `/advertisements/${second.id}`);
  await expect(favoritesPage.favoriteButton(remainingCard)).toHaveAttribute('data-favorited', 'true');
  await expect(favoritesPage.favoriteButton(remainingCard)).toHaveAttribute('aria-pressed', 'true');
});
