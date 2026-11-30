---
title: 图论基础：SPFA、负权边与负权环
published: 2026-11-30
description: 学习 Bellman-Ford 的松弛和 SPFA 的队列优化，并通过洛谷 P3385 理解如何用路径边数判断负环。
tags: [算法竞赛, 图论, 最短路, SPFA, Bellman-Ford, 负权环]
category: 算法竞赛
draft: false
---

# 图论基础：SPFA、负权边与负权环

## 一、为什么 Dijkstra 不能处理负边？

Dijkstra 每次取出当前距离最小的点，并确定它的最短距离。遇到负边时，已经确定的距离还可能被缩短。

```mermaid
flowchart LR
    A((1)) -->|2| B((2))
    A -->|5| C((3))
    C -->|-4| B
```

从 1 出发，Dijkstra 会先确定顶点 2 的距离为 2。但走 $1\to3\to2$ 的长度是 $5-4=1$。这个例子只有负边，没有环，最短距离仍然存在。

如果一圈边权的和小于 0，就叫**负环**。从源点能进入负环，再从环上走到终点时，每多绕一圈，总距离就更短，所以到这个终点没有有限的最短距离。

## 二、Bellman-Ford 的基本原理

初始时 `dist[s] = 0`，其他点的距离为 `INF`。遍历一条边 $u\to v$ 时，如果 $u$ 可达，且 `dist[u] + w < dist[v]`，就更新 `dist[v]`。这和 Dijkstra 里的松弛一样。

每轮扫描一遍所有边。第一轮至少能处理只走一条边的路线，第二轮至少能处理只走两条边的路线，以此类推。如果只读取上一轮的值，第 $k$ 轮得到的正好是**至多用 $k$ 条边**的最短距离。原地更新时，一轮可能传得更远。

没有可达负环时，可以删去代价非负的回路，最短路最多用 $n-1$ 条边。扫完 $n-1$ 轮，再扫一轮仍然能松弛，就说明源点能到达负环。某轮没有更新时可以提前结束。通常把时间复杂度写作 $O(nm)$，其中 $m$ 是有向边数。

## 三、SPFA 的队列优化

只有 `dist[u]` 变小了，才需要再用 $u$ 的出边更新其他点。SPFA 用队列 `q` 存这些等着处理的点。

- `inq[u]` 表示 $u$ 当前在队列里。入队设为 `true`，出队设为 `false`。
- 如果 $v$ 已经在队列中，松弛成功后直接更新 `dist[v]`。等它出队时，就会用到新距离。

```mermaid
flowchart TD
    A["取出队首 u，清除 inq[u]"] --> B["用 u 的出边尝试松弛"]
    B --> C["成功时更新 dist[v] 和 cnt[v]"]
    C --> D{"cnt[v] 达到 n？"}
    D -->|是| E["发现负环"]
    D -->|否| F["v 不在队列中时入队"]
```

还是用第一张图模拟。从 1 出发，先扫描 $1\to2$，再扫描 $1\to3$。

| 操作 | 操作后的队列 | `dist[2]` | `dist[3]` |
|---|---|---|---|
| 1 入队 | 1 | ∞ | ∞ |
| 处理 1 | 2, 3 | 2 | 5 |
| 处理 2 | 3 | 2 | 5 |
| 处理 3 | 2 | 1 | 5 |
| 再处理 2 | 空 | 1 | 5 |

点 2 第二次入队时，距离已经从 2 更新到了 1。这样的重复入队也可能发生很多次，所以 SPFA 最坏仍为 $O(nm)$，空间为 $O(n+m)$。竞赛里说的“SPFA 已死”就是指它容易被特意构造的数据卡到最坏情况。

## 四、怎么用 SPFA 判断负环？

### 1. `cnt[v]` 记录当前路径的边数

从源点出发用了 0 条边。如果 $u\to v$ 松弛成功，新路线是在到 $u$ 的路线后面多接一条边，所以写 `cnt[v] = cnt[u] + 1`。即使 $v$ 已经在队列中，也要更新这个值。重边可能让同一个点连着被松弛几次，用 `cnt[v]++` 会把这些更新也当成路径变长。

