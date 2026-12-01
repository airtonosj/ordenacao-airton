# Cobertura de testes com gcov

## Ferramenta

**gcov (GCC) 15.2.0**, no Ubuntu rodando no WSL 2 (ambiente Linux exigido pelo enunciado).
As saídas brutas em `docs/gcov/` são dessa execução.

O gcov vem junto com o GCC: quando o programa é compilado com `--coverage`, cada
arquivo-objeto recebe uma versão instrumentada, e a execução grava em disco quantas
vezes cada linha foi executada. O gcov lê esses dados e produz o relatório.

## Como reproduzir

```bash
make coverage
```

O alvo do Makefile:

1. recompila `tests/test_basic.c` e os seis algoritmos com `--coverage -O0 -g`;
2. apaga contagens antigas (`rm -f test_cov-*.gcda *.gcov`);
3. executa a suíte de testes;
4. roda `gcov -b` sobre os `.gcno` **dos seis algoritmos** e grava o resumo em
   `docs/gcov/resumo.txt`;
5. move os relatórios por linha (`bubble.c.gcov`, `selection.c.gcov`,
   `insertion.c.gcov`, `merge.c.gcov`, `quick.c.gcov`, `heap.c.gcov`) para
   `docs/gcov/`.

As saídas brutas ficam versionadas em [`docs/gcov/`](gcov/). O `main.c` e os
testes não entram na meta de cobertura.

## Por que compilar de novo com `-O0`

A cobertura usa uma compilação **separada** da do `make test`, por dois motivos:

- o build normal usa `-O2` e não tem instrumentação; não dá para reaproveitar os
  objetos;
- o gcov precisa de `-O0`. Com otimização, o compilador reordena, funde e elimina
  linhas, e a contagem deixa de corresponder ao código-fonte. Uma linha marcada
  como "não executada" poderia, na verdade, ter sido absorvida por outra.

Por isso existem dois binários: `test_basic` (rápido, otimizado, para o dia a dia)
e `test_cov` (instrumentado, sem otimização, só para medir cobertura).

## Como ler a saída

Cada arquivo `.gcov` tem três colunas: `contagem : linha : código`.

| Marca | Significado |
|---|---|
| `76` | a linha foi executada 76 vezes |
| `#####` | a linha **nunca** foi executada |
| `-` | a linha não tem código executável (chave, comentário, declaração) |

As linhas `branch 0 taken 76%` mostram, para cada desvio, quantas vezes cada lado
do `if` foi escolhido. É possível ter 100% das linhas executadas e ainda assim não
ter percorrido todos os caminhos.

## Resultados

Medição de 01/12/2026, no WSL, com o Quick usando o pivô do meio e os 72 testes passando.

Fonte: [`docs/gcov/resumo.txt`](gcov/resumo.txt). Meta do enunciado: **≥ 70%** no
total dos seis arquivos de algoritmo.

| Arquivo | Cobertura de linhas | Linhas `#####` e motivo |
|---|---|---|
| `bubble.c` | 100,00% (14/14) | — |
| `selection.c` | 100,00% (13/13) | — |
| `insertion.c` | 100,00% (13/13) | — |
| `merge.c` | 95,35% (41/43) | 65 e 66: tratamento de falha do `malloc` (ver abaixo) |
| `quick.c` | 100,00% (30/30) | — |
| `heap.c` | 100,00% (29/29) | — |
| **Total (6 algoritmos)** | **98,59% (140/142)** | meta ≥ 70% atingida |

Desvios (`-b`): 100% tomados em todos os arquivos, exceto o merge (17 de 18 — o
desvio de falha de alocação).

Para referência, o arquivo de testes, fora da meta, tem 96,15% (100/104); com ele, o
total do projeto é 97,56% (240/246). O `quick.c` ganhou 4 linhas com o pivô do meio,
todas executadas pelos testes.

O merge ficou abaixo de 100% apenas por causa do tratamento de falha de alocação.

## Linhas não cobertas e justificativa

**`merge.c`, linhas 65 e 66:**

```c
fprintf(stderr, "Erro ao alocar memória para o vetor auxiliar.\n");
exit(EXIT_FAILURE);
```

É o caminho de erro do `malloc`. Só executa se a alocação do vetor auxiliar falhar,
o que exigiria uma quantidade de memória maior que a disponível ou uma injeção de
falha artificial. Não é código morto: é tratamento de erro, mantido por segurança.

**`test_basic.c`, linhas 110, 112, 152 e 153:**

```c
printf("         esperado comp=%llu mov=%llu, obtido comp=%llu mov=%llu\n", ...);
falhas++;
...
printf("\n%d teste(s) falharam\n", falhas);
return 1;
```

São as linhas executadas **quando um teste falha**. Como a suíte está inteiramente
verde, elas nunca rodam. Ou seja, essas quatro linhas não cobertas são, na prática,
uma confirmação de que os testes estão passando.

## Conclusão

Cobertura de **98,59% das linhas** (140 de 142) nos seis algoritmos, bem acima da
meta de 70%, e de **100% dos desvios**, com exceção de um desvio no merge (falha de
alocação).

O que esse número garante: todas as instruções dos caminhos normais de execução
foram exercitadas pelos testes, inclusive os casos de borda (vetor vazio, um
elemento, duplicatas, negativos, entrada já ordenada e invertida, n = 2, todos iguais
e vetores grandes com n = 10.000).

O que ele **não** garante: cobertura mede linhas executadas, não resultados
corretos. Um teste pode executar uma linha e comparar errado. A corretude vem das
asserções de `test_basic.c`, que verificam que o vetor final está ordenado e que a
soma dos elementos foi preservada.
