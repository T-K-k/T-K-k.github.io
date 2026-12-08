---
title: 动态规划（三）：状态依赖与记忆化搜索
published: 2026-12-07
description: 通过 LIS、挖地雷和滑雪理解状态依赖、路径记录与记忆化。
tags: [DP, 线性DP, 记忆化搜索]
category: 动态规划
draft: false
---

## 一、延伸：线性 DP 与 LIS

线性 DP 是指状态可以按照一定的线性顺序进行计算的动态规划问题。

以最长上升子序列（LIS）为例。

给定序列：

```text
3 1 2 5 4 6
```

其中一个最长严格上升子序列为：

```text
1 2 4 6
```

长度为 4。处理末尾的 4 时，前面有长度为 3 的子序列 1、2、5，但 4 接不上 5。要判断能否接上，需要知道子序列停在哪个位置。

### 状态定义

设 dp[i] 表示以第 i 个元素结尾的最长严格上升子序列的长度。

如果 j<i 且 a[j]<a[i]，那么可以将 a[i] 接在以 a[j] 结尾的子序列之后。

### 状态转移

$$
dp[i]=\max(dp[i],dp[j]+1)
$$

其中：

$$
j<i,\quad a[j]<a[i]
$$

按下标从左到右填，六个位置的长度依次是 1、1、2、3、3、4。单独一个数就能成序列，所以每格先填 1。

### 核心代码

```cpp
int ans=0;

for(int i=1;i<=n;i++){
    dp[i]=1;

    for(int j=1;j<i;j++){
        if(a[j]<a[i])
            dp[i]=max(dp[i],dp[j]+1);
    }

    ans=max(ans,dp[i]);
}
```

时间复杂度：O(n²)。

空间复杂度：O(n)。

## 二、挖地雷：动态规划与路径记录

### 例题：[P2196 挖地雷](https://www.luogu.com.cn/problem/P2196)

有若干个地窖，每个地窖中有一定数量的地雷。

只能从编号较小的地窖移动到与其相连、编号较大的地窖。

求能够挖到的最大地雷数量，并输出经过的路径。

### 状态定义

设 dp[i] 表示从第 i 个地窖出发能够挖到的最大地雷数量。

设三个地窖各有 2、5、4 个地雷，1 可以通向 2 或 3，2 还能通向 3。枚举路线时，两条路都会走到 3；从 3 出发能挖多少，与来路无关。

编号沿通道严格增加，形成有向无环图（DAG）。先算大编号，就能在决定下一步时直接比较各条后续路线。

| 起点 | 可去的地窖 | 从这里出发的最大收益 | 下一站 |
| --- | --- | --- | --- |
| 3 | 无 | 4 | 无 |
| 2 | 3 | 5+4=9 | 3 |
| 1 | 2、3 | 2+max(9,4)=11 | 2 |

### 状态转移

若 i 与 j 相连，并且 i<j：

$$
dp[i]=\max(dp[i],a[i]+dp[j])
$$

使用 pre[i] 记录从第 i 个地窖出发时，最优路径中的下一个地窖。

