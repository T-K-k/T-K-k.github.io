---
title: 2026.11.26 ACM 集训队周测题解——搜索专题
published: 2026-11-28
description: 本次周测四道搜索题的建模、复杂度与 C++17 实现，涵盖 DFS、BFS、Dijkstra、Floyd 和并查集。
tags: [算法竞赛, DFS, BFS, 最短路, 并查集]
category: 算法竞赛
draft: false
---

## 一、前言

本次周测主要考察深度优先搜索（DFS）和广度优先搜索（BFS），涉及回溯与剪枝、无权图最短路、连通块、搜索优化以及复杂状态建模等知识点。

| 题号 | 题目 | 推荐解法 | 拓展解法 |
|---|---|---|---|
| A | [P1135 奇怪的电梯](https://www.luogu.com.cn/problem/P1135) | BFS | Dijkstra、Floyd |
| B | [P1219 八皇后](https://www.luogu.com.cn/problem/P1219) | DFS + 回溯 | 标记数组优化 |
| C | [P1141 01迷宫](https://www.luogu.com.cn/problem/P1141) | BFS + 连通块 | DFS、并查集 |
| D | [P1126 机器人搬重物](https://www.luogu.com.cn/problem/P1126) | 多维状态 BFS | — |

正文先讲每题的基础解法。拓展部分给出完整的 C++17 代码，便于比较同一个问题的不同建模。

## 二、前置知识 · DFS 与 BFS

<iframe src="../../demos/dfs-bfs.html" title="DFS / BFS 遍历演示" loading="lazy" class="block my-4 border-0 [color-scheme:light] dark:[color-scheme:dark]" width="100%" height="640" data-dfs-bfs-demo></iframe>

### 2.1 深度优先搜索（DFS）

DFS 沿着一条路径向深处搜索，走到尽头后返回，再尝试其他分支。普通遍历用访问标记判重。枚举方案时，每个分支结束后需要撤销这一步的选择。

#### 普通 DFS 遍历模板

以下示例读入无向图的点数、边数、起点，再读入各条边，输出从起点可达的顶点数。使用邻接表时，时间及总空间均为 $O(V+E)$，递归栈最坏深度为 $O(V)$。

```cpp
#include <iostream>
#include <vector>
using namespace std;

vector<vector<int>> g;
vector<bool> vis;

int dfs(int u) {
    vis[u] = true;
    int cnt = 1;

    for (int v : g[u]) {
        if (!vis[v]) {
            cnt += dfs(v);
        }
    }
    return cnt;
}

int main() {
    int n, m, s;
    if (!(cin >> n >> m >> s)) return 0;
    g.resize(n + 1);
    vis.resize(n + 1);

    for (int i = 0; i < m; ++i) {
        int x, y;
        cin >> x >> y;
        g[x].push_back(y);
        g[y].push_back(x);
    }

    cout << dfs(s) << '\n';
}
```

#### DFS 回溯模板

与普通遍历不同，回溯搜索通常需要枚举所有可能的方案。在搜索完一个分支之后，需要恢复当前状态，以免影响其他分支。

以下以全排列为例。读入 $1\le n\le 14$，输出 $1$ 到 $n$ 的全排列。该模板用于小规模枚举。

```cpp
#include <iostream>
using namespace std;

const int N = 15;

int n;
int path[N];
bool used[N];

void dfs(int x) {
    // 递归终止条件
    if (x > n) {
        for (int i = 1; i <= n; i++)
            cout << path[i] << (i == n ? '\n' : ' ');
        return;
    }

    // 枚举当前位置的所有选择
    for (int i = 1; i <= n; i++) {
        if (used[i]) continue;

        // 记录状态
        path[x] = i;
        used[i] = true;

        // 进入下一层搜索
        dfs(x + 1);

        // 恢复状态
        used[i] = false;
    }
}

int main() {
    cin >> n;
    dfs(1);
    return 0;
}
```

普通遍历会保留全局访问标记。回溯中的 `used` 只表示当前方案中已经选过的数字，所以递归返回后要清除。上述模板用 DFS 枚举全排列，扫描候选与输出的总时间为 $O(n\cdot n!)$，额外空间为 $O(n)$。

### 2.2 广度优先搜索（BFS）

BFS 使用先进先出的队列，按距离从小到大逐层扩展。每次转移的代价都是 1 时，一个状态首次入队的距离就是最短距离。

#### 二维网格 BFS 基础模板

地图中 `0` 可通行，`1` 是障碍。程序先读入行数和列数（均不超过 500），再读入空格分隔的网格，以及一组从 1 开始编号的起点坐标，最后输出每格距离。

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <utility>
using namespace std;

const int N = 505;

int n, m;
int g[N][N];
int dist[N][N];

int dx[4] = {-1, 0, 1, 0};
int dy[4] = {0, 1, 0, -1};

void bfs(int sx, int sy) {
    for (int x = 1; x <= n; ++x) {
        fill(dist[x] + 1, dist[x] + m + 1, -1);
    }
    if (g[sx][sy] == 1) return;

    queue<pair<int, int>> q;

    dist[sx][sy] = 0;
    q.push({sx, sy});

    while (!q.empty()) {
        auto [x, y] = q.front();
        q.pop();

        for (int i = 0; i < 4; i++) {
            int nx = x + dx[i];
            int ny = y + dy[i];

            // 判断是否越界
            if (nx < 1 || nx > n ||
                ny < 1 || ny > m)
                continue;

            // 判断是否存在障碍物
            if (g[nx][ny] == 1) continue;

            // 判断是否已经访问
            if (dist[nx][ny] != -1) continue;

            dist[nx][ny] = dist[x][y] + 1;

            q.push({nx, ny});
        }
    }
}

int main() {
    if (!(cin >> n >> m)) return 0;
    for (int x = 1; x <= n; ++x) {
        for (int y = 1; y <= m; ++y) {
            cin >> g[x][y];
        }
    }

    int sx, sy;
    cin >> sx >> sy;
    bfs(sx, sy);

    for (int x = 1; x <= n; ++x) {
        for (int y = 1; y <= m; ++y) {
            cout << dist[x][y] << (y == m ? '\n' : ' ');
        }
    }
}
```

这里使用 `dist` 数组同时维护两个信息：

- 当前状态是否已经访问。
- 当前状态距离起点的最短距离。

当 `dist[x][y] == -1` 时，表示该状态尚未访问。

需要注意，BFS 在**入队时标记访问状态**，避免同一个状态被多个前驱重复加入队列。网格 BFS 每格最多入队一次，时间和额外空间均为 $O(nm)$。

队列会先处理完距离为 $d$ 的状态，再处理距离为 $d+1$ 的状态。如果某个状态还有更短的路径，其前驱会更早出队，该状态也会更早入队。

### 2.3 DFS 与 BFS 的区别

| 对比项目 | DFS | BFS |
|---|---|---|
| 搜索方式 | 优先向深处搜索 | 逐层向外扩展 |
| 数据结构 | 递归栈或显式栈 | 队列 |
| 连通块统计 | 适用 | 适用 |
| 枚举所有方案 | 常用 | 较少使用 |
| 无权图最短路 | 通常不适用 | 适用 |
| 回溯与剪枝 | 常用 | 较少使用 |
| 常见问题 | 全排列、八皇后 | 迷宫、最少操作次数 |

延伸阅读

- [OI Wiki：DFS](https://oi-wiki.org/search/dfs/)
- [OI Wiki：BFS](https://oi-wiki.org/search/bfs/)

---

## 三、A 题 · P1135 奇怪的电梯

**题目** [洛谷 P1135 奇怪的电梯](https://www.luogu.com.cn/problem/P1135)

### 3.1 题意简述

一栋大楼共有 $n$ 层，每层楼都有一个数字 $k_i$。

当电梯位于第 $i$ 层时，可以执行以下两种操作：

- 向上移动 $k_i$ 层。
- 向下移动 $k_i$ 层。

给定起始楼层 $a$ 和目标楼层 $b$，求最少需要操作多少次才能到达目标楼层。

如果无法到达，输出 `-1`。

### 3.2 问题分析

这道题虽然描述的是电梯移动问题，但本质上是一道最短路问题。

我们可以将每一层楼视为图中的一个节点。

对于第 $i$ 层楼，如果目标楼层合法，那么可以建立两条有向边：

$$
i\rightarrow i+k_i
$$

$$
i\rightarrow i-k_i
$$

由于每次移动电梯只需要按一次按钮，因此每条边的权值均为 1。

例如：

```text
楼层：  1   2   3   4   5
K[i]：  2   3   1   2   1
```

对应的部分状态转移如下：

```text
1 → 3
2 → 5
3 → 2
3 → 4
4 → 2
5 → 4
```

假设起点为 1，终点为 5，则一条最短路径为：

```text
1 → 3 → 2 → 5
```

总共需要操作 3 次。

注意，这里建立的是**有向图**。从第 1 层可以到达第 3 层，并不代表第 3 层一定可以直接返回第 1 层，因为不同楼层的 $k_i$ 可能不同。

<iframe src="../../demos/weekly-search.html?scene=lift" title="电梯 BFS · 楼层与队列" loading="lazy" class="block my-4 border-0 [color-scheme:light] dark:[color-scheme:dark]" width="100%" height="640" data-weekly-demo></iframe>

### 3.3 解法一 · BFS（推荐）

由于每条边的权值均为 1，因此直接使用 BFS 即可求解。

实际上，本题甚至不需要显式建图，因为每个节点的后继状态可以直接通过公式计算得到。

定义：

```cpp
dist[i]
```

表示从起点到第 `i` 层所需的最少操作次数。

初始化：

```cpp
dist[a] = 0;
```

对于当前楼层 `u`，枚举两种可能的下一层：

```cpp
int up = u + k[u];
int down = u - k[u];
```

如果目标楼层没有越界，并且尚未访问，则更新距离并加入队列。

```mermaid
flowchart TD
    A["起点距离置为 0 并入队"] --> B{"队列为空？"}
    B -->|是| C["输出 -1"]
    B -->|否| D{"取队首楼层，已到终点？"}
    D -->|是| E["输出当前距离"]
    D -->|否| F["计算向上和向下到达的楼层"]
    F --> G["合法且未访问的楼层标记距离并入队"]
    G --> B
```

#### C++17 代码

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
using namespace std;

const int N = 205;

int n, a, b;
int k[N];
int dist[N];

void bfs() {
    fill(dist + 1, dist + n + 1, -1);

    queue<int> q;

    dist[a] = 0;
    q.push(a);

    while (!q.empty()) {
        int u = q.front();
        q.pop();

        if (u == b) return;

        int nxt[] = {u + k[u], u - k[u]};

        for (int v : nxt) {
            if (v < 1 || v > n) continue;
            if (dist[v] != -1) continue;

            dist[v] = dist[u] + 1;

            q.push(v);
        }
    }
}

int main() {
    cin >> n >> a >> b;

    for (int i = 1; i <= n; i++)
        cin >> k[i];

    bfs();

    cout << dist[b] << '\n';

    return 0;
}
```

#### 复杂度分析

每一层楼最多被加入队列一次，每次最多枚举两个后继状态。

- 时间复杂度为 $O(n)$。
- 空间复杂度为 $O(n)$。

### 3.4 解法二 · Dijkstra 算法（拓展）

Dijkstra 算法用于求解非负权图上的单源最短路。

与 BFS 不同，Dijkstra 可以处理边权不相同的情况。

堆优化 Dijkstra 使用优先队列，每次优先处理当前距离起点最近的节点，并尝试通过该节点更新其他节点的最短距离。

核心操作称为**松弛操作**：

$$
dist[v]=\min(dist[v],dist[u]+w)
$$

其中：

- $dist[u]$ 表示起点到节点 $u$ 的当前最短距离。
- $w$ 表示从 $u$ 到 $v$ 的边权。
- $dist[v]$ 表示起点到节点 $v$ 的当前最短距离。

在本题中，所有边权均为 1，因此松弛公式可以简化为：

$$
dist[v]=\min(dist[v],dist[u]+1)
$$

对于已经学习过优先队列的同学，可以观察下面的代码与普通 BFS 有什么区别。

```mermaid
flowchart TD
    A["以距离 0 将起点放入小根堆"] --> B{"堆为空？"}
    B -->|是| C["输出 -1"]
    B -->|否| D{"弹出的距离已过期？"}
    D -->|是| B
    D -->|否| E{"该楼层是终点？"}
    E -->|是| F["输出确定的最短距离"]
    E -->|否| G["松弛合法出边，更新成功则压入新距离"]
    G --> B
```

#### C++17 代码

```cpp
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;
using pii = pair<int, int>;

const int N = 205;
const int INF = 0x3f3f3f3f;

int n, a, b;
int k[N];
int dist[N];

void dijkstra() {
    for (int i = 1; i <= n; i++)
        dist[i] = INF;

    // first 表示距离，second 表示节点
    priority_queue<pii, vector<pii>, greater<pii>> q;

    dist[a] = 0;
    q.push({0, a});

    while (!q.empty()) {
        auto [d, u] = q.top();
        q.pop();

        // 跳过已经失效的状态
        if (d != dist[u]) continue;

        if (u == b) return;

        int nxt[] = {u + k[u], u - k[u]};

        for (int v : nxt) {
            if (v < 1 || v > n) continue;

            if (dist[v] > dist[u] + 1) {
                dist[v] = dist[u] + 1;

                q.push({dist[v], v});
            }
        }
    }
}

int main() {
    cin >> n >> a >> b;

    for (int i = 1; i <= n; i++)
        cin >> k[i];

    dijkstra();

    if (dist[b] == INF)
        cout << -1 << '\n';
    else
        cout << dist[b] << '\n';

    return 0;
}
```

#### 复杂度分析

由于本题共有 $n$ 个节点，每个节点最多存在两条出边，因此边数不超过 $2n$。

在本题的图上，复杂度如下。

- 时间复杂度为 $O(n\log n)$。
- 空间复杂度为 $O(n)$。

如果把不同按钮改为不同的非负代价，就可以沿用同样的松弛流程，将 `+1` 换成对应的边权。

延伸阅读 [OI Wiki：最短路](https://oi-wiki.org/graph/shortest-path/)

### 3.5 解法三 · Floyd 算法（拓展）

Floyd 算法用于求解图中任意两个节点之间的最短路径。

与 BFS、Dijkstra 不同，Floyd 可以一次性计算所有节点之间的最短距离。

定义二维数组：

```cpp
dist[i][j]
```

表示从节点 `i` 到节点 `j` 的当前最短距离。

首先进行初始化：

- 自己到自己的距离为 0。
- 可以直接到达的楼层之间的距离为 1（自环不改变自己到自己的距离）。
- 其他节点之间的距离为无穷大。

随后枚举中间节点 $k$，尝试通过节点 $k$ 更新从 $i$ 到 $j$ 的最短距离。

状态转移公式为：

$$
dist[i][j]=\min(dist[i][j],dist[i][k]+dist[k][j])
$$

假设目前存在：

```text
1 → 2 → 3
```

且：

$$
dist[1][2]=1
$$

$$
dist[2][3]=1
$$

那么通过节点 2，可以得到：

$$
dist[1][3]=1+1=2
$$

处理完 `mid` 后，`dist[i][j]` 是只允许编号不超过 `mid` 的楼层作为中转点时的最短距离。最优路径要么沿用前一轮的结果，要么经过 `mid`，转移式分别比较这两种情况。

```mermaid
flowchart TD
    A["初始化距离矩阵，保留对角线上的 0"] --> B{"还有中转楼层未处理？"}
    B -->|是| C["选取下一个中转楼层 mid"]
    C --> D["遍历所有起点与终点，比较经由 mid 的距离"]
    D --> B
    B -->|否| E["读取起点到终点的距离"]
```

#### C++17 代码

```cpp
#include <iostream>
#include <algorithm>
using namespace std;

const int N = 205;
const int INF = 0x3f3f3f3f;

int n, a, b;
int k[N];
int dist[N][N];

int main() {
    cin >> n >> a >> b;

    for (int i = 1; i <= n; i++)
        cin >> k[i];

    // 初始化距离矩阵
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= n; j++) {
            dist[i][j] = INF;
        }

        dist[i][i] = 0;
    }

    // 建立有向边
    for (int i = 1; i <= n; i++) {
        int up = i + k[i];
        int down = i - k[i];

        if (up <= n)
            dist[i][up] = min(dist[i][up], 1);

        if (down >= 1)
            dist[i][down] = min(dist[i][down], 1);
    }

    // Floyd
    for (int mid = 1; mid <= n; mid++) {
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n; j++) {
                if (dist[i][mid] == INF || dist[mid][j] == INF) continue;
                dist[i][j] = min(
                    dist[i][j],
                    dist[i][mid] + dist[mid][j]
                );
            }
        }
    }

    if (dist[a][b] == INF)
        cout << -1 << '\n';
    else
        cout << dist[a][b] << '\n';

    return 0;
}
```

注意，Floyd 算法的三重循环中，表示中间节点的 `mid` 必须放在最外层，而内部的 `i` 和 `j` 可以交换顺序。

#### 复杂度分析

- 时间复杂度为 $O(n^3)$。
- 空间复杂度为 $O(n^2)$。

由于本题的 $n$ 最大为 200，因此 Floyd 的计算规模仍在合理范围内。

不过，本题只需要求解一对节点之间的最短距离，而 Floyd 却计算了所有节点之间的最短距离，显然存在大量不必要的计算。

### 3.6 三种最短路算法对比

| 算法 | 本题时间复杂度 | 本题空间复杂度 | 适用场景 |
|---|---|---|---|
| BFS | $O(n)$ | $O(n)$ | 无权图、等权图最短路 |
| Dijkstra | $O(n\log n)$ | $O(n)$ | 非负权图单源最短路 |
| Floyd | $O(n^3)$ | $O(n^2)$ | 任意两点之间的最短路 |

本题最多只有 200 层，Floyd 要进行最多 $200^3=8\,000\,000$ 次内层迭代。可以用它练习全源最短路，实际提交时优先使用 BFS。

---

## 四、B 题 · P1219 八皇后

**题目** [洛谷 P1219 八皇后](https://www.luogu.com.cn/problem/P1219)

### 4.1 题意简述

在一个 $n\times n$ 的棋盘上放置 $n$ 个皇后，使任意两个皇后都不能互相攻击。

皇后可以攻击与其处于同一行、同一列以及同一条对角线上的其他皇后。

棋盘边长满足 $6\le n\le 13$。要求按照字典序输出前三种合法方案，并输出所有合法方案的总数。

### 4.2 问题分析

由于同一行不能放置两个皇后，因此在合法方案中，每一行恰好存在一个皇后。

于是，我们不需要枚举棋盘上每一个格子是否放置皇后，而是可以按照行进行搜索。

定义：

```cpp
a[x] = y;
```

表示第 `x` 行的皇后放置在第 `y` 列。

例如，四皇后问题的一组合法方案为：

```text
2 4 1 3
```

对应棋盘：

```text
      1  2  3  4

1     .  Q  .  .
2     .  .  .  Q
3     Q  .  .  .
4     .  .  Q  .
```

这样，原本二维棋盘上的搜索问题就转化为了逐行选择列的位置。

定义：

```cpp
void dfs(int x)
```

表示当前正在尝试放置第 `x` 行的皇后。

<iframe src="../../demos/weekly-search.html?scene=queens" title="四皇后 · 放置与回溯" loading="lazy" class="block my-4 border-0 [color-scheme:light] dark:[color-scheme:dark]" width="100%" height="640" data-weekly-demo></iframe>

### 4.3 如何判断两个皇后是否冲突？

假设当前准备将皇后放置在：

$$
(x,y)
$$

此前第 $i$ 行的皇后位于：

$$
(i,a[i])
$$

由于采用逐行搜索，因此不需要判断两个皇后是否位于同一行。

只需要判断列和对角线。

#### 同列冲突

如果两个皇后的列坐标相同，则存在冲突。

```cpp
a[i] == y
```

#### 对角线冲突

观察棋盘上的对角线：

```text
Q  .  .  .  .
.  ×  .  .  .
.  .  ×  .  .
.  .  .  ×  .
.  .  .  .  ×
```

沿着对角线移动时，每向下移动一行，就会向左或者向右移动一列。

因此，两个格子位于同一条对角线上的充要条件为：

$$
|x_1-x_2|=|y_1-y_2|
$$

对应到本题：

```cpp
abs(a[i] - y) == abs(i - x)
```

综合以上两种情况，可以写出合法性判断函数。

```cpp
bool check(int x, int y) {
    for (int i = 1; i < x; i++) {
        if (a[i] == y)
            return false;

        if (abs(a[i] - y) == abs(i - x))
            return false;
    }

    return true;
}
```

### 4.4 解法一 · 基础 DFS + 回溯

每次枚举当前行的所有列。

如果当前位置合法，则记录皇后的位置，并递归搜索下一行。

当 `x > n` 时，说明所有皇后都已经成功放置，此时找到了一组合法方案。

由于题目要求按照字典序输出前三组方案，因此我们按照列号从小到大的顺序进行枚举即可。

```mermaid
flowchart TD
    A["进入当前行"] --> B{"皇后已全部放好？"}
    B -->|是| C["计数并按需输出，返回上一层"]
    B -->|否| D{"还有待尝试的列？"}
    D -->|否| E["返回上一层"]
    D -->|是| F{"当前列和对角线均可用？"}
    F -->|否| D
    F -->|是| G["放置皇后并递归搜索下一行"]
    G --> H["递归返回后撤销本次放置"]
    H --> D
```

#### C++17 代码

```cpp
#include <iostream>
#include <cmath>
using namespace std;

const int N = 15;

int n;
int a[N];
int ans;

bool check(int x, int y) {
    for (int i = 1; i < x; i++) {
        if (a[i] == y ||
            abs(a[i] - y) == abs(i - x))
            return false;
    }

    return true;
}

void dfs(int x) {
    // 所有皇后均已放置
    if (x > n) {
        ans++;

        if (ans <= 3) {
            for (int i = 1; i <= n; i++) {
                cout << a[i]
                     << (i == n ? '\n' : ' ');
            }
        }

        return;
    }

    for (int y = 1; y <= n; y++) {
        if (!check(x, y)) continue;

        a[x] = y;

        dfs(x + 1);

        a[x] = 0;
    }
}

int main() {
    cin >> n;

    dfs(1);

    cout << ans << '\n';

    return 0;
}
```

这里的：

```cpp
a[x] = 0;
```

实际上可以省略。

因为下一次进入当前行的合法分支时，`a[x]` 会被重新赋值，并且 `check` 函数只检查当前行之前的皇后。

不过保留这行代码，可以更加直观地体现回溯过程中恢复状态的思想。

### 4.5 解法二 · 标记数组优化

在上述代码中，每次判断一个位置是否合法，都需要遍历此前已经放置的皇后。

单次判断的时间复杂度为 $O(n)$。

实际上，我们可以使用三个布尔数组，分别记录列和两种对角线是否已经被占用，从而将单次合法性判断优化为 $O(1)$。

#### 列的编号

列的编号比较简单，直接使用列坐标即可。

```cpp
col[y]
```

#### 对角线的编号

对于其中一类对角线，同一条对角线上的所有格子，其行列坐标之和相同。

$$
x+y=C
$$

下面是一个 $4\times4$ 棋盘中，各个位置的 $x+y$：

```text
      y=1  2  3  4

x=1    2   3  4  5
x=2    3   4  5  6
x=3    4   5  6  7
x=4    5   6  7  8
```

可以发现，同一条右上至左下的对角线具有相同的编号。

因此可以使用：

```cpp
dg[x + y]
```

记录对应对角线是否被占用。

对于另一类对角线，同一条对角线上的所有格子，其行列坐标之差相同。

$$
x-y=C
$$

但 $x-y$ 可能为负数，不能直接作为数组下标，因此统一加上 $n$。

```cpp
udg[x - y + n]
```

对应的编号如下：

```text
      y=1  2  3  4

x=1    4   3  2  1
x=2    5   4  3  2
x=3    6   5  4  3
x=4    7   6  5  4
```

现在，判断当前位置是否合法只需要检查三个数组：

```cpp
if (col[y] || dg[x + y] || udg[x - y + n]) continue;
```

不需要再遍历此前的所有皇后。

#### C++17 代码

```cpp
#include <iostream>
using namespace std;

const int N = 15;

int n;
int a[N];
int ans;

bool col[N];
bool dg[N * 2];
bool udg[N * 2];

void dfs(int x) {
    if (x > n) {
        ans++;

        if (ans <= 3) {
            for (int i = 1; i <= n; i++) {
                cout << a[i]
                     << (i == n ? '\n' : ' ');
            }
        }

        return;
    }

    for (int y = 1; y <= n; y++) {
        if (col[y] || dg[x + y] || udg[x - y + n]) continue;

        // 记录当前状态
        a[x] = y;

        col[y] = dg[x + y] = udg[x - y + n] = true;

        dfs(x + 1);

        // 回溯，恢复状态
        col[y] = dg[x + y] = udg[x - y + n] = false;
    }
}

int main() {
    cin >> n;

    dfs(1);

    cout << ans << '\n';

    return 0;
}
```

与第一种解法不同，这里三个布尔数组必须在递归结束后恢复。

否则，其他搜索分支会错误地认为对应的列或者对角线已经被占用。

### 4.6 复杂度分析

如果完全不考虑列和对角线的限制，每一行都有 $n$ 种选择，搜索规模将达到 $n^n$。

考虑同列剪枝后，合法的部分方案数量会受到排列数的限制，进一步的对角线剪枝还会减少大量搜索分支。

由于上述两个实现仍然在每个搜索节点枚举全部 $n$ 列，因此可以给出如下较宽松的复杂度上界：

| 解法 | 单次合法性判断 | 时间复杂度上界 | 空间复杂度 |
|---|---|---|---|
| 基础 DFS | $O(n)$ | $O(n^2\cdot n!)$ | $O(n)$ |
| 标记数组优化 | $O(1)$ | $O(n\cdot n!)$ | $O(n)$ |

实际搜索规模通常远小于上述上界，因为存在大量对角线剪枝。

### 4.7 常见错误

本题需要重点注意以下几个问题：

1. 递归终止条件应该是 `x > n`，而不是 `x == n`。
2. 必须按照列号从小到大的顺序搜索，保证输出方案符合字典序。
3. 找到前三组方案后不能停止搜索，还需要统计所有合法方案的数量。
4. 使用标记数组时，必须在递归返回后恢复状态。
5. 使用 $x-y$ 作为对角线编号时，需要处理负数下标问题。

---

## 五、C 题 · P1141 01迷宫

**题目** [洛谷 P1141 01迷宫](https://www.luogu.com.cn/problem/P1141)

### 5.1 题意简述

给定一个由数字 0 和 1 组成的 $n\times n$ 的迷宫。

对于迷宫中的任意一个格子：

- 如果当前格子为 0，则只能移动到相邻的 1。
- 如果当前格子为 1，则只能移动到相邻的 0。

每次只能向上、下、左、右四个方向移动。

给定 $m$ 次询问，每次询问从指定格子出发能够到达多少个不同的格子，包括起点自身。

数据范围：

$$
n\leq 1000,\quad m\leq 10^5
$$

### 5.2 解法一 · 暴力 BFS

拿到这道题之后，最容易想到的做法就是对于每一次询问，重新进行一次 BFS。

与普通迷宫问题不同，本题没有固定的障碍物，只需要在状态转移时判断相邻两个格子的数字是否不同。

```cpp
if (g[nx][ny] == g[x][y]) continue;
```

如果两个格子的数字相同，则不能在这两个格子之间移动。

#### C++17 代码（用于说明超时原因）

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <utility>
using namespace std;

const int N = 1005;

int n, m;
char g[N][N];
bool vis[N][N];

int dx[4] = {-1, 0, 1, 0};
int dy[4] = {0, 1, 0, -1};

int bfs(int sx, int sy) {
    for (int x = 1; x <= n; ++x) {
        fill(vis[x] + 1, vis[x] + n + 1, false);
    }

    queue<pair<int, int>> q;

    q.push({sx, sy});
    vis[sx][sy] = true;

    int cnt = 1;

    while (!q.empty()) {
        auto [x, y] = q.front();
        q.pop();

        for (int i = 0; i < 4; i++) {
            int nx = x + dx[i];
            int ny = y + dy[i];

            if (nx < 1 || nx > n ||
                ny < 1 || ny > n)
                continue;

            if (vis[nx][ny]) continue;

            if (g[nx][ny] == g[x][y])
                continue;

            vis[nx][ny] = true;

            q.push({nx, ny});
            cnt++;
        }
    }

    return cnt;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> n >> m;

    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++)
            cin >> g[i][j];

    while (m--) {
        int x, y;
        cin >> x >> y;

        cout << bfs(x, y) << '\n';
    }

    return 0;
}
```

这个做法在逻辑上没有问题，但是无法通过所有测试点。

#### 为什么会超时？

考虑一种极端情况：

```text
0 1 0 1 0
1 0 1 0 1
0 1 0 1 0
1 0 1 0 1
0 1 0 1 0
```

无论从哪个格子出发，都可以访问整个迷宫。

那么每次 BFS 都需要遍历 $n^2$ 个格子。

如果存在 $m$ 次询问，总时间复杂度为：

$$
O(mn^2)
$$

额外空间为 $O(n^2)$，用于访问标记和队列。

代入最大数据范围：

$$
10^5\times1000^2=10^{11}
$$

显然无法在题目要求的时间限制内完成。

每次调用还会重新初始化 `vis` 数组，即使起点属于很小的连通块，也要清空整个网格的访问标记。

同一个连通块可以只搜索一次。

### 5.3 从重复搜索到连通块

下面的网格可以划分为四个连通块。

```text
0 1 1 0
1 0 0 1
1 0 0 1
0 1 1 0
```

我们可以根据格子之间是否能够相互到达，将整个迷宫划分为若干个区域。

如果格子 A 可以到达格子 B，那么格子 B 也一定可以沿着原路径返回格子 A。

因此，这些格子之间的连通关系是双向的。

如果将每一个格子看作图中的一个节点，将两个可以相互移动的相邻格子之间建立一条无向边，那么本题就变成了一个无向图的连通块问题。

所谓连通块，就是图中一组可以相互到达的节点。

本题最重要的性质是：

**同一个连通块内的所有格子，其能够到达的格子数量一定相同。**

假设一个连通块包含 100 个格子。

那么无论从其中哪个格子出发，答案都是 100。

因此，我们只需要搜索一次，然后保存这个结果即可，不需要对每一个格子重复进行搜索。

### 5.4 解法二 · BFS + 连通块预处理（推荐）

我们使用两个数组：

```cpp
int id[N][N];
int siz[N * N];
```

其中：

- `id[x][y]` 表示格子 `(x,y)` 所属的连通块编号。
- `siz[i]` 表示编号为 `i` 的连通块包含多少个格子。

假设经过搜索之后得到：

```text
id 数组：

1 1 2 2
1 1 2 2
3 3 4 4
3 3 4 4

siz 数组：

编号：  1  2  3  4
大小：  4  4  4  4
```

如果询问位置 `(3,4)`，首先得到：

```cpp
id[3][4] == 4
```

随后查询：

```cpp
siz[id[3][4]] == 4
```

即可得到答案。

<iframe src="../../demos/weekly-search.html?scene=maze" title="01 迷宫 · 连通块染色" loading="lazy" class="block my-4 border-0 [color-scheme:light] dark:[color-scheme:dark]" width="100%" height="640" data-weekly-demo></iframe>

#### 如何进行预处理？

遍历整个迷宫。

如果某一个格子还没有被分配连通块编号，就从该格子出发进行一次 BFS。

在 BFS 的过程中，将所有能够访问的格子分配相同的编号，并统计该连通块的大小。

```cpp
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= n; j++) {
        if (id[i][j] == 0) {
            tot++;
            siz[tot] = bfs(i, j, tot);
        }
    }
}
```

这里的 `id` 数组实际上也承担了访问标记数组的作用。

如果一个格子的编号不为 0，说明它已经被搜索过。

因此，我们不需要额外维护 `vis` 数组。

```mermaid
flowchart TD
    A["依次扫描网格"] --> B{"当前格子已染色？"}
    B -->|是| D{"扫描完毕？"}
    B -->|否| C["分配新编号，BFS 染色并记录块大小"]
    C --> D
    D -->|否| A
    D -->|是| E["对每次询问按坐标查编号，再查块大小"]
```

#### C++17 代码

```cpp
#include <iostream>
#include <queue>
#include <utility>
using namespace std;

const int N = 1005;

int n, m;
char g[N][N];

int id[N][N];
int siz[N * N];

int tot;

int dx[4] = {-1, 0, 1, 0};
int dy[4] = {0, 1, 0, -1};

int bfs(int sx, int sy, int num) {
    queue<pair<int, int>> q;

    q.push({sx, sy});
    id[sx][sy] = num;

    int cnt = 1;

    while (!q.empty()) {
        auto [x, y] = q.front();
        q.pop();

        for (int i = 0; i < 4; i++) {
            int nx = x + dx[i];
            int ny = y + dy[i];

            if (nx < 1 || nx > n ||
                ny < 1 || ny > n)
                continue;

            if (id[nx][ny] != 0)
                continue;

            if (g[nx][ny] == g[x][y])
                continue;

            id[nx][ny] = num;

            q.push({nx, ny});
            cnt++;
        }
    }

    return cnt;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> n >> m;

    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++)
            cin >> g[i][j];

    // 预处理所有连通块
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= n; j++) {
            if (id[i][j] == 0) {
                tot++;

                siz[tot] = bfs(i, j, tot);
            }
        }
    }

    // 回答询问
    while (m--) {
        int x, y;
        cin >> x >> y;

        cout << siz[id[x][y]] << '\n';
    }

    return 0;
}
```

#### 复杂度分析

虽然代码中存在两层循环，并且循环内部还调用了 BFS，但是每个格子实际上只会进入队列一次。

所有 BFS 加起来的时间复杂度为：

$$
O(n^2)
$$

每次询问只需要访问两次数组，时间复杂度为：

$$
O(1)
$$

因此：

- 时间复杂度为 $O(n^2+m)$。
- 空间复杂度为 $O(n^2)$。

与暴力搜索相比，该方法将询问阶段的复杂度从 $O(n^2)$ 降低到了 $O(1)$。

### 5.5 解法三 · 按需搜索与结果缓存

也可以跳过全图预处理。遇到一个尚未染色的询问起点时，才搜索它所在的连通块，之后的询问直接查表。沿用上一节的数组与 `bfs` 函数，将读完网格后的预处理和询问循环换成这段代码即可。

```cpp
while (m--) {
    int x, y;
    cin >> x >> y;

    if (id[x][y] == 0) {
        ++tot;
        siz[tot] = bfs(x, y, tot);
    }
    cout << siz[id[x][y]] << '\n';
}
```

设询问触及的所有连通块共包含 $S$ 个格子，搜索和回答询问共需 $O(S+m)$。计入读入网格，总时间仍为 $O(n^2+m)$，空间为 $O(n^2)$。每个连通块也可以用显式栈进行 DFS 染色。若一个连通块含有大量格子，递归 DFS 可能耗尽调用栈。

### 5.6 解法四 · 并查集（拓展）

把每个格子视为一个集合。相邻且数字不同的两个格子之间存在一条无向边，将它们所在的集合合并。每条边只需处理一次，因此每个格子只检查右边和下边。处理完所有边后，同一连通块的格子会有同一个根，根节点维护的集合大小就是答案。

坐标从 1 开始时，`id(x, y) = (x - 1) * n + y`。前 `x - 1` 行共有 `(x - 1) * n` 个格子，再加上当前列号。例如 $n=4$ 时，$(3,2)$ 的编号是 $10$。

```mermaid
flowchart TD
    A["每个格子初始化成一个集合"] --> B["扫描右邻和下邻，合并数字不同的格子"]
    B --> C{"还有询问？"}
    C -->|有| D["将坐标转成编号，查找所属集合的根"]
    D --> E["输出根节点记录的集合大小"]
    E --> C
    C -->|无| F["结束"]
```

#### C++17 代码

```cpp
#include <algorithm>
#include <iostream>
using namespace std;

const int N = 1005;
int n, m, fa[N * N], siz[N * N];
char g[N][N];

int id(int x, int y) {
    return (x - 1) * n + y;
}

int find(int x) {
    if (fa[x] != x) fa[x] = find(fa[x]);
    return fa[x];
}

void merge(int x, int y) {
    x = find(x), y = find(y);
    if (x == y) return;
    if (siz[x] < siz[y]) swap(x, y);
    fa[y] = x;
    siz[x] += siz[y];
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> n >> m;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++)
            cin >> g[i][j];

    for (int i = 1; i <= n * n; i++)
        fa[i] = i, siz[i] = 1;

    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= n; j++) {
            int u = id(i, j);
            if (i < n && g[i][j] != g[i + 1][j]) merge(u, id(i + 1, j));
            if (j < n && g[i][j] != g[i][j + 1]) merge(u, id(i, j + 1));
        }
    }

    while (m--) {
        int x, y;
        cin >> x >> y;
        cout << siz[find(id(x, y))] << '\n';
    }
    return 0;
}
```

#### 复杂度分析

路径压缩配合按大小合并时，每次查找或合并的均摊时间为 $O(\alpha(n^2))$，其中 $\alpha$ 是反阿克曼函数。整题时间为 $O((n^2+m)\alpha(n^2))$，空间为 $O(n^2)$。

静态网格用 BFS 染色后，每次询问只需查表。并查集则能在后续继续出现新连边时直接合并对应集合，并更新集合大小。

---

## 六、D 题 · P1126 机器人搬重物

**题目** [洛谷 P1126 机器人搬重物](https://www.luogu.com.cn/problem/P1126)

### 6.1 我第一次为什么写错

我第一次写这题时，把机器人当成了质点，只检查了中心所在的位置。用下面这个例子就能看出问题。机器人在格点 `(1,1)` 朝东，往前一格，中心会来到 `(1,2)`。第 1 行第 2 列的方格是空的，单看这个方格，似乎可以走。

但题目给的机器人直径是 1.6 米。把它从上方看成半径 0.8 米的圆，中心落在方格的交点时，圆会伸进周围四个格子。在 `(1,2)`，圆的右下部分伸进了障碍格 `g[2][3]`。**朝东走第一格就已碰撞，前进 2 格、3 格也都走不了。**

在演示的第一屏取消勾选「显示机身和碰撞点」，就能对照中心箭头和圆形机身。红圈标出了障碍格封住的四个交点。点「下一步」可以继续看机器人转向、绕障和抵达终点。

<iframe src="../../demos/weekly-search.html?scene=robot" title="机器人机身碰撞与最短指令" loading="lazy" class="block my-4 border-0 [color-scheme:light] dark:[color-scheme:dark]" width="100%" height="640" data-weekly-demo></iframe>

### 6.2 从障碍格得到合法格点

`g[x][y]` 表示一块方格。机器人站的位置 `(x,y)` 是这块方格的**右下角交点**。从交点往四个方向看，左上、右上、左下、右下分别对应以下四格。

```text
  g[x][y]         g[x][y+1]
              ● (x,y)
  g[x+1][y]       g[x+1][y+1]