走了 $n$ 条边就会经过 $n+1$ 次顶点，其中至少两次到了同一个点。第一次走到这个点时已经记录过一份距离，后面的距离只会变小。第二次走到这个点还能严格松弛，说明绕的这一圈总权为负。因此 **`cnt[v] >= n` 就可以判负环**。

反过来，队列清空时，可达的每条边都应满足 `dist[v] <= dist[u] + w`。沿负环把这些式子加起来会得到 $0\le$ 环权，与环权为负矛盾。

### 2. 源点可达与全图判环

| 要判断什么 | 怎么初始化 |
|---|---|
| 从 $s$ 能到达的负环 | `dist[s] = 0`，只让 $s$ 入队 |
| 全图任意位置的负环 | 所有点的 `dist` 与 `cnt` 都设为 0，全部入队并标记 `inq` |

全图判环相当于加一个虚拟源点，用零权边连向所有点。上面的初始化省略了这些边，只统计真实图上的边数，所以阈值仍是 $n$。

---

## 五、例题：洛谷 P3385 负环

[洛谷 P3385](https://www.luogu.com.cn/problem/P3385)

### 题目思路

题目只问从 1 能不能到达负环，所以只把 1 入队。每条记录先加 $u\to v$，再判断要不要加反向边。题面给的条件是 **`w >= 0`**，零权边也要加两个方向。

这次调试里，`cnt[v] = cnt[u] + 1` 和 `cnt[v] >= n` 已经写对。要改的是下面三处。

| 检查位置 | 调试时的写法 | 改成 |
|---|---|---|
| 松弛 | `dist[v] < dist[u] + w` | `dist[u] + w < dist[v]` |
| 入队 | `q.push(v)` 后把 `inq[v]` 设为 `false` | 入队设为 `true`，出队再清除 |
| 反向边 | 只有 `w > 0` 才加入 | `w >= 0` 时加入 |

例如两条记录是 `2 1 0` 和 `2 1 -1`。第一条反向提供权为 0 的 $1\to2$，第二条提供权为 $-1$ 的 $2\to1$。从 1 出发可以绕一圈，答案是 `YES`。

点「下一步」，看队列从 1 推进到 2，再看 `cnt[1]` 如何更新到 2。

<iframe src="../../demos/shortest-path.html?scene=spfa" title="负环 · SPFA 入队与判环演示" loading="lazy" class="block my-4 border-0 [color-scheme:light] dark:[color-scheme:dark]" width="100%" height="520" data-shortest-path-demo></iframe>

### C++17 代码

邻接表里的 `pii` 保存 `{终点, 边权}`。`spfa` 返回 `true` 表示找到了从 $s$ 可达的负环。返回 `false` 时，`dist` 就是单源最短距离，尚为 `INF` 的点不可达。

```cpp
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;

using pii = pair<int, int>;
const long long INF = 1LL << 60;

bool spfa(int s, const vector<vector<pii>>& g, vector<long long>& dist) {
    int n = static_cast<int>(g.size()) - 1;
    dist.assign(n + 1, INF);
    vector<int> cnt(n + 1, 0);
    vector<bool> inq(n + 1, false);
    queue<int> q;

    dist[s] = 0;
    q.push(s);
    inq[s] = true;

    while (!q.empty()) {
        int u = q.front();
        q.pop();
        inq[u] = false;

        for (auto [v, w] : g[u]) {
            long long d = dist[u] + w;
            if (d < dist[v]) {
                dist[v] = d;
                cnt[v] = cnt[u] + 1;
                if (cnt[v] >= n) {
                    return true;
                }

                if (!inq[v]) {
                    q.push(v);
                    inq[v] = true;
                }
            }
        }
    }
    return false;
}

void solve() {
    int n, m;
    cin >> n >> m;
    vector<vector<pii>> g(n + 1);

    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        g[u].push_back({v, w});
        if (w >= 0) {
            g[v].push_back({u, w});
        }
    }

    vector<long long> dist;
    cout << (spfa(1, g, dist) ? "YES" : "NO") << '\n';
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T;
    cin >> T;
    while (T--) {
        solve();
    }
    return 0;
}
```
