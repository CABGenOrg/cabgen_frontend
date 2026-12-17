export type BrazilStateMeta = {
  ibgeCode: string;
  uf: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
};

export const BRAZIL_STATES: readonly BrazilStateMeta[] = [
  { ibgeCode: "11", uf: "RO", name: "Rondônia", region: "Norte", lat: -10.83, lon: -63.34 },
  { ibgeCode: "12", uf: "AC", name: "Acre", region: "Norte", lat: -8.77, lon: -70.55 },
  { ibgeCode: "13", uf: "AM", name: "Amazonas", region: "Norte", lat: -3.47, lon: -65.1 },
  { ibgeCode: "14", uf: "RR", name: "Roraima", region: "Norte", lat: 1.99, lon: -61.33 },
  { ibgeCode: "15", uf: "PA", name: "Pará", region: "Norte", lat: -3.79, lon: -52.48 },
  { ibgeCode: "16", uf: "AP", name: "Amapá", region: "Norte", lat: 1.41, lon: -51.77 },
  { ibgeCode: "17", uf: "TO", name: "Tocantins", region: "Norte", lat: -9.46, lon: -48.26 },
  { ibgeCode: "21", uf: "MA", name: "Maranhão", region: "Nordeste", lat: -5.42, lon: -45.44 },
  { ibgeCode: "22", uf: "PI", name: "Piauí", region: "Nordeste", lat: -6.6, lon: -42.28 },
  { ibgeCode: "23", uf: "CE", name: "Ceará", region: "Nordeste", lat: -5.2, lon: -39.53 },
  { ibgeCode: "24", uf: "RN", name: "Rio Grande do Norte", region: "Nordeste", lat: -5.81, lon: -36.59 },
  { ibgeCode: "25", uf: "PB", name: "Paraíba", region: "Nordeste", lat: -7.28, lon: -36.72 },
  { ibgeCode: "26", uf: "PE", name: "Pernambuco", region: "Nordeste", lat: -8.38, lon: -37.86 },
  { ibgeCode: "27", uf: "AL", name: "Alagoas", region: "Nordeste", lat: -9.62, lon: -36.82 },
  { ibgeCode: "28", uf: "SE", name: "Sergipe", region: "Nordeste", lat: -10.57, lon: -37.45 },
  { ibgeCode: "29", uf: "BA", name: "Bahia", region: "Nordeste", lat: -13.29, lon: -41.71 },
  { ibgeCode: "31", uf: "MG", name: "Minas Gerais", region: "Sudeste", lat: -18.1, lon: -44.38 },
  { ibgeCode: "32", uf: "ES", name: "Espírito Santo", region: "Sudeste", lat: -19.19, lon: -40.34 },
  { ibgeCode: "33", uf: "RJ", name: "Rio de Janeiro", region: "Sudeste", lat: -22.25, lon: -42.66 },
  { ibgeCode: "35", uf: "SP", name: "São Paulo", region: "Sudeste", lat: -22.19, lon: -48.79 },
  { ibgeCode: "41", uf: "PR", name: "Paraná", region: "Sul", lat: -24.89, lon: -51.55 },
  { ibgeCode: "42", uf: "SC", name: "Santa Catarina", region: "Sul", lat: -27.45, lon: -50.95 },
  { ibgeCode: "43", uf: "RS", name: "Rio Grande do Sul", region: "Sul", lat: -30.17, lon: -53.5 },
  { ibgeCode: "50", uf: "MS", name: "Mato Grosso do Sul", region: "Centro-Oeste", lat: -20.51, lon: -54.54 },
  { ibgeCode: "51", uf: "MT", name: "Mato Grosso", region: "Centro-Oeste", lat: -12.64, lon: -55.42 },
  { ibgeCode: "52", uf: "GO", name: "Goiás", region: "Centro-Oeste", lat: -15.98, lon: -49.86 },
  { ibgeCode: "53", uf: "DF", name: "Distrito Federal", region: "Centro-Oeste", lat: -15.83, lon: -47.86 },
];

const normalizeStateKey = (value: string): string =>
  value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const byNameOrUf = new Map<string, BrazilStateMeta>();
const byIbgeCode = new Map<string, BrazilStateMeta>();

for (const state of BRAZIL_STATES) {
  byNameOrUf.set(normalizeStateKey(state.name), state);
  byNameOrUf.set(state.uf.toLowerCase(), state);
  byIbgeCode.set(state.ibgeCode, state);
}

export const findStateByName = (raw: string): BrazilStateMeta | undefined =>
  byNameOrUf.get(normalizeStateKey(raw));

export const findStateByIbgeCode = (
  code: string,
): BrazilStateMeta | undefined => byIbgeCode.get(code.trim());
