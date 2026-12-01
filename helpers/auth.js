export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', {
    data: credentials,
  });

  if (!response.ok()) {
    throw new Error(`Ошибка входа: ${response.status()}`);
  }

  return response.json();
}

export async function applyAuthToLocalStorage(page, { token, user }) {
  await page.addInitScript(({ token, user }) => {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
  }, { token, user });
}
