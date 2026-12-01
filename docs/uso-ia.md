# Declaração de Uso de Inteligência Artificial

## Ferramentas Utilizadas

- [x] ChatGPT
- [ ] GitHub Copilot
- [x] Claude (Anthropic)
- [x] Gemini
- [ ] Outra: ____

## Como Usamos (exemplos reais)

| Prompt (resumo) | O que a IA gerou | O que adaptamos / validamos |
|---|---|---|
| "Analise o projeto e me diga o que falta, comparando com a divisão de tarefas da dupla" | Checklist do que estava pronto e pendente, por integrante | Usamos a lista para reorganizar o trabalho; conferimos cada item no repositório |
| "Leia o enunciado e verifique se está tudo de acordo" | Comparação item a item com o enunciado; apontou o pivô fixo no último elemento do Quick (proibido) e saídas brutas que não eram salvas em `docs/` | Trocamos o pivô para o elemento do meio; os alvos `cppcheck`, `coverage` e `profile` passaram a gravar as saídas brutas; rodamos `make test` depois de cada mudança |
| "Atualize o README com o que falta da minha parte" | Ajustes de texto no README | Conferimos os números citados (testes, cobertura, versão do gcc) rodando os comandos de novo |
| "Planeje o vídeo e faça animações que expliquem a lógica do código" | Roteiro do vídeo, páginas de animação em `video/` e uma reimplementação dos algoritmos em JavaScript para gerar as animações | Validamos que as animações contam igual ao programa em C: comparamos as contagens em 36 casos e com os valores de `tests/test_basic.c` |
| Entendimento de conceitos (complexidade, estabilidade, heap, partição) | Explicações e exemplos | Conferimos com o material da disciplina e com o comportamento dos nossos testes |
| Revisão de comandos de Make e Git | Sugestões de sintaxe | Testamos cada comando no terminal antes de usar |

## Validação & Domínio

- [x] Todo código gerado ou sugerido foi lido, entendido e adaptado por nós.
- [x] O código C foi compilado com `-Wall -Wextra -std=c11` e testado com `make test`.
- [x] As métricas foram conferidas contra valores calculados à mão (ex.: n(n−1)/2 comparações no Selection) e com o benchmark (`make bench`).
- [x] As ferramentas de qualidade (`cppcheck`, `gcov`, `gprof`) foram executadas por nós, no Linux (WSL).
- [x] Conseguimos explicar e modificar qualquer parte do código entregue.

## Reflexão Final

A IA funcionou como tutor didático e assistente de desenvolvimento: acelerou o entendimento
dos conceitos, a revisão do projeto contra o enunciado e a produção da documentação e do vídeo.
Ela também errou e deixou lacunas, que só apareceram porque conferimos tudo com testes e com as
contagens esperadas. O domínio técnico e a responsabilidade pelo código continuam sendo da dupla.
