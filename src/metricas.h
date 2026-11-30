/* src/metricas.h */
#ifndef METRICAS_H
#define METRICAS_H

/* Os contadores usam unsigned long long (no minimo 64 bits) e nao unsigned long:
 * no Windows (modelo LLP64) unsigned long tem apenas 32 bits, e um algoritmo
 * quadratico com n = 100000 chega a ~5 bilhoes de comparacoes, estourando o
 * limite de 4.294.967.295. Em Linux (LP64) unsigned long tem 64 bits e o
 * problema nao aparece -- por isso o roteiro original nao o previa. */
typedef struct {
    unsigned long long comparacoes;  /* comparações entre dois valores do vetor */
    unsigned long long trocas;       /* trocas de dois elementos, ou cópias/deslocamentos */
} Metricas;

#endif
