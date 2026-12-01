export function generateUser() {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;

  return {
    firstName: 'Student',
    email: `student.${id}@example.com`,
    password: `Pass${id}!`,
  };
}
