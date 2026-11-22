export function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function shuffleArraySeeded<T>(array: T[], seed: number): T[] {
  const result = [...array];
  let m = result.length, t, i;
  let currentSeed = seed;

  while (m) {
    i = Math.floor(seededRandom(currentSeed++) * m--);
    t = result[m];
    result[m] = result[i];
    result[i] = t;
  }

  return result;
}
