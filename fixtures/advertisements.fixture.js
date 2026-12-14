import { test as authTest, expect } from './auth.fixture.js';
import { loadCredentials } from '../configs/environment.js';
import { login } from '../helpers/auth.js';
import { createAdvertisement, deleteIfOwned } from '../helpers/advertisements.js';

export const test = authTest.extend({
  ownedAds: async ({ request }, use) => {
    const auth = await login(request, loadCredentials());
    if (!auth.token || !auth.user?.id) {
      throw new Error('Ответ входа не содержит token и user.id');
    }

    const ids = new Set();
    const track = (id) => {
      if (!id) throw new Error('Нельзя запомнить объявление без id');
      ids.add(id);
    };

    await use({
      track,
      async create(fields) {
        const advertisement = await createAdvertisement(request, auth.token, fields);
        track(advertisement.id);
        return advertisement;
      },
    });

    const errors = [];
    for (const id of ids) {
      try {
        await deleteIfOwned(request, auth.token, auth.user.id, id);
      } catch (error) {
        errors.push(error);
      }
    }

    if (errors.length > 0) {
      throw new Error(errors.map((error) => error.message).join('\n'));
    }
  },
});

export { expect };
