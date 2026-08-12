FROM gcc:13-bookworm
WORKDIR /work
CMD ["sh", "-lc", "gcc /work/main.c -std=c17 -O2 -pipe -Wall -Wextra -o /tmp/main && /tmp/main"]
