# Ordenação em C

**Integrantes:** Airton Junior, José Mauro · **Turma:** (a preencher)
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
│   ├── basicos/            bubble.c  selection.c  insertion.c
│   └── avancados/          merge.c   quick.c      heap.c
├── tests/
│   └── test_basic.c        testes de corretude e de métricas
└── docs/
    ├── cppcheck.md         análise estática
    ├── cppcheck_bruto.txt  saída bruta do cppcheck (vazia = nenhum achado)
    ├── cobertura.md        cobertura de testes com gcov
    ├── gcov/               resumo.txt + um .gcov por algoritmo
    ├── perfil.md           perfil de execução e resultados
    └── perfil_bruto.txt    saída bruta do gprof
```

## Como compilar e executar

Requisitos: `gcc`, `make` (MSYS2, ambiente UCRT64, no Windows) e, para os alvos de
análise, `cppcheck` e `gcov`/`gprof`. Os comandos abaixo devem ser executados no
terminal **MSYS2 UCRT64**: fora dele, o `gcc` pode não encontrar uma pasta temporária
gravável (erro `Cannot create temporary file in C:\WINDOWS\`).

| Comando | O que faz |
|---|---|
| `make` | compila os seis algoritmos e o `main.c`, gerando `sort_main` |
| `make test` | compila e executa a suíte de testes (`test_basic`) |
| `make cppcheck` | roda a análise estática em `src/` e `tests/` e grava `docs/cppcheck_bruto.txt` |
| `make coverage` | recompila com `--coverage -O0`, executa os testes e grava o relatório do `gcov` em `docs/gcov/` |
| `make profile [N=50000] [ALG=merge]` | recompila com `-pg`, roda o `gprof` e grava `docs/perfil_bruto.txt` (ver limitação em `docs/perfil.md`) |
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
| Quick | divisão e conquista (Lomuto, pivô no fim) | O(n log n) | O(n log n) | O(n²) | não | O(log n) pilha (média) |
| Heap | seleção com max-heap | O(n log n) | O(n log n) | O(n log n) | não | O(1) |

Observações de implementação:

- o **bubble** tem a otimização da flag `trocou`: se uma passada inteira não troca
  nada, o laço termina. Por isso o melhor caso é O(n);
- o **merge** aloca o vetor auxiliar **uma única vez**, em `mergeSort`, e o repassa
  para as funções recursivas — não há `malloc` dentro da recursão;
- o **quick** usa o esquema de partição de Lomuto com o último elemento como pivô;
  por isso a entrada já ordenada é o pior caso (O(n²));
- o **heap** constrói o max-heap de baixo para cima e extrai o máximo sucessivamente.

### Convenção das métricas

- `comparacoes`: cada comparação entre dois elementos do vetor;
- `trocas`: cada troca de dois elementos **ou** cada movimentação (cópia,
  deslocamento) quando o algoritmo não troca diretamente — é o caso do merge, que
  copia para o vetor auxiliar e de volta.

## Resultados

Ambiente: Windows, MSYS2 UCRT64, gcc 16.2.0, `-O2`. Entrada aleatória (semente 42).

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
| Testes automatizados | 48 verificações, todas passando |
| Análise estática (cppcheck) | nenhum achado em 4 categorias |
| Cobertura de linhas (gcov) | 98,55% nos seis algoritmos (136 de 138; meta ≥ 70%) |
| Cobertura de desvios | 100% nos seis algoritmos (exceto 1 desvio no merge) |

Os testes cobrem vetor aleatório, já ordenado, invertido, com duplicatas, com
negativos, com um elemento e vazio; e verificam que o resultado está ordenado e que
a soma dos elementos foi preservada. Para bubble, selection e insertion, casos
específicos (`{5,1,4,2,8}` e vetor já ordenado) conferem também as contagens exatas
de comparações e trocas.

Relatórios:

- [`docs/cppcheck.md`](docs/cppcheck.md) — análise estática e validação da ferramenta
  (saída bruta: [`docs/cppcheck_bruto.txt`](docs/cppcheck_bruto.txt))
- [`docs/cobertura.md`](docs/cobertura.md) — cobertura com gcov
  (saída bruta: [`docs/gcov/`](docs/gcov/))
- [`docs/perfil.md`](docs/perfil.md) — perfil de execução, resultados e limitações
  (saída bruta: [`docs/perfil_bruto.txt`](docs/perfil_bruto.txt))

## Warnings

O projeto compila com `-Wall -Wextra -std=c11` **sem nenhum warning**, tanto no
`sort_main` quanto em `test_basic`. Não há warnings mantidos a justificar.

## Vídeo de defesa

Link do vídeo: (a preencher)

## Divisão de tarefas

| Integrante | Responsabilidades |
|---|---|
| Airton Junior | Bubble, Selection e Merge; alvos `cppcheck`, `coverage` e `profile` do Makefile; documentação (`docs/`) e README |
| José Mauro | Insertion, Quick e Heap; testes de borda; `bench.c`; `analise.md`; `uso-ia.md`; tag de entrega |

## Limitações conhecidas

- **gprof no Windows/MinGW:** o `gmon.out` é gerado, mas o `gprof` do MSYS2 não
  consegue interpretá-lo (perfil plano vazio). A medição foi feita com `clock()`;
  detalhes e evidências em [`docs/perfil.md`](docs/perfil.md).
- **Contadores de 32 bits:** `unsigned long` tem 32 bits no Windows e estourava
  acima de 4,29 bilhões de operações. Os campos de `Metricas` foram alterados para
  `unsigned long long` e os formatadores para `%llu`.
