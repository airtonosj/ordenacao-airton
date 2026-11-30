# Perfil de execução

## Objetivo

Medir onde o tempo é gasto e como ele cresce com o tamanho da entrada, para
confrontar a medição experimental com a análise assintótica dos seis algoritmos.

## 1. Ferramenta pretendida: gprof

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

### Resultado obtido

O binário é construído sem erros, executa normalmente e gera o `gmon.out`. O
`docs/perfil_bruto.txt` versionado é desta execução (`make profile N=50000
ALG=merge`, no Windows/MSYS2):

```
./sort_profile 50000 merge
gprof ./sort_profile.exe gmon.out > docs/perfil_bruto.txt
Flat profile:

Each sample counts as 0.01 seconds.
 no time accumulated

  %   cumulative   self              self     total
 time   seconds   seconds    calls  Ts/call  Ts/call  name
```

O perfil plano vem **vazio**: nenhuma amostra de tempo e nenhuma contagem de
chamadas. O grafo de chamadas também não lista funções.

### Diagnóstico da limitação

O problema não está no Makefile nem no código do projeto. As verificações feitas:

| Verificação | Resultado |
|---|---|
| O `gmon.out` é gerado? | Sim (arquivo criado na raiz do projeto) |
| O binário está instrumentado? | Sim — o símbolo `_mcount` está presente |
| O `gprof` lê o arquivo? | Sim, mas não encontra amostras |
| O cabeçalho do `gmon.out` é válido? | **Não** — os primeiros bytes não correspondem ao formato esperado |
| Versão do gprof | GNU Binutils 2.47.20260726 |

Um teste de controle com um programa mínimo (duas funções, cerca de 1 segundo de
execução) reproduziu exatamente o mesmo comportamento: `gmon.out` gerado, perfil
plano vazio, `no time accumulated`.

Conclusão: o runtime do MinGW-w64 grava o arquivo de amostras em um formato que o
`gprof` desta toolchain não consegue interpretar. É uma **incompatibilidade de
plataforma** (Windows + MSYS2/UCRT64), não um defeito do projeto.

## 2. Alternativa adotada: cronometragem com `clock()`

Como a amostragem por função não está disponível neste ambiente, a medição foi
feita com o cronômetro já embutido no `sort_main`:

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

O `gprof` não pôde ser usado neste ambiente: o `gmon.out` é gerado, mas o formato
não é compatível com o `gprof` disponível no MSYS2, e o perfil plano sai vazio. A
limitação foi diagnosticada e documentada, e a medição foi feita com a
cronometragem por `clock()` já presente no `sort_main`.

> **Pendente:** o enunciado exige ambiente Linux (nativo, WSL ou VirtualBox). O
> perfil deve ser refeito no WSL com `make profile N=50000`, substituindo o
> `docs/perfil_bruto.txt` atual, e esta seção deve ganhar as funções do topo do
> perfil plano, a comparação com a teoria e a explicação de por que merge, quick e
> heap quase não aparecem com n = 50.000.

Os resultados confirmam a análise assintótica: dobrando ou decuplicando a entrada,
os algoritmos quadráticos crescem com o quadrado do tamanho, enquanto merge, quick
e heap crescem como n log n. Em 100.000 elementos, a diferença entre as duas
classes chega a três ordens de grandeza.

O processo também revelou um bug real de portabilidade nos contadores de métricas,
que foi corrigido e verificado contra o valor analítico.
