#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "algoritmos.h"

#define NUM_REPETICOES 5

typedef void (*AlgoritmoFn)(int[], int, Metricas*);

typedef struct {
    const char *nome;
    AlgoritmoFn fn;
} Algoritmo;

static void gerarVetor(int v[], int n, const char *tipo) {
    if (strcmp(tipo, "aleatorio") == 0) {
        for (int i = 0; i < n; i++) v[i] = rand();
    } else if (strcmp(tipo, "crescente") == 0) {
        for (int i = 0; i < n; i++) v[i] = i;
    } else if (strcmp(tipo, "decrescente") == 0) {
        for (int i = 0; i < n; i++) v[i] = n - i;
    }
}

int main() {
    FILE *f = fopen("docs/resultados.csv", "w");
    if (!f) return 1;

    // Cabeçalho exato exigido
    fprintf(f, "algoritmo,tipo,n,tempo_ms,comparacoes,trocas\n");

    Algoritmo algos[] = {
        {"Bubble", bubbleSort},
        {"Selection", selectionSort},
        {"Insertion", insertionSort},
        {"Merge", mergeSort},
        {"Quick", quickSort},
        {"Heap", heapSort}
    };

    const char *tipos[] = {"aleatorio", "crescente", "decrescente"};
    int tamanhos_rapidos[] = {100, 1000, 5000, 10000, 50000};
    int tamanhos_lentos[] = {100, 1000, 5000, 10000};

    for (int a = 0; a < 6; a++) {
        int eh_lento = (strcmp(algos[a].nome, "Bubble") == 0 || 
                        strcmp(algos[a].nome, "Selection") == 0 || 
                        strcmp(algos[a].nome, "Insertion") == 0);

        int n_tamanhos = eh_lento ? 4 : 5;
        int *tamanhos = eh_lento ? tamanhos_lentos : tamanhos_rapidos;

        for (int t = 0; t < 3; t++) {
            for (int s = 0; s < n_tamanhos; s++) {
                int n = tamanhos[s];
                double tempo_total = 0;
                unsigned long long comp_total = 0;
                unsigned long long trocas_total = 0;

                for (int rep = 0; rep < NUM_REPETICOES; rep++) {
                    int *v = malloc(n * sizeof(int));
                    gerarVetor(v, n, tipos[t]);
                    Metricas m = {0, 0};

                    clock_t inicio = clock();
                    algos[a].fn(v, n, &m);
                    clock_t fim = clock();

                    tempo_total += ((double)(fim - inicio) * 1000.0) / CLOCKS_PER_SEC;
                    comp_total += m.comparacoes;
                    trocas_total += m.trocas;
                    free(v);
                }

                fprintf(f, "%s,%s,%d,%.4f,%llu,%llu\n",
                        algos[a].nome, tipos[t], n,
                        tempo_total / NUM_REPETICOES,
                        comp_total / NUM_REPETICOES,
                        trocas_total / NUM_REPETICOES);
            }
        }
    }

    fclose(f);
    return 0;
}