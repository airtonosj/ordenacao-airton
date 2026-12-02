# Ordenação em C

**Integrantes:** Airton Junior, José Mauro · **Turma:** Algoritmos e Estruturas de Dados — BICT/UFMA
**Repositório:** https://github.com/airtonosj/ordenacao-airton

## Sobre o projeto

Trabalho prático de Estrutura de Dados: implementação, teste e análise experimental
de seis algoritmos de ordenação em C, com contagem de comparações e movimentações,
testes automatizados, análise estática, cobertura de código e perfil de execução.

Os algoritmos foram implementados do zero, sem bibliotecas de ordenação, seguindo o
contrato de `src/algoritmos.h`:

```c
void bubbleSort   (int v[], int n, Metricas *m);
void selectionSort(int v[], int n, Metricas *m);
void insertionSort(int v[], int n, Metricas *m);
void mergeSort    (int v[], int n, Metricas *m);
void quickSort    (int v[], int n, Metricas *m);
void heapSort     (int v[], int n, Metricas *m);
```

Cada função ordena o vetor **in place** (exceto o merge, que usa vetor auxiliar) e
atualiza os contadores da estrutura `Metricas`.

## Estrutura do repositório

```
.
├── Makefile
├── README.md
├── src/
│   ├── algoritmos.h        contrato das seis funções
│   ├── metricas.h          estrutura Metricas (comparações e trocas)
│   ├── main.c              programa de medição de tempo e métricas
│   ├── bench.c             benchmark que gera docs/resultados.csv
│   ├── basicos/            bubble.c  selection.c  insertion.c
│   └── avancados/          merge.c   quick.c      heap.c
├── tests/
│   └── test_basic.c        testes de corretude e de métricas
└── docs/
    ├── analise.md          análise experimental (benchmark × teoria)
    ├── resultados.csv      dados do benchmark (make bench)
    ├── cppcheck.md         análise estática
    ├── cppcheck_bruto.txt  saída bruta do cppcheck
    ├── cobertura.md        cobertura de testes com gcov
    ├── gcov/               resumo.txt + um .gcov por algoritmo
    ├── perfil.md           perfil de execução e resultados
    ├── perfil_bruto.txt    saída bruta do gprof
    └── uso-ia.md           declaração de uso de inteligência artificial
```

## Como compilar e executar

Requisitos: Linux (nativo ou WSL, como pede o enunciado) com `gcc`, `make`, `cppcheck`,
`gcov` e `gprof`. No Ubuntu: `sudo apt install build-essential cppcheck`.

O projeto também compila no Windows com MSYS2 (terminal **UCRT64**; fora dele o `gcc` pode
não encontrar uma pasta temporária gravável), mas lá o `gprof` não funciona (ver
[`docs/perfil.md`](docs/perfil.md)).

| Comando | O que faz |
|---|---|
| `make` | compila os seis algoritmos e o `main.c`, gerando `sort_main` |
| `make test` | compila e executa a suíte de testes (`test_basic`) |
| `make cppcheck` | roda a análise estática em `src/` e `tests/` e grava `docs/cppcheck_bruto.txt` |
| `make coverage` | recompila com `--coverage -O0`, executa os testes e grava o relatório do `gcov` em `docs/gcov/` |
| `make profile [N=50000] [ALG=merge]` | recompila com `-pg -O0`, roda o `gprof` e grava `docs/perfil_bruto.txt` |
| `make bench` | roda o benchmark (`src/bench.c`) e grava `docs/resultados.csv` |
| `make clean` | remove binários, objetos e artefatos de cobertura |

Medição de tempo e contagem de métricas:

```bash
make
./sort_main 10000            # os seis algoritmos com n = 10000
./sort_main 100000 merge     # apenas o merge, com n = 100000
```

A saída tem o formato:

```
merge      n=10000  tempo=1.000 ms  comparações=120439  trocas=267232
```

## Algoritmos

| Algoritmo | Estratégia | Melhor | Médio | Pior | Estável | Memória extra |
|---|---|---|---|---|---|---|
| Bubble | trocas entre vizinhos | O(n) | O(n²) | O(n²) | sim | O(1) |
| Selection | seleciona o menor e troca | O(n²) | O(n²) | O(n²) | não | O(1) |
| Insertion | insere na posição correta | O(n) | O(n²) | O(n²) | sim | O(1) |
| Merge | divisão e conquista + intercalação | O(n log n) | O(n log n) | O(n log n) | sim | O(n) |
| Quick | divisão e conquista (Lomuto, pivô do meio) | O(n log n) | O(n log n) | O(n²) | não | O(log n) pilha (média) |
| Heap | seleção com max-heap | O(n log n) | O(n log n) | O(n log n) | não | O(1) |

Observações de implementação:

- o **bubble** tem a otimização da flag `trocou`: se uma passada inteira não troca
  nada, o laço termina. Por isso o melhor caso é O(n);
- o **merge** aloca o vetor auxiliar **uma única vez**, em `mergeSort`, e o repassa
  para as funções recursivas — não há `malloc` dentro da recursão;
- o **quick** usa o esquema de partição de Lomuto com o **elemento do meio** como pivô
  (trocado com o último antes de particionar). Com pivô fixo no fim, a entrada já
  ordenada seria o pior caso, O(n²); com o pivô do meio ela vira um dos melhores casos;
