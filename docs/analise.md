# Análise Experimental de Desempenho

Dados: [`docs/resultados.csv`](resultados.csv), gerado por `make bench` (`src/bench.c`), com
`-O2`, 5 repetições por combinação e média dos tempos. Três tipos de entrada: `aleatorio`,
`crescente` e `decrescente`.

## 1. Tabela-resumo

Tempo médio (ms) com n = 10.000 (o maior tamanho comum aos seis algoritmos no CSV):

| Algoritmo | Aleatório | Crescente | Decrescente | Comparações (aleatório) | Trocas/mov. (aleatório) |
|---|---:|---:|---:|---:|---:|
| Bubble | 199,6 | 0,007 | 242,0 | 49.983.701 | 24.981.525 |
| Selection | 104,8 | 104,7 | 101,9 | 49.995.000 | 9.988 |
| Insertion | 37,7 | 0,018 | 73,7 | 24.900.921 | 24.890.930 |
| Merge | 0,76 | 0,19 | 0,24 | 120.491 | 267.232 |
| Quick | 0,49 | 0,12 | 0,15 | 152.438 | 80.388 |
| Heap | 0,78 | 0,58 | 0,58 | 235.333 | 124.189 |

Com n = 50.000 (só os O(n log n) foram medidos nesse tamanho), os três ficam abaixo de
5 ms em todos os tipos de entrada: Merge 4,27 ms, Quick 2,80 ms e Heap 4,76 ms (aleatório).

## 2. Critério de contagem de trocas e movimentações

| Algoritmo | O que conta em `comparacoes` | O que conta em `trocas` |
|---|---|---|
| Bubble | cada `v[j] > v[j+1]` | cada **troca** de dois vizinhos |
| Selection | cada `v[j] < v[minIndex]` | cada **troca**, só quando `minIndex != i` |
| Insertion | cada `v[j] > chave`, inclusive a que falha e encerra o `while` | cada **movimentação** (deslocamento de um elemento uma casa à direita) |
| Merge | cada `v[i] <= v[j]` na intercalação | cada **movimentação**: cópia para `aux` e cópia de volta para `v` |
| Quick | cada `v[j] <= pivo` na partição | cada **troca** na partição (inclusive `i == j`) e a troca final do pivô |
| Heap | cada comparação pai × filho no `refazHeap` | cada **troca** no sift-down e cada troca raiz ↔ fim na extração |

Testes de laço (`i < n`, `j >= 0`) **não** são contados. Insertion e Merge não trocam pares:
movem um elemento por vez, por isso o campo `trocas` guarda movimentações. Observação: no
Quick, a troca que leva o elemento do meio para o fim antes de particionar (pivô do meio)
não é contada na versão atual do código.

## 3. Comparação com a teoria

**Quanto o tempo cresce quando n dobra (5.000 → 10.000)?** Para O(n²), o esperado é 4×; para
O(n log n), 2 × log(10.000)/log(5.000) ≈ 2,16×.

| Algoritmo | Tempo (aleatório) | Comparações (aleatório) | Esperado |
|---|---:|---:|---:|
| Bubble | 4,74× | 4,00× | 4× |
| Selection | 4,15× | 4,00× | 4× |
| Insertion | 4,33× | 3,98× | 4× |
| Merge | 2,35× | 2,18× | 2,16× |
| Quick | 2,16× | 2,21× | 2,16× |
| Heap | 2,10× | 2,18× | 2,16× |

**E de 10.000 → 50.000 (O(n log n))?** O esperado é 5 × log(50.000)/log(10.000) ≈ 5,87×.
Medido: Merge 5,64×, Quick 5,72×, Heap 6,07× no tempo, e 5,96×, 6,13× e 5,99× nas comparações.
As contagens de comparações batem quase exatamente com a teoria; os tempos oscilam um pouco
mais, por causa de cache e da resolução do `clock()`.

**Como o tipo de entrada muda o comportamento?**

