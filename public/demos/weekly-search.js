"use strict";

const $ = (id) => document.getElementById(id);
const plot = $("plot");
const colors = ["blue", "green", "warm", "purple"];
const directions = [[-1, 0], [0, 1], [1, 0], [0, -1]];

function draw(tag, attrs, text) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  if (text !== undefined) el.textContent = text;
  plot.append(el);
}
function box(x, y, width, height, color, active = false, radius = 5) {
  draw("rect", {x, y, width, height, rx: radius, fill: "var(--" + color + ")",
    stroke: active ? "var(--accent)" : "var(--line)", "stroke-width": active ? 3 : 1});
}
function label(x, y, text) { draw("text", {x, y}, text); }
function axis() {
  for (let i = 0; i < 4; i++) {
    label(90 + 40*i, 21, i + 1);
    label(54, 52 + 40*i, i + 1);
  }
}
function elevator() {
  const jump = [0, 2, 3, 1, 2, 1];
  const dist = [-1, 0, -1, -1, -1, -1], parent = Array(6).fill(0);
  const queue = [1], steps = [];
  function save(floor, action, detail, path = []) {
    steps.push({floor, dist: [...dist], path, action, detail,
      state: "队列（左为队首）　" + (queue.join(" · ") || "空")});
  }
  save(1, "起点入队", "从 1 楼去 5 楼。每次只能按当前楼层的跳数上行或下行。");
  while (queue.length) {
    const u = queue.shift();
    if (u === 5) {
      const path = [];
      for (let v = u; v; v = parent[v]) path.unshift(v);
      save(u, "最少按键 " + dist[u] + " 次", "沿前驱还原路径：" + path.join(" → "), path);
      break;
    }
    const added = [];
    for (const v of [u + jump[u], u - jump[u]]) {
      if (v < 1 || v > 5 || dist[v] !== -1) continue;
      dist[v] = dist[u] + 1;
      parent[v] = u;
      queue.push(v);
      added.push(v);
    }
    save(u, u + " 楼出队", "按键跨度为 " + jump[u] + "。" + (added.length ? "新入队：" + added.join("、") + " 楼。" : "没有新楼层可加入。"));
  }
  return {problem:"A 题 · P1135 奇怪的电梯", title:"每次按键，能到哪一层？", steps, paint(s) {
    label(66, 16, "楼层"); label(147, 16, "跳数"); label(224, 16, "最少按键");
    for (let i = 5; i >= 1; i--) {
      const y = 33 + (5-i)*34;
      box(30,y,240,28,s.path.includes(i) ? "green" : i === s.floor ? "warm" : s.dist[i] >= 0 ? "blue" : "panel",i === s.floor);
      label(66,y+14,i+" F"); label(147,y+14,"±"+jump[i]); label(224,y+14,s.dist[i] < 0 ? "—" : s.dist[i]);
    }
  }};
}

function queens() {
  const path = [], steps = [];
  let solutions = 0;
  function save(action, detail) {
    steps.push({path:[...path], action, detail, state:"已放列号　" + (path.join(" · ") || "空") + "　｜　方案 " + solutions});
  }
  function allowed(col) {
    return path.every((old, row) => col !== old && Math.abs(old-col) !== path.length-row);
  }
  function search() {
    if (path.length === 4) {
      solutions++;
      save("找到第 " + solutions + " 个解", "四行均已放置，记录方案后返回上一行。");
      return;
    }
    const candidates = [1,2,3,4].filter(allowed);
    if (!candidates.length) save("这一行无处可放", "叉号表示同列或同对角线受攻击。接下来撤销上一行的选择。");
    for (const col of candidates) {
      path.push(col);
      save("放置 (" + path.length + ", " + col + ")", "按列号从小到大尝试。Q 为已放皇后，下一行的叉号为冲突位置。");
      search();
      const row = path.length;
      path.pop();
      save("撤销 (" + row + ", " + col + ")", "恢复该列和两条对角线，继续尝试下一列。");
    }
  }
  save("从第 1 行开始", "沿用正文的四皇后小例子，在每一行选一列。");
  search();
  save("搜索结束", "按字典序找到 2 4 1 3 和 3 1 4 2，共两组方案。");
  return {problem:"B 题 · P1219 八皇后", title:"走到死路，撤回哪一枚皇后？", steps, paint(s) {
    axis();
    for (let r=0; r<4; r++) for (let c=1; c<=4; c++) {
      const x=70+(c-1)*40, y=32+r*40;
      const queen=s.path[r]===c;
      const conflict=r===s.path.length && s.path.some((old,i)=>old===c || Math.abs(c-old)===r-i);
      box(x,y,39,39,queen ? "warm" : (r+c)%2 ? "blue" : "panel",queen,3);
      if (queen || conflict) label(x+19,y+19,queen ? "Q" : "×");
    }
  }};
}

