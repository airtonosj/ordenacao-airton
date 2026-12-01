// Quick Sort: divisão e conquista in-place utilizando o esquema de partição de Lomuto
#include "../algoritmos.h"

/* 
- particiona: Organiza o subvetor v[inicio..fim] colocando o pivô na posição correta.
- Otimização: escolhe o elemento do meio como pivô e troca com o fim.
 */
static int particiona(int v[], int inicio, int fim, Metricas *m) {
    // Escolhe o elemento do meio e troca com o elemento final
    int meio = inicio + (fim - inicio) / 2;
    int tempPivo = v[meio];
    v[meio] = v[fim];
    v[fim] = tempPivo;

    int pivo = v[fim];  // O pivô agora é o elemento que veio do meio
    int i = inicio - 1; // Limite da zona dos elementos menores ou iguais ao pivô

    for (int j = inicio; j < fim; j++) {
        m->comparacoes++;
        if (v[j] <= pivo) {
            i++;
            // Desloca o elemento menor/igual para a zona da esquerda
            int temp = v[i];
            v[i] = v[j];
            v[j] = temp;
            m->trocas++;
        }
    }

    // Posiciona o pivô no seu local definitivo
    int temp = v[i + 1];
    v[i + 1] = v[fim];
    v[fim] = temp;
    m->trocas++;

    return i + 1; // Retorna o índice onde o pivô ficou fixado
}

// Função recursiva que divide o problema em subproblemas menores
static void quickSortRec(int v[], int inicio, int fim, Metricas *m) {
    if (inicio < fim) {
        int p = particiona(v, inicio, fim, m); // Posiciona o pivô
        quickSortRec(v, inicio, p - 1, m);     // Ordena a metade dos menores (à esquerda)
        quickSortRec(v, p + 1, fim, m);        // Ordena a metade dos maiores (à direita)
    }
}

// Porta de entrada principal para a chamada do algoritmo
void quickSort(int v[], int n, Metricas *m) {
    if (n > 1) {
        quickSortRec(v, 0, n - 1, m);
    }
}