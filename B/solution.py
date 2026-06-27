def solve():
    import sys
    input = sys.stdin.read().split()
    t = int(input[0])
    results = []
    for i in range(1, t + 1):
        n = int(input[i])
        
        if n < 4 or n % 2 != 0:
            results.append("-1")
            continue
        
        m = n // 2
        
        rem_m = m % 3
        
        if rem_m == 0:
            b_min = m // 3
            a_min = 0
        elif rem_m == 2:
            b_min = (m - 2) // 3
            a_min = 1
        else:
            b_min = (m - 4) // 3
            a_min = 2
        
        min_total = a_min + b_min
        
        mod_4 = n % 4
        
        if mod_4 == 0:
            a_max = n // 4
            b_max = 0
        else:
            a_max = (n - 6) // 4
            b_max = 1
        
        max_total = a_max + b_max
        
        results.append(f"{min_total} {max_total}")
    
    print('\n'.join(results))

if __name__ == "__main__":
    solve()