function maze() {
  const grid=["0110","1001","1001","0110"], ids=Array(16).fill(0), size=[0], steps=[];
  const pos = (i) => "(" + (Math.floor(i/4)+1) + "," + (i%4+1) + ")";
  function save(active, action, detail, state) {
    steps.push({ids:[...ids],active,action,detail,state});
  }
  save(-1,"扫描第一个未染色的格子","格子中央是原值。只能走到上下左右数字不同的格子。","右上角的小数字表示连通块编号。");
  for (let i=0; i<16; i++) {
    if (ids[i]) continue;
    const id=size.length, queue=[i];
    size.push(1);
    ids[i]=id;
    save(i,"开始第 " + id + " 块","从 " + pos(i) + " 启动 BFS。","队列　" + pos(i));
    while(queue.length) {
      const u=queue.shift(), r=Math.floor(u/4), c=u%4;
      for (const [dr,dc] of directions) {
        const x=r+dr,y=c+dc,v=x*4+y;
        if(x<0 || x>=4 || y<0 || y>=4 || ids[v] || grid[r][c]===grid[x][y]) continue;
        ids[v]=id;
        size[id]++;
        queue.push(v);
      }
      save(u,"展开 " + pos(u),"编号 " + id + " 已染 " + size[id] + " 格。", "队列　" + (queue.map(pos).join(" · ") || "空"));
    }
  }
  save(11,"查询 (3,4)","先取 id[3][4] = 4，再取 siz[4] = 4。","答案　4 个格子");
  return {problem:"C 题 · P1141 01 迷宫",title:"把重复的搜索变成一次查表",steps,paint(s){
    axis();
    s.ids.forEach((id,i)=>{
      const r=Math.floor(i/4), c=i%4, x=70+c*40, y=32+r*40;
      box(x,y,39,39,id ? colors[id-1] : "panel",s.active===i,3);
      label(x+17,y+22,grid[r][c]);
      if(id) draw("text",{x:x+32,y:y+8,style:"font-size:9px"},id);
    });
  }};
}