### 代码实现

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main(){
    int n;
    cin>>n;

    vector<int> a(n);
    for(int &x:a)
        cin>>x;

    vector<vector<int>> g(n,vector<int>(n));

    for(int i=0;i<n-1;i++)
        for(int j=i+1;j<n;j++)
            cin>>g[i][j];

    vector<int> dp(n),pre(n,-1);

    for(int i=n-1;i>=0;i--){
        dp[i]=a[i];

        for(int j=i+1;j<n;j++){
            if(g[i][j]&&(pre[i]==-1||a[i]+dp[j]>dp[i])){
                dp[i]=a[i]+dp[j];
                pre[i]=j;
            }
        }
    }

    int s=0;

    for(int i=0;i<n;i++){
        if(dp[i]>dp[s])
            s=i;
    }

    for(int i=s;i!=-1;i=pre[i]){
        if(i!=s) cout<<" ";
        cout<<i+1;
    }

    cout<<"\n"<<dp[s];

    return 0;
}
```

时间复杂度：O(n²)。

空间复杂度：O(n²)。

### 易错点

寻找最优起点时：

```cpp
s=i;
```

而不是：

```cpp
s=dp[i];
```

s 表示地窖的编号，dp[i] 表示能够获得的地雷数量。

例如只有两个互不连通的地窖，各有 2、5 个地雷。第二个起点更好，代码中它的下标是 1。如果误写成 `s=dp[i]`，s 会变成 5，输出路线时就会访问越界的数组元素。

## 三、滑雪：记忆化搜索

### 例题：[P1434 滑雪](https://www.luogu.com.cn/problem/P1434)

给定一个二维矩阵，每个位置具有一定的高度。

可以向上下左右四个方向移动，但只能从较高的位置移动到较低的位置。

求最长的滑雪路径长度。

### 状态定义

设 dp[x][y] 表示从位置 (x,y) 出发能够经过的最多格子数量。

如果相邻位置 (nx,ny) 的高度低于当前位置，就可以进行状态转移。

$$
dp[x][y]=\max(dp[x][y],dp[nx][ny]+1)
$$

由于每个位置依赖的状态不一定符合行列遍历顺序，因此本题使用记忆化搜索比较方便。

例如下面这个小雪场。左上角的 4 可以先走向 3 或 2，两条路都能到 1。第一次算出从 1 出发只能经过一格，第二次遇到它就可以直接返回。

| 高度矩阵 | 对应的最长长度 |
| --- | --- |
| 4，3 | 3，2 |
| 2，1 | 2，1 |

从 4 出发的答案是 1+max(2,2)=3。严格下降保证搜索不会绕回原格；外层枚举每个起点，内层先算更低的邻格，再返回本格的长度。

### 代码实现

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int n,m;
vector<vector<int>> g,dp;

int dx[]={0,0,1,-1};
int dy[]={1,-1,0,0};

int dfs(int x,int y){
    if(dp[x][y]!=-1)
        return dp[x][y];

    dp[x][y]=1;

    for(int i=0;i<4;i++){
        int nx=x+dx[i];
        int ny=y+dy[i];

        if(nx<=0||nx>n||
           ny<=0||ny>m)
            continue;

        if(g[nx][ny]<g[x][y]){
            dp[x][y]=max(
                dp[x][y],
                dfs(nx,ny)+1
            );
        }
    }

    return dp[x][y];
}

int main(){
    cin>>n>>m;

    g.assign(n+1,vector<int>(m+1));
    dp.assign(n+1,vector<int>(m+1,-1));

    for(int i=1;i<=n;i++)
        for(int j=1;j<=m;j++)
            cin>>g[i][j];

    int ans=0;

    for(int i=1;i<=n;i++)
        for(int j=1;j<=m;j++)
            ans=max(ans,dfs(i,j));

    cout<<ans;
    return 0;
}
```

时间复杂度：O(nm)。

空间复杂度：O(nm)。

### 易错点

- 必须在读入 n、m 后分配二维 vector 的空间。
- 四个方向的循环条件应该是 i<4。
- 行的边界是 n，列的边界是 m。
- 只有相邻位置高度更低时才可以移动。
- 每个起点本身占一个格子，因此最长路径长度的初值为 1。
- 已经计算过的状态应直接返回，避免重复搜索。

## 四、学习反思

今天学习了动态规划的基本思想以及若干经典例题。

相比于理解算法的基本原理，目前在代码实现和独立调试方面仍然有所欠缺。

部分题目虽然能够理解状态转移方程，但在独立编写代码时，仍然容易出现数组大小错误、边界判断错误、遍历方向错误以及混淆状态值与下标等问题。

接下来的学习应该减少对现成题解和完整代码的依赖，尝试独立完成状态定义、状态转移、代码编写与调试的整个过程。
