export function formatPrice(value: number): string {
  return new Intl.NumberFormat("fr-FR").format(value).replace(/ /g, " ") + " FCFA";
}

export function formatSurface(value: number): string {
  return `${value} m²`;
}

export function formatRelativeDate(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Publié aujourd'hui";
  if (days === 1) return "Publié hier";
  if (days < 7) return `Publié il y a ${days} jours`;
  if (days < 30) return `Publié il y a ${Math.floor(days / 7)} semaine(s)`;
  return `Publié il y a ${Math.floor(days / 30)} mois`;
}
