/** 0 = stundenweise, 1 = halber Tag, 2 = ganzer Tag */
export const raumTarif = (h: number): 0 | 1 | 2 => (h < 4 ? 0 : h < 8 ? 1 : 2);

/** CHF 15 pro Stunde bis 3 Std., dann linear vom halben (4 Std., 50) zum ganzen Tag (8 Std., 80). Auf 5 Franken gerundet. */
export const raumPreis = (h: number) => Math.round((h < 4 ? h * 15 : 50 + (h - 4) * 7.5) / 5) * 5;
