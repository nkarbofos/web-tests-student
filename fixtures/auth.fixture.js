import { test as base, expect } from '@playwright/test';
import { login, applyAuthToLocalStorage } from '../helpers/auth.js';
import { loadCredentials } from '../configs/environment.js';

export const test = base.extend({
  authedPage: async ({ request, page }, use) => {
    const auth = await login(request, loadCredentials());
    await applyAuthToLocalStorage(page, auth);
    await use(page);
  },
});

export { expect };
