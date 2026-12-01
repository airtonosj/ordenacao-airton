CC = gcc
WARN = -Wall -Wextra -std=c11
CFLAGS = $(WARN) -O2
DEPFLAGS = -MMD -MP

CPPCHECK = cppcheck
CPPCHECK_FLAGS = --enable=warning,style,performance,portability \
                 --std=c11 --inline-suppr \
                 --suppress=missingIncludeSystem --quiet

ALG_SRCS = src/basicos/bubble.c src/basicos/selection.c src/basicos/insertion.c \
           src/avancados/merge.c src/avancados/quick.c src/avancados/heap.c
SRCS = src/main.c $(ALG_SRCS)
TEST_SRCS = tests/test_basic.c $(ALG_SRCS)

OBJS = $(SRCS:.c=.o)
TEST_OBJS = $(TEST_SRCS:.c=.o)
ALL_OBJS = $(sort $(OBJS) $(TEST_OBJS))

TARGET = sort_main
TEST_TARGET = test_basic

COV_TARGET = test_cov
COV_FLAGS = --coverage -O0 -g

PROF_TARGET = sort_profile
PROF_FLAGS = -pg -g -O0
N ?= 50000
ALG ?=

# No Windows (MSYS2/MinGW) o gcc acrescenta .exe aos executaveis
ifeq ($(OS),Windows_NT)
EXE = .exe
endif

DOCS = docs
GCOV_DIR = $(DOCS)/gcov
# um .gcno por algoritmo (o gcc prefixa com o nome do binario: test_cov-bubble.gcno)
ALG_GCNO = $(addprefix $(COV_TARGET)-,$(notdir $(ALG_SRCS:.c=.gcno)))

all: $(TARGET)

$(TARGET): $(OBJS)
	$(CC) $(CFLAGS) -o $@ $^

$(TEST_TARGET): $(TEST_OBJS)
	$(CC) $(CFLAGS) -o $@ $^

%.o: %.c
	$(CC) $(CFLAGS) $(DEPFLAGS) -c $< -o $@

test: $(TEST_TARGET)
	./$(TEST_TARGET)

# Saida bruta (achados vao para stderr) em docs/cppcheck_bruto.txt; vazio = nenhum achado
cppcheck:
	$(CPPCHECK) $(CPPCHECK_FLAGS) src tests 2> $(DOCS)/cppcheck_bruto.txt
	@cat $(DOCS)/cppcheck_bruto.txt

$(COV_TARGET): $(TEST_SRCS)
	$(CC) $(WARN) $(COV_FLAGS) -o $@ $(TEST_SRCS)

# Resumo em docs/gcov/resumo.txt e um .gcov por algoritmo em docs/gcov/
coverage: $(COV_TARGET)
	rm -f $(COV_TARGET)-*.gcda *.gcov
	./$(COV_TARGET)
	mkdir -p $(GCOV_DIR)
	gcov -b $(ALG_GCNO) | tee $(GCOV_DIR)/resumo.txt
	mv *.gcov $(GCOV_DIR)/

$(PROF_TARGET): $(SRCS)
	$(CC) $(WARN) $(PROF_FLAGS) -o $@ $(SRCS)

# Uso: make profile [N=50000] [ALG=merge]; saida do gprof em docs/perfil_bruto.txt
profile: $(PROF_TARGET)
	rm -f gmon.out
	./$(PROF_TARGET) $(N) $(ALG)
	gprof ./$(PROF_TARGET)$(EXE) gmon.out > $(DOCS)/perfil_bruto.txt
	@head -20 $(DOCS)/perfil_bruto.txt

bench:
	gcc -O2 src/bench.c src/basicos/*.c src/avancados/*.c -o bench_main
	./bench_main
	rm -f bench_main

clean:
	rm -f $(TARGET) $(TEST_TARGET) $(ALL_OBJS) $(ALL_OBJS:.o=.d)
	rm -f $(COV_TARGET) $(COV_TARGET)-*.gcno $(COV_TARGET)-*.gcda *.gcov
	rm -f $(PROF_TARGET) gmon.out bench_main bench_sort

.PHONY: all test clean cppcheck coverage profile bench

-include $(ALL_OBJS:.o=.d)
