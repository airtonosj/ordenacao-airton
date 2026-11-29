# Cobertura de testes com gcov

## Ferramenta
gcov (MSYS2/UCRT64) — versão: `gcov --version`

## Como reproduzir
    make coverage

O alvo compila tests/test_basic.c + os 6 algoritmos com --coverage -O0 -g,
executa o binário e roda `gcov -b` sobre os arquivos .gcno.

## Por que -O0
(explique: com -O2 o compilador elimina/reordena código e as contagens
 deixam de corresponder ao fonte)

## Como ler a saída
(tabela: contagem / ##### / -  e o significado de "branches taken")

## Resultados
| Arquivo | Linhas | Executadas | % | Branches tomados |
|---|---|---|---|---|
| bubble.c | 14 | 14 | 100% | 8/8 |
| selection.c | 13 | 13 | 100% | 8/8 |
| merge.c | 43 | 41 | 95,35% | 17/18 |
| test_basic.c | 64 | 60 | 93,75% | 22/34 |
| **Total** | **134** | **128** | **95,52%** | |

## Linhas não cobertas e justificativa
(merge.c 65-66: falha de malloc, não testável sem injeção de falha;
 test_basic.c 69,71,96,97: caminho de teste que falha — nunca ocorre)

## Conclusão
(o que 95% garante: todos os caminhos normais dos algoritmos foram
 exercitados; e o que não garante: cobertura não prova corretude)