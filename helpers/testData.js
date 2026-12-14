export function generateUser() {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;

  return {
    firstName: 'Student',
    email: `student.${id}@example.com`,
    password: `Pass${id}!`,
  };
}

export function generateTitle(prefix = 'Lab') {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;

  return `${prefix} ${id}`;
}

export function advertisementFields(title, overrides = {}) {
  return {
    title,
    description: `Описание объявления ${title}`,
    price: 500,
    quantity: 1,
    ...overrides,
  };
}
