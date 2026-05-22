"use strict";

const STORY_TEXT = `Từ lâu, vương quốc Pixelia được bảo vệ bởi Chiếc Chìa Khóa Vàng của tri thức Web.
Một ngày, COLOSUM chiếm lấy đấu trường trung tâm và khóa nhốt chứng nhận tốt nghiệp trong lồng giam cổ.
Bạn là học viên cuối cùng còn giữ được ngọn lửa học tập.
Hãy vượt qua HTML, CSS, JavaScript và Bootstrap, đánh bại các miniboss, thu thập vật phẩm và mở lại con đường đến khóa học hoàn chỉnh.`;

const ITEM_NAMES = {
  sword: "Rusted Sword",
  shield: "Ancient Shield",
  key: "Golden Key"
};

class Player {
  constructor() {
    this.maxHp = 5;
    this.hp = 5;
    this.position = 1;
    this.items = new Set();
    this.shieldUsed = false;
  }

  takeDamage(amount = 1) {
    this.hp = Math.max(0, this.hp - amount);
  }

  heal(amount = 1) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  addItem(item) {
    this.items.add(item);
  }

  hasItem(item) {
    return this.items.has(item);
  }
}

class MapNode {
  constructor({ id, x, y, type = "normal", level = 1, topic = "General", branch = "main", label = "" }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.type = type;
    this.level = level;
    this.topic = topic;
    this.branch = branch;
    this.label = label || `Ô ${id}`;
    this.neighbors = [];
    this.unlocked = id === 1;
    this.completed = false;
  }
}

class GameMap {
  constructor(nodes, edges, onNodeClick) {
    this.nodes = new Map(nodes.map((node) => [node.id, new MapNode(node)]));
    this.edges = edges;
    this.onNodeClick = onNodeClick;
    this.nodeLayer = document.getElementById("map-nodes");
    this.lineLayer = document.getElementById("map-lines");
    this.edges.forEach(([a, b]) => {
      this.nodes.get(a).neighbors.push(b);
      this.nodes.get(b).neighbors.push(a);
    });
  }

  getNode(id) {
    return this.nodes.get(id);
  }

  isAdjacent(a, b) {
    return this.getNode(a).neighbors.includes(b);
  }

  completeNode(id) {
    const node = this.getNode(id);
    node.completed = true;
    node.unlocked = true;
    node.neighbors.forEach((neighborId) => {
      const neighbor = this.getNode(neighborId);
      if (neighbor.type !== "goal") {
        neighbor.unlocked = true;
      }
    });
  }

  unlockGoal() {
    this.getNode(30).unlocked = true;
  }

  reset() {
    this.nodes.forEach((node) => {
      node.unlocked = node.id === 1;
      node.completed = false;
    });
  }

  render(player) {
    this.renderLines();
    this.nodeLayer.innerHTML = "";
    this.nodes.forEach((node) => {
      const button = document.createElement("button");
      const isCurrent = player.position === node.id;
      const isAvailable = node.unlocked && this.isAdjacent(player.position, node.id);
      button.className = `node ${node.type}`;
      button.style.left = `${node.x}%`;
      button.style.top = `${node.y}%`;
      button.title = `${node.label} - ${node.topic}`;
      button.setAttribute("aria-label", button.title);

      if (!node.unlocked) button.classList.add("locked");
      if (node.completed) button.classList.add("completed");
      if (isCurrent) button.classList.add("current");
      if (isAvailable && !isCurrent) button.classList.add("available");

      button.addEventListener("click", () => this.onNodeClick(node.id));
      this.nodeLayer.appendChild(button);
    });
  }

  renderLines() {
    this.lineLayer.innerHTML = "";
    this.edges.forEach(([a, b]) => {
      const nodeA = this.getNode(a);
      const nodeB = this.getNode(b);
      const dx = nodeB.x - nodeA.x;
      const dy = nodeB.y - nodeA.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx) * 180 / Math.PI;
      const line = document.createElement("div");
      line.className = "map-line";
      line.style.left = `${nodeA.x}%`;
      line.style.top = `${nodeA.y}%`;
      line.style.width = `${length}%`;
      line.style.transform = `rotate(${angle}deg)`;
      this.lineLayer.appendChild(line);
    });
  }
}

class QuestionBank {
  constructor() {
    this.questions = buildQuestions();
  }

  random({ level, topic, exclude = new Set() } = {}) {
    let pool = this.questions.filter((question) => {
      const levelOk = !level || question.level === level;
      const topicOk = !topic || question.topic === topic;
      return levelOk && topicOk && !exclude.has(question.id);
    });

    if (!pool.length && topic) {
      pool = this.questions.filter((question) => question.level === level && !exclude.has(question.id));
    }

    if (!pool.length) {
      pool = this.questions.filter((question) => !exclude.has(question.id));
    }

    return pool[Math.floor(Math.random() * pool.length)];
  }

  pickSequence(requirements) {
    const used = new Set();
    const sequence = [];
    requirements.forEach((requirement) => {
      for (let index = 0; index < requirement.count; index += 1) {
        const question = this.random({ level: requirement.level, topic: requirement.topic, exclude: used });
        used.add(question.id);
        sequence.push(question);
      }
    });
    return sequence;
  }
}

