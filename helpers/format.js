export function normalizePriceText(text) {
  return text
    .replace(/[   ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatPrice(amount) {
  return normalizePriceText(
    new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
    }).format(amount),
  );
}
