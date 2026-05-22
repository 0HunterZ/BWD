import { useState, useCallback, useMemo, useEffect } from 'react';
import { mapNodes, mapEdges } from '../data/mapData';
import { questions } from '../data/questions';
import { BOSSES, ITEM_NAMES } from '../data/constants';

export function useGameEngine() {
  const [player, setPlayer] = useState({
    hp: 5,
    maxHp: 5,
    position: 1,
    items: [],
    shieldUsed: false,
  });

  const [nodesState, setNodesState] = useState({
    completed: [],
    unlocked: [1],
  });

  const [activeBoss, setActiveBoss] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [toast, setToast] = useState(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  
  // Phase 2: Combo & Damage Feedback
  const [combo, setCombo] = useState(0);
  const [highStreak, setHighStreak] = useState(0);
  const [floatingTexts, setFloatingTexts] = useState([]);
  const [screenShake, setScreenShake] = useState(false);

  useEffect(() => {
    const savedStreak = localStorage.getItem('bwd_high_streak');
    if (savedStreak) {
      setHighStreak(parseInt(savedStreak, 10));
    }
  }, []);

  const updateCombo = (newCombo) => {
    setCombo(newCombo);
    if (newCombo > highStreak) {
      setHighStreak(newCombo);
      localStorage.setItem('bwd_high_streak', newCombo.toString());
    }
  };

  const triggerShake = () => {
    setScreenShake(true);
    setTimeout(() => setScreenShake(false), 400);
  };

  const addFloatingText = (text, color, node) => {
    const id = Date.now() + Math.random();
    setFloatingTexts(prev => [...prev, { id, text, color, x: node.x, y: node.y }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(ft => ft.id !== id));
    }, 1500);
  };

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const isAdjacent = (a, b) => {
    return mapEdges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
  };

  const hasItem = (item) => player.items.includes(item);

  const randomQuestion = ({ level, topic, exclude = [] } = {}) => {
    let pool = questions.filter(q => {
      const levelOk = !level || q.level === level;
      const topicOk = !topic || q.topic === topic;
      return levelOk && topicOk && !exclude.includes(q.id);
    });
    if (!pool.length && topic) {
      pool = questions.filter(q => q.level === level && !exclude.includes(q.id));
    }
    if (!pool.length) {
      pool = questions.filter(q => !exclude.includes(q.id));
    }
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const pickBossSequence = (requirements) => {
    const used = [];
    const seq = [];
    requirements.forEach(req => {
      for (let i = 0; i < req.count; i++) {
        const q = randomQuestion({ level: req.level, topic: req.topic, exclude: used });
        if (q) {
          used.push(q.id);
          seq.push(q);
        }
      }
    });
    return seq;
  };

  const completeNode = (id) => {
    setNodesState(prev => {
      const newCompleted = [...prev.completed, id];
      const newUnlocked = [...prev.unlocked];
      
      // Unlock neighbors
      mapEdges.forEach(([a, b]) => {
        if (a === id && !newUnlocked.includes(b)) newUnlocked.push(b);
        if (b === id && !newUnlocked.includes(a)) newUnlocked.push(a);
      });
      return { completed: newCompleted, unlocked: newUnlocked };
    });
  };

  const unlockGoal = () => {
    setNodesState(prev => {
      if (!prev.unlocked.includes(30)) {
        return { ...prev, unlocked: [...prev.unlocked, 30] };
      }
      return prev;
    });
  };

  const restart = () => {
    setPlayer({ hp: 5, maxHp: 5, position: 1, items: [], shieldUsed: false });
    setNodesState({ completed: [], unlocked: [1] });
    setActiveBoss(null);
    setActiveQuiz(null);
    setShowCertificate(false);
    setGameOver(false);
    setCombo(0);
    notify("Hành trình đã được khởi động lại.");
  };

  const checkGameOver = (currentHp) => {
    if (currentHp <= 0) {
      setGameOver(true);
      return true;
    }
    return false;
  };

  const handleNodeClick = (nodeId) => {
    if (gameOver) return;
    
    const node = mapNodes.find(n => n.id === nodeId);
    if (!nodesState.unlocked.includes(nodeId)) {
      notify("Ô này vẫn đang bị khóa.");
      return;
    }

    if (nodeId !== player.position && !isAdjacent(player.position, nodeId)) {
      notify("Bạn chỉ có thể di chuyển sang ô liền kề.");
      return;
    }

    setPlayer(p => ({ ...p, position: nodeId }));

    if (node.type === 'goal') {
      if (!hasItem('key')) {
        setTimeout(() => notify("Lồng giam cần Golden Key."), 500);
      } else {
        setTimeout(() => setShowCertificate(true), 500);
      }
      return;
    }

    if (nodesState.completed.includes(nodeId)) {
      if (Math.random() > 0.35) {
        setTimeout(() => notify("Ô trống yên bình. Không có thử thách nào xuất hiện."), 500);
      } else {
        const q = randomQuestion({ level: node.level, topic: node.topic });
        setTimeout(() => {
          setActiveQuiz({
            question: q,
            title: "Câu hỏi hồi phục",
            kicker: "35% encounter",
            mode: "revisit",
            node
          });
        }, 500);
      }
      return;
    }

    if (node.type === 'miniboss' || node.type === 'boss') {
      const boss = BOSSES[node.id];
      const reqs = boss.id === "colosum" && hasItem("sword") ? boss.weakenedRequirements : boss.requirements;
      const seq = pickBossSequence(reqs);
      setTimeout(() => {
        setActiveBoss({ boss, questions: seq, index: 0, hp: seq.length, node });
      }, 500);
      return;
    }

    // Normal node
    const q = randomQuestion({ level: node.level, topic: node.topic });
    setTimeout(() => {
      setActiveQuiz({
        question: q,
        title: `${node.label || 'Ô '+node.id} - Level ${node.level}`,
        kicker: node.topic,
        mode: "node",
        node
      });
    }, 500);
  };

  const handleQuizAnswer = (isCorrect) => {
    const quiz = activeQuiz;
    setActiveQuiz(null);
    
    let newHp = player.hp;
    let newCombo = combo;

    if (quiz.mode === 'node') {
      if (isCorrect) {
        completeNode(quiz.node.id);
        addFloatingText("Unlock!", "#8aff6d", quiz.node);
        newCombo += 1;
        if (newCombo >= 3) {
          newHp = Math.min(player.maxHp, newHp + 1);
          newCombo = 0;
          notify("🔥 Combo x3! Bạn được hồi 1 HP!");
          addFloatingText("+1 HP", "#ffe640", quiz.node);
        }
      } else {
        newHp -= 1;
        newCombo = 0;
        triggerShake();
        addFloatingText("-1 HP", "#ff3e49", quiz.node);
        notify("Sai rồi, bạn mất 1 HP.");
      }
    } else if (quiz.mode === 'revisit') {
      if (isCorrect) {
        newHp = Math.min(player.maxHp, newHp + 1);
        addFloatingText("+1 HP", "#8aff6d", quiz.node);
        notify("Đúng! Bạn hồi 1 HP.");
      } else {
        newHp -= 1;
        triggerShake();
        addFloatingText("-1 HP", "#ff3e49", quiz.node);
        notify("Sai! Bạn mất 1 HP.");
      }
    }

    updateCombo(newCombo);
    setPlayer(p => ({ ...p, hp: newHp }));
    checkGameOver(newHp);
  };

  const handleBossAnswer = (isCorrect) => {
    let newHp = player.hp;
    let newShieldUsed = player.shieldUsed;
    let newCombo = combo;

    if (!isCorrect) {
      newCombo = 0;
      if (hasItem("shield") && !player.shieldUsed) {
        newShieldUsed = true;
        notify("Ancient Shield đã chặn đòn sai!");
      } else {
        newHp -= 1;
        triggerShake();
        notify("Sai trước boss, bạn mất 1 HP.");
      }
      updateCombo(newCombo);
      setPlayer(p => ({ ...p, hp: newHp, shieldUsed: newShieldUsed }));
      if (checkGameOver(newHp)) {
        setActiveBoss(null);
      }
      return;
    }

    // Correct
    newCombo += 1;
    if (newCombo >= 3) {
      newHp = Math.min(player.maxHp, newHp + 1);
      newCombo = 0;
      notify("🔥 Combo x3! Bạn được hồi 1 HP!");
    }
    
    updateCombo(newCombo);

    const newBossHp = activeBoss.hp - 1;
    if (newBossHp <= 0) {
      // Defeated
      completeNode(activeBoss.node.id);
      const newItems = [...player.items, activeBoss.boss.reward];
      
      if (activeBoss.boss.id === "colosum") {
        unlockGoal();
        notify("COLOSUM gục ngã! Golden Key đã mở đường đến Ô Vàng Kim.");
        setPlayer(p => ({ ...p, items: newItems, hp: newHp, shieldUsed: newShieldUsed }));
      } else {
        notify(`Bạn nhận ${ITEM_NAMES[activeBoss.boss.reward]} và được dịch chuyển về Trạm Giao Điểm.`);
        setPlayer(p => ({ ...p, position: 5, items: newItems, hp: newHp, shieldUsed: newShieldUsed }));
      }
      setActiveBoss(null);
    } else {
      setActiveBoss(prev => ({ ...prev, hp: newBossHp, index: prev.index + 1 }));
      setPlayer(p => ({ ...p, hp: newHp, shieldUsed: newShieldUsed }));
    }
  };

  return {
    player,
    nodesState,
    activeBoss,
    activeQuiz,
    toast,
    showCertificate,
    gameOver,
    combo,
    highStreak,
    floatingTexts,
    screenShake,
    handleNodeClick,
    handleQuizAnswer,
    handleBossAnswer,
    restart,
    setShowCertificate
  };
}