class QuizSession {
  constructor({ question, title, kicker, mode, onFinish }) {
    this.question = question;
    this.title = title;
    this.kicker = kicker;
    this.mode = mode;
    this.onFinish = onFinish;
  }
}

class BossBattle {
  constructor({ boss, questions, onFinish }) {
    this.boss = boss;
    this.questions = questions;
    this.onFinish = onFinish;
    this.index = 0;
    this.hp = questions.length;
  }

  get currentQuestion() {
    return this.questions[this.index];
  }

  answer(isCorrect) {
    if (isCorrect) {
      this.hp -= 1;
      this.index += 1;
    }
    return this.hp <= 0;
  }
}

class UIManager {
  constructor() {
    this.screens = {
      start: document.getElementById("start-screen"),
      story: document.getElementById("story-screen"),
      game: document.getElementById("game-screen")
    };
    this.modal = document.getElementById("modal");
    this.modalKicker = document.getElementById("modal-kicker");
    this.modalTitle = document.getElementById("modal-title");
    this.modalBody = document.getElementById("modal-body");
    this.answerList = document.getElementById("answer-list");
    this.modalActions = document.getElementById("modal-actions");
    this.hearts = document.getElementById("hearts");
    this.inventory = document.getElementById("inventory");
    this.toast = document.getElementById("toast");
    this.transition = document.getElementById("transition");
  }

  showScreen(name) {
    Object.values(this.screens).forEach((screen) => screen.classList.remove("is-active"));
    this.screens[name].classList.add("is-active");
  }

  transitionTo(name, callback) {
    this.transition.classList.remove("is-running");
    void this.transition.offsetWidth;
    this.transition.classList.add("is-running");
    window.setTimeout(() => {
      this.showScreen(name);
      if (callback) callback();
    }, 440);
  }

  typeStory(text, onComplete) {
    const storyText = document.getElementById("story-text");
    const playButton = document.getElementById("play-btn");
    storyText.textContent = "";
    playButton.classList.remove("is-visible");
    let index = 0;
    const timer = window.setInterval(() => {
      storyText.textContent += text[index];
      index += 1;
      if (index >= text.length) {
        window.clearInterval(timer);
        playButton.classList.add("is-visible");
        onComplete?.();
      }
    }, 26);
  }

  renderPlayer(player) {
    this.hearts.innerHTML = "";
    for (let index = 1; index <= player.maxHp; index += 1) {
      const heart = document.createElement("span");
      heart.className = `heart ${index > player.hp ? "empty" : ""}`;
      heart.textContent = "♥";
      this.hearts.appendChild(heart);
    }

    this.inventory.innerHTML = "";
    if (!player.items.size) {
      const empty = document.createElement("span");
      empty.className = "item-chip";
      empty.textContent = "Chưa có";
      this.inventory.appendChild(empty);
      return;
    }

    player.items.forEach((item) => {
      const chip = document.createElement("span");
      chip.className = "item-chip";
      chip.textContent = ITEM_NAMES[item];
      this.inventory.appendChild(chip);
    });
  }

  showQuiz(session) {
    this.modal.classList.remove("hidden");
    this.modalKicker.textContent = session.kicker;
    this.modalTitle.textContent = session.title;
    this.modalBody.textContent = session.question.prompt;
    this.answerList.innerHTML = "";
    this.modalActions.innerHTML = "";
    session.question.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.className = "answer-button";
      button.textContent = option;
      button.addEventListener("click", () => {
        const correct = index === session.question.answer;
        session.onFinish(correct, session.question);
      });
      this.answerList.appendChild(button);
    });
  }

  showBoss(battle, player, onAnswer) {
    const question = battle.currentQuestion;
    this.modal.classList.remove("hidden");
    this.modalKicker.textContent = `${battle.boss.name} | HP ${battle.hp}/${battle.questions.length}`;
    this.modalTitle.textContent = `Boss Question ${battle.index + 1}`;
    this.modalBody.textContent = question.prompt;
    this.answerList.innerHTML = "";
    this.modalActions.innerHTML = "";
    question.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.className = "answer-button";
      button.textContent = option;
      button.addEventListener("click", () => onAnswer(index === question.answer));
      this.answerList.appendChild(button);
    });

    if (player.hasItem("shield") && !player.shieldUsed) {
      const shield = document.createElement("p");
      shield.className = "modal-kicker";
      shield.textContent = "Ancient Shield sẵn sàng chặn 1 lần sai.";
      this.modalActions.appendChild(shield);
    }
  }

  showMessage({ kicker = "Thông báo", title, body, actions = [] }) {
    this.modal.classList.remove("hidden");
    this.modalKicker.textContent = kicker;
    this.modalTitle.textContent = title;
    this.modalBody.innerHTML = body;
    this.answerList.innerHTML = "";
    this.modalActions.innerHTML = "";
    actions.forEach((action) => {
      const button = document.createElement("button");
      button.className = "pixel-button";
      button.textContent = action.label;
      button.addEventListener("click", action.handler);
      this.modalActions.appendChild(button);
    });
  }

  hideModal() {
    this.modal.classList.add("hidden");
  }

  notify(message) {
    this.toast.textContent = message;
    this.toast.classList.add("is-visible");
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toast.classList.remove("is-visible"), 2400);
  }
}

