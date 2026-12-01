/* video/algoritmos.js
 * Reimplementação em JavaScript dos seis algoritmos de src/, linha a linha,
 * gerando "quadros" (frames) para a animação. Os contadores seguem exatamente
 * a mesma regra do código C (m->comparacoes++ e m->trocas++ nos mesmos pontos),
 * então os números na tela batem com os de tests/test_basic.c.
 *
 * Funciona no navegador (window.ALGOS) e no Node (module.exports), para que
 * video/valida.js confira as contagens contra o programa em C.
 */
(function (global) {
  'use strict';

  /* ---------- infraestrutura de rastreamento ---------- */
  function criaRastro(valores) {
    let uid = 0;
    const S = {
      main: valores.map(v => ({ id: 'b' + (uid++), v })),
      aux: null,            // linha do vetor auxiliar (merge)
      lifted: null,         // elemento "levantado" (insertion: chave)
      comp: 0,
      tro: 0,
    };
    const frames = [];
    const copia = a => a && a.map(x => (x ? { ...x } : null));
    function snap(o) {
      frames.push({
        main: copia(S.main),
        aux: copia(S.aux),
        lifted: S.lifted ? { idx: S.lifted.idx, item: { ...S.lifted.item } } : null,
        comp: S.comp,
        tro: S.tro,
        line: o.line || null,
        msg: o.msg || '',
        marks: o.marks || {},
        auxMarks: o.auxMarks || {},
        ptrs: o.ptrs || [],
        range: o.range || null,
        zone: o.zone || null,
        done: o.done ? Array.from(o.done) : [],
        heapN: o.heapN === undefined ? null : o.heapN,
        depth: o.depth === undefined ? null : o.depth,
      });
    }
    function troca(a, b) {
      const t = S.main[a]; S.main[a] = S.main[b]; S.main[b] = t;
    }
    const val = i => S.main[i].v;
    return { S, frames, snap, troca, val };
  }

  const todos = n => Array.from({ length: n }, (_, i) => i);

  /* ---------- Bubble ---------- */
  function bubble(valores) {
    const R = criaRastro(valores), { S, snap, troca, val } = R;
    const n = S.main.length;
    const done = new Set();
    snap({ line: 'sig', msg: 'Bubble Sort: compara vizinhos e empurra o maior para o fim, como uma bolha subindo.' });
    for (let i = 0; i < n - 1; i++) {
      let trocou = 0;
      snap({ line: 'for_i', msg: `Passada ${i + 1}: o maior elemento ainda fora do lugar vai "borbulhar" até a posição ${n - i - 1}.`, done, ptrs: [{ idx: n - i - 1, label: 'fim' }] });
      for (let j = 0; j < n - i - 1; j++) {
        S.comp++;
        const maior = val(j) > val(j + 1);
        snap({ line: 'if', msg: `Compara v[${j}]=${val(j)} com v[${j + 1}]=${val(j + 1)}: ${maior ? 'fora de ordem, vai trocar.' : 'já estão em ordem.'}`, marks: { [j]: 'cmp', [j + 1]: 'cmp' }, ptrs: [{ idx: j, label: 'j' }, { idx: j + 1, label: 'j+1' }], done });
        if (maior) {
          troca(j, j + 1);
          trocou = 1;
          S.tro++;
          snap({ line: 'swap', msg: `Troca! O ${val(j + 1)} anda uma casa para a direita.`, marks: { [j]: 'swap', [j + 1]: 'swap' }, ptrs: [{ idx: j, label: 'j' }, { idx: j + 1, label: 'j+1' }], done });
        }
      }
      done.add(n - i - 1);
      if (!trocou) {
        todos(n).forEach(k => done.add(k));
        snap({ line: 'break', msg: 'Nenhuma troca nesta passada: o vetor já está ordenado, então o laço para cedo (flag trocou). É isso que torna o melhor caso O(n).', done });
        break;
      }
      snap({ line: 'for_i', msg: `Fim da passada ${i + 1}: a posição ${n - i - 1} está garantida.`, done });
    }
    todos(n).forEach(k => done.add(k));
    snap({ line: 'end', msg: `Ordenado! ${S.comp} comparações e ${S.tro} trocas.`, done });
    return R.frames;
  }

  /* ---------- Selection ---------- */
  function selection(valores) {
    const R = criaRastro(valores), { S, snap, troca, val } = R;
    const n = S.main.length;
    const done = new Set();
    snap({ line: 'sig', msg: 'Selection Sort: procura o menor do trecho que falta e o coloca na frente.' });
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      snap({ line: 'min', msg: `Rodada ${i + 1}: por enquanto, o menor é v[${i}]=${val(i)}.`, marks: { [min]: 'min' }, ptrs: [{ idx: i, label: 'i' }, { idx: min, label: 'min' }], done });
      for (let j = i + 1; j < n; j++) {
        S.comp++;
        const menor = val(j) < val(min);
        snap({ line: 'if', msg: `Compara v[${j}]=${val(j)} com o menor atual v[${min}]=${val(min)}${menor ? ': achou um menor!' : '.'}`, marks: { [min]: 'min', [j]: 'cmp' }, ptrs: [{ idx: i, label: 'i' }, { idx: j, label: 'j' }, { idx: min, label: 'min' }], done });
        if (menor) {
          min = j;
          snap({ line: 'upd', msg: `Novo menor: v[${min}]=${val(min)}.`, marks: { [min]: 'min' }, ptrs: [{ idx: i, label: 'i' }, { idx: min, label: 'min' }], done });
        }
      }
      if (min !== i) {
        troca(i, min);
        S.tro++;
        snap({ line: 'swap', msg: `Leva o menor (${val(i)}) para a posição ${i}: uma única troca por rodada.`, marks: { [i]: 'swap', [min]: 'swap' }, ptrs: [{ idx: i, label: 'i' }, { idx: min, label: 'min' }], done });
      } else {
        snap({ line: 'test', msg: `O menor já está na posição ${i}: minIndex == i, então não troca.`, marks: { [i]: 'min' }, ptrs: [{ idx: i, label: 'i' }], done });
      }
      done.add(i);
    }
    todos(n).forEach(k => done.add(k));
    snap({ line: 'end', msg: `Ordenado! ${S.comp} comparações (sempre n(n-1)/2) e ${S.tro} trocas.`, done });
    return R.frames;
  }

  /* ---------- Insertion ---------- */
  function insertion(valores) {
    const R = criaRastro(valores), { S, snap } = R;
    const n = S.main.length;
    const ordenadoAte = k => new Set(todos(k + 1));
    snap({ line: 'sig', msg: 'Insertion Sort: como arrumar cartas na mão, cada carta nova é inserida no lugar certo da parte já ordenada.', done: ordenadoAte(0) });
    for (let i = 1; i < n; i++) {
      const chave = S.main[i];
      S.main[i] = null;
      S.lifted = { idx: i, item: chave };
      let j = i - 1;
      snap({ line: 'chave', msg: `Pega a chave v[${i}]=${chave.v} na mão. À esquerda dela, tudo já está ordenado.`, ptrs: [{ idx: i, label: 'chave' }], done: ordenadoAte(i - 1) });
      while (j >= 0) {
        S.comp++;
        const maior = S.main[j].v > chave.v;
        snap({ line: 'if', msg: `Compara v[${j}]=${S.main[j].v} com a chave ${chave.v}: ${maior ? 'maior, desloca para a direita.' : 'menor ou igual, achou o lugar.'}`, marks: { [j]: 'cmp' }, ptrs: [{ idx: j, label: 'j' }], done: ordenadoAte(i - 1) });
        if (maior) {
          S.main[j + 1] = S.main[j];
          S.main[j] = null;
          S.tro++;
          S.lifted.idx = j;
          snap({ line: 'shift', msg: `Desloca o ${S.main[j + 1].v} uma casa (movimentação, não é troca).`, marks: { [j + 1]: 'swap' }, ptrs: [{ idx: j, label: 'j' }], done: ordenadoAte(i - 1) });
          j--;
        } else {
          break;
        }
      }
      S.main[j + 1] = chave;
      S.lifted = null;
      snap({ line: 'put', msg: `Encaixa a chave ${chave.v} na posição ${j + 1}.`, marks: { [j + 1]: 'min' }, done: ordenadoAte(i) });
    }
    snap({ line: 'end', msg: `Ordenado! ${S.comp} comparações e ${S.tro} movimentações.`, done: new Set(todos(n)) });
    return R.frames;
  }

  /* ---------- Merge ---------- */
  function merge(valores) {
    const R = criaRastro(valores), { S, snap } = R;
    const n = S.main.length;
    if (n < 2) {
      snap({ line: 'n2', msg: 'n < 2: já está ordenado, retorna antes do malloc.' });
      return R.frames;
    }
    S.aux = Array(n).fill(null);
    snap({ line: 'malloc', msg: `Aloca o vetor auxiliar UMA vez (malloc de ${n} inteiros) e o reaproveita em toda a recursão.` });

    function intercala(esq, meio, dir, depth) {
      let i = esq, j = meio + 1, k = esq;
      const rg = [esq, dir];
      const P = () => [{ idx: i <= meio ? i : null, label: 'i' }, { idx: j <= dir ? j : null, label: 'j' }].filter(p => p.idx !== null);
      snap({ line: 'intercala', msg: `Intercala [${esq}..${meio}] com [${meio + 1}..${dir}]: as duas metades já estão ordenadas.`, range: rg, depth, ptrs: P() });
      const desce = (src) => {
        const it = S.main[src];
        S.aux[k] = it;
        S.main[src] = { id: 'g' + it.id, v: it.v, ghost: true };
      };
      while (i <= meio && j <= dir) {
        S.comp++;
        const esqMenor = S.main[i].v <= S.main[j].v;
        snap({ line: 'cmp', msg: `Compara ${S.main[i].v} (esquerda) com ${S.main[j].v} (direita): ${esqMenor ? 'pega o da esquerda' : 'pega o da direita'}${S.main[i].v === S.main[j].v ? ' (empate fica com a esquerda: por isso o merge é estável)' : ''}.`, marks: { [i]: 'cmp', [j]: 'cmp' }, range: rg, depth, ptrs: P() });
        const src = esqMenor ? i : j;
        desce(src);
        if (esqMenor) i++; else j++;
        S.tro++;
        snap({ line: 'copia', msg: `Copia para aux[${k}] (1 movimentação).`, auxMarks: { [k]: 'swap' }, range: rg, depth, ptrs: P() });
        k++;
      }
      while (i <= meio) {
        desce(i); i++; S.tro++;
        snap({ line: 'restoE', msg: `Sobrou na esquerda: copia direto para aux[${k}].`, auxMarks: { [k]: 'swap' }, range: rg, depth, ptrs: P() });
        k++;
      }
      while (j <= dir) {
        desce(j); j++; S.tro++;
        snap({ line: 'restoD', msg: `Sobrou na direita: copia direto para aux[${k}].`, auxMarks: { [k]: 'swap' }, range: rg, depth, ptrs: P() });
        k++;
      }
      for (let x = esq; x <= dir; x++) {
        S.main[x] = S.aux[x];
        S.aux[x] = null;
        S.tro++;
      }
      snap({ line: 'volta', msg: `Devolve o trecho [${esq}..${dir}] ordenado de aux para v (${dir - esq + 1} movimentações).`, marks: Object.fromEntries(todos(dir - esq + 1).map(d => [esq + d, 'min'])), range: rg, depth });
    }
    function ordena(esq, dir, depth) {
      if (esq >= dir) return;
      const meio = Math.floor((esq + dir) / 2);
      snap({ line: 'divide', msg: `Divide [${esq}..${dir}] ao meio: [${esq}..${meio}] e [${meio + 1}..${dir}].`, range: [esq, dir], depth, ptrs: [{ idx: meio, label: 'meio' }] });
      ordena(esq, meio, depth + 1);
      ordena(meio + 1, dir, depth + 1);
      intercala(esq, meio, dir, depth);
    }
    ordena(0, n - 1, 0);
    S.aux = null;
    snap({ line: 'free', msg: `free(aux). Ordenado! ${S.comp} comparações e ${S.tro} movimentações.`, done: new Set(todos(n)) });
    return R.frames;
  }

  /* ---------- Quick (Lomuto) ---------- */
  function quick(valores, opcoes) {
    const pivoMeio = !opcoes || opcoes.pivo !== 'ultimo';
    const R = criaRastro(valores), { S, snap, troca, val } = R;
    const n = S.main.length;
    const done = new Set();
    snap({ line: 'sig', msg: pivoMeio
      ? 'Quick Sort: escolhe um pivô (aqui, o elemento do meio), deixa os menores à esquerda e os maiores à direita, e repete em cada lado.'
      : 'Quick Sort com o pivô no ÚLTIMO elemento (código atual). Experimente com a entrada "ordenado" para ver o pior caso.' });

    function particiona(ini, fim, depth) {
      const rg = [ini, fim];
      if (pivoMeio) {
        const meio = Math.floor((ini + fim) / 2);
        snap({ line: 'meio', msg: `Pivô = elemento do meio, v[${meio}]=${val(meio)}. Ele é trocado com o último para reaproveitar a partição de Lomuto.`, marks: { [meio]: 'pivot' }, range: rg, depth, done, ptrs: [{ idx: meio, label: 'meio' }] });
        troca(meio, fim);
        S.tro++;
        snap({ line: 'meio', msg: 'Pivô posicionado no fim do trecho (esta troca também conta).', marks: { [fim]: 'pivot', [meio]: 'swap' }, range: rg, depth, done });
      }
      const pivo = val(fim);
      let i = ini - 1;
      const Z = () => (i >= ini ? [ini, i] : null);
      snap({ line: 'pivo', msg: `Pivô = ${pivo}. A zona verde-clara vai acumular quem é ≤ ${pivo}.`, marks: { [fim]: 'pivot' }, range: rg, depth, done, ptrs: [{ idx: fim, label: 'pivô' }] });
      for (let j = ini; j < fim; j++) {
        S.comp++;
        const le = val(j) <= pivo;
        snap({ line: 'if', msg: `v[${j}]=${val(j)} ${le ? '≤' : '>'} ${pivo}${le ? ': entra na zona dos menores.' : ': fica de fora.'}`, marks: { [fim]: 'pivot', [j]: 'cmp' }, zone: Z(), range: rg, depth, done, ptrs: [{ idx: j, label: 'j' }, ...(i >= ini ? [{ idx: i, label: 'i' }] : [])] });
        if (le) {
          i++;
          troca(i, j);
          S.tro++;
          snap({ line: 'swap', msg: i === j ? `Troca v[${i}] com ele mesmo (o código conta mesmo assim).` : `Troca v[${i}] com v[${j}]: o ${val(i)} vai para a zona dos menores.`, marks: { [fim]: 'pivot', [i]: 'swap', [j]: 'swap' }, zone: Z(), range: rg, depth, done, ptrs: [{ idx: i, label: 'i' }, { idx: j, label: 'j' }] });
        }
      }
      troca(i + 1, fim);
      S.tro++;
      done.add(i + 1);
      snap({ line: 'final', msg: `Coloca o pivô ${pivo} na posição ${i + 1}: daqui ele não sai mais. Menores à esquerda, maiores à direita.`, marks: { [i + 1]: 'pivot' }, zone: Z(), range: rg, depth, done });
      return i + 1;
    }
    function rec(ini, fim, depth) {
      if (ini < fim) {
        snap({ line: 'rec', msg: `Ordena o trecho [${ini}..${fim}] (profundidade ${depth}).`, range: [ini, fim], depth, done });
        const p = particiona(ini, fim, depth);
        rec(ini, p - 1, depth + 1);
        rec(p + 1, fim, depth + 1);
      } else if (ini === fim) {
        done.add(ini);
      }
    }
    if (n > 1) rec(0, n - 1, 0);
    todos(n).forEach(k => done.add(k));
    snap({ line: 'end', msg: `Ordenado! ${S.comp} comparações e ${S.tro} trocas.`, done });
    return R.frames;
  }

  /* ---------- Heap ---------- */
  function heap(valores) {
    const R = criaRastro(valores), { S, snap, troca, val } = R;
    const n = S.main.length;
    const done = new Set();
    snap({ line: 'sig', msg: 'Heap Sort: enxerga o vetor como uma árvore. Filhos de i ficam em 2i+1 e 2i+2.', heapN: n });

    function refaz(i, tam, fase) {
      let maior = i;
      const esq = 2 * i + 1, dir = 2 * i + 2;
      const base = { heapN: tam, done };
      if (esq < tam) {
        S.comp++;
        snap({ ...base, line: 'esq', msg: `${fase}: compara o pai v[${i}]=${val(i)} com o filho esquerdo v[${esq}]=${val(esq)}.`, marks: { [i]: 'cur', [esq]: 'cmp' }, ptrs: [{ idx: i, label: 'i' }, { idx: esq, label: '2i+1' }] });
        if (val(esq) > val(maior)) maior = esq;
      }
      if (dir < tam) {
        S.comp++;
        snap({ ...base, line: 'dir', msg: `${fase}: compara o maior até agora v[${maior}]=${val(maior)} com o filho direito v[${dir}]=${val(dir)}.`, marks: { [i]: 'cur', [maior]: 'min', [dir]: 'cmp' }, ptrs: [{ idx: i, label: 'i' }, { idx: dir, label: '2i+2' }] });
        if (val(dir) > val(maior)) maior = dir;
      }
      if (maior !== i) {
        troca(i, maior);
        S.tro++;
        snap({ ...base, line: 'swap', msg: `O filho ${val(i)} é maior que o pai: troca e continua descendo (sift-down).`, marks: { [i]: 'swap', [maior]: 'swap' } });
        refaz(maior, tam, fase);
      } else {
        snap({ ...base, line: 'ok', msg: `O pai ${val(i)} já é maior que os filhos: esta subárvore é um max-heap.`, marks: { [i]: 'min' } });
      }
    }
    snap({ line: 'build', msg: `Fase 1: constrói o max-heap de baixo para cima, começando no último nó interno (n/2-1 = ${Math.floor(n / 2) - 1}).`, heapN: n });
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) refaz(i, n, 'Construção');
    snap({ line: 'build', msg: `Max-heap pronto: o maior (${val(0)}) está na raiz.`, heapN: n, marks: { 0: 'pivot' } });
    for (let i = n - 1; i > 0; i--) {
      troca(0, i);
      S.tro++;
      done.add(i);
      snap({ line: 'extrai', msg: `Fase 2: tira o maior da raiz e o põe no fim (posição ${i}). O heap encolhe para ${i} elementos.`, heapN: i, done, marks: { [0]: 'swap', [i]: 'swap' } });
      refaz(0, i, 'Extração');
    }
    todos(n).forEach(k => done.add(k));
    snap({ line: 'end', msg: `Ordenado! ${S.comp} comparações e ${S.tro} trocas.`, heapN: 0, done });
    return R.frames;
  }

  /* ---------- cena introdutória: o que é comparação, troca e movimentação ---------- */
  function metricas() {
    const R = criaRastro([7, 3, 5]), { S, snap, troca } = R;
    snap({ line: 'struct', msg: 'Todo algoritmo recebe um ponteiro para Metricas e conta duas coisas. Vamos ver cada uma.' });
    S.comp++;
    snap({ line: 'comp', msg: 'COMPARAÇÃO: olhar dois valores do vetor (7 > 3?). Conta +1. Testes de laço como i < n NÃO contam.', marks: { 0: 'cmp', 1: 'cmp' } });
    troca(0, 1); S.tro++;
    snap({ line: 'tro', msg: 'TROCA: dois elementos trocam de lugar. Conta +1. Usada por Bubble, Selection, Quick e Heap.', marks: { 0: 'swap', 1: 'swap' } });
    S.comp++;
    snap({ line: 'comp', msg: 'Outra comparação: 7 > 5?', marks: { 1: 'cmp', 2: 'cmp' } });
    const chave = S.main[2]; S.main[2] = null; S.lifted = { idx: 2, item: chave };
    snap({ line: 'tro', msg: 'MOVIMENTAÇÃO: Insertion e Merge não trocam pares, eles copiam ou deslocam um elemento.', ptrs: [{ idx: 2, label: 'chave' }] });
    S.main[2] = S.main[1]; S.main[1] = null; S.lifted.idx = 1; S.tro++;
    snap({ line: 'tro', msg: 'Cada deslocamento/cópia conta +1 no mesmo campo trocas (critério documentado no README).', marks: { 2: 'swap' } });
    S.main[1] = chave; S.lifted = null;
    snap({ line: 'end', msg: 'Por isso os contadores são unsigned long long: com n = 100.000 passam de 4 bilhões.', done: new Set([0, 1, 2]) });
    return R.frames;
  }

  /* ---------- código exibido (enxuto, fiel a src/) ---------- */
  const CODIGO = {
    metricas: [
      ['struct', '/* src/metricas.h */'],
      ['struct', 'typedef struct {'],
      ['comp', '    unsigned long long comparacoes;'],
      ['tro', '    unsigned long long trocas;  /* trocas OU movimentações */'],
      ['struct', '} Metricas;'],
      [null, ''],
      ['struct', '/* src/algoritmos.h: o contrato das seis funções */'],
      ['struct', 'void bubbleSort   (int v[], int n, Metricas *m);'],
      ['struct', 'void selectionSort(int v[], int n, Metricas *m);'],
      ['struct', 'void insertionSort(int v[], int n, Metricas *m);'],
      ['struct', 'void mergeSort    (int v[], int n, Metricas *m);'],
      ['struct', 'void quickSort    (int v[], int n, Metricas *m);'],
      ['struct', 'void heapSort     (int v[], int n, Metricas *m);'],
      ['end', '/* main.c: 6 algoritmos sobre a MESMA entrada (srand(42)) */'],
    ],
    bubble: [
      ['sig', 'void bubbleSort(int v[], int n, Metricas *m) {'],
      ['for_i', '  for (int i = 0; i < n - 1; i++) {'],
      [null, '    int trocou = 0;'],
      [null, '    for (int j = 0; j < n-i-1; j++) {'],
      ['if', '      m->comparacoes++;'],
      ['if', '      if (v[j] > v[j+1]) {'],
      ['swap', '        int aux = v[j]; v[j] = v[j+1]; v[j+1] = aux;'],
      ['swap', '        trocou = 1;'],
      ['swap', '        m->trocas++;'],
      [null, '      }'],
      [null, '    }'],
      ['break', '    if (!trocou)'],
      ['break', '      break;'],
      [null, '  }'],
      ['end', '}'],
    ],
    selection: [
      ['sig', 'void selectionSort(int v[], int n, Metricas *m) {'],
      [null, '  for (int i = 0; i < n - 1; i++) {'],
      ['min', '    int minIndex = i;'],
      [null, '    for (int j = i + 1; j < n; j++) {'],
      ['if', '      m->comparacoes++;'],
      ['if', '      if (v[j] < v[minIndex])'],
      ['upd', '        minIndex = j;'],
      [null, '    }'],
      ['test', '    if (minIndex != i) {'],
      ['swap', '      int aux = v[i]; v[i] = v[minIndex]; v[minIndex] = aux;'],
      ['swap', '      m->trocas++;'],
      [null, '    }'],
      [null, '  }'],
      ['end', '}'],
    ],
    insertion: [
      ['sig', 'void insertionSort(int v[], int n, Metricas *m) {'],
      [null, '  for (int i = 1; i < n; i++) {'],
      ['chave', '    int chave = v[i];'],
      ['chave', '    int j = i - 1;'],
      [null, '    while (j >= 0) {'],
      ['if', '      m->comparacoes++;'],
      ['if', '      if (v[j] > chave) {'],
      ['shift', '        v[j + 1] = v[j];'],
      ['shift', '        m->trocas++;  /* deslocamento */'],
      ['shift', '        j--;'],
      [null, '      } else break;'],
      [null, '    }'],
      ['put', '    v[j + 1] = chave;'],
      [null, '  }'],
      ['end', '}'],
    ],
    merge: [
      ['intercala', 'static void intercala(v, aux, esq, meio, dir, m) {'],
      ['intercala', '  int i = esq, j = meio + 1, k = esq;'],
      [null, '  while (i <= meio && j <= dir) {'],
      ['cmp', '    m->comparacoes++;'],
      ['cmp', '    if (v[i] <= v[j]) aux[k] = v[i++];'],
      ['cmp', '    else              aux[k] = v[j++];'],
      ['copia', '    m->trocas++; k++;   /* movimentação */'],
      [null, '  }'],
      ['restoE', '  while (i <= meio) { aux[k++] = v[i++]; m->trocas++; }'],
      ['restoD', '  while (j <= dir)  { aux[k++] = v[j++]; m->trocas++; }'],
      ['volta', '  for (x = esq; x <= dir; x++) { v[x] = aux[x]; m->trocas++; }'],
      [null, '}'],
      ['divide', 'static void ordena(v, aux, esq, dir, m) {'],
      ['divide', '  if (esq >= dir) return;'],
      ['divide', '  int meio = (esq + dir) / 2;'],
      ['divide', '  ordena(v, aux, esq, meio, m);'],
      ['divide', '  ordena(v, aux, meio + 1, dir, m);'],
      ['intercala', '  intercala(v, aux, esq, meio, dir, m);'],
      [null, '}'],
      ['n2', 'void mergeSort(int v[], int n, Metricas *m) {'],
      ['n2', '  if (n < 2) return;'],
      ['malloc', '  int *aux = malloc(n * sizeof(int));'],
      ['malloc', '  if (aux == NULL) { ... exit(EXIT_FAILURE); }'],
      [null, '  ordena(v, aux, 0, n - 1, m);'],
      ['free', '  free(aux);'],
      [null, '}'],
    ],
    quick: [
      ['pivo', 'static int particiona(int v[], int ini, int fim, Metricas *m) {'],
      ['meio', '  /* pivô do meio: troca v[meio] com v[fim] (m->trocas++) */'],
      ['pivo', '  int pivo = v[fim];'],
      ['pivo', '  int i = ini - 1;'],
      [null, '  for (int j = ini; j < fim; j++) {'],
      ['if', '    m->comparacoes++;'],
      ['if', '    if (v[j] <= pivo) {'],
      ['swap', '      i++; troca(v[i], v[j]);'],
      ['swap', '      m->trocas++;'],
      [null, '    }'],
      [null, '  }'],
      ['final', '  troca(v[i + 1], v[fim]); m->trocas++;'],
      ['final', '  return i + 1;'],
      [null, '}'],
      ['rec', 'static void quickSortRec(int v[], int ini, int fim, Metricas *m) {'],
      ['rec', '  if (ini < fim) {'],
      ['rec', '    int p = particiona(v, ini, fim, m);'],
      ['rec', '    quickSortRec(v, ini, p - 1, m);'],
      ['rec', '    quickSortRec(v, p + 1, fim, m);'],
      [null, '  }'],
      [null, '}'],
      ['sig', 'void quickSort(int v[], int n, Metricas *m) { if (n > 1) quickSortRec(v, 0, n-1, m); }'],
    ],
    heap: [
      ['sig', 'static void refazHeap(int v[], int i, int n, Metricas *m) {'],
      [null, '  int maior = i, esq = 2*i + 1, dir = 2*i + 2;'],
      ['esq', '  if (esq < n) { m->comparacoes++;'],
      ['esq', '    if (v[esq] > v[maior]) maior = esq; }'],
      ['dir', '  if (dir < n) { m->comparacoes++;'],
      ['dir', '    if (v[dir] > v[maior]) maior = dir; }'],
      ['ok', '  if (maior != i) {'],
      ['swap', '    troca(v[i], v[maior]); m->trocas++;'],
      ['swap', '    refazHeap(v, maior, n, m);'],
      [null, '  }'],
      [null, '}'],
      [null, 'void heapSort(int v[], int n, Metricas *m) {'],
      ['build', '  for (int i = n/2 - 1; i >= 0; i--)'],
      ['build', '    refazHeap(v, i, n, m);'],
      ['extrai', '  for (int i = n - 1; i > 0; i--) {'],
      ['extrai', '    troca(v[0], v[i]); m->trocas++;'],
      ['extrai', '    refazHeap(v, 0, i, m);'],
      [null, '  }'],
      ['end', '}'],
    ],
  };

  const ALGOS = {
    metricas:  { nome: 'O que contamos', gera: metricas, rotuloTrocas: 'trocas / movimentações', arquivo: 'src/metricas.h', complexidade: 'contrato comum aos 6 algoritmos', fixo: true },
    bubble:   { nome: 'Bubble Sort',    gera: bubble,    rotuloTrocas: 'trocas',         arquivo: 'src/basicos/bubble.c',     complexidade: 'O(n²) · melhor caso O(n)' },
    selection: { nome: 'Selection Sort', gera: selection, rotuloTrocas: 'trocas',         arquivo: 'src/basicos/selection.c',  complexidade: 'O(n²) sempre' },
    insertion: { nome: 'Insertion Sort', gera: insertion, rotuloTrocas: 'movimentações',  arquivo: 'src/basicos/insertion.c',  complexidade: 'O(n²) · melhor caso O(n)' },
    merge:     { nome: 'Merge Sort',     gera: merge,     rotuloTrocas: 'movimentações',  arquivo: 'src/avancados/merge.c',    complexidade: 'O(n log n) sempre · memória O(n)' },
    quick:     { nome: 'Quick Sort',     gera: quick,     rotuloTrocas: 'trocas',         arquivo: 'src/avancados/quick.c',    complexidade: 'O(n log n) médio · O(n²) pior' },
    heap:      { nome: 'Heap Sort',      gera: heap,      rotuloTrocas: 'trocas',         arquivo: 'src/avancados/heap.c',     complexidade: 'O(n log n) sempre · memória O(1)' },
  };
  Object.keys(ALGOS).forEach(k => { ALGOS[k].codigo = CODIGO[k]; });

  if (typeof module !== 'undefined' && module.exports) module.exports = ALGOS;
  else global.ALGOS = ALGOS;
})(typeof window !== 'undefined' ? window : globalThis);
