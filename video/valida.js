/* video/valida.js
 * Confere se as animações contam igual ao código C.
 * Uso: node video/valida.js
 * Compara com os valores esperados de tests/test_basic.c e verifica se cada
 * algoritmo deixa o vetor ordenado. Para comparar com o C de verdade, rode
 * ./sort_main ou os testes e confira os números impressos aqui.
 */
const ALGOS = require('./algoritmos.js');

const ESPERADO = [
  ['bubble', [5, 1, 4, 2, 8], 9, 4], ['bubble', [1, 2, 3, 4, 5], 4, 0],
  ['selection', [5, 1, 4, 2, 8], 10, 2], ['selection', [1, 2, 3, 4, 5], 10, 0],
  ['insertion', [5, 1, 4, 2, 8], 7, 4], ['insertion', [1, 2, 3, 4, 5], 4, 0],
];
const ENTRADAS = [[5, 1, 4, 2, 8], [1, 2, 3, 4, 5, 6, 7, 8], [8, 7, 6, 5, 4, 3, 2, 1], [3, 1, 3, 2, 1, 3, 2], [42], [37, 12, 88, 5, 61, 23, 99, 14, 50, 7, 73, 30]];

let falhas = 0;
const ultimo = (a, v, op) => { const f = ALGOS[a].gera(v.slice(), op); return f[f.length - 1]; };

for (const [a, v, c, t] of ESPERADO) {
  const f = ultimo(a, v);
  const ok = f.comp === c && f.tro === t;
  if (!ok) falhas++;
  console.log(`${ok ? 'PASSOU' : 'FALHOU'}  ${a.padEnd(9)} {${v}}  comp=${f.comp} trocas=${f.tro} (esperado ${c}/${t})`);
}
console.log('\nalgoritmo  entrada                         comp  trocas  ordenado');
for (const a of ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap']) {
  for (const v of ENTRADAS) {
    const f = ultimo(a, v, { pivo: 'ultimo' });
    const saida = f.main.map(x => x.v);
    const ok = saida.every((x, i) => i === 0 || saida[i - 1] <= x) && f.main.every(x => x && !x.ghost);
    if (!ok) falhas++;
    console.log(`${a.padEnd(10)} ${('{' + v + '}').padEnd(30)} ${String(f.comp).padStart(5)} ${String(f.tro).padStart(7)}  ${ok ? 'sim' : 'NÃO'}`);
  }
}
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
process.exit(falhas ? 1 : 0);