```

因此，障碍格 `g[2][3]` 会封住交点 `(1,2)`、`(1,3)`、`(2,2)`、`(2,3)`。房间最外圈也不能站，因为机身会伸出边界。所以 `check(x,y)` 先确认 `1 <= x < n`、`1 <= y < m`，再检查这四格是否都为空。

可以直接保存原地图，每次用 `check` 检查四格。洛谷常见的点图写法，则是先给每个交点算出 `check` 的结果，再查表。两种写法对同一个格点给出相同的判定。这份代码用原地图，每次判定只查四格。

### 6.3 用 BFS 数指令

还是从 `(1,1)` 朝东出发。第一条指令只能是左转或右转，对应两个状态 `(1,1,北)`、`(1,1,南)`。这两个状态坐标相同，下一步能做的事却不同。面朝北会碰到边界，面朝南可以沿左侧前进。因此，用 `(x,y,dir)` 表示状态，入队时标记 `vis[x][y][dir]`。方向按北、东、南、西编号为 0、1、2、3，左转是 `(dir+3)%4`，右转是 `(dir+1)%4`。

五种指令分别是左转、右转、前进 1 格、前进 2 格、前进 3 格。**每条指令都耗时 1 秒**，所以前进 3 格只对应一条边。检查前进指令时，按 1、2、3 格的顺序查看沿途交点。

- `!check(nx,ny)` 时用 `break`。更远的指令也必须经过这个碰撞点。
- `vis[nx][ny][dir]` 为真时用 `continue`。这个点可以经过，只需跳过把它再次入队。

队列按已用秒数从小到大扩展。第一次从队列取出终点位置时，得到的就是最少秒数，朝向任意。起点和终点是同一个合法格点时答案为 0。起终点不能站，或搜完整个队列都没有到达终点时，答案为 `-1`。

```mermaid
flowchart TD
    A{"起点和终点的格点均可用？"} -->|否| Z["输出 -1"]
    A -->|是| B["起始位置和方向入队，耗时为 0"]
    B --> C{"队列为空？"}
    C -->|是| Z
    C -->|否| D{"取队首，位置已到终点？"}
    D -->|是| E["输出当前耗时"]
    D -->|否| F["尝试左转和右转，新状态入队"]
    F --> G["按 1、2、3 格依次检查前进"]
    G --> H{"该格点能通过？"}
    H -->|否，结束本轮前进| C
    H -->|是| I{"该位置和朝向访问过？"}
    I -->|是，跳过入队| J{"还有更远的一格？"}
    I -->|否| K["标记并入队"]
    K --> J
    J -->|有| G
    J -->|无| C
