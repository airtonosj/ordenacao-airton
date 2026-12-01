# Análise estática com cppcheck

## Ferramenta

**Cppcheck 2.22.0** (MSYS2, Windows) na primeira análise e **Cppcheck 2.19.0** (Ubuntu no
WSL 2) na execução final, que gerou o `docs/cppcheck_bruto.txt` versionado.

O cppcheck é um analisador estático: ele lê o código-fonte sem executá-lo e procura
padrões suspeitos que o compilador não reporta, como variáveis não utilizadas,
vazamentos de memória, desvios de índice, laços sem efeito e construções que se
comportam de forma diferente em outras plataformas.

## Como reproduzir

```bash
make cppcheck
```

O alvo do Makefile expande para:

```bash
cppcheck --enable=warning,style,performance,portability \
         --std=c11 --inline-suppr \
         --suppress=missingIncludeSystem --quiet src tests
```

## Escopo

Todos os arquivos `.c` do projeto:

- `src/basicos/` — bubble, selection, insertion
- `src/avancados/` — merge, quick, heap
- `src/main.c` — programa de medição
- `src/bench.c` — benchmark que gera `docs/resultados.csv`
- `tests/test_basic.c` — testes automatizados

## Flags utilizadas

| Flag | Motivo |
|---|---|
| `--enable=warning,style,performance,portability` | Ativa as quatro categorias de análise. Sem isso o cppcheck só verifica o conjunto mínimo. |
| `--std=c11` | Analisa com o mesmo padrão usado na compilação (`-std=c11` no Makefile), evitando avisos sobre sintaxe que o projeto não usa. |
| `--inline-suppr` | Permite silenciar um achado específico com um comentário no próprio código, caso apareça um falso positivo justificado. |
| `--suppress=missingIncludeSystem` | Ignora a ausência dos headers do sistema (`stdio.h`, `stdlib.h`), que o cppcheck não localiza sozinho no MSYS2. Sem isso, cada `#include` geraria um aviso inútil. |
| `--quiet` | Mostra apenas os achados, sem a barra de progresso — a saída fica limpa para colar no relatório. |

### O que cada categoria procura

| Categoria | Exemplos |
|---|---|
| `warning` | vazamento de memória, variável usada antes de inicializar, `return` ausente, desvio de índice |
| `style` | variável não utilizada, condição redundante, função `static` nunca chamada, atribuição sem efeito |
| `performance` | passagem de struct por valor sem necessidade, cópia evitável em laço |
| `portability` | tipos com tamanho diferente entre plataformas, deslocamento de bits em tipo com sinal |

## Resultado

Os achados do cppcheck saem em `stderr`, que o alvo redireciona para
[`docs/cppcheck_bruto.txt`](cppcheck_bruto.txt):

```bash
cppcheck ... src tests 2> docs/cppcheck_bruto.txt
```

Execução de 01/12/2026, no Ubuntu (WSL 2) com **Cppcheck 2.19.0**, já com o `src/bench.c`.

**Nenhum achado de severidade `error`** (exigência do enunciado). Há **um** achado de
estilo, no benchmark:

```
src/bench.c:52:14: style: Variable 'tamanhos' can be declared as pointer to const [constVariablePointer]
        int *tamanhos = eh_lento ? tamanhos_lentos : tamanhos_rapidos;
```

O cppcheck percebeu que o ponteiro `tamanhos` só é usado para **ler** o vetor de tamanhos,
então poderia ser declarado `const int *`, deixando o compilador barrar uma escrita acidental.
Os seis algoritmos, o `main.c` e os testes seguem sem nenhum achado.

| O que foi apontado | O que foi corrigido | O que foi mantido e por quê |
|---|---|---|
| `unreadVariable` em `merge.c` (variável `naoUsado`, inserida de propósito para validar a ferramenta) | variável removida | — |
| `constVariablePointer` em `bench.c:52` | — | mantido nesta versão: é só de estilo (não afeta o resultado nem é `error`); a correção é declarar `const int *tamanhos` |

## Validação da ferramenta

Saída vazia levanta uma dúvida legítima: a ferramenta realmente leu o código? Foram
feitos dois experimentos para responder.

**1. Variável não utilizada (detectada).** Foi inserida temporariamente a linha
`int naoUsado = 0;` dentro de `intercala`, em `merge.c`:

```
src\avancados\merge.c:10:18: style: Variable 'naoUsado' is assigned a value that is never used. [unreadVariable]
```

O achado foi reportado com arquivo, linha, coluna, categoria e identificador da
regra, confirmando que a análise alcança o código do projeto. A linha foi removida
em seguida.

**2. Vazamento de memória (não detectado).** Foi comentada temporariamente a linha
`free(aux);` de `mergeSort`, criando um vazamento real. O cppcheck não reportou
nada, nem com `--enable=all` nem com `--check-level=exhaustive`.

A explicação está no fluxo do ponteiro: `aux` é passado para `ordena`, que é
recursiva e o repassa para `intercala`. A partir do momento em que o ponteiro
**escapa** para outra função, o cppcheck não consegue mais afirmar se ele será
liberado ou armazenado adiante, e a verificação de vazamento — que é local — não
conclui nada. No experimento de controle, em que o `malloc` e o `free` ficam na
mesma função e o ponteiro não escapa, o mesmo erro é detectado corretamente.

Essa segunda observação é o resultado mais útil dos dois testes: ela mostra o
**limite** da ferramenta, e não uma falha do código.

## Conclusão

O cppcheck não encontrou nenhum erro no projeto; o único achado é de estilo, no
benchmark. Ele cobre erros prováveis, más
práticas, custo desnecessário e portabilidade, mas não substitui:

- o **compilador** com `-Wall -Wextra`, que verifica tipos, assinaturas e
  compatibilidade de formato — foi justamente um aviso desse tipo (`-Wformat`)
  que orientou a correção do `%lu` para `%llu` descrita em `docs/perfil.md`;
- os **testes automatizados**, que verificam a corretude do resultado (vetor
  ordenado e soma preservada), algo que nenhuma análise estática consegue provar;
- a **inspeção manual**, como mostrou o caso do vazamento que escapou da análise.

As três ferramentas são complementares: cppcheck (estático), compilador
(contratos) e testes (comportamento).
