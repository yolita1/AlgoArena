export function ratingGrade(elo: number) {
  if (elo >= 2300) return "Grand Maître";
  if (elo >= 2050) return "Maître";
  if (elo >= 1800) return "Ascendant";
  if (elo >= 1550) return "Diamant";
  if (elo >= 1300) return "Platine";
  if (elo >= 1100) return "Or";
  if (elo >= 900) return "Argent";
  if (elo >= 700) return "Bronze";
  return "Fer";
}
