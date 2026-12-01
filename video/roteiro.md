# Roteiro do vídeo de defesa

**Trabalho:** Ordenação em C · **Dupla:** Airton Junior e José Mauro
**Duração-alvo:** ~17:30 (limite do enunciado: 20 min) · **Formato:** equilibrado (cada um fala ~8:45)

---

## 1. A ideia do vídeo: do simples ao técnico

O vídeo tem **duas camadas**, para que qualquer pessoa entenda e o professor veja domínio técnico:

| Parte | Material | Para quem | Tom |
|---|---|---|---|
| **1. A aula** (~7 min) | `video/aula.html` | qualquer pessoa, mesmo sem saber programar | conversa, analogias do dia a dia, sem código |
| **2. Por dentro** (~5 min) | `video/animacoes.html` + VS Code | quem programa | a mesma ideia, agora linha a linha no C |
| **3. Prova e análise** (~5,5 min) | terminal (WSL) + `docs/` | o professor | execução real, números, ferramentas |

> **Regra de ouro:** na parte 1 **não aparece código**: só bonecos, cartas e analogias. Na parte 2,
> cada algoritmo já é conhecido do público, então dá para ir direto ao ponto: "lembra da fila
> da educação física? Aqui está ela em C".

**Atenção ao enunciado:** o vídeo **não pode ser só slides**. A aula é o começo, mas mais da
metade do vídeo é editor e terminal (partes 2 e 3). Não cortem essas partes para alongar a aula.

---

## 2. Regras do enunciado (não esquecer)

- Até **20 minutos**, no **YouTube** (público ou não listado).
- Mostrar **editor e terminal** com execução de verdade. Câmera **não** é exigida; o áudio tem que estar claro.
- Os dois precisam saber explicar **qualquer parte**.
- Entrega no **SIGAA**: um comentário por dupla, com os nomes completos, o link do repositório e o link do vídeo.
- Rubrica (4,0 pontos): organização e clareza · demonstração do código · análise de resultados · domínio e participação.

---

## 3. Materiais e atalhos

| O quê | Arquivo | Atalhos |
|---|---|---|
| Aula (14 slides) | `video/aula.html` | `→` / `espaço` / clique: avançar (revela um tópico por vez) · `←` voltar · `P` pausar a animação · `H` esconder rodapé · `T` tema · `F` tela cheia |
| Animações técnicas | `video/animacoes.html` | `1`–`9` cenas · `→` `←` passo · `espaço` play · `H` esconder controles · `T` tema |
| Editor | VS Code | fonte 18–20, tema escuro |
| Terminal | WSL (Ubuntu) | fonte 18+, `clear` antes de cada comando |

Dica: os dois arquivos abrem com dois cliques (Chrome/Edge). Deixem os dois abertos em abas e
usem `Ctrl+Tab` para trocar.

---

## 4. Parte 1: A aula (0:00–7:10)

Tom de **conversa com um amigo que não é da área**: frases curtas, perguntas para o público,
analogias. Cada slide revela os tópicos um a um (`→`): falem o tópico e só então avancem.

### Slide 1 · Capa (0:00–0:20) · **Airton**
🎞️ Bonecos se organizando sozinhos.

🗣️ "Olá! Somos Airton Junior e José Mauro, da turma ___. Hoje a gente vai mostrar seis jeitos
diferentes de colocar coisas em ordem, e por que alguns são milhares de vezes mais rápidos que outros."

### Slides 2 e 3 · O que é ordenar? Por que ordenar? (0:20–1:20) · **Airton**
🎞️ Alunos bagunçados ↔ organizados; depois a corrida "uma por uma × abrindo no meio".

🗣️ "Ordenar é só colocar as coisas numa sequência: do menor para o maior, de A a Z. Você faz
isso o tempo todo: lista de chamada, contatos do celular, ranking de jogo. Para o computador
tudo vira número; aqui vamos usar alunos e a altura deles."

🗣️ "E por que isso importa? Olha essa corrida. Em cima, procuro a página 23 olhando uma por
uma: 23 olhadas. Embaixo, faço como no dicionário: abro no meio e jogo metade fora. Cinco
olhadas! Com um milhão de páginas, seriam umas 20. Esse é o poder de ter as coisas em ordem."