```

#### C++17 代码

```cpp
#include <iostream>
#include <queue>
using namespace std;

int n, m;
bool g[51][51];
bool vis[51][51][4];

// 北、东、南、西
constexpr int dx[4] = {-1, 0, 1, 0};
constexpr int dy[4] = {0, 1, 0, -1};

struct Node {
    int x, y, dir, t;
};

bool check(int x, int y) {
    if (x < 1 || x >= n || y < 1 || y >= m) {
        return false;
    }
    return !g[x][y] && !g[x + 1][y]
        && !g[x][y + 1] && !g[x + 1][y + 1];
}

int bfs(int sx, int sy, int ex, int ey, int sd) {
    if (!check(sx, sy) || !check(ex, ey)) return -1;

    queue<Node> q;
    q.push({sx, sy, sd, 0});
    vis[sx][sy][sd] = true;

    while (!q.empty()) {
        auto [x, y, dir, t] = q.front();
        q.pop();

        if (x == ex && y == ey) return t;

        int turn[2] = {(dir + 3) % 4, (dir + 1) % 4};
        for (int nd : turn) {
            if (vis[x][y][nd]) continue;
            vis[x][y][nd] = true;
            q.push({x, y, nd, t + 1});
        }

        for (int k = 1; k <= 3; ++k) {
            int nx = x + k * dx[dir];
            int ny = y + k * dy[dir];

            if (!check(nx, ny)) break;
            if (vis[nx][ny][dir]) continue;

            vis[nx][ny][dir] = true;
            q.push({nx, ny, dir, t + 1});
        }
    }

    return -1;
}