- o **heap** constrói o max-heap de baixo para cima e extrai o máximo sucessivamente.

### Convenção das métricas

- `comparacoes`: cada comparação entre dois elementos do vetor;
- `trocas`: cada troca de dois elementos **ou** cada movimentação (cópia,
  deslocamento) quando o algoritmo não troca diretamente — é o caso do merge, que
  copia para o vetor auxiliar e de volta.

## Resultados

### Benchmark (`make bench`)

Os dados completos, com três tipos de entrada (aleatória, crescente e decrescente) e 5
repetições por combinação, estão em [`docs/resultados.csv`](docs/resultados.csv) e são
discutidos em [`docs/analise.md`](docs/analise.md). Destaques com n = 10.000:

- com entrada aleatória ou decrescente, os O(n²) levam de 38 a 242 ms; os O(n log n)
  ficam abaixo de 1 ms;
- quando n dobra, o tempo dos O(n²) cresce ~4× e o dos O(n log n) ~2,2×, como prevê a teoria;
- com entrada crescente, Bubble e Insertion viram O(n) (~0,01 ms), e o Quick com pivô do
  meio fica de 3 a 4 vezes mais rápido que com entrada aleatória.

### Medição com `sort_main`

Ambiente: Windows, MSYS2 UCRT64, gcc 16.2.0, `-O2`. Entrada aleatória (semente 42).
Medição anterior à troca do pivô do Quick para o elemento do meio.

Tempo de execução em milissegundos:

| n | bubble | selection | insertion | merge | quick | heap |
|---|---|---|---|---|---|---|
| 1.000 | 1 | 2 | <1 | <1 | <1 | <1 |
| 10.000 | 123 | 200 | 33 | 1 | 1 | 1 |
| 100.000 | 24.016 | 18.336 | 2.943 | 14 | 10 | 13 |

Em 100.000 elementos, os três algoritmos O(n log n) terminam em milissegundos,
enquanto os três O(n²) levam de 3 a 24 segundos — cerca de mil vezes mais.

A análise completa, incluindo a discussão do crescimento e um bug de portabilidade
encontrado nos contadores, está em [`docs/perfil.md`](docs/perfil.md).

## Qualidade e testes

| Verificação | Resultado |
|---|---|
| Testes automatizados | 72 verificações, todas passando |
| Análise estática (cppcheck) | nenhum erro; 1 achado de estilo no `bench.c` (justificado em `docs/cppcheck.md`) |
| Cobertura de linhas (gcov) | 98,59% nos seis algoritmos (140 de 142; meta ≥ 70%) |
| Cobertura de desvios | 100% nos seis algoritmos (exceto 1 desvio no merge) |

Os testes cobrem vetor aleatório, já ordenado, invertido, com duplicatas, com
negativos, com um elemento, vazio, com dois elementos (ordenado e invertido), com todos
os elementos iguais e vetores grandes (n = 10.000: aleatório, crescente e decrescente); e verificam que o resultado está ordenado e que
a soma dos elementos foi preservada. Para bubble, selection e insertion, casos
específicos (`{5,1,4,2,8}` e vetor já ordenado) conferem também as contagens exatas
de comparações e trocas.

Relatórios:

- [`docs/cppcheck.md`](docs/cppcheck.md) — análise estática e validação da ferramenta
  (saída bruta: [`docs/cppcheck_bruto.txt`](docs/cppcheck_bruto.txt))
- [`docs/cobertura.md`](docs/cobertura.md) — cobertura com gcov
  (saída bruta: [`docs/gcov/`](docs/gcov/))
- [`docs/perfil.md`](docs/perfil.md) — perfil com gprof, cronometragem e limitações
  (saída bruta: [`docs/perfil_bruto.txt`](docs/perfil_bruto.txt))
- [`docs/analise.md`](docs/analise.md) — análise experimental do benchmark
  (dados: [`docs/resultados.csv`](docs/resultados.csv))
- [`docs/uso-ia.md`](docs/uso-ia.md) — declaração de uso de inteligência artificial

## Warnings

O projeto compila com `-Wall -Wextra -std=c11` **sem nenhum warning** no `sort_main`,
no `test_basic` e no `bench.c`. Não há warnings mantidos a justificar.

## Vídeo de defesa

Link do vídeo: https://youtu.be/S35C7nXxZLc

## Divisão de tarefas

| Integrante | Responsabilidades |
|---|---|
| Airton Junior | Bubble, Selection e Merge; alvos `cppcheck`, `coverage` e `profile` do Makefile; documentação (`docs/`) e README |
| José Mauro | Insertion, Quick e Heap; testes de borda; `bench.c`; `analise.md`; `uso-ia.md`; tag de entrega |

## Limitações conhecidas

- **gprof no Windows/MinGW:** o `gmon.out` é gerado, mas o `gprof` do MSYS2 não
  consegue interpretá-lo (perfil plano vazio). No Linux (WSL) o perfil funciona
  normalmente; detalhes em [`docs/perfil.md`](docs/perfil.md).
- **Contadores de 32 bits:** `unsigned long` tem 32 bits no Windows e estourava
  acima de 4,29 bilhões de operações. Os campos de `Metricas` foram alterados para
  `unsigned long long` e os formatadores para `%llu`.
