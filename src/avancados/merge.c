//divide o vetor metade de cada lado, junta as duas metades ordenadas - igual intercalar baralhos eu acho.
#include <stdio.h>
#include <stdlib.h>
#include "../algoritmos.h"

static void intercala(int v[], int aux[], int esq, int meio, int dir, Metricas *m) { //Junta dois trechos ordenados
    int i = esq; //anda na metade da esq. do vetor
    int j = meio +1; // meio, anda na metade direita do vetor
    int k = esq; // direita obviamente, onde vai o aux
    int naoUsado = 0;
    //enquanto as duas metades tiverem elementos, copie o menor dos dois
    while (i <= meio && j <= dir) {
        m->comparacoes++;
        if (v[i] <= v[j]) {
            aux[k] = v[i];
            i++;
        } else {
            aux[k] = v[j];
            j++;
        }
        m->trocas++;    //movimentação: uma cópia para aux
        k++;
    }

    //se sobrou algo na esquerda, copie o resto
    while (i <= meio) {
        aux[k] = v[i];
        i++;
        k++;
        m->trocas++;
    }

    //se sobrou algo na direita, copie o resto
    while (j <= dir) {
        aux[k] = v[j];
        j++;
        k++;
        m->trocas++;
    }

    //devolve o trecho ordenado de aux para v
    for (int x = esq; x <= dir; x++) {
        v[x] = aux[x];
        m->trocas++;
    }
}


static void ordena(int v[], int aux[], int esq, int dir, Metricas *m) { //divide e chama 
    if (esq >= dir)
        return;
    
    int meio = (esq + dir) / 2; // a metade do vetor
    ordena(v, aux, esq, meio, m); // ordena a esquerda 
    ordena(v, aux, meio + 1, dir, m);//ordena a direita 
    intercala(v, aux, esq, meio, dir, m); //usar a função intercala e junta as duas, tudo tranquilinho
}

void mergeSort(int v[], int n, Metricas *m) { //porta de entrada  , aloca o aux, chama as funcoes de ordenacao e libera o aux
    if (n < 2 )
        return; /*já está ordenado*/
    
    int *aux = (int *) malloc(n * sizeof(int)); //vetor auxiliar
    if (aux == NULL) {
        fprintf(stderr, "Erro ao alocar memória para o vetor auxiliar.\n"); //caso haja falha de memoría, ele retorna essa mensagem
        exit(EXIT_FAILURE); 
    }

    ordena(v, aux, 0, n - 1, m); //chama a função de ordenação
    free(aux); //libera o vetor auxiliar

    /*traduzindo: se o vetor n tiver 2 elementos, ele não faz nadica, se não, cria um vetor auxiliar do tamanho do vetor
    e se tiver algum erro, ele retorna a mensagem de erro.*/
}