int main() {
    cin >> n >> m;
    for (int x = 1; x <= n; ++x) {
        for (int y = 1; y <= m; ++y) {
            cin >> g[x][y];
        }
    }

    int sx, sy, ex, ey;
    char ch;
    cin >> sx >> sy >> ex >> ey >> ch;

    int sd = 0;
    if (ch == 'E') sd = 1;
    if (ch == 'S') sd = 2;
    if (ch == 'W') sd = 3;

    cout << bfs(sx, sy, ex, ey, sd) << '\n';
}
```

#### 复杂度分析

合法位置至多有 $(n-1)(m-1)$ 个，每个位置有 4 个朝向。每个状态最多入队一次，最多检查 5 条指令。时间复杂度和空间复杂度均为 $O(nm)$。

### 6.4 DFS 能不能做

**可以用 DFS 找最短路，但第一次到达终点时只能更新当前最优值。** 例如在一张全空的 2 行 5 列地图上，从 `(1,1)` 朝东去 `(1,4)`。如果 DFS 优先尝试前进 1 格，第一次找到的方案可能是连走 3 次，用 3 秒。一次执行前进 3 格只需 1 秒。优先尝试远距离是一种枚举顺序，无法保证最先找到全局最优解。

一种可行的写法是把 `dis[x][y][dir]` 都初始化为无穷大。进入一个状态时，若用时不小于已知答案，或不小于到达该状态的已知最短用时，就返回。否则先更新 `dis`，再枚举所有合法后继。相同位置和朝向拥有相同的后继，较早到达的方案可以接上同样的后续指令。同一状态可能因找到更短的路线而多次展开。BFS 按秒数分层，每个状态只需入队一次。

这份 DFS 原文直接查原地图上的四格，思路可以沿用。贴出的代码有几处实现问题。

- `memset(ste, 0x3f, ...)` 把每个 `int` 初始化为 `0x3f3f3f3f`（通常是 1061109567），代码却用 2100000000 判断“未访问”。因此第一段初始化判断实际上跳过了，后面的严格比较仍会让正常的首次访问通过。若只把两个初值改成一致，反而会剪掉首次访问，因为第一段刚写入 `step`，第二段就比较 `step < step`。应先判断 `step >= dis[x][y][dir]`，通过后再统一赋值。
- `scanf("%d", &mapp[i][j])` 把 `bool*` 传给了要求 `int*` 的格式，属于未定义行为。`tf[bx][by][c]` 直接拿方向字符作下标，也超出了最后一维的 26 个元素。
- 前进分支在检查坐标范围前就调用 `pd` 和读取 `vis`，朝北或朝西走时可能先访问负下标。起终点也要先通过机身碰撞与边界检查。按 `(x,y,dir)` 保存最短用时后，可以直接枚举这个状态的合法后继，省去按位置维护的路径访问标记。
