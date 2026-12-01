import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const envPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '.env');

if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

export const baseURL = process.env.BASE_URL || 'https://testboard.avito.com';

export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;

  if (!email || !password) {
    throw new Error('Задайте E2E_USER_EMAIL и E2E_USER_PASSWORD в локальном .env');
  }

  return { email, password };
}