### Slides 4 e 5 · Algoritmo e como medir (1:20–2:10) · **Airton**
🎞️ Ícones 👀 comparar, 🔄 trocar, 🔢 contar; depois três bonecos mostrando comparação, troca e movimentação.

🗣️ "Um algoritmo é uma receita de bolo: passos claros que sempre chegam no resultado. E para
ordenar o computador só sabe fazer duas coisas: **comparar** dois valores e **trocar** coisas
de lugar."

🗣️ "Como saber qual receita é mais rápida? Em vez de só cronometrar, a gente **conta os
passos**: cada comparação e cada troca. O cronômetro muda de computador para computador, a
contagem não."

### Slide 6 · Bubble: a fila da educação física (2:10–2:50) · **Airton**
🗣️ "Imagina o professor de educação física arrumando a fila por altura. Ele olha os dois
primeiros: o da esquerda é mais alto? Trocam. Depois o segundo e o terceiro... O mais alto vai
sendo empurrado até o fim, como uma bolha subindo. E um truque: se ele passou a fila inteira e
ninguém trocou, pronto, pode parar."

### Slide 7 · Selection: procurando o mais baixo (2:50–3:30) · **Airton**
🗣️ "Outro jeito: olho a fila inteira, acho o mais baixo e mando ele para a frente. Depois
procuro o mais baixo de quem sobrou, e assim por diante. Ele sempre olha todo mundo, então
compara muito, mas troca pouquíssimo: no máximo uma troca por rodada."

### Slide 8 · Insertion: cartas na mão (3:30–4:10) · **José Mauro**
🗣️ "Esse você já fez jogando baralho. Você pega uma carta de cada vez e encaixa no lugar certo
entre as que já estão na mão, empurrando as maiores para o lado. Se as cartas já vêm quase em
ordem, quase não dá trabalho; por isso ele é ótimo para listas quase arrumadas."

### Slide 9 · Merge: dividir para conquistar (4:10–4:50) · **Airton**
🗣️ "Agora os rápidos. O Merge pensa assim: ordenar um monte grande é difícil, mas um monte de
uma carta só já está ordenado! Então ele divide, divide, divide... e depois junta. E juntar dois
montes já ordenados é fácil: é só comparar a carta do topo de cada um. Ele usa uma mesa extra,
o vetor auxiliar, mas é rápido sempre."

### Slide 10 · Quick: o aluno do meio vira a régua (4:50–5:35) · **José Mauro**
🗣️ "No Quick, escolho um aluno, o pivô, aqui o da coroa. Quem é mais baixo que ele vai para a
esquerda, quem é mais alto para a direita. Pronto: o pivô já está no lugar certo para sempre! E
repito em cada grupo. Mas atenção: se eu sempre escolhesse o último de uma fila já arrumada, um
lado ficaria vazio e o outro enorme. É por isso que a gente escolhe o do meio."

### Slide 11 · Heap: a pirâmide de chefes (5:35–6:15) · **José Mauro**
🗣️ "O Heap monta uma pirâmide de chefes: cada chefe tem que ser maior que os dois embaixo
dele. Resultado: o maior de todos fica no topo. Aí ele tira o topo, coloca no fim da fila,
reorganiza a pirâmide e repete. Também é rápido sempre, e sem mesa extra."

### Slide 12 · Por que uns são muito mais lentos? (6:15–6:55) · **José Mauro**
🎞️ A roda de 8 alunos ganhando 28 linhas.

🗣️ "Por que Bubble, Selection e Insertion são lentos? Porque, no fundo, comparam quase todo
mundo com todo mundo, como numa festa em que todos apertam a mão de todos. Com 8 pessoas são 28
apertos. Dobrou a turma? O trabalho fica quatro vezes maior. Com 100 mil números são 5 bilhões
de comparações! Os rápidos dividem o problema ao meio e fazem só 1,7 milhão."

### Slides 13 e 14 · Resumo e ponte (6:55–7:10) · **José Mauro**
🗣️ "Resumindo: três lentos e três rápidos. Agora que vocês entenderam a ideia, vamos ver
como isso fica no código em C, e provar que os números batem."

---

## 5. Parte 2: Por dentro, no código (7:10–12:10)