class Game {
  constructor() {
    this.ui = new UIManager();
    this.player = new Player();
    this.bank = new QuestionBank();
    this.map = new GameMap(buildMapNodes(), buildMapEdges(), (nodeId) => this.handleNodeClick(nodeId));
    this.activeBoss = null;
    this.bindEvents();
    this.render();
  }

  bindEvents() {
    document.getElementById("start-btn").addEventListener("click", () => {
      this.ui.transitionTo("story", () => this.ui.typeStory(STORY_TEXT));
    });
    document.getElementById("play-btn").addEventListener("click", () => {
      this.ui.transitionTo("game", () => this.render());
    });
    document.getElementById("restart-btn").addEventListener("click", () => this.restart());
  }

  restart() {
    this.player = new Player();
    this.map.reset();
    this.ui.hideModal();
    this.ui.notify("Hành trình đã được khởi động lại.");
    this.render();
  }

  render() {
    this.ui.renderPlayer(this.player);
    this.map.render(this.player);
  }

  handleNodeClick(nodeId) {
    const node = this.map.getNode(nodeId);
    if (!node.unlocked) {
      this.ui.notify("Ô này vẫn đang bị khóa.");
      return;
    }

    if (nodeId !== this.player.position && !this.map.isAdjacent(this.player.position, nodeId)) {
      this.ui.notify("Bạn chỉ có thể di chuyển sang ô liền kề.");
      return;
    }

    this.player.position = nodeId;
    this.render();

    if (node.type === "goal") {
      this.tryOpenGoal();
      return;
    }

    if (node.completed) {
      this.handleRevisit(node);
      return;
    }

    if (node.type === "miniboss" || node.type === "boss") {
      this.startBoss(node);
      return;
    }

    this.startNodeQuiz(node);
  }

  startNodeQuiz(node) {
    const question = this.bank.random({ level: node.level, topic: node.topic });
    const session = new QuizSession({
      question,
      title: `${node.label} - Level ${node.level}`,
      kicker: node.topic,
      mode: "node",
      onFinish: (correct) => {
        this.ui.hideModal();
        if (correct) {
          this.map.completeNode(node.id);
          this.ui.notify("Chính xác! Ô mới đã được mở khóa.");
        } else {
          this.player.takeDamage();
          this.ui.notify("Sai rồi, bạn mất 1 HP.");
        }
        this.afterAnswer();
      }
    });
    this.ui.showQuiz(session);
  }

  handleRevisit(node) {
    if (Math.random() > 0.35) {
      this.ui.notify("Ô trống yên bình. Không có thử thách nào xuất hiện.");
      this.render();
      return;
    }

    const question = this.bank.random({ level: node.level, topic: node.topic });
    const session = new QuizSession({
      question,
      title: "Câu hỏi hồi phục",
      kicker: "35% encounter",
      mode: "revisit",
      onFinish: (correct) => {
        this.ui.hideModal();
        if (correct) {
          this.player.heal();
          this.ui.notify("Đúng! Bạn hồi 1 HP.");
        } else {
          this.player.takeDamage();
          this.ui.notify("Sai! Bạn mất 1 HP.");
        }
        this.afterAnswer();
      }
    });
    this.ui.showQuiz(session);
  }

  startBoss(node) {
    const boss = BOSSES[node.id];
    const requirements = boss.id === "colosum" && this.player.hasItem("sword")
      ? boss.weakenedRequirements
      : boss.requirements;
    const questions = this.bank.pickSequence(requirements);
    this.activeBoss = new BossBattle({
      boss,
      questions,
      onFinish: () => this.finishBoss(node, boss)
    });
    this.ui.showBoss(this.activeBoss, this.player, (correct) => this.handleBossAnswer(correct));
  }

  handleBossAnswer(correct) {
    if (!this.activeBoss) return;

    if (!correct) {
      if (this.player.hasItem("shield") && !this.player.shieldUsed) {
        this.player.shieldUsed = true;
        this.ui.notify("Ancient Shield đã chặn đòn sai!");
      } else {
        this.player.takeDamage();
        this.ui.notify("Sai trước boss, bạn mất 1 HP.");
      }
      if (this.checkGameOver()) return;
      this.ui.showBoss(this.activeBoss, this.player, (isCorrect) => this.handleBossAnswer(isCorrect));
      this.render();
      return;
    }

    const defeated = this.activeBoss.answer(true);
    if (defeated) {
      this.activeBoss.onFinish();
      return;
    }
    this.ui.notify("Đúng! Boss mất 1 HP.");
    this.ui.showBoss(this.activeBoss, this.player, (isCorrect) => this.handleBossAnswer(isCorrect));
    this.render();
  }

  finishBoss(node, boss) {
    this.ui.hideModal();
    this.map.completeNode(node.id);
    this.player.addItem(boss.reward);

    if (boss.id === "colosum") {
      this.map.unlockGoal();
      this.ui.notify("COLOSUM gục ngã! Golden Key đã mở đường đến Ô Vàng Kim.");
    } else {
      this.player.position = 5;
      this.ui.notify(`Bạn nhận ${ITEM_NAMES[boss.reward]} và được dịch chuyển về Trạm Giao Điểm.`);
    }

    this.activeBoss = null;
    this.render();
  }

