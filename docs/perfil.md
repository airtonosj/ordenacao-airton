# Perfil de execução

## Objetivo

Medir onde o tempo é gasto e como ele cresce com o tamanho da entrada, para
confrontar a medição experimental com a análise assintótica dos seis algoritmos.

## 1. Perfil com gprof

O roteiro sugere o `gprof`, que funciona em duas etapas: o programa é compilado com
`-pg`, a execução grava amostras em `gmon.out` e o `gprof` transforma esse arquivo
em um perfil por função.

### Como reproduzir

```bash
make profile
```

O alvo do Makefile:

```make
$(PROF_TARGET): $(SRCS)
	$(CC) $(WARN) $(PROF_FLAGS) -o $@ $(SRCS)

profile: $(PROF_TARGET)
	rm -f gmon.out
	./$(PROF_TARGET) $(N) $(ALG)
	gprof ./$(PROF_TARGET)$(EXE) gmon.out > $(DOCS)/perfil_bruto.txt
```

com `PROF_FLAGS = -pg -g -O0`, `N ?= 50000` e `ALG` vazio por padrão (os seis
algoritmos). `EXE` vale `.exe` no Windows e fica vazio no Linux. O `-O0` é
necessário para que as funções auxiliares `static` (`ordena` e `intercala`) não
sejam embutidas no chamador e possam aparecer separadas no relatório. O tamanho e o
algoritmo são ajustáveis na linha de comando:

```bash
make profile N=50000 ALG=merge
```

A saída completa do `gprof` fica em [`docs/perfil_bruto.txt`](perfil_bruto.txt).

### Resultado obtido (Linux, WSL)

Execução de 01/12/2026 no Ubuntu rodando no WSL 2 (gcc 15.2.0, GNU gprof 2.46), com
`make profile N=50000`: os seis algoritmos sobre o mesmo vetor aleatório de 50.000
elementos. Perfil plano (topo de [`docs/perfil_bruto.txt`](perfil_bruto.txt)):

```
  %   cumulative   self              self     total
 time   seconds   seconds    calls   s/call   s/call  name
 60.69     11.38    11.38        1    11.38    11.38  bubbleSort
 22.40     15.58     4.20        1     4.20     4.20  selectionSort
 16.69     18.71     3.13        1     3.13     3.13  insertionSort
  0.11     18.73     0.02    74999     0.00     0.00  refazHeap
  0.05     18.74     0.01    49999     0.00     0.00  intercala
  0.05     18.75     0.01    33373     0.00     0.00  particiona
  0.00     18.75     0.00        1     0.00     0.02  heapSort
  0.00     18.75     0.00        1     0.00     0.01  mergeSort
  0.00     18.75     0.00        1     0.00     0.01  ordena
  0.00     18.75     0.00        1     0.00     0.01  quickSort
  0.00     18.75     0.00        1     0.00     0.01  quickSortRec
```

### Interpretação

**Onde está o tempo.** Os três algoritmos quadráticos consomem **99,8%** dos 18,75 s:
Bubble 60,7%, Selection 22,4% e Insertion 16,7%. Os três O(n log n) somam cerca de 0,2%.

**Isso bate com a teoria?** Sim. Com n = 50.000, Bubble e Selection fazem ~1,25 bilhão de
comparações (n²/2) e Merge, Quick e Heap fazem entre 0,7 e 1,4 milhão (≈ n log n), uma
diferença de mil vezes, exatamente a proporção de tempo do perfil. A ordem entre os
quadráticos também se explica pelas contagens:

- o **Bubble** é o mais lento porque, além das comparações, faz ~623 milhões de trocas;
- o **Selection** faz o mesmo número de comparações, mas só ~50 mil trocas, e leva um terço
  do tempo;
- o **Insertion** faz metade das comparações (~623 milhões, já que para assim que acha o lugar)
  e é o mais rápido dos três.

**Por que Merge, Quick e Heap quase não aparecem?** O gprof mede o tempo por **amostragem**:
a cada 10 ms ("Each sample counts as 0.01 seconds") ele anota qual função estava executando.
Esses três algoritmos terminam em poucos milissegundos cada, então recebem só 1 ou 2
amostras (0,01 a 0,02 s), e o valor deles é estatisticamente impreciso. Para medi-los bem
é preciso um n bem maior, ou rodar só um deles: `make profile N=1000000 ALG=merge`.

**O que a coluna `calls` revela.** A contagem de chamadas não é amostrada, é exata, e confere
com a análise dos algoritmos:

