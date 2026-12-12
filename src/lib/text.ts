/** Sem acentos e em minúsculas, para pesquisas: "intermedio" encontra "Intermédio". */
export const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
