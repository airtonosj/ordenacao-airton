# Cobertura de testes com gcov

## Ferramenta

**gcov (GCC) 16.2.0**, instalado com o compilador do MSYS2 (ambiente UCRT64).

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
4. roda `gcov -b` sobre os arquivos `.gcno` gerados.

O relatório por linha fica em arquivos `*.gcov` na raiz do projeto (ignorados pelo
Git), e o resumo é impresso no terminal.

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

Medição de 30/11/2026, com os seis algoritmos implementados e os 48 testes passando.

| Arquivo | Linhas | Executadas | % | Branches tomados |
|---|---|---|---|---|
| `bubble.c` | 14 | 14 | 100,00% | 8/8 |
| `selection.c` | 13 | 13 | 100,00% | 8/8 |
| `insertion.c` | 13 | 13 | 100,00% | 6/6 |
| `merge.c` | 43 | 41 | 95,35% | 17/18 |
| `quick.c` | 26 | 26 | 100,00% | 8/8 |
| `heap.c` | 29 | 29 | 100,00% | 14/14 |
| `test_basic.c` | 69 | 65 | 94,20% | 22/34 |
| **Total** | **207** | **201** | **97,10%** | |

Todos os cinco algoritmos não recursivos e sem alocação dinâmica atingiram 100% das
linhas e dos desvios. O merge ficou abaixo apenas por causa do tratamento de falha
de alocação.

## Linhas não cobertas e justificativa

**`merge.c`, linhas 65 e 66:**

```c
fprintf(stderr, "Erro ao alocar memória para o vetor auxiliar.\n");
exit(EXIT_FAILURE);
```

É o caminho de erro do `malloc`. Só executa se a alocação do vetor auxiliar falhar,
o que exigiria uma quantidade de memória maior que a disponível ou uma injeção de
falha artificial. Não é código morto: é tratamento de erro, mantido por segurança.

**`test_basic.c`, linhas 69, 71, 106 e 107:**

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

Cobertura de **97,10% das linhas** (201 de 207) e de **100% dos desvios** nos seis
algoritmos, com exceção de um desvio no merge (falha de alocação).

O que esse número garante: todas as instruções dos caminhos normais de execução
foram exercitadas pelos testes, inclusive os casos de borda (vetor vazio, um
elemento, duplicatas, negativos, entrada já ordenada e invertida).

O que ele **não** garante: cobertura mede linhas executadas, não resultados
corretos. Um teste pode executar uma linha e comparar errado. A corretude vem das
asserções de `test_basic.c`, que verificam que o vetor final está ordenado e que a
soma dos elementos foi preservada.
