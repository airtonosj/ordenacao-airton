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
PROF_N = 1000000
PROF_ALG = merge

all: $(TARGET)

$(TARGET): $(OBJS)
	$(CC) $(CFLAGS) -o $@ $^

$(TEST_TARGET): $(TEST_OBJS)
	$(CC) $(CFLAGS) -o $@ $^

%.o: %.c
	$(CC) $(CFLAGS) $(DEPFLAGS) -c $< -o $@

test: $(TEST_TARGET)
	./$(TEST_TARGET)

cppcheck:
	$(CPPCHECK) $(CPPCHECK_FLAGS) src tests

$(COV_TARGET): $(TEST_SRCS)
	$(CC) $(WARN) $(COV_FLAGS) -o $@ $(TEST_SRCS)

coverage: $(COV_TARGET)
	rm -f $(COV_TARGET)-*.gcda *.gcov
	./$(COV_TARGET)
	gcov -b $(COV_TARGET)-*.gcno

$(PROF_TARGET): $(SRCS)
	$(CC) $(WARN) $(PROF_FLAGS) -o $@ $(SRCS)

# gprof no Windows/MinGW: o executavel tem extensao .exe
profile: $(PROF_TARGET)
	rm -f gmon.out
	./$(PROF_TARGET) $(PROF_N) $(PROF_ALG)
	gprof ./$(PROF_TARGET).exe gmon.out

clean:
	rm -f $(TARGET) $(TEST_TARGET) $(ALL_OBJS) $(ALL_OBJS:.o=.d)
	rm -f $(COV_TARGET) $(COV_TARGET)-*.gcno $(COV_TARGET)-*.gcda *.gcov
	rm -f $(PROF_TARGET) gmon.out

.PHONY: all test clean cppcheck coverage profile

-include $(ALL_OBJS:.o=.d)