  tryOpenGoal() {
    if (!this.player.hasItem("key")) {
      this.ui.notify("Lồng giam cần Golden Key.");
      return;
    }

    this.ui.showMessage({
      kicker: "Victory",
      title: "Chúc mừng!",
      body: `
        <div class="certificate">
          <h3>Bằng Chứng Nhận</h3>
          <p>Hoàn thành khóa học Thiết Kế Web</p>
          <strong>Learning Adventure Graduate</strong>
          <p>HTML • CSS • JavaScript • Bootstrap</p>
        </div>
      `,
      actions: [
        { label: "Chơi lại", handler: () => this.restart() }
      ]
    });
  }

  afterAnswer() {
    if (this.checkGameOver()) return;
    this.render();
  }

  checkGameOver() {
    this.render();
    if (this.player.hp > 0) return false;
    this.ui.showMessage({
      kicker: "Game Over",
      title: "Bạn đã hết HP",
      body: "Hành trình tạm dừng, nhưng tri thức vẫn còn đó. Hãy thử lại và chọn đáp án cẩn thận hơn.",
      actions: [
        { label: "Restart", handler: () => this.restart() }
      ]
    });
    return true;
  }
}

const BOSSES = {
  11: {
    id: "lizard",
    name: "Miniboss Lizard",
    reward: "sword",
    requirements: [
      { level: 1, count: 2 },
      { level: 2, count: 1 },
      { level: 3, count: 1 },
      { level: 4, topic: "CSS", count: 1 }
    ]
  },
  18: {
    id: "wille",
    name: "Miniboss Wille",
    reward: "shield",
    requirements: [
      { level: 1, count: 2 },
      { level: 2, count: 1 },
      { level: 3, count: 1 },
      { level: 4, topic: "Bootstrap", count: 1 }
    ]
  },
  29: {
    id: "colosum",
    name: "Boss Cuối COLOSUM",
    reward: "key",
    requirements: [
      { level: 1, count: 3 },
      { level: 2, count: 2 },
      { level: 3, count: 2 },
      { level: 4, count: 2 },
      { level: 5, count: 1 }
    ],
    weakenedRequirements: [
      { level: 2, count: 1 },
      { level: 3, count: 1 },
      { level: 4, count: 2 },
      { level: 5, count: 1 }
    ]
  }
};

function buildMapNodes() {
  return [
    { id: 1, x: 11.8, y: 40, level: 1, topic: "HTML", label: "Cổng HTML" },
    { id: 2, x: 18.2, y: 40, level: 1, topic: "HTML" },
    { id: 3, x: 24.8, y: 40, level: 1, topic: "CSS" },
    { id: 4, x: 31.4, y: 40, level: 1, topic: "JavaScript" },
    { id: 5, x: 37.8, y: 40, level: 1, topic: "Bootstrap", label: "Trạm Giao Điểm" },
    { id: 6, x: 37.6, y: 28, level: 1, topic: "CSS", branch: "top" },
    { id: 7, x: 42.6, y: 18.5, level: 1, topic: "CSS", branch: "top" },
    { id: 8, x: 49.2, y: 17.5, level: 1, topic: "HTML", branch: "top" },
    { id: 9, x: 54.4, y: 17.5, level: 2, topic: "CSS", branch: "top" },
    { id: 10, x: 57.2, y: 17.5, level: 2, topic: "CSS", branch: "top" },
    { id: 11, x: 57.2, y: 12.6, type: "miniboss", level: 3, topic: "CSS", branch: "top", label: "Hang Lizard" },
    { id: 12, x: 36.2, y: 50.5, level: 1, topic: "Bootstrap", branch: "bottom" },
    { id: 13, x: 40.6, y: 59.2, level: 1, topic: "HTML", branch: "bottom" },
    { id: 14, x: 45.8, y: 68, level: 1, topic: "CSS", branch: "bottom" },
    { id: 15, x: 50.8, y: 75.4, level: 1, topic: "Bootstrap", branch: "bottom" },
    { id: 16, x: 55.2, y: 83, level: 2, topic: "Bootstrap", branch: "bottom" },
    { id: 17, x: 57.2, y: 91, level: 2, topic: "JavaScript", branch: "bottom" },
    { id: 18, x: 56.6, y: 94, type: "miniboss", level: 3, topic: "Bootstrap", branch: "bottom", label: "Đầm Wille" },
    { id: 19, x: 40.4, y: 40, level: 1, topic: "HTML", branch: "middle" },
    { id: 20, x: 46, y: 40, level: 1, topic: "CSS", branch: "middle" },
    { id: 21, x: 50, y: 51.8, level: 2, topic: "JavaScript", branch: "middle" },
    { id: 22, x: 56.8, y: 51.6, level: 2, topic: "Bootstrap", branch: "middle" },
    { id: 23, x: 63.6, y: 51.6, level: 2, topic: "JavaScript", branch: "middle" },
    { id: 24, x: 67.4, y: 39.4, level: 3, topic: "CSS", branch: "middle" },
    { id: 25, x: 67.4, y: 27, level: 3, topic: "HTML", branch: "middle" },
    { id: 26, x: 73.6, y: 25.5, level: 3, topic: "Bootstrap", branch: "middle" },
    { id: 27, x: 79.8, y: 25.5, level: 4, topic: "JavaScript", branch: "middle" },
    { id: 28, x: 81.2, y: 38.8, level: 4, topic: "CSS", branch: "middle" },
    { id: 29, x: 88.2, y: 38.8, type: "boss", level: 5, topic: "General", branch: "middle", label: "COLOSUM" },
    { id: 30, x: 95.2, y: 37.4, type: "goal", level: 5, topic: "Victory", branch: "middle", label: "Ô Vàng Kim" }
  ];
}

