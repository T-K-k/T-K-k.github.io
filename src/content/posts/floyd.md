---
title: 图论基础：Floyd 最短路
published: 2026-11-30
description: 学习 Floyd 的中转点转移，并通过洛谷 P2910、P1119、P2888 练习分段最短路、增量 Floyd 和最小瓶颈路径。
tags: [算法竞赛, 图论, 最短路, Floyd, 动态规划]
category: 算法竞赛
draft: false
---

# 图论基础：Floyd 最短路

## 一、什么是全源最短路？

给定一张带权图，求任意两个顶点之间的最短距离，这就是**全源最短路**。Floyd 用 `dist[i][j]` 记录从 $i$ 到 $j$ 的距离，适合点数较少、需要查询多组起点和终点的题目。图中可以有负边，下面的最短路模板以无负环为前提。

```mermaid
flowchart LR
    A((1)) -->|9| C((3))
    A -->|2| B((2))
    B -->|3| C
```

从 1 到 3，直达的长度为 9。允许经过顶点 2 后，可以走 $1\to2\to3$，距离更新为 $2+3=5$。

## 二、Floyd 的基本原理

### 1. 枚举中转点

第 $k$ 轮结束后，**`dist[i][j]` 是只允许用前 $k$ 个点作中转时，$i$ 到 $j$ 的最短距离**。起点和终点可以是任意顶点。初始化时还没有中转点，只能走直达边，或者留在原地。

加入中转点 $k$ 时，沿用上一轮的路线，或者把两段路 $i\to k$ 和 $k\to j$ 接起来。没有负环时可以删去代价非负的回路，因此只需考虑经过 $k$ 一次的路线。两段子路径都只用前 $k-1$ 个点作中转。

$$
D_k[i][j]=\min\bigl(D_{k-1}[i][j],\ D_{k-1}[i][k]+D_{k-1}[k][j]\bigr)
$$

| 处理到哪一轮 | 可以用哪些点中转 | `dist[1][3]` |
|---|---|---|
| 初始化 | 无 | 9 |
| $k=1$ | 1 | 9 |
| $k=2$ | 1、2 | 5 |
| $k=3$ | 1、2、3 | 5 |

### 2. 为什么 `k` 要放在最外层？

处理 $k$ 时，所有点对都要先算完上一轮，才能用 `dist[i][k]` 和 `dist[k][j]` 拼出新路线。因此先循环 $k$，内层的 $i$ 和 $j$ 可以互换。因为 `dist[k][k]` 为 0，本轮的第 $k$ 行和第 $k$ 列不会变，一张矩阵就够了。

例如只有 $1\to3\to4\to2$ 三条边，每条边权为 1。按 `i、j、k` 的顺序处理 $(1,2)$ 时，`dist[1][4]` 和 `dist[3][2]` 都还没算出来，于是这条长度为 3 的路就漏掉了。

### 3. 初始化与 C++17 模板

- `dist[i][i] = 0`，表示停在原地。
- 有重边时取最小边权。无向边要存两个方向。
- 不可达用 `INF` 表示。两段路都可达才能相加，否则 `INF + (-5)` 会被当成更短的路。数据范围大时用 `long long`，并确保有限距离及其加法结果在范围内。

下面用 0 起始编号。读边时对 `dist[u][v]` 取最小值，最后调用 `floyd(dist)`。三重循环的时间复杂度为 $O(n^3)$，矩阵空间为 $O(n^2)$。

```cpp
#include <algorithm>
#include <vector>

using namespace std;

using Matrix = vector<vector<long long>>;
const long long INF = 1LL << 60;

Matrix makeDist(int n) {
    Matrix dist(n, vector<long long>(n, INF));
    for (int i = 0; i < n; i++) {
        dist[i][i] = 0;
    }
    return dist;
}

void relax(Matrix& dist, int k) {
    int n = static_cast<int>(dist.size());
    for (int i = 0; i < n; i++) {
        if (dist[i][k] == INF) {
            continue;
        }
        for (int j = 0; j < n; j++) {
            if (dist[k][j] != INF) {
                dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);
            }
        }
    }
}

void floyd(Matrix& dist) {
    int n = static_cast<int>(dist.size());
    for (int k = 0; k < n; k++) {
        relax(dist, k);
    }
}
```

---

## 三、例题一：洛谷 P2910 Clear And Present Danger

