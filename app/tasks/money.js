// MIDDLE LAYER - shows prices in Danish kroner, for example 1.234,50 kr.
export function dkk(amount) {
  const [whole, cents] = Number(amount).toFixed(2).split(".");
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${cents} kr.`;
}