Aqui o público já conhece cada algoritmo. Para cada um: **animação técnica → código → um número que bate**.
Usem a entrada **exemplo do teste {5,1,4,2,8}** e avancem com `espaço` em 2× (não precisa narrar passo a passo).

| Tempo | Quem | Cena (`animacoes.html`) | No VS Code, mostrar | Frase-chave |
|---|---|---|---|---|
| 7:10–7:55 | Airton | 2 · Bubble, até o fim (✓ 9 e 4) | `bubble.c`: `m->comparacoes++`, `m->trocas++`, `if (!trocou) break;` | "A flag `trocou` é o truque de parar cedo: com a fila já arrumada, só 4 comparações." |
| 7:55–8:40 | Airton | 3 · Selection (✓ 10 e 2) | `selection.c`: `if (minIndex != i)` | "Sempre n(n−1)/2 comparações; só troca se o menor não estiver no lugar." |
| 8:40–9:25 | José | 4 · Insertion (✓ 7 e 4) | `insertion.c`: o `while` com `break` | "Deslocar conta como movimentação; a comparação que falha também conta." |
| 9:25–10:10 | Airton | 5 · Merge, entrada **duplicatas** | `merge.c`: `if (n < 2) return;`, `malloc` uma vez, `NULL`, `free`, o `<=` | "Um `malloc` só, fora da recursão. O `<=` no empate deixa o merge estável." |
| 10:10–11:25 | José | 6 · Quick, entrada **ordenado (12)**: pivô último → `End` (**66**), pivô meio → `End` (**25**) | `quick.c`: o comentário do pivô do meio e `particiona` | "Pivô no fim com fila arrumada: 66 comparações e recursão de profundidade 10. Pivô do meio: 25 e profundidade 2." |
| 11:25–12:10 | José | 7 · Heap, entrada **invertido (8)** | `heap.c`: `2*i+1`, `2*i+2`, o laço `n/2 - 1` | "A pirâmide é o próprio vetor: filhos em 2i+1 e 2i+2; começa em n/2−1 porque o resto são folhas." |

> ⚠️ **Pré-requisito:** o `quick.c` precisa estar com o **pivô do meio** antes de gravar.

---

## 6. Parte 3: Prova e análise (12:10–17:30)

### Execução ao vivo (12:10–13:10) · **José Mauro**
```bash
make clean && make
make test                  # todos PASSOU: os mesmos 9/4, 10/2, 7/4 das animações
./sort_main 10
./sort_main 50000          # os 6 algoritmos na mesma entrada (srand(42))
```
🗣️ "Os números que vocês viram nas animações são os mesmos que o teste confere. Se algum
falhar, o programa devolve erro e o `make` acusa. Cada algoritmo ordena uma cópia da mesma
entrada, e o `clock()` mede só a ordenação."

### Análise experimental (13:10–14:55) · **José Mauro**
🎞️ `animacoes.html`, cena 8 (gráfico) → 💻 `docs/resultados.csv` e `docs/analise.md`.

🗣️ "Lembram da festa dos apertos de mão? Aqui está ela medida de verdade. Cada linha da grade é
10 vezes mais tempo. Quando a entrada cresce 10 vezes, os lentos levam uns 100 vezes mais; os
rápidos, uns 12 a 16 vezes. Em 100 mil elementos: segundos contra milissegundos."

Comentar a partir do `analise.md`: a razão de tempo entre 50.000 e 10.000 (≈25 nos lentos, ≈5–6 nos
rápidos), o Insertion e o Bubble em vetor crescente, o Quick nos três tipos de entrada, e o que **não** bateu com a teoria.

### Ferramentas (14:55–16:25) · **Airton**
```bash
make cppcheck              # docs/cppcheck_bruto.txt vazio = nenhum achado
make coverage              # docs/gcov/resumo.txt → 98,55%
make profile N=50000       # docs/perfil_bruto.txt
```
- **cppcheck:** "Nenhum achado. Para provar que ele lê o código, colocamos uma variável inútil de propósito, ele apontou, e tiramos."
- **gcov:** abrir `docs/gcov/merge.c.gcov` e mostrar as linhas `#####`. "98,55% nos seis algoritmos. O que não rodou é o tratamento de falta de memória."
- **gprof:** "Compilado com `-pg -O0`. O tempo se concentra nos lentos; os rápidos quase não aparecem porque terminam antes da amostragem de 10 ms."