[洛谷 P2910](https://www.luogu.com.cn/problem/P2910)

### 题目思路

必须按顺序到访 $A_1,A_2,\ldots,A_M$，相邻两次到访之间可以经过其他岛屿。用 `a` 存到访顺序，每段至少要花费 `dist[a[i - 1]][a[i]]`。把各段的最短路接起来，就能达到这个下界。

原题直接给出了危险指数矩阵，来回航线的权值可能不同，按输入顺序读入即可。样例要求依次经过 $1,2,1,3$。前两段借道岛屿 3，三段的危险指数分别为 $3,3,1$，答案为 7。

Floyd 预处理后扫一遍到访顺序，总时间为 $O(N^3+M)$，空间为 $O(N^2+M)$。

### C++17 代码

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<int> a(m);
    for (int& x : a) {
        cin >> x;
    }

    vector<vector<long long>> dist(n + 1, vector<long long>(n + 1));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= n; j++) {
            cin >> dist[i][j];
        }
    }

    for (int k = 1; k <= n; k++) {
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n; j++) {
                dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);
            }
        }
    }

    long long ans = 0;
    for (int i = 1; i < m; i++) {
        ans += dist[a[i - 1]][a[i]];
    }
    cout << ans << '\n';
    return 0;
}
```

---

## 四、例题二：洛谷 P1119 灾后重建

[洛谷 P1119](https://www.luogu.com.cn/problem/P1119)

### 题目思路

用 `t[i]` 记录村庄 $i$ 的重建时间。询问第 `day` 天的最短路时，只有 `t[k] <= day` 的村庄可以用作中转点。重建时间和询问日期都不下降，所以用 `k` 记录下一个还没加入的村庄。每加入一个点，就做一次 Floyd 的外层更新。

所有道路都可以提前读入，每轮也照常更新所有点对。查询时再检查**两个端点是否已经重建**。例如查一个未开放的村庄到自己，虽然 `dist[x][x]` 为 0，仍应输出 `-1`。

用样例的 $0\to1$ 模拟：

| 日期 | 可用中转点 | 最短路 |
|---|---|---|
| 第 2 天 | 0、1 | 不可达 |
| 第 3 天 | 0、1、2 | $0\to2\to1$，长度 5 |
| 第 4 天 | 0、1、2、3 | $0\to2\to3\to1$，长度 4 |

点「下一步」，看村庄 2 和 3 加入后，`dist[0][1]` 分别怎样更新为 5 和 4。

<iframe src="../../demos/shortest-path.html?scene=floyd" title="灾后重建 · Floyd 更新演示" loading="lazy" class="block my-4 border-0 [color-scheme:light] dark:[color-scheme:dark]" width="100%" height="520" data-shortest-path-demo></iframe>

调试时，第三层循环的条件写成过 `k < n`，导致 `j` 越界。判断端点未开放要用 `t[x] > day`，当天建好就能走。把 `k` 放在询问循环外，每个村庄只处理一轮，总时间为 $O(N^3+M+Q)$。

### C++17 代码

沿用上面模板的 `Matrix`、`INF`、`makeDist` 和 `relax`。这题按询问推进 `k`，用下面的 `main` 即可。

```cpp
#include <iostream>

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<int> t(n);
    for (int& x : t) {
        cin >> x;
    }

    auto dist = makeDist(n);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        dist[u][v] = dist[v][u] = w;
    }

    int q, k = 0;
    cin >> q;
    while (q--) {
        int x, y, day;
        cin >> x >> y >> day;

        while (k < n && t[k] <= day) {
            relax(dist, k);
            k++;
        }

        if (t[x] > day || t[y] > day || dist[x][y] == INF) {
            cout << -1 << '\n';
        } else {
            cout << dist[x][y] << '\n';
        }
    }
    return 0;
}
```

---

## 五、例题三：洛谷 P2888 Cow Hurdles

[洛谷 P2888（英文原题）](https://www.luogu.com.cn/problem/P2888?lang=en)

### 题目思路

奶牛要选一条路线，使**路上最高的栏尽可能低**。例如直达要跳一个高 7 的栏，绕行要跳两个高 4 的栏。按普通最短路算会选 7，这题应该选 4。

用 `h[i][j]` 记录从 $i$ 到 $j$ 的最低瓶颈。接上两段路时，整条路的最高栏是两段的较大值，所以把 Floyd 转移中的加号换成 `max`。最外层仍然是 `k`。

### C++17 转移

重边保留最低栏高，空路径的瓶颈设为 0，不可达设为 `INF`。英文原题的查询端点不同。两段均可达时，转移如下：

```cpp
h[i][j] = min(h[i][j], max(h[i][k], h[k][j]));
```

预处理后查询 `h[u][v]`。如果仍为 `INF`，输出 `-1`。