function buildMapEdges() {
  return [
    [1, 2], [2, 3], [3, 4], [4, 5],
    [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11],
    [5, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18],
    [5, 19], [19, 20], [20, 21], [21, 22], [22, 23], [23, 24], [24, 25],
    [25, 26], [26, 27], [27, 28], [28, 29], [29, 30]
  ];
}

function q(id, level, topic, prompt, options, answer) {
  return { id, level, topic, prompt, options, answer };
}

function buildQuestions() {
  return [
    q(1, 1, "HTML", "Thẻ nào dùng để tạo tiêu đề lớn nhất trong HTML?", ["<h1>", "<head>", "<title>", "<p>"], 0),
    q(2, 1, "HTML", "Thuộc tính nào khai báo đường dẫn ảnh cho thẻ img?", ["href", "src", "alt", "link"], 1),
    q(3, 1, "HTML", "Thẻ nào tạo một liên kết?", ["<a>", "<link>", "<nav>", "<url>"], 0),
    q(4, 1, "HTML", "Thuộc tính alt của ảnh dùng để làm gì?", ["Tạo viền", "Mô tả ảnh", "Đổi kích thước", "Tải CSS"], 1),
    q(5, 1, "HTML", "Thẻ nào chứa nội dung hiển thị trên trang?", ["<body>", "<meta>", "<head>", "<script>"], 0),
    q(6, 1, "HTML", "Thẻ nào tạo danh sách không thứ tự?", ["<ol>", "<ul>", "<li>", "<dl>"], 1),
    q(7, 1, "HTML", "Phần tử nào đại diện cho một mục trong danh sách?", ["<item>", "<li>", "<ul>", "<row>"], 1),
    q(8, 1, "HTML", "DOCTYPE giúp trình duyệt biết điều gì?", ["Phiên bản HTML", "Màu nền", "Font chữ", "Server"], 0),
    q(9, 1, "HTML", "Thẻ nào dùng để nhập dữ liệu một dòng?", ["<input>", "<textarea>", "<select>", "<button>"], 0),
    q(10, 1, "HTML", "Thuộc tính href thường nằm trong thẻ nào?", ["<a>", "<img>", "<form>", "<table>"], 0),
    q(11, 1, "CSS", "CSS là viết tắt của gì?", ["Creative Style Sheet", "Cascading Style Sheets", "Computer Style Syntax", "Color Sheet System"], 1),
    q(12, 1, "CSS", "Thuộc tính nào đổi màu chữ?", ["color", "background", "font-size", "border"], 0),
    q(13, 1, "CSS", "Selector nào chọn phần tử có id là hero?", [".hero", "#hero", "hero", "*hero"], 1),
    q(14, 1, "CSS", "Selector nào chọn class card?", ["#card", ".card", "card", "@card"], 1),
    q(15, 1, "CSS", "Thuộc tính nào đổi màu nền?", ["background-color", "text-color", "font-style", "display"], 0),
    q(16, 1, "CSS", "Đơn vị nào phụ thuộc kích thước font của phần tử?", ["px", "em", "vh", "%"], 1),
    q(17, 1, "CSS", "Giá trị nào làm phần tử biến mất khỏi layout?", ["display: none", "opacity: 0", "visibility: hidden", "color: none"], 0),
    q(18, 1, "CSS", "Thuộc tính nào tạo khoảng cách bên trong phần tử?", ["margin", "padding", "gap", "outline"], 1),
    q(19, 1, "CSS", "Thuộc tính nào tạo khoảng cách bên ngoài phần tử?", ["margin", "padding", "border", "content"], 0),
    q(20, 1, "CSS", "Giá trị display nào thường dùng cho layout một chiều?", ["grid", "flex", "block", "inline"], 1),
    q(21, 1, "JavaScript", "Từ khóa nào khai báo biến có thể gán lại?", ["const", "let", "fixed", "static"], 1),
    q(22, 1, "JavaScript", "Kiểu dữ liệu true/false gọi là gì?", ["String", "Number", "Boolean", "Array"], 2),
    q(23, 1, "JavaScript", "Phương thức nào in thông tin ra console?", ["console.log()", "print()", "echo()", "write.log()"], 0),
    q(24, 1, "JavaScript", "Ký hiệu nào dùng cho so sánh bằng nghiêm ngặt?", ["=", "==", "===", "!="], 2),
    q(25, 1, "JavaScript", "Mảng trong JavaScript thường được đặt trong dấu nào?", ["{}", "[]", "()", "<>"], 1),
    q(26, 1, "JavaScript", "Phương thức nào thêm phần tử vào cuối mảng?", ["push()", "pop()", "shift()", "map()"], 0),
    q(27, 1, "JavaScript", "DOM là gì?", ["Mô hình đối tượng tài liệu", "Một loại CSS", "Cơ sở dữ liệu", "Trình biên dịch"], 0),
    q(28, 1, "JavaScript", "Sự kiện click được lắng nghe bằng phương thức nào?", ["addEventListener", "querySelector", "setTimeout", "parseInt"], 0),
    q(29, 1, "JavaScript", "Hàm nào chạy sau một khoảng thời gian?", ["setTimeout", "setInterval", "clearTimeout", "requestStop"], 0),
    q(30, 1, "JavaScript", "const phù hợp nhất cho biến như thế nào?", ["Không gán lại tham chiếu", "Luôn là số", "Chỉ dùng trong CSS", "Tự tăng"], 0),
    q(31, 1, "Bootstrap", "Bootstrap chủ yếu hỗ trợ điều gì?", ["Thiết kế UI responsive", "Lưu database", "Chạy server", "Nén ảnh"], 0),
    q(32, 1, "Bootstrap", "Class nào tạo container cố định có responsive padding?", [".container", ".box", ".wrap-all", ".page"], 0),
    q(33, 1, "Bootstrap", "Class nào tạo hàng trong grid Bootstrap?", [".row", ".line", ".grid-row", ".flex-row"], 0),
    q(34, 1, "Bootstrap", "Class nào tạo nút chính màu xanh dương?", [".btn-main", ".btn btn-primary", ".button-blue", ".primary-btn"], 1),
    q(35, 1, "Bootstrap", "Bootstrap grid mặc định chia thành bao nhiêu cột?", ["6", "8", "12", "16"], 2),
    q(36, 1, "Bootstrap", "Class nào làm ảnh co giãn theo container?", [".img-fluid", ".image-fit", ".responsive-img", ".fluid-image"], 0),
    q(37, 1, "Bootstrap", "Class margin top 3 là gì?", ["mt-3", "margin-top-3", "m-t3", "top-3"], 0),
    q(38, 1, "Bootstrap", "Class padding 2 là gì?", ["pad-2", "p-2", "padding-two", "pa2"], 1),
    q(39, 1, "Bootstrap", "Class nào căn chữ giữa?", ["text-center", "center-text", "align-text", "middle-text"], 0),
    q(40, 1, "Bootstrap", "Class nào ẩn phần tử bằng display none?", ["d-none", "hide", "invisible-none", "none"], 0),
    q(41, 2, "HTML", "Thuộc tính action trong form dùng để khai báo gì?", ["Nơi gửi dữ liệu", "Màu của form", "Tên input", "Font chữ"], 0),
    q(42, 2, "HTML", "method='post' trong form thường dùng khi nào?", ["Gửi dữ liệu cần bảo mật hơn GET", "Tạo ảnh", "Gọi CSS", "Đóng form"], 0),
    q(43, 2, "HTML", "Thẻ semantic nào thường chứa menu điều hướng?", ["<nav>", "<aside>", "<section>", "<main>"], 0),
    q(44, 2, "HTML", "Thẻ <label> nên liên kết với input bằng thuộc tính nào?", ["for", "to", "name", "target"], 0),
    q(45, 2, "HTML", "type='email' trên input giúp gì?", ["Kiểm tra định dạng email cơ bản", "Gửi mail tự động", "Tạo mật khẩu", "Ẩn ký tự"], 0),
    q(46, 2, "HTML", "Thẻ nào dùng cho vùng nhập nhiều dòng?", ["<textarea>", "<input>", "<select>", "<fieldset>"], 0),
    q(47, 2, "CSS", "box-sizing: border-box có tác dụng gì?", ["Tính padding/border vào width", "Ẩn border", "Tạo shadow", "Căn giữa"], 0),
    q(48, 2, "CSS", "position: absolute sẽ định vị theo phần tử cha nào?", ["Cha có position khác static gần nhất", "Body luôn luôn", "Thẻ html", "Viewport luôn luôn"], 0),
    q(49, 2, "CSS", "z-index chỉ có tác dụng rõ khi phần tử có gì?", ["position phù hợp", "font-size", "display block", "margin auto"], 0),
    q(50, 2, "CSS", "gap trong flex/grid dùng để làm gì?", ["Tạo khoảng cách giữa item", "Đổi màu", "Ẩn item", "Tăng font"], 0),
    q(51, 2, "CSS", "media query dùng để làm gì?", ["Áp style theo điều kiện thiết bị", "Tạo database", "Gọi API", "Tải font"], 0),
    q(52, 2, "CSS", "Pseudo-class nào áp dụng khi rê chuột?", [":hover", "::before", ":root", ":checked"], 0),
    q(53, 2, "CSS", "Pseudo-element nào tạo nội dung trước phần tử?", ["::before", ":before-hover", "::start", ":first"], 0),
    q(54, 2, "CSS", "flex-direction: column sắp xếp item theo hướng nào?", ["Dọc", "Ngang", "Chéo", "Ngẫu nhiên"], 0),
    q(55, 2, "JavaScript", "querySelector trả về điều gì?", ["Phần tử đầu tiên khớp selector", "Tất cả phần tử", "Một CSS file", "Một promise"], 0),
    q(56, 2, "JavaScript", "JSON.parse() dùng để làm gì?", ["Chuyển chuỗi JSON thành object", "Chuyển object thành chuỗi", "Xóa object", "Tải file"], 0),
    q(57, 2, "JavaScript", "JSON.stringify() dùng để làm gì?", ["Chuyển object thành chuỗi JSON", "Tạo class", "So sánh object", "Gọi DOM"], 0),
    q(58, 2, "JavaScript", "Array.map() thường trả về gì?", ["Mảng mới", "Một số", "Phần tử đầu", "Không trả về gì"], 0),
    q(59, 2, "JavaScript", "Array.filter() dùng để làm gì?", ["Lọc phần tử theo điều kiện", "Sắp xếp tăng dần", "Gộp chuỗi", "Xóa mảng"], 0),
    q(60, 2, "JavaScript", "event.preventDefault() thường dùng để làm gì?", ["Chặn hành vi mặc định", "Xóa event", "Tạo event mới", "Dừng server"], 0),
    q(61, 2, "JavaScript", "class trong JS dùng để làm gì?", ["Tạo blueprint cho object", "Tạo CSS", "Tạo HTML tag", "Tạo font"], 0),
    q(62, 2, "JavaScript", "constructor trong class chạy khi nào?", ["Khi tạo instance mới", "Khi reload CSS", "Khi click body", "Khi import ảnh"], 0),
    q(63, 2, "Bootstrap", "Breakpoint md trong Bootstrap bắt đầu từ khoảng nào?", ["768px", "576px", "992px", "1200px"], 0),
    q(64, 2, "Bootstrap", "Class col-md-6 nghĩa là gì ở màn md trở lên?", ["Chiếm 6/12 cột", "Cao 6rem", "Margin 6", "Ẩn 6 cột"], 0),
    q(65, 2, "Bootstrap", "Class d-flex có tác dụng gì?", ["display: flex", "display: grid", "display: none", "float left"], 0),
    q(66, 2, "Bootstrap", "Class justify-content-center căn theo trục nào trong flex mặc định?", ["Trục ngang", "Trục dọc", "Z axis", "Không trục nào"], 0),
    q(67, 2, "Bootstrap", "Class align-items-center căn theo trục nào trong flex mặc định?", ["Trục dọc", "Trục ngang", "Đường chéo", "Viewport"], 0),
    q(68, 2, "Bootstrap", "Class rounded dùng để làm gì?", ["Bo góc", "Tạo bóng", "Đổi màu", "Ẩn viền"], 0),
    q(69, 2, "Bootstrap", "Class shadow tạo hiệu ứng gì?", ["Đổ bóng", "Gradient", "Animation", "Grid"], 0),
    q(70, 2, "Bootstrap", "Class navbar thường dùng cho thành phần nào?", ["Thanh điều hướng", "Bảng dữ liệu", "Form input", "Modal body"], 0),
    q(71, 3, "HTML", "Vì sao nên dùng thẻ semantic như main, section, article?", ["Tăng ý nghĩa cấu trúc và hỗ trợ accessibility", "Làm trang tự nhanh hơn 10 lần", "Thay thế CSS", "Ẩn nội dung"], 0),
    q(72, 3, "HTML", "fieldset và legend thường dùng trong form để làm gì?", ["Nhóm trường liên quan và đặt tiêu đề nhóm", "Tạo bảng", "Nhúng video", "Tải script"], 0),
    q(73, 3, "HTML", "defer trên script giúp gì?", ["Tải script song song và chạy sau khi HTML parse", "Chạy script trước head", "Xóa lỗi JS", "Nén file"], 0),
    q(74, 3, "CSS", "CSS Grid phù hợp nhất khi nào?", ["Layout hai chiều hàng và cột", "Chỉ đổi màu chữ", "Lưu dữ liệu", "Xử lý click"], 0),
    q(75, 3, "CSS", "minmax(0, 1fr) trong grid giúp tránh vấn đề gì?", ["Item tràn do min-content quá lớn", "Sai màu", "Mất border", "Không hover"], 0),
    q(76, 3, "CSS", "transform thường có ưu điểm gì khi animation?", ["Ít gây reflow hơn thay đổi top/left", "Luôn đổi layout", "Không dùng GPU", "Chỉ chạy trong grid"], 0),
    q(77, 3, "CSS", "object-fit: cover làm ảnh như thế nào?", ["Lấp đầy khung và có thể bị crop", "Luôn méo theo khung", "Ẩn ảnh", "Lặp ảnh"], 0),
    q(78, 3, "JavaScript", "Promise đại diện cho điều gì?", ["Kết quả bất đồng bộ trong tương lai", "Một class CSS", "Một vòng lặp", "Một node HTML"], 0),
    q(79, 3, "JavaScript", "async/await giúp code bất đồng bộ như thế nào?", ["Viết trông giống đồng bộ hơn", "Biến JS thành CSS", "Chặn toàn bộ trình duyệt", "Tự sửa lỗi"], 0),
    q(80, 3, "JavaScript", "localStorage lưu dữ liệu ở đâu?", ["Trong trình duyệt người dùng", "Trên server mặc định", "Trong CSSOM", "Trong ảnh"], 0),
    q(81, 3, "JavaScript", "event delegation dựa trên cơ chế nào?", ["Event bubbling", "CSS cascade", "HTTP cache", "HTML defer"], 0),
    q(82, 3, "JavaScript", "this trong method của object thường trỏ tới đâu?", ["Object gọi method", "Luôn window", "Luôn document", "CSS selector"], 0),
    q(83, 3, "Bootstrap", "Modal Bootstrap cần gì để hoạt động đầy đủ?", ["CSS và JavaScript của Bootstrap", "Chỉ một file ảnh", "PHP bắt buộc", "Database"], 0),
    q(84, 3, "Bootstrap", "Utility API của Bootstrap chủ yếu giúp gì?", ["Tạo và tùy biến utility class", "Viết SQL", "Tạo ảnh vector", "Chạy Node.js"], 0),
    q(85, 3, "Bootstrap", "Container-fluid khác container ở điểm nào?", ["Luôn rộng 100% viewport", "Không có padding", "Chỉ dùng mobile", "Chỉ dùng form"], 0),
    q(86, 4, "CSS", "Specificity nào thường mạnh nhất trong các lựa chọn?", ["Inline style", "Class", "Element", "Universal selector"], 0),
    q(87, 4, "CSS", "contain: layout có mục tiêu chính là gì?", ["Giới hạn ảnh hưởng layout của phần tử", "Tạo border", "Xóa stacking context", "Tăng độ tương phản"], 0),
    q(88, 4, "CSS", "will-change nên được dùng như thế nào?", ["Có chọn lọc cho phần tử sắp animate", "Cho mọi phần tử", "Thay thế transition", "Chỉ trong HTML"], 0),
    q(89, 4, "CSS", "prefers-reduced-motion dùng để làm gì?", ["Tôn trọng người dùng muốn giảm chuyển động", "Tăng FPS bắt buộc", "Ẩn ảnh", "Chọn font"], 0),
    q(90, 4, "JavaScript", "Debounce hữu ích khi nào?", ["Giới hạn xử lý sự kiện xảy ra liên tục", "Tăng số lần gọi API", "Thay thế CSS", "Xóa listener tự động"], 0),
    q(91, 4, "JavaScript", "Closure là gì?", ["Hàm nhớ được lexical scope nơi nó được tạo", "Một loại vòng lặp", "Một HTML element", "Một CSS unit"], 0),
    q(92, 4, "JavaScript", "Microtask queue thường chứa callback từ đâu?", ["Promise.then", "setTimeout", "click event trực tiếp", "requestAnimationFrame"], 0),
    q(93, 4, "JavaScript", "MutationObserver dùng để theo dõi gì?", ["Thay đổi trong DOM", "Thay đổi file server", "Tốc độ mạng", "CSS media query"], 0),
    q(94, 4, "Bootstrap", "Sass variables trong Bootstrap dùng để làm gì?", ["Tùy biến theme trước khi build CSS", "Lưu dữ liệu người dùng", "Tạo API", "Chạy animation"], 0),
    q(95, 4, "Bootstrap", "Offcanvas Bootstrap thường dùng cho gì?", ["Menu/panel trượt cạnh màn hình", "Tối ưu ảnh", "Validate form server", "Tạo cookie"], 0),
    q(96, 5, "HTML", "Điều nào quan trọng nhất để form dễ tiếp cận?", ["Input có label rõ ràng và trạng thái lỗi hiểu được", "Ẩn toàn bộ label", "Chỉ dùng placeholder", "Dùng div thay mọi input"], 0),
    q(97, 5, "CSS", "Chiến lược nào giảm rủi ro CSS khó bảo trì?", ["Quy ước đặt tên và phạm vi component rõ ràng", "Dùng !important mọi nơi", "Viết selector càng dài càng tốt", "Trộn style inline ngẫu nhiên"], 0),
    q(98, 5, "JavaScript", "Trong app lớn, vì sao nên tách state và render?", ["Dễ kiểm soát luồng dữ liệu và debug", "Để code dài hơn", "Để tránh dùng object", "Để bỏ qua event"], 0),
    q(99, 5, "JavaScript", "Khi xử lý dữ liệu từ người dùng, nguyên tắc nào đúng nhất?", ["Validate và không tin dữ liệu đầu vào", "Tin mọi input", "Chỉ validate màu sắc", "Chỉ validate phía CSS"], 0),
    q(100, 5, "Bootstrap", "Khi tùy biến Bootstrap cho sản phẩm thật, nên ưu tiên gì?", ["Giữ design tokens nhất quán và chỉ override có chủ đích", "Sửa trực tiếp file CDN", "Dùng mọi utility cùng lúc", "Bỏ responsive"], 0)
  ];
}

document.addEventListener("DOMContentLoaded", () => {
  window.learningAdventure = new Game();
});