### O bug do contador (16:25–17:00) · **Airton**
🎞️ `animacoes.html`, cena 9.

🗣️ "Uma história real: o selection com 100 mil números imprimiu 704 milhões de comparações, mas a
conta dá quase 5 bilhões. O contador de 32 bits dava a volta, como o hodômetro de um carro velho.
Trocamos para 64 bits (`unsigned long long`) e passou a bater. Nenhuma ferramenta pegou isso:
foi conferindo com a conta na mão."

### Conclusão (17:00–17:30) · **os dois**
🗣️ (José) "Para muitos dados, Merge, Quick e Heap ganham com folga; o Quick foi o mais rápido na
prática. Mas o Insertion continua ótimo para listas pequenas ou quase ordenadas."
🗣️ (Airton) "A lição: entender a ideia primeiro, contar com critério e testar os números exatos.
Está tudo no GitHub. Valeu!"

---

## 7. Tempo e divisão

| Parte | Bloco | Quem | Duração |
|---|---|---|---|
| 1 | Capa → como medir (slides 1–5) | Airton | 2:10 |
| 1 | Bubble, Selection, Merge (slides 6, 7, 9) | Airton | 2:00 |
| 1 | Insertion, Quick, Heap (slides 8, 10, 11) | José | 2:05 |
| 1 | Lento × rápido, resumo, ponte (12–14) | José | 0:55 |
| 2 | Bubble, Selection, Merge no código | Airton | 2:15 |
| 2 | Insertion, Quick, Heap no código | José | 2:45 |
| 3 | Execução ao vivo + análise | José | 2:45 |
| 3 | Ferramentas + bug do contador | Airton | 2:05 |
| 3 | Conclusão | os dois | 0:30 |
| | **Total** | **Airton ≈ 8:45 · José ≈ 8:45** | **≈ 17:30** |

Sobram 2:30 de folga até os 20 min. Se estourar, cortem primeiro: slide 4 (algoritmo) e a
narração passo a passo na parte 2 (deixem a animação correr em 4×).

---

## 8. Perguntas para ensaiar (arguição)

**Airton:** por que 4 trocas no bubble em {5,1,4,2,8} (são as inversões)? · por que o selection faz
sempre n(n−1)/2? · o merge é estável? · por que `n < 2` antes do `malloc`? · por que o gprof usa `-O0`?
· o que é `#####`? · por que o gprof quase não mostra o quick?

**José Mauro:** por que o pivô fixo no fim é ruim (e a pilha)? · Lomuto ou Hoare? · e com repetidos
(`<=` × `<`)? · como conta a comparação que falha no `while`? · por que o heap começa em `n/2 − 1`? ·
por que o insertion ganha com vetor ordenado?

**Os dois:** por que `srand(42)`? · por que ordenar uma cópia? · o que o `clock()` mede? · se O(n²) é
lento, por que ainda se usa?

---

## 9. Cronograma de produção

| Etapa | Responsável | Depende de |
|---|---|---|
| Pivô do quick para o meio + `make coverage` de novo | José Mauro | — |
| `bench.c`, `resultados.csv`, `analise.md` | José Mauro | pivô |
| Perfil no WSL + `perfil.md` | Airton | WSL |
| Ensaio da **parte 1** em voz alta (cronometrar cada slide) | os dois | — |
| Ensaio completo cronometrado | os dois | tudo acima |
| Gravação (pode ser por partes e juntar depois) | os dois | ensaio |
| Upload no YouTube (não listado) + teste em aba anônima | Airton | gravação |
| Link no README + tag `v1.0` + comentário no SIGAA | José Mauro | upload |

## 10. Checklist do dia

- [ ] `aula.html` e `animacoes.html` abertos em abas, em tela cheia (F11), rodapé e controles escondidos (H)
- [ ] VS Code com `bubble.c`, `selection.c`, `insertion.c`, `merge.c`, `quick.c`, `heap.c` abertos em abas, na ordem
- [ ] Terminal WSL com fonte grande e `make clean` feito
- [ ] Notificações desligadas · teste de áudio de 30 s · cronômetro à vista
- [ ] Depois do upload: conferir duração, áudio e se toca em aba anônima
