export const mapNodes = [
  { id: 1, x: 10, y: 85, level: 1, topic: "HTML", label: "Cổng HTML" },
  { id: 2, x: 18, y: 82, level: 1, topic: "HTML" },
  { id: 3, x: 26, y: 78, level: 1, topic: "CSS" },
  { id: 4, x: 34, y: 75, level: 1, topic: "JavaScript" },
  { id: 5, x: 42, y: 70, level: 1, topic: "Bootstrap", label: "Trạm Giao Điểm" },
  
  // Hang Lizard Branch (Left curve)
  { id: 6, x: 32, y: 65, level: 1, topic: "CSS", branch: "top" },
  { id: 7, x: 22, y: 62, level: 1, topic: "CSS", branch: "top" },
  { id: 8, x: 14, y: 55, level: 1, topic: "HTML", branch: "top" },
  { id: 9, x: 10, y: 45, level: 2, topic: "CSS", branch: "top" },
  { id: 10, x: 14, y: 35, level: 2, topic: "CSS", branch: "top" },
  { id: 11, x: 22, y: 28, type: "miniboss", level: 3, topic: "CSS", branch: "top", label: "Hang Lizard" },

  // Đầm Wille Branch (Right curve)
  { id: 12, x: 52, y: 75, level: 1, topic: "Bootstrap", branch: "bottom" },
  { id: 13, x: 62, y: 80, level: 1, topic: "HTML", branch: "bottom" },
  { id: 14, x: 72, y: 82, level: 1, topic: "CSS", branch: "bottom" },
  { id: 15, x: 82, y: 78, level: 1, topic: "Bootstrap", branch: "bottom" },
  { id: 16, x: 88, y: 68, level: 2, topic: "Bootstrap", branch: "bottom" },
  { id: 17, x: 86, y: 58, level: 2, topic: "JavaScript", branch: "bottom" },
  { id: 18, x: 78, y: 50, type: "miniboss", level: 3, topic: "Bootstrap", branch: "bottom", label: "Đầm Wille" },

  // Main Path to Victory (Center S-curve)
  { id: 19, x: 48, y: 60, level: 1, topic: "HTML", branch: "middle" },
  { id: 20, x: 54, y: 50, level: 1, topic: "CSS", branch: "middle" },
  { id: 21, x: 50, y: 40, level: 2, topic: "JavaScript", branch: "middle" },
  { id: 22, x: 44, y: 32, level: 2, topic: "Bootstrap", branch: "middle" },
  { id: 23, x: 42, y: 22, level: 2, topic: "JavaScript", branch: "middle" },
  { id: 24, x: 50, y: 15, level: 3, topic: "CSS", branch: "middle" },
  { id: 25, x: 60, y: 12, level: 3, topic: "HTML", branch: "middle" },
  { id: 26, x: 70, y: 18, level: 3, topic: "Bootstrap", branch: "middle" },
  { id: 27, x: 74, y: 28, level: 4, topic: "JavaScript", branch: "middle" },
  { id: 28, x: 82, y: 35, level: 4, topic: "CSS", branch: "middle" },
  { id: 29, x: 90, y: 35, type: "boss", level: 5, topic: "General", branch: "middle", label: "COLOSUM" },
  { id: 30, x: 92, y: 20, type: "goal", level: 5, topic: "Victory", branch: "middle", label: "Ô Vàng Kim" }
].map(node => ({ ...node, type: node.type || "normal" }));

export const mapEdges = [
  [1, 2], [2, 3], [3, 4], [4, 5],
  [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11],
  [5, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18],
  [5, 19], [19, 20], [20, 21], [21, 22], [22, 23], [23, 24], [24, 25],
  [25, 26], [26, 27], [27, 28], [28, 29], [29, 30]
];
