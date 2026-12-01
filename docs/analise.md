# Análise Experimental de Desempenho

## 1. Comparações e Tempo de Execução
Os dados obtidos no benchmark confirmam a diferença teórica entre as ordens de complexidade:
- **Algoritmos $O(n^2)$ (Bubble, Selection, Insertion):** Mostram aumento quadrático no tempo de execução e no número de comparações conforme $N$ cresce.
- **Algoritmos $O(n \log n)$ (Merge, Quick, Heap):** Mantêm desempenho em milissegundos mesmo para vetores com $N = 50.000$.

## 2. Comportamento por Tipo de Entrada
- **Vetor Ordenado:** O Insertion Sort apresenta o melhor tempo entre os básicos ($O(n)$), pois interrompe o laço interno no primeiro teste falho.
- **Vetor Decrescente:** O Quick Sort e o Heap Sort mantêm excelente desempenho, enquanto os básicos registram o número máximo de trocas e comparações.