// draw.js — every painted thing in the twin pictures, plus the backdrops.
// One small painter per kind, all vector shapes on canvas: no images, no
// network, and the same code paints both panels so only the planted
// differences disagree.

function circle(g, x, y, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function ellipse(g, x, y, rx, ry, fill) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
function rect(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.fillStyle = fill; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); g.fill();
}
function line(g, x1, y1, x2, y2, colour, w = 3) {
  g.strokeStyle = colour; g.lineWidth = w; g.lineCap = "round";
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
function ring(g, x, y, r, colour, w = 4) {
  g.strokeStyle = colour; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
}
function eye(g, x, y, r = 2.6) { circle(g, x, y, r, "#26203a"); circle(g, x + r * 0.35, y - r * 0.35, r * 0.38, "#fff"); }
function dots(g, x, y, colour) {
  for (const [dx, dy] of [[-11, -4], [0, 5], [11, -5], [-5, 12], [8, 11]]) circle(g, x + dx, y + dy, 3.2, colour);
}
function stripes(g, x, y, colour) {
  g.save(); g.beginPath(); g.rect(x - 18, y - 18, 36, 36); g.clip();
  for (let i = -2; i < 3; i++) line(g, x + i * 11 - 6, y - 20, x + i * 11 + 6, y + 20, colour, 4.5);
  g.restore();
}
function patternOn(g, item, colour = "#ffffffcc") {
  if (item.pattern) dots(g, 0, 0, colour); else stripes(g, 0, 0, colour);
}

// --- sky things -----------------------------------------------------------
const PAINTERS = {
  sun(g, it) {
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4;
      line(g, Math.cos(a) * 24, Math.sin(a) * 24, Math.cos(a) * 34, Math.sin(a) * 34, "#ffb84d", 5); }
    circle(g, 0, 0, 23, it.colour); circle(g, 0, 0, 18, "#ffe27a");
    eye(g, -7, -3); eye(g, 7, -3);
    g.strokeStyle = "#a86a12"; g.lineWidth = 3; g.beginPath(); g.arc(0, 3, 8, 0.25, Math.PI - 0.25); g.stroke();
    circle(g, -13, 5, 4, "#ffb37a"); circle(g, 13, 5, 4, "#ffb37a");
  },
  moon(g, it) {
    g.fillStyle = it.colour; g.beginPath();
    g.arc(0, 0, 24, Math.PI * 0.42, Math.PI * 1.58);
    g.quadraticCurveTo(16, 0, Math.cos(Math.PI * 0.42) * 24, Math.sin(Math.PI * 0.42) * 24);
    g.closePath(); g.fill();
    eye(g, -11, -2, 2.4); circle(g, -15, 6, 3.6, "#f5c98a");
    if (it.pattern) dots(g, -12, -10, "#e8c87a");
  },
  cloud(g, it) {
    ellipse(g, -16, 6, 19, 13, it.colour); ellipse(g, 4, -4, 23, 17, it.colour);
    ellipse(g, 20, 7, 17, 12, it.colour); rect(g, -30, 4, 62, 13, it.colour);
    eye(g, -5, 3, 2.2); eye(g, 8, 3, 2.2);
    if (it.pattern) { circle(g, -18, 9, 3, "#bcd8f0"); circle(g, 16, 11, 3, "#bcd8f0"); }
  },
  star(g, it) {
    g.fillStyle = it.colour; g.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = -Math.PI / 2 + i * Math.PI / 5;
      g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); g.fill(); eye(g, -4, -2, 2.2); eye(g, 5, -2, 2.2);
    if (it.pattern) dots(g, 0, 6, "#ffffff");
  },
  bird(g, it) {
    ellipse(g, 0, 2, 19, 14, it.colour); circle(g, 15, -9, 11, it.colour);
    ellipse(g, -3, 1, 11, 8, "#ffffff88");
    tri(g, 24, -10, 36, -6, 24, -2, "#ffb84d"); eye(g, 18, -11, 2.6);
    tri(g, -16, 0, -32, -8, -29, 7, it.colour);
    line(g, -2, 15, -2, 24, "#8a5a3b", 3); line(g, 7, 15, 7, 24, "#8a5a3b", 3);
    if (it.pattern) dots(g, -2, 2, "#ffffff");
  },
  kite(g, it) {
    tri(g, 0, -30, 21, 0, 0, 30, it.colour); tri(g, 0, -30, -21, 0, 0, 30, "#ffffff55");
    line(g, 0, -30, 0, 30, "#ffffffaa", 2); line(g, -21, 0, 21, 0, "#ffffffaa", 2);
    g.strokeStyle = "#5a4a7a"; g.lineWidth = 2.5; g.beginPath();
    g.moveTo(0, 30); g.quadraticCurveTo(14, 44, 4, 58); g.stroke();
    for (const [x, y] of [[8, 40], [5, 51]]) tri(g, x - 6, y, x + 6, y, x, y + 8, "#ffc94d");
    if (it.pattern) dots(g, 0, 0, "#ffffff");
  },
  balloon(g, it) {
    ellipse(g, 0, -12, 22, 27, it.colour);
    if (it.pattern) stripes(g, 0, -12, "#ffffff99"); else dots(g, 0, -12, "#ffffff99");
    line(g, -13, 10, -8, 26, "#8a5a3b", 2.5); line(g, 13, 10, 8, 26, "#8a5a3b", 2.5);
    rect(g, -11, 26, 22, 15, "#a8744d"); rect(g, -11, 26, 22, 5, "#8a5a3b");
  },
  // --- trees and buildings ------------------------------------------------
  pine(g, it) {
    rect(g, -4, 18, 8, 22, "#7a4a2e");
    tri(g, 0, -52, 24, -8, -24, -8, it.colour); tri(g, 0, -34, 29, 14, -29, 14, it.colour);
    tri(g, 0, -14, 34, 34, -34, 34, it.colour);
    if (it.pattern) dots(g, 0, 6, "#ffc94d");
  },
  roundTree(g, it) {
    rect(g, -5, 8, 10, 34, "#7a4a2e");
    circle(g, -17, -8, 20, it.colour); circle(g, 17, -8, 20, it.colour); circle(g, 0, -26, 24, it.colour);
    if (it.pattern) dots(g, 0, -14, "#ff5470"); else dots(g, 0, -14, "#ffffff55");
  },
  palm(g, it) {
    g.strokeStyle = "#a8744d"; g.lineWidth = 8; g.beginPath();
    g.moveTo(0, 42); g.quadraticCurveTo(6, 0, 16, -26); g.stroke();
    for (let i = 0; i < 6; i++) { const a = Math.PI * (0.08 + i * 0.17);
      g.strokeStyle = it.colour; g.lineWidth = 6; g.beginPath(); g.moveTo(16, -26);
      g.quadraticCurveTo(16 + Math.cos(a) * 30, -26 - Math.sin(a) * 24, 16 + Math.cos(a) * 46, -12 - Math.sin(a) * 10); g.stroke(); }
    circle(g, 11, -20, 6, "#8a5a3b"); circle(g, 21, -18, 6, "#8a5a3b");
  },
  bamboo(g, it) {
    for (const dx of [-16, 0, 16]) { rect(g, dx - 4, -44, 8, 86, it.colour);
      for (const y of [-24, 0, 24]) rect(g, dx - 4, y, 8, 4, "#2e7a44");
      ellipse(g, dx + 12, -38, 13, 5, "#57b86e"); ellipse(g, dx - 12, -28, 12, 5, "#57b86e"); }
  },
  house(g, it) {
    rect(g, -27, -6, 54, 46, it.colour); tri(g, 0, -42, 36, -4, -36, -4, "#e85447");
    rect(g, -8, 12, 16, 28, "#7a4a2e"); circle(g, 4, 27, 2.6, "#ffc94d");
    rect(g, -22, 4, 13, 13, "#ffe9ad"); rect(g, 10, 4, 13, 13, "#ffe9ad");
    line(g, -15, 4, -15, 17, "#a8744d", 2); line(g, 16, 4, 16, 17, "#a8744d", 2);
    rect(g, 15, -38, 9, 18, "#b8a898");
    if (it.pattern) dots(g, 0, -18, "#ffffff88");
  },
  tower(g, it) {
    rect(g, -17, -34, 34, 76, it.colour); tri(g, 0, -58, 26, -32, -26, -32, "#5a3d99");
    circle(g, 0, -14, 14, "#fff7e6"); ring(g, 0, -14, 14, "#8a6a3d", 3.5);
    line(g, 0, -14, 0, -24, "#26203a", 3.5); line(g, 0, -14, 8, -10, "#26203a", 3.5);
    rect(g, -7, 18, 14, 24, "#7a4a2e"); rect(g, -6, 2, 12, 12, "#ffe9ad");
    if (it.pattern) dots(g, 0, 26, "#ffc94d");
  },
  windmill(g, it) {
    tri(g, -13, 42, 13, 42, 7, -26, it.colour); tri(g, -13, 42, -7, -26, 7, -26, "#e8d8b8");
    rect(g, -7, 18, 14, 24, "#7a4a2e"); rect(g, -6, -14, 12, 12, "#ffe9ad");
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.5;
      line(g, 0, -30, Math.cos(a) * 40, -30 + Math.sin(a) * 40, "#8a5a3b", 5);
      circle(g, Math.cos(a) * 40, -30 + Math.sin(a) * 40, 7, "#ff8a7a"); }
    circle(g, 0, -30, 6, "#e85447");
  },
  lighthouse(g, it) {
    tri(g, -15, 42, 15, 42, 10, -30, it.colour); tri(g, -15, 42, -10, -30, 10, -30, "#f0e8da");
    rect(g, -12, 8, 24, 12, "#e85447"); rect(g, -11, -16, 22, 11, "#e85447");
    rect(g, -10, -44, 20, 15, "#ffe9ad"); tri(g, 0, -58, 15, -43, -15, -43, "#e85447");
    circle(g, 0, -36, 5, "#fff3c4");
  },
  boat(g, it) {
    tri(g, -34, 12, 34, 12, 22, 32, it.colour); tri(g, -34, 12, -22, 32, 22, 32, "#c93d32");
    line(g, 0, 12, 0, -42, "#7a4a2e", 5);
    tri(g, 3, -42, 3, 6, 30, 6, "#fff7e6"); tri(g, -3, -34, -3, 6, -24, 6, "#ffe9ad");
    if (it.pattern) dots(g, 14, -12, "#ff5470");
    circle(g, 0, 21, 4, "#ffe9ad");
  },
  bridge(g, it) {
    g.strokeStyle = it.colour; g.lineWidth = 9; g.beginPath();
    g.arc(0, 34, 52, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    for (let i = -3; i <= 3; i++) line(g, i * 15, -8 + Math.abs(i) * 4, i * 15, 16 + Math.abs(i) * 4, "#8a6a3d", 4.5);
    g.strokeStyle = "#a8744d"; g.lineWidth = 5; g.beginPath();
    g.arc(0, 26, 52, Math.PI * 1.14, Math.PI * 1.86); g.stroke();
  },
  stall(g, it) {
    rect(g, -30, 2, 60, 34, "#a8744d"); rect(g, -30, 2, 60, 8, "#8a5a3b");
    for (let i = 0; i < 5; i++) tri(g, -36 + i * 15, -26, -28 + i * 15, -4, -21 + i * 15, -26, i % 2 ? "#fff7e6" : it.colour);
    rect(g, -36, -28, 72, 6, it.colour);
    circle(g, -17, -1, 7, "#ff5470"); circle(g, 0, -2, 7, "#ffc94d"); circle(g, 17, -1, 7, "#57c96e");
    if (it.pattern) dots(g, 0, -17, "#ffffff");
    rect(g, -24, 16, 13, 13, "#7b4dff"); rect(g, 8, 16, 13, 13, "#37b8e0");
  },
  fence(g, it) {
    for (let i = -2; i <= 2; i++) { rect(g, i * 16 - 4, -18, 8, 44, it.colour);
      tri(g, i * 16, -28, i * 16 + 5, -17, i * 16 - 5, -17, it.colour); }
    rect(g, -40, -8, 80, 6, "#8a5a3b"); rect(g, -40, 10, 80, 6, "#8a5a3b");
  },
  snowman(g, it) {
    circle(g, 0, 22, 21, it.colour); circle(g, 0, -8, 15, it.colour);
    eye(g, -5, -12, 2.2); eye(g, 5, -12, 2.2); tri(g, 0, -8, 15, -5, 0, -3, "#ff8a3d");
    rect(g, -13, -30, 26, 6, "#26203a"); rect(g, -9, -44, 18, 15, "#26203a");
    rect(g, -12, 2, 24, 7, "#e85447"); circle(g, 0, 18, 3, "#26203a"); circle(g, 0, 28, 3, "#26203a");
    line(g, -16, 14, -34, 2, "#7a4a2e", 4); line(g, 16, 14, 34, 0, "#7a4a2e", 4);
  },
  // --- small things -------------------------------------------------------
  lantern(g, it) {
    line(g, 0, -34, 0, -22, "#5a4a7a", 3);
    ellipse(g, 0, 2, 19, 24, it.colour); ellipse(g, 0, 2, 12, 17, "#fff3c4");
    rect(g, -10, -25, 20, 6, "#8a5a3b"); rect(g, -10, 24, 20, 6, "#8a5a3b");
    line(g, 0, 30, 0, 40, "#e85447", 4); circle(g, 0, 2, 5, "#ffb84d");
    if (it.pattern) dots(g, 0, 2, "#ff5470");
  },
  teapot(g, it) {
    ellipse(g, 0, 8, 24, 18, it.colour); circle(g, 0, -12, 6, "#8a5a3b");
    rect(g, -13, -13, 26, 6, "#a86a3d");
    tri(g, -20, 2, -38, -8, -34, 10, it.colour);
    g.strokeStyle = it.colour; g.lineWidth = 6; g.beginPath(); g.arc(27, 6, 11, -1.2, 1.2); g.stroke();
    if (it.pattern) dots(g, 0, 8, "#fff7e6"); else ring(g, 0, 8, 9, "#ffffff77", 3.5);
  },
  basket(g, it) {
    tri(g, -24, -6, 24, -6, 17, 26, it.colour); tri(g, -24, -6, -17, 26, 17, 26, "#b87a3d");
    g.strokeStyle = "#8a5a3b"; g.lineWidth = 5; g.beginPath(); g.arc(0, -6, 21, Math.PI, 0); g.stroke();
    circle(g, -12, -10, 9, "#ff5470"); circle(g, 2, -14, 10, "#ffc94d"); circle(g, 15, -9, 9, "#57c96e");
    for (const y of [4, 14]) line(g, -21, y, 21, y, "#8a5a3b", 3);
  },
  umbrella(g, it) {
    g.fillStyle = it.colour; g.beginPath(); g.arc(0, 4, 34, Math.PI, 0); g.closePath(); g.fill();
    for (const x of [-22, 0, 22]) { g.fillStyle = "#ffffff55"; g.beginPath();
      g.moveTo(0, -30); g.quadraticCurveTo(x, -8, x * 1.35, 4); g.lineTo(0, 4); g.closePath(); g.fill(); }
    line(g, 0, -34, 0, 34, "#5a4a7a", 4.5);
    g.strokeStyle = "#5a4a7a"; g.lineWidth = 4.5; g.beginPath(); g.arc(7, 34, 7, Math.PI, 0.4); g.stroke();
    if (it.pattern) dots(g, 0, -14, "#ffffff");
  },
  jar(g, it) {
    ellipse(g, 0, 10, 20, 22, it.colour); rect(g, -11, -22, 22, 12, it.colour);
    rect(g, -14, -26, 28, 7, "#8a4a32");
    if (it.pattern) dots(g, 0, 10, "#ffe9ad"); else stripes(g, 0, 10, "#ffe9ad99");
  },
  bell(g, it) {
    g.fillStyle = it.colour; g.beginPath();
    g.moveTo(-19, 20); g.quadraticCurveTo(-17, -18, 0, -22);
    g.quadraticCurveTo(17, -18, 19, 20); g.closePath(); g.fill();
    rect(g, -23, 19, 46, 7, "#b8862d"); circle(g, 0, 32, 6, "#8a6a3d");
    circle(g, 0, -27, 6, "#b8862d");
    if (it.pattern) dots(g, 0, 2, "#fff3c4");
  },
  flower(g, it) {
    line(g, 0, 34, 0, 2, "#3d8a44", 5);
    ellipse(g, -10, 20, 10, 5, "#57b86e"); ellipse(g, 10, 26, 10, 5, "#57b86e");
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3;
      ellipse(g, Math.cos(a) * 14, -12 + Math.sin(a) * 14, 10, 10, it.colour); }
    circle(g, 0, -12, 9, "#ffc94d"); eye(g, -3, -14, 1.8); eye(g, 3, -14, 1.8);
    if (it.pattern) dots(g, 0, -12, "#ffffff");
  },
  mushroom(g, it) {
    rect(g, -9, 2, 18, 28, "#fff3e0");
    g.fillStyle = it.colour; g.beginPath(); g.arc(0, 4, 30, Math.PI, 0); g.closePath(); g.fill();
    circle(g, -14, -12, 6, "#fff"); circle(g, 8, -19, 7, "#fff"); circle(g, 17, -6, 5, "#fff");
    eye(g, -4, 14, 2); eye(g, 5, 14, 2);
  },
  rock(g, it) {
    ellipse(g, 0, 12, 30, 19, it.colour); ellipse(g, -8, 2, 20, 15, "#b8c0d4");
    if (it.pattern) dots(g, 0, 8, "#7a8499");
    line(g, -18, 16, -4, 6, "#7a8499", 3); line(g, 6, 20, 18, 10, "#7a8499", 3);
  },
  coral(g, it) {
    g.strokeStyle = it.colour; g.lineWidth = 9; g.lineCap = "round";
    for (const [x, y] of [[-18, -16], [0, -30], [18, -14]]) {
      g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(x * 0.5, 4, x, y); g.stroke();
      circle(g, x, y, 7, "#ffb3a0"); }
    circle(g, -9, 8, 6, "#ffb3a0"); circle(g, 10, 2, 6, "#ffb3a0");
  },
  shell(g, it) {
    circle(g, 0, 4, 24, it.colour);
    g.strokeStyle = "#e8a87a"; g.lineWidth = 5;
    for (const r of [17, 11, 5.5]) { g.beginPath(); g.arc(2, 6, r, 0.4, 5.6); g.stroke(); }
    if (it.pattern) dots(g, -8, -6, "#ff8fb3");
  },
  firefly(g, it) {
    rect(g, -15, -24, 30, 52, "#cfe8f7aa"); rect(g, -17, -30, 34, 8, "#8a6a3d");
    for (const [x, y] of [[-7, -8], [7, 2], [-4, 14], [9, -16]]) {
      circle(g, x, y, 7, "#ffe97a88"); circle(g, x, y, 3.4, it.colour); }
  },
  // --- animals ------------------------------------------------------------
  cat(g, it) {
    ellipse(g, 0, 12, 21, 16, it.colour); circle(g, 13, -8, 15, it.colour);
    tri(g, 2, -19, 5, -33, 13, -21, it.colour); tri(g, 16, -21, 24, -33, 26, -18, it.colour);
    tri(g, 5, -22, 7, -29, 11, -22, "#ffb3c8"); tri(g, 19, -22, 23, -29, 24, -20, "#ffb3c8");
    eye(g, 9, -9, 2.6); eye(g, 19, -9, 2.6); circle(g, 14, -3, 2.4, "#ff8fb3");
    g.strokeStyle = it.colour; g.lineWidth = 7; g.beginPath();
    g.moveTo(-19, 14); g.quadraticCurveTo(-36, 2, -30, -16); g.stroke();
    if (it.pattern) stripes(g, -2, 12, "#c97a3d");
  },
  owl(g, it) {
    ellipse(g, 0, 4, 21, 27, it.colour); ellipse(g, 0, 13, 13, 16, "#f2e3c8");
    circle(g, -8, -12, 8.5, "#fff"); circle(g, 8, -12, 8.5, "#fff");
    eye(g, -8, -12, 3.6); eye(g, 8, -12, 3.6); tri(g, -4, -4, 4, -4, 0, 3, "#ffb84d");
    tri(g, -18, -24, -10, -36, -4, -24, it.colour); tri(g, 18, -24, 10, -36, 4, -24, it.colour);
    ellipse(g, -21, 8, 7, 15, "#8a6238"); ellipse(g, 21, 8, 7, 15, "#8a6238");
    if (it.pattern) dots(g, 0, 14, "#c9a24d");
  },
  fox(g, it) {
    ellipse(g, -2, 12, 23, 15, it.colour); circle(g, 16, -6, 14, it.colour);
    tri(g, 6, -16, 8, -32, 16, -18, it.colour); tri(g, 18, -18, 27, -31, 28, -14, it.colour);
    ellipse(g, 24, 0, 10, 7, "#fff3e0"); circle(g, 32, -2, 3, "#26203a"); eye(g, 15, -9, 2.6);
    ellipse(g, -28, 6, 15, 9, it.colour); ellipse(g, -38, 4, 8, 6, "#fff3e0");
    line(g, -12, 24, -12, 34, "#8a4a32", 6); line(g, 10, 24, 10, 34, "#8a4a32", 6);
  },
  frog(g, it) {
    ellipse(g, 0, 12, 24, 17, it.colour); ellipse(g, 0, 18, 14, 10, "#e8f7c8");
    circle(g, -13, -8, 9, it.colour); circle(g, 13, -8, 9, it.colour);
    circle(g, -13, -9, 6, "#fff"); circle(g, 13, -9, 6, "#fff");
    eye(g, -13, -9, 3); eye(g, 13, -9, 3);
    g.strokeStyle = "#2e7a44"; g.lineWidth = 3; g.beginPath(); g.arc(0, 2, 12, 0.3, Math.PI - 0.3); g.stroke();
    circle(g, -19, 6, 4.5, "#ffb3c8"); circle(g, 19, 6, 4.5, "#ffb3c8");
    if (it.pattern) dots(g, 0, 12, "#2e7a44");
  },
  turtle(g, it) {
    ellipse(g, -2, 8, 27, 19, it.colour); ellipse(g, -2, 4, 20, 14, "#7ac9a8");
    patternOn(g, it, "#2e7a6e");
    circle(g, 28, 2, 10, "#8ad8b8"); eye(g, 31, -1, 2.6); circle(g, 34, 5, 3, "#ffb3c8");
    ellipse(g, -18, 26, 9, 6, "#8ad8b8"); ellipse(g, 14, 26, 9, 6, "#8ad8b8");
  },
  rabbit(g, it) {
    ellipse(g, 0, 14, 20, 16, it.colour); circle(g, 14, -4, 13, it.colour);
    ellipse(g, 8, -30, 6, 17, it.colour); ellipse(g, 20, -29, 6, 16, it.colour);
    ellipse(g, 8, -30, 3, 11, "#ffb3c8"); ellipse(g, 20, -29, 3, 10, "#ffb3c8");
    eye(g, 17, -6, 2.6); circle(g, 25, -1, 2.6, "#ff8fb3");
    circle(g, -20, 10, 8, "#ffffff");
    if (it.pattern) dots(g, -2, 14, "#c8c8e0");
  },
  deer(g, it) {
    ellipse(g, -4, 10, 25, 16, it.colour); circle(g, 20, -12, 12, it.colour);
    ellipse(g, 28, -6, 8, 6, "#f2e3c8"); circle(g, 34, -8, 3, "#26203a"); eye(g, 19, -15, 2.6);
    g.strokeStyle = "#8a5a3b"; g.lineWidth = 4; g.lineCap = "round";
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(16 + s * 5, -22);
      g.quadraticCurveTo(12 + s * 12, -38, 8 + s * 16, -46); g.stroke();
      line(g, 13 + s * 10, -34, 6 + s * 14, -38, "#8a5a3b", 3.5); }
    line(g, -18, 22, -18, 38, "#a8744d", 6); line(g, 12, 22, 12, 38, "#a8744d", 6);
    if (it.pattern) dots(g, -6, 8, "#fff3e0");
  },
  fish(g, it) {
    ellipse(g, 0, 0, 27, 16, it.colour);
    tri(g, -24, 0, -42, -15, -42, 15, it.colour);
    tri(g, -2, -14, 10, -26, 14, -12, "#ffffff77");
    eye(g, 15, -3, 3.2); circle(g, 21, 5, 3.4, "#ffb3c8");
    if (it.pattern) stripes(g, -2, 0, "#ffffff99"); else dots(g, -4, 0, "#ffffff99");
    circle(g, 30, -16, 4, "#ffffff99"); circle(g, 38, -26, 3, "#ffffff77");
  },
};

