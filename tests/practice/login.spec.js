import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { generateUser } from '../../helpers/testData.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { RegisterPage } from '../../pages/registerPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('Пустая форма', async ({ page }) => {
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);

  await mainPage.open();
  await mainPage.openLogin();
  await loginPopup.submit();

  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('Вход через API', async ({ authedPage }) => {
  const { email } = loadCredentials();
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);

  await mainPage.open();
  await mainPage.openProfile();

  await expect(authedPage).toHaveURL(/\/my\/profile$/);
  await expect(profilePage.heading).toBeVisible();
  await expect(profilePage.email).toHaveText(email);
});

test('Регистрация', async ({ page }) => {
  const user = generateUser();
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  const registerPage = new RegisterPage(page);
  const profilePage = new ProfilePage(page);

  await mainPage.open();
  await mainPage.openLogin();
  await loginPopup.openRegistration();
  await registerPage.register(user);
  await mainPage.openProfile();

  await expect(page).toHaveURL(/\/my\/profile$/);
  await expect(profilePage.heading).toBeVisible();
  await expect(profilePage.email).toHaveText(user.email);
});