function robot() {
  // 5 × 6 个方格，障碍在第 2 行第 3 列。位置以格点左上的格子编号。
  const rows = 5, cols = 6;
  const start = [1, 1, 1], goal = [4, 5], facing = ["北", "东", "南", "西"];
  const obstacle = [2, 3];
  const attempt = [1, 2];
  const blocked = [
    [obstacle[0] - 1, obstacle[1] - 1],
    [obstacle[0] - 1, obstacle[1]],
    [obstacle[0], obstacle[1] - 1],
    obstacle,
  ];
  function clear(x, y) {
    return x >= 1 && x < rows && y >= 1 && y < cols
      && !blocked.some(([r, c]) => r === x && c === y);
  }
  function moves([x,y,d]) {
    const result=[["左转",[x,y,(d+3)%4]],["右转",[x,y,(d+1)%4]]];
    for(let k=1;k<=3;k++) {
      const nx=x+k*directions[d][0], ny=y+k*directions[d][1];
      if(!clear(nx,ny)) break;
      result.push(["前进 "+k+" 格",[nx,ny,d]]);
    }
    return result;
  }
  const queue=[start], prev=new Map([[start.join(),null]]);
  let path=[];
  for(let i=0;i<queue.length;i++) {
    const u=queue[i];
    if(u[0]===goal[0] && u[1]===goal[1]) {
      let key=u.join();
      while(key) {
        const entry=prev.get(key);
        path.unshift({point:key.split(",").map(Number),cmd:entry ? entry.cmd : "起点"});
        key=entry?.from;
      }
      break;
    }
    for(const [cmd,v] of moves(u)) {
      if(prev.has(v.join())) continue;
      prev.set(v.join(),{cmd,from:u.join()});
      queue.push(v);
    }
  }
  const steps = path.map(({point, cmd}, i) => {
    const [x, y, d] = point;
    const end = i === path.length - 1;
    const tried = i === 0;
    return {
      point, trail: path.slice(0, i + 1), tried,
      action: tried ? "试走一格 · 机身碰撞" : cmd + "　·　" + i + " 秒",
      detail: tried
        ? "从 (1,1) 向东试走到 (1,2)。机身右下部分会碰到障碍格 (2,3)，这条指令无法执行。"
        : end
          ? "到达终点。BFS 首次取出终点时得到这条最短指令序列。"
          : "面朝" + facing[d] + "，可执行" + moves(point).map(([op]) => op).join("、") + "。",
      state: tried
        ? "第 1 秒可入队：(1,1,北)、(1,1,南)。"
        : "状态 (" + x + ", " + y + ", " + facing[d] + ")　｜　终点 (4,5)",
    };
  });

  return {
    problem: "D 题 · P1126 机器人搬重物",
    title: "从机身碰撞到最短指令",
    steps,
    paint(s) {
      const unit = 34, ox = 48, oy = 25;
      const showBody = $("robot-body").checked;
      for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
          const x = ox + (c - 1) * unit, y = oy + (r - 1) * unit;
          const wall = r === obstacle[0] && c === obstacle[1];
          box(x, y, unit, unit, wall ? "warm" : "panel", false, 0);
          if (wall) draw("text", {x: x + 17, y: y + 17, style: "fill:var(--danger)"}, "×");
        }
      }
      const point = ([r, c]) => [ox + c * unit, oy + r * unit];
      const [gx, gy] = point(goal);
      draw("circle", {cx: gx, cy: gy, r: 9, fill: "var(--green)", stroke: "var(--ink)", "stroke-width": 2});
      label(gx, gy + 22, "终点");
      draw("polyline", {
        points: s.trail.map(v => point(v.point).join(",")).join(" "),
        fill: "none", stroke: "var(--accent)", "stroke-width": 3, "stroke-dasharray": "5 3",
      });
      const [x, y] = point(s.point);
      if (showBody) {
        draw("circle", {
          class: "robot-body", cx: x, cy: y, r: 0.8 * unit,
          fill: "var(--blue)", "fill-opacity": 0.46, stroke: "var(--accent)", "stroke-width": 2,
        });
      }
      if (s.tried) {
        const [tx, ty] = point(attempt);
        draw("line", {x1: x, y1: y, x2: tx, y2: ty, stroke: "var(--muted)", "stroke-dasharray": "4 3"});
        label(tx + 8, 14, "试走 (1,2)");
        if (showBody) {
          draw("circle", {
            class: "robot-collision", cx: tx, cy: ty, r: 0.8 * unit, fill: "var(--danger)",
            "fill-opacity": 0.22, stroke: "var(--danger)", "stroke-width": 2, "stroke-dasharray": "5 3",
          });
          for (const corner of blocked) {
            const [cx, cy] = point(corner);
            draw("circle", {
              class: "robot-blocked", cx, cy, r: 4, fill: "var(--panel)", stroke: "var(--danger)", "stroke-width": 2,
            });
          }
        } else {
          draw("circle", {cx: tx, cy: ty, r: 4, fill: "var(--muted)"});
        }
      }
      draw("path", {
        d: "M 0 -11 L 8 8 L 0 4 L -8 8 Z",
        transform: "translate(" + x + " " + y + ") rotate(" + s.point[2] * 90 + ")",
        fill: "var(--accent)", stroke: "var(--panel)", "stroke-width": 1.5,
      });
    },
  };
}

const scenes={lift:elevator,queens,maze,robot};
const key=new URLSearchParams(location.search).get("scene");
const scene=(Object.hasOwn(scenes,key) ? scenes[key] : elevator)();
$("problem").textContent=scene.problem;
$("title").textContent=document.title=scene.title;
const last=scene.steps.length-1;
$("step").max=last;
let index=0, timer=null;

function render(step) {
  index=Math.max(0,Math.min(last,step));
  const s=scene.steps[index];
  plot.replaceChildren();
  scene.paint(s);
  plot.setAttribute("aria-label",s.action+"。"+s.detail);
  for(const field of ["action","detail","state"]) $(field).textContent=s[field];
  $("step").value=index;
  $("count").value=index+" / "+last;
  $("prev").disabled=index===0;
  $("next").disabled=index===last;
  if(index===last) pause();
}
function pause() {
  clearInterval(timer);
  timer=null;
  $("play").textContent="播放";
}
function seek(step) { pause(); render(step); }
$("prev").onclick=()=>seek(index-1);
$("next").onclick=()=>seek(index+1);
$("reset").onclick=()=>seek(0);
$("step").oninput=()=>seek($("step").valueAsNumber);
if (key === "robot") {
  $("robot-view").hidden = false;
  $("robot-body").onchange = () => render(index);
}
$("play").onclick=()=>{
  if(timer!==null) return pause();
  if(index===last) render(0);
  $("play").textContent="暂停";
  timer=setInterval(()=>render(index+1),1000);
};
document.addEventListener("visibilitychange",()=>{if(document.hidden) pause();});
render(0);
const frame=window.frameElement;
if(frame?.hasAttribute("data-weekly-demo")) {
  const main=document.querySelector("main");
  new ResizeObserver(()=>{frame.style.height=Math.ceil(main.getBoundingClientRect().height)+"px";}).observe(main);
}