- **Bubble e Insertion com vetor crescente:** viram O(n). Com n = 10.000 fazem 9.999
  comparações e 0 trocas, e levam ~0,01 ms contra 200 ms e 38 ms no aleatório. No Bubble é a
  flag `trocou` que encerra o laço após a primeira passada; no Insertion, cada chave para na
  primeira comparação.
- **Selection é indiferente à entrada:** sempre faz n(n−1)/2 = 49.995.000 comparações, por
  isso o tempo é ~104 ms nos três tipos. Só as trocas mudam: 0 no crescente, 5.000 (n/2) no
  decrescente.
- **Decrescente é o pior caso do Bubble e do Insertion:** o número de trocas/movimentações
  chega ao máximo, n(n−1)/2 = 49.995.000, o dobro do aleatório. Por isso o Insertion leva
  73,7 ms no decrescente contra 37,7 ms no aleatório.
- **Quick com pivô do meio:** crescente e decrescente são os **melhores** casos (0,12 e
  0,15 ms contra 0,49 ms no aleatório, de 3 a 4 vezes mais rápido), porque o elemento do meio
  divide o vetor em duas metades quase iguais. Com pivô fixo no fim, essas mesmas entradas
  seriam o pior caso, O(n²).
- **Merge** faz sempre o mesmo número de movimentações (267.232 com n = 10.000), qualquer que
  seja a entrada, pois copia tudo para o auxiliar e de volta em todo nível. Só as comparações
  caem com entrada ordenada (69.008 contra 120.491).
- **Heap** mantém O(n log n) nos três tipos (0,58–0,78 ms), sem melhor nem pior caso marcantes.

**Bubble × Selection:** os dois fazem ~50 milhões de comparações no aleatório, mas o Bubble
leva quase o dobro do tempo (200 ms contra 105 ms) porque faz 25 milhões de trocas, contra
menos de 10 mil do Selection.

**Bubble × Insertion:** no aleatório, o número de trocas do Bubble (24.981.525) é praticamente
igual ao de movimentações do Insertion (24.890.930). Não é coincidência: os dois corrigem uma
**inversão** por troca/deslocamento, e um vetor aleatório tem cerca de n²/4 inversões.

## 4. Resultados que não bateram com a teoria (e hipóteses)

1. **Bubble cresce mais que 4× no aleatório (4,74×).** A contagem de comparações cresce
   exatamente 4×, então a diferença está no custo de cada passo. Hipótese: no aleatório o
   `if (v[j] > v[j+1])` é imprevisível e o processador erra muito a **previsão de desvio**;
   com vetores maiores, o efeito de cache também pesa. No decrescente, em que o desvio é
   sempre o mesmo, o fator fica em 3,90×.
2. **Merge cresce um pouco acima do esperado (2,35× e 5,64×–5,93×) e é mais lento que o
   Quick**, mesmo com menos comparações (120.491 contra 152.438). Hipótese: o Merge faz mais
   movimentações de memória (267.232 contra 80.388), e copiar para o vetor auxiliar e de volta
   custa mais que comparar.
3. **Tempos de n = 100 e 1.000 dos algoritmos rápidos são pouco confiáveis** (0,001 a 0,06 ms):
   estão perto da resolução do `clock()`, e por isso a média das 5 repetições é importante.

## 5. Limitações do experimento

- O CSV atual mede n = 100, 1.000, 5.000 e 10.000 para os O(n²) e até 50.000 para os
  O(n log n). O enunciado pede 1.000, 5.000, 10.000 e 50.000 para os seis e 500.000 para
  Merge, Quick e Heap. Por isso a razão "50.000 / 10.000" dos quadráticos foi substituída
  pela razão "10.000 / 5.000", que testa a mesma hipótese (n² → 4× quando n dobra).
- O `bench.c` não fixa a semente com `srand(42)` e gera um vetor aleatório novo em cada
  repetição; as métricas do tipo `aleatorio` são, portanto, médias de 5 vetores diferentes.
