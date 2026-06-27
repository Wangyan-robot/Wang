from io import StringIO
import sys

input_data = """4
1 4
2 5
3 6
4 7"""

sys.stdin = StringIO(input_data)

t = int(input())
for _ in range(t):
    x, n = map(int, input().split())
    print(0 if n % 2 == 0 else x)
    