| Função | Chamadas | Por quê |
|---|---:|---|
| `intercala` | 49.999 | o Merge faz exatamente **n − 1** intercalações |
| `refazHeap` | 74.999 (+ 687.387 recursivas) | **n/2** chamadas na construção (25.000) + **n − 1** na extração (49.999); as recursivas são as descidas do sift-down: em média ~9 por chamada, nunca mais que log₂ n ≈ 15,6 |
| `ordena` | 1 (+ 99.998 recursivas) | a árvore de recursão do Merge tem **2n − 1** nós |
| `particiona` | 33.373 | uma partição por subvetor com 2 ou mais elementos; menos que n − 1 porque subvetores de tamanho 0 ou 1 não são particionados |

No perfil plano, `ordena` e `quickSortRec` aparecem com **1** chamada porque o gprof
separa a chamada externa das recursivas: no grafo de chamadas elas aparecem como
`1+99998` e `1+66746`.

**Por que `-O0`?** Com `-O2`, o compilador embute funções pequenas (`intercala`, `refazHeap`,
`particiona`) dentro de quem as chama, e elas somem do perfil. Com `-O0` cada função continua
separada, ao custo de tempos absolutos maiores que os do `make` normal.

### Primeira tentativa: Windows (MSYS2)

Antes da migração para o Linux, o projeto foi desenvolvido no Windows com MSYS2. Lá o
binário com `-pg` era gerado e o `gmon.out` também, mas o perfil plano saía **vazio**
(`no time accumulated`):

| Verificação | Resultado |
|---|---|
| O `gmon.out` é gerado? | Sim |
| O binário está instrumentado? | Sim — o símbolo `_mcount` está presente |
| O `gprof` lê o arquivo? | Sim, mas não encontra amostras |
| O cabeçalho do `gmon.out` é válido? | **Não** — os primeiros bytes não correspondem ao formato esperado |

Um programa mínimo de teste reproduziu o mesmo comportamento: era uma **incompatibilidade
do runtime do MinGW-w64 com o gprof**, não um defeito do projeto. O enunciado exige
ambiente Linux; no WSL o gprof funcionou sem nenhuma mudança no Makefile.

## 2. Cronometragem com `clock()`

Além do gprof, o `sort_main` mede o tempo de cada algoritmo com o cronômetro da biblioteca
padrão:

```c
clock_t ini = clock();
ALGS[k].fn(v, n, &m);
clock_t fim = clock();
double ms = 1000.0 * (double)(fim - ini) / CLOCKS_PER_SEC;
```

O cronômetro envolve **apenas a chamada de ordenação**. A geração do vetor com
`rand()` e a cópia para o vetor de trabalho ficam fora da medição, e a semente é
fixa (`srand(42)`), então todas as execuções partem da mesma entrada.

Reprodução:

```bash
make
./sort_main 1000
./sort_main 10000
./sort_main 100000
```

Sem o nome do algoritmo, os seis são executados sobre a mesma entrada. Com o nome
(`./sort_main 100000 merge`), só um é medido.

## 3. Resultados

Ambiente: Windows 10/11, MSYS2 UCRT64, gcc 16.2.0, compilação `-O2`.
Entrada: vetor de inteiros aleatórios entre 0 e 999.999, semente 42.

> Medição feita antes da troca do pivô do Quick para o elemento do meio; a coluna `quick`
> reflete o pivô no último elemento. Os resultados por tipo de entrada, já com o pivô do
> meio, estão em [`docs/analise.md`](analise.md).

### Tempo de execução (ms)

| n | bubble | selection | insertion | merge | quick | heap |
|---|---|---|---|---|---|---|
| 1.000 | 1 | 2 | <1 | <1 | <1 | <1 |
| 10.000 | 123 | 200 | 33 | 1 | 1 | 1 |
| 100.000 | 24.016 | 18.336 | 2.943 | 14 | 10 | 13 |

### Comparações

| n | bubble | selection | insertion | merge | quick | heap |
|---|---|---|---|---|---|---|
| 1.000 | 499.200 | 499.500 | 248.005 | 8.713 | 10.054 | 16.856 |
| 10.000 | 49.994.535 | 49.995.000 | 24.855.183 | 120.439 | 166.471 | 235.266 |
| 100.000 | 4.999.844.889 | 4.999.950.000 | 2.504.999.962 | 1.536.713 | 1.999.033 | 3.019.735 |

## 4. Discussão

### Crescimento com o tamanho da entrada

