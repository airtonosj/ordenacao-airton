#include "../algoritmos.h"

static int particiona(int v[], int inicio, int fim, Metricas *m) {
    int pivo = v[fim];
    int i = inicio - 1;

    for (int j = inicio; j < fim; j++) {
        m->comparacoes++;
        if (v[j] <= pivo) {
            i++;
            int temp = v[i];
            v[i] = v[j];
            v[j] = temp;
            m->trocas++;
        }
    }
    int temp = v[i + 1];
    v[i + 1] = v[fim];
    v[fim] = temp;
    m->trocas++;
    return i + 1;
}

static void quickSortRec(int v[], int inicio, int fim, Metricas *m) {
    if (inicio < fim) {
        int p = particiona(v, inicio, fim, m);
        quickSortRec(v, inicio, p - 1, m);
        quickSortRec(v, p + 1, fim, m);
    }
}

void quickSort(int v[], int n, Metricas *m) {
    if (n > 1) {
        quickSortRec(v, 0, n - 1, m);
    }
}