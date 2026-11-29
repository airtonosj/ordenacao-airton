// Heap Sort: ordenação por seleção utilizando a estrutura de dados Max-Heap
#include "../algoritmos.h"

/* 
 * refazHeap: Garante a propriedade de Max-Heap para a subárvore com raiz no índice i.
 * Desce o elemento v[i] até à sua posição correta caso seja menor que os filhos.
 */
static void refazHeap(int v[], int i, int n, Metricas *m) {
    int maior = i;
    int esq = 2 * i + 1;
    int dir = 2 * i + 2;

    if (esq < n) {
        m->comparacoes++;
        if (v[esq] > v[maior]) {
            maior = esq;
        }
    }

    if (dir < n) {
        m->comparacoes++;
        if (v[dir] > v[maior]) {
            maior = dir;
        }
    }

    if (maior != i) {
        int temp = v[i];
        v[i] = v[maior];
        v[maior] = temp;
        m->trocas++;
        refazHeap(v, maior, n, m);
    }
}

// Porta de entrada do Heap Sort
void heapSort(int v[], int n, Metricas *m) {
    // 1. Constrói o Max-Heap (organiza o vetor a partir dos nós internos)
    for (int i = n / 2 - 1; i >= 0; i--) {
        refazHeap(v, i, n, m);
    }

    // 2. Extrai elemento a elemento do topo (maior) para o final do vetor
    for (int i = n - 1; i > 0; i--) {
        int temp = v[0];
        v[0] = v[i];
        v[i] = temp;
        m->trocas++;
        refazHeap(v, 0, i, m);
    }
}