De n = 10.000 para n = 100.000 a entrada cresce **10 vezes**. O esperado é:

- algoritmos O(n²): tempo ~100 vezes maior;
- algoritmos O(n log n): tempo ~10 × (log 100.000 / log 10.000) ≈ **16 vezes** maior.

Medido:

| Algoritmo | 10.000 → 100.000 | Fator | Classe |
|---|---|---|---|
| bubble | 123 ms → 24.016 ms | ~195× | O(n²) |
| selection | 200 ms → 18.336 ms | ~92× | O(n²) |
| insertion | 33 ms → 2.943 ms | ~89× | O(n²) |
| merge | 120.439 → 1.536.713 comparações | ~12,8× | O(n log n) |
| quick | 166.471 → 1.999.033 comparações | ~12,0× | O(n log n) |
| heap | 235.266 → 3.019.735 comparações | ~12,8× | O(n log n) |

O fator do bubble acima de 100× se explica pela memória cache: com 100.000
elementos o vetor não cabe mais no cache do processador, e cada comparação passa a
custar mais caro. Já o fator abaixo de 100× no selection e no insertion vem da
contagem de comparações, que é exatamente n(n−1)/2 no selection — 100 vezes maior —
mas cujo custo por comparação cai quando o laço interno é curto.

O ponto central do trabalho aparece com clareza: em n = 100.000, os três
quadráticos levam de **3 a 24 segundos**, enquanto os três O(n log n) terminam em
**10 a 14 milissegundos** — cerca de **mil vezes mais rápido**.

### O estouro do contador de 32 bits

A primeira medição em n = 100.000 produziu um resultado impossível:

```
selection  n=100000  comparações=704982704
```

O valor analítico para o selection é n(n−1)/2 = 100.000 × 99.999 / 2 =
**4.999.950.000**. A diferença entre os dois valores era exatamente 2³²:

```
4.999.950.000 − 704.982.704 = 4.294.967.296 = 2³²
```

Ou seja, o contador havia dado a volta. A causa estava na declaração dos campos da
estrutura `Metricas`:

```c
unsigned long comparacoes;   /* 32 bits no Windows, 64 bits no Linux */
```

O Windows usa o modelo de dados **LLP64**, em que `long` tem 32 bits, enquanto o
Linux usa **LP64**, em que `long` tem 64 bits. O roteiro foi escrito para Linux e
não previa o problema; aqui, qualquer contagem acima de 4.294.967.295 voltava a
zero. O bubble e o selection estouram em n ≈ 92.000; o insertion estouraria em
torno de n ≈ 130.000.

A correção foi trocar o tipo por `unsigned long long`, que tem no mínimo 64 bits em
qualquer plataforma, e ajustar os formatadores de `printf` de `%lu` para `%llu` em
`src/main.c` e `tests/test_basic.c` — tipo e formato precisam andar juntos, senão o
`printf` lê apenas metade do valor. Após a correção, as medições passaram a
coincidir com o valor analítico:

```
selection  n=100000  comparações=4999950000
bubble     n=100000  comparações=4999844889
```

O bubble fica ligeiramente abaixo de 4.999.950.000 porque a flag `trocou` encerra o
laço antes da última passada, quando o vetor já está ordenado.

Esse episódio é um exemplo prático de problema de portabilidade: o mesmo
código-fonte compila e executa nos dois sistemas, mas produz resultados diferentes.
Vale notar que a categoria `portability` do cppcheck não sinalizou o caso — o que
reforça que a análise estática não substitui a conferência dos resultados.

## 5. Conclusão

No Linux (WSL), o `gprof` confirmou a análise assintótica: os três algoritmos O(n²) concentram
99,8% do tempo de execução com n = 50.000, e a contagem exata de chamadas (`calls`) bate com a
estrutura de cada algoritmo: n − 1 intercalações no Merge, n/2 + (n − 1) chamadas de
`refazHeap` no Heap. Merge, Quick e Heap quase não aparecem porque terminam antes de
acumular amostras de 10 ms.

A cronometragem com `clock()` mostrou o mesmo quadro: dobrando ou decuplicando a entrada, os
quadráticos crescem com o quadrado do tamanho, e em 100.000 elementos a diferença entre as
duas classes chega a três ordens de grandeza.

O processo também revelou dois problemas de plataforma, ambos documentados: o `gprof` não
funciona com o MinGW no Windows (resolvido com o WSL) e os contadores de 32 bits estouravam
no Windows (resolvido com `unsigned long long`).