export function drawItem(g, item) {
  const paint = PAINTERS[item.kind];
  if (!paint) return;
  g.save();
  g.translate(item.x, item.y);
  if (item.rot) g.rotate(item.rot);
  g.scale((item.flip ? -1 : 1) * item.scale, item.scale);
  // soft ground shadow so things sit in the picture
  ellipse(g, 0, 36, 26, 6, "#00000022");
  paint(g, item);
  g.restore();
}

// Backdrops: sky gradient, distant shapes, ground band — identical on both
// panels; only the cast of things carries the differences.
export function drawBackdrop(g, scene, w, h, rng) {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(0.62, scene.sky[1]);
  grad.addColorStop(0.63, scene.ground); grad.addColorStop(1, scene.ground);
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  const horizon = h * 0.63;
  if (scene.back === "harbor" || scene.back === "reef" || scene.back === "pond" || scene.back === "bridge") {
    g.fillStyle = "#ffffff33";
    for (let i = 0; i < 26; i++) { const x = rng() * w, y = horizon + 12 + rng() * (h - horizon - 24);
      ellipse(g, x, y, 16 + rng() * 22, 3.5, "#ffffff33"); }
  } else if (scene.back === "desert") {
    ellipse(g, 110, horizon + 26, 190, 44, "#f0bc72"); ellipse(g, 450, horizon + 44, 210, 52, "#e8a85e");
  } else if (scene.back === "snow") {
    ellipse(g, 90, horizon + 30, 200, 46, "#ffffff"); ellipse(g, 470, horizon + 48, 220, 54, "#e2ecf7");
    g.fillStyle = "#ffffffcc";
    for (let i = 0; i < 60; i++) circle(g, rng() * w, rng() * horizon, 2.2, "#ffffffcc");
  } else {
    ellipse(g, 80, horizon + 18, 210, 58, "#00000018"); ellipse(g, 480, horizon + 30, 230, 64, "#00000014");
    ellipse(g, 280, horizon + 66, 320, 70, "#ffffff14");
  }
  if (["fair", "moongarden", "snow"].includes(scene.back)) {
    for (let i = 0; i < 46; i++) circle(g, rng() * w, rng() * horizon * 0.9, 1.8, "#ffffffd9");
  }
  // string of bunting across the top ties the two panels' style together
  g.strokeStyle = "#00000033"; g.lineWidth = 2.5; g.beginPath();
  g.moveTo(0, 14); g.quadraticCurveTo(w / 2, 52, w, 14); g.stroke();
  const flags = [scene.accent, "#ffc94d", "#37e0c8", "#ff8fb3", "#7b4dff"];
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13, x = t * w, y = 14 + Math.sin(t * Math.PI) * 26;
    tri(g, x - 11, y, x + 11, y, x, y + 19, flags[i % flags.length]);
  }
  // scattered ground sparkle / grass tufts, seeded so panels match
  for (let i = 0; i < 42; i++) {
    const x = rng() * w, y = horizon + 16 + rng() * (h - horizon - 26);
    line(g, x, y, x - 4, y - 9, "#00000026", 2.5); line(g, x, y, x + 4, y - 10, "#00000026", 2.5);
  }
}

export { ring, circle };
