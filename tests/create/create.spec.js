import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { advertisementPhotoPath } from '../../helpers/advertisements.js';
import { generateTitle } from '../../helpers/testData.js';
import { formatPrice, normalizePriceText } from '../../helpers/format.js';
import { MainPage } from '../../pages/mainPage.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';

function collectCreateRequests(page) {
  const requests = [];
  page.on('request', (request) => {
    if (request.method() !== 'POST') return;
    if (new URL(request.url()).pathname === '/api/v1/advertisement') {
      requests.push(request.url());
    }
  });
  return requests;
}

test('C1 Публикация объявления и проверка его на всех страницах', async ({ authedPage, ownedAds }) => {
  test.setTimeout(60_000);

  const title = generateTitle('C1');
  const advertisement = {
    title,
    description: `Описание объявления ${title}`,
    price: 1500,
    quantity: 3,
    photoPath: advertisementPhotoPath,
  };
  const mainPage = new MainPage(authedPage);
  const createPage = new CreateAdvertisementPage(authedPage);
  const myAdsPage = new MyAdvertisementsPage(authedPage);
  const advertisementPage = new AdvertisementPage(authedPage);

  await createPage.open();
  await createPage.fill(advertisement);

  const createdResponse = authedPage.waitForResponse((response) => {
    const request = response.request();
    return request.method() === 'POST'
      && new URL(response.url()).pathname === '/api/v1/advertisement'
      && response.ok();
  });
  await createPage.submit();
  const created = await (await createdResponse).json();
  ownedAds.track(created.id);

  await expect(authedPage).toHaveURL(/\/my\/advertisements$/);
  await mainPage.openProfile();
  await expect(authedPage).toHaveURL(/\/my\/profile$/);
  await mainPage.openMyAdvertisements();
  await expect(authedPage).toHaveURL(/\/my\/advertisements$/);
  const myAdCard = myAdsPage.cardByTitle(advertisement.title);
  await expect(myAdCard).toHaveCount(1);
  await expect(myAdsPage.cardTitle(myAdCard)).toHaveText(advertisement.title);

  await mainPage.open();
  await mainPage.search(advertisement.title);
  const card = mainPage.cardByTitle(advertisement.title);
  await expect(card).toHaveCount(1);
  await expect(mainPage.cardTitle(card)).toHaveText(advertisement.title);
  await expect(mainPage.cardLink(card)).toHaveAttribute('href', `/advertisements/${created.id}`);

  await mainPage.cardLink(card).click();
  await expect(authedPage).toHaveURL(new RegExp(`/advertisements/${created.id}$`));
  await expect(advertisementPage.title).toHaveText(advertisement.title);
  await expect(advertisementPage.description).toHaveText(advertisement.description);
  expect(
    normalizePriceText(await advertisementPage.price.innerText()),
    'Цена на странице объявления должна совпадать с введённой',
  ).toBe(formatPrice(advertisement.price));
  await expect(advertisementPage.quantity).toHaveText(`В наличии ${advertisement.quantity} шт.`);
  await expect(advertisementPage.photo(advertisement.title)).toBeVisible();
});

test('C2 Пустая форма создания показывает ошибки обязательных полей', async ({ authedPage }) => {
  const createPage = new CreateAdvertisementPage(authedPage);
  const createRequests = collectCreateRequests(authedPage);

  await createPage.open();
  await createPage.submit();

  await expect(createPage.form).toBeVisible();
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  await expect(createPage.titleError).toHaveText('Введите название объявления');
  await expect(createPage.descriptionError).toHaveText('Добавьте описание');
  await expect(createPage.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  expect(createRequests, 'Запрос на создание объявления не должен отправляться').toEqual([]);
});

test('C3 Гость перенаправляется на страницу входа', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await page.goto('/advertisements/create');

  await expect(page).toHaveURL(/\/auth\/login$/);
  await expect(loginPage.heading).toBeVisible();
  await expect(loginPage.heading).toHaveText('Вход в аккаунт');
});

test('C4 Цена выше максимума отклоняется без отправки формы', async ({ authedPage }) => {
  const title = generateTitle('C4');
  const advertisement = {
    title,
    description: `Описание объявления ${title}`,
    price: 1_000_001,
    quantity: 2,
    photoPath: advertisementPhotoPath,
  };
  const createPage = new CreateAdvertisementPage(authedPage);
  const createRequests = collectCreateRequests(authedPage);

  await createPage.open();
  await createPage.fill(advertisement);
  await createPage.submit();

  await expect(createPage.form).toBeVisible();
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  await expect(createPage.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  await expect(createPage.titleInput).toHaveValue(advertisement.title);
  await expect(createPage.descriptionInput).toHaveValue(advertisement.description);
  await expect(createPage.priceInput).toHaveValue('1000001');
  await expect(createPage.quantityInput).toHaveValue('2');
  await expect(createPage.photoPreview).toBeVisible();
  expect(createRequests, 'Запрос на создание объявления не должен отправляться').toEqual([]);
});

test('C5 Количество больше ста отклоняется без отправки формы', async ({ authedPage }) => {
  const title = generateTitle('C5');
  const advertisement = {
    title,
    description: `Описание объявления ${title}`,
    price: 1234,
    quantity: 101,
    photoPath: advertisementPhotoPath,
  };
  const createPage = new CreateAdvertisementPage(authedPage);
  const createRequests = collectCreateRequests(authedPage);

  await createPage.open();
  await createPage.fill(advertisement);
  await createPage.submit();

  await expect(createPage.form).toBeVisible();
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  await expect(createPage.quantityError).toHaveText('Количество не должно превышать 100');
  await expect(createPage.titleInput).toHaveValue(advertisement.title);
  await expect(createPage.descriptionInput).toHaveValue(advertisement.description);
  await expect(createPage.priceInput).toHaveValue('1234');
  await expect(createPage.quantityInput).toHaveValue('101');
  await expect(createPage.photoPreview).toBeVisible();
  expect(createRequests, 'Запрос на создание объявления не должен отправляться').toEqual([]);
});
