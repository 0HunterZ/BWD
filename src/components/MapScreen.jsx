import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShieldAlert, KeyRound, Sword, Castle, Crown, Star, MapPin, Skull, Flame } from 'lucide-react';
import { mapNodes, mapEdges } from '../data/mapData';
import { ITEM_NAMES } from '../data/constants';

function MapScreen({ engine }) {
  const { 
    player, nodesState, activeBoss, activeQuiz, gameOver, showCertificate, 
    combo, floatingTexts, screenShake,
    handleNodeClick, handleQuizAnswer, handleBossAnswer, restart, setShowCertificate 
  } = engine;
  
  const [hoveredNode, setHoveredNode] = useState(null);

  const currentPlayerNode = mapNodes.find(n => n.id === player.position) || mapNodes[0];
  const progressPercent = (nodesState.completed.length / 30) * 100;

  return (
    <div className={`relative w-full h-full bg-[#090d10] flex items-center justify-center overflow-hidden transition-all duration-75 ${screenShake ? 'animate-screen-shake vignette-red' : ''}`}>
      
      {/* Progress Bar (Top Edge) */}
      <div className="absolute top-0 left-0 w-full h-2 bg-black/50 z-50">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          className="h-full bg-gradient-to-r from-game-green-soft to-game-green shadow-[0_0_10px_#8aff6d]"
        />
      </div>

      {/* Merged HUD: Character Card */}
      <div className="absolute top-6 left-6 z-40 pointer-events-none">
        <div className="relative glass-panel overflow-hidden border-2 border-[#5c5c5c] rounded-lg shadow-[0_15px_35px_rgba(0,0,0,0.6)] pointer-events-auto flex w-[320px]">
          {/* Avatar Background */}
          <div className="absolute inset-0 z-0 opacity-10 pointer-events-none overflow-hidden flex items-center justify-end pr-4">
            <img src="/Images/models1.jpg" alt="Player Model Background" className="w-40 h-40 object-cover rounded-full grayscale blur-[1px]" />
          </div>
          
          <div className="relative z-10 w-full p-4">
            {/* Header: Name & Combo */}
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/20">
              <span className="text-white font-bold tracking-wider text-sm">Hiệp Sĩ Code</span>
              <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded">
                <Flame className={`w-4 h-4 ${combo >= 3 ? 'text-game-blue' : combo > 0 ? 'text-orange-500' : 'text-gray-500'}`} />
                <span className={`text-xs font-bold ${combo >= 3 ? 'text-game-blue' : combo > 0 ? 'text-orange-500' : 'text-gray-500'}`}>
                  x{combo}
                </span>
              </div>
            </div>

            {/* HP & Shield */}
            <div className="flex items-center gap-3 mb-4">
              <div className="relative flex gap-1 p-1 bg-black/30 rounded border border-white/10">
                {/* Shield Aura if active */}
                {player.items.includes('shield') && !player.shieldUsed && (
                  <div className="absolute inset-0 border-2 border-yellow-400 rounded shadow-[0_0_10px_rgba(250,204,21,0.5)] pointer-events-none"></div>
                )}
                {Array.from({ length: player.maxHp }).map((_, i) => (
                  <Heart key={i} className={`w-5 h-5 ${i < player.hp ? 'fill-game-red text-game-red drop-shadow-[0_0_6px_rgba(255,62,73,0.8)]' : 'text-[#39414d]'}`} />
                ))}
              </div>
              {player.items.includes('shield') && !player.shieldUsed && (
                <ShieldAlert className="w-5 h-5 text-yellow-400 drop-shadow-[0_0_5px_yellow]" title="Lớp Giáp (1 Lần)" />
              )}
            </div>

            {/* Inventory */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-gray-400 uppercase tracking-widest">Túi Đồ:</span>
              <div className="flex gap-2 min-h-[24px]">
                {player.items.length === 0 && <span className="text-xs text-white/30 italic">Trống</span>}
                {player.items.includes('sword') && <Sword className="w-5 h-5 text-gray-300 drop-shadow-md" title={ITEM_NAMES.sword} />}
                {player.items.includes('key') && <KeyRound className="w-5 h-5 text-game-yellow drop-shadow-md" title={ITEM_NAMES.key} />}
              </div>
            </div>
          </div>
        </div>
      </div>

      <button onClick={restart} className="absolute top-6 right-6 z-40 border-2 border-game-yellow text-game-yellow px-4 py-2 bg-black/50 hover:bg-game-yellow/20 transition-colors uppercase text-sm font-bold tracking-widest backdrop-blur-md">Restart</button>

      {/* Map Board */}
      <div className="relative w-[min(100vw,150vh)] aspect-[3/2] max-h-screen shadow-[0_0_0_2px_rgba(255,255,255,0.12),0_18px_60px_rgba(0,0,0,0.62)] overflow-hidden">
        <img src="/Images/background.png" alt="Map Background" className="w-full h-full object-cover block" />
        <div className="absolute inset-0 bg-black/30"></div>

        {/* SVG Paths Overlay */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          {mapEdges.map(([a, b], idx) => {
            const nodeA = mapNodes.find(n => n.id === a);
            const nodeB = mapNodes.find(n => n.id === b);
            const isUnlocked = nodesState.unlocked.includes(a) && nodesState.unlocked.includes(b);
            return (
              <line 
                key={idx}
                x1={`${nodeA.x}%`} y1={`${nodeA.y}%`}
                x2={`${nodeB.x}%`} y2={`${nodeB.y}%`}
                stroke={isUnlocked ? '#8aff6d' : '#3f2a1d'}
                strokeWidth={isUnlocked ? "5" : "4"}
                strokeLinecap="round"
                strokeDasharray={isUnlocked ? "none" : "8 8"}
                className={isUnlocked ? 'path-line opacity-80' : 'opacity-40'}
                filter={isUnlocked ? "url(#glow)" : ""}
              />
            );
          })}
        </svg>

        {/* Floating Texts */}
        {floatingTexts.map(ft => (
          <div 
            key={ft.id} 
            className="absolute z-50 pointer-events-none animate-fade-up font-bold text-xl drop-shadow-[0_2px_2px_rgba(0,0,0,1)]"
            style={{ left: `${ft.x}%`, top: `${ft.y}%`, color: ft.color, transform: 'translate(-50%, -50%)' }}
          >
            {ft.text}
          </div>
        ))}

        {/* Player Avatar */}
        <motion.div
          initial={false}
          animate={{ left: `${currentPlayerNode.x}%`, top: `${currentPlayerNode.y}%` }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="absolute z-30 -translate-x-1/2 -translate-y-[80%] pointer-events-none drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)]"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
            className="relative"
          >
            <div className="w-12 h-12 bg-game-blue rounded-full border-2 border-white flex items-center justify-center overflow-hidden shadow-[0_0_15px_rgba(71,167,255,0.8)]">
              <img src="/Images/models1.jpg" alt="Player Model" className="w-full h-full object-cover" />
            </div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-2 bg-black/50 rounded-full blur-[2px]"></div>
          </motion.div>
        </motion.div>

        {/* Custom Tooltip */}
        <AnimatePresence>
          {hoveredNode && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute z-50 pointer-events-none bg-[#0a0a0e] border border-game-green px-4 py-3 rounded shadow-[0_0_15px_rgba(25,255,49,0.2)] flex flex-col items-center min-w-[150px]"
              style={{ left: `${hoveredNode.x}%`, top: `calc(${hoveredNode.y}% - 70px)`, transform: 'translateX(-50%)' }}
            >
              <div className="text-white font-bold text-sm mb-1">{hoveredNode.label || `Trạm ${hoveredNode.id}`}</div>
              <div className="text-xs text-gray-400">{hoveredNode.topic || 'An toàn'}</div>
              {hoveredNode.level && (
                <div className="flex mt-1">
                  {Array.from({length: hoveredNode.level}).map((_, i) => (
                    <Star key={i} className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                  ))}
                </div>
              )}
              {/* Tooltip Arrow */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-game-green"></div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Map Nodes */}
        <div className="absolute inset-0 z-20">
          {mapNodes.map(node => {
            const isUnlocked = nodesState.unlocked.includes(node.id);
            const isCompleted = nodesState.completed.includes(node.id);
            const isCurrent = player.position === node.id;
            const isAdjacent = mapEdges.some(([u, v]) => 
              (u === player.position && v === node.id) || (v === player.position && u === node.id)
            );
            const isAvailable = isUnlocked && isAdjacent && !isCurrent;

            let NodeIcon = MapPin;
            let auraClass = "";
            let extraClasses = "";
            if (node.type === 'miniboss') { 
              NodeIcon = Castle; 
              auraClass = "miniboss-aura";
              extraClasses = "animate-boss-idle";
            }
            if (node.type === 'boss') { 
              NodeIcon = Crown; 
              auraClass = "boss-aura";
              extraClasses = "animate-boss-idle";
            }
            if (node.type === 'goal') { NodeIcon = Star; }

            return (
              <div
                key={node.id}
                className={`absolute flex items-center justify-center -translate-x-1/2 -translate-y-1/2 
                  ${auraClass} ${!isCompleted && extraClasses}
                `}
                style={{ 
                  left: `${node.x}%`, 
                  top: `${node.y}%`,
                  width: 'clamp(32px, 4vw, 56px)',
                  height: 'clamp(32px, 4vw, 56px)'
                }}
                onMouseEnter={() => setHoveredNode(node)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                {(node.type === 'boss' || node.type === 'miniboss') && !isCompleted && isUnlocked && (
                  <motion.div 
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="absolute -top-8 text-game-red drop-shadow-[0_0_5px_red] z-10"
                  >
                    <Skull className="w-6 h-6 fill-black" />
                  </motion.div>
                )}

                <motion.button
                  onClick={() => { setHoveredNode(null); handleNodeClick(node.id); }}
                  className={`relative w-full h-full rounded-full border-2 flex items-center justify-center z-20
                    ${isUnlocked ? 'border-[#dff2ff] cursor-pointer' : 'border-gray-600 cursor-not-allowed opacity-50 grayscale'}
                    ${isAvailable ? 'ring-4 ring-game-green/50 ring-offset-2 ring-offset-black animate-pulse-fast' : ''}
                  `}
                  style={{ background: `radial-gradient(circle at 30% 26%, var(--tw-gradient-from) 0%, var(--tw-gradient-to) 100%)` }}
                  whileHover={isUnlocked ? { scale: 1.15 } : {}}
                >
                  <div className={`absolute inset-0 rounded-full
                    ${node.type === 'miniboss' ? 'bg-gradient-to-br from-[#ffc6ff] to-[#793092]' : ''}
                    ${node.type === 'boss' ? 'bg-gradient-to-br from-[#ffabff] to-[#57236e]' : ''}
                    ${node.type === 'goal' ? 'bg-gradient-to-br from-[#fff7a6] to-[#bc7600]' : ''}
                    ${node.type === 'normal' || !node.type ? 'bg-gradient-to-br from-[#7ecaff] to-[#145997]' : ''}
                  `} style={{ zIndex: -1 }}></div>

                  {isCompleted ? (
                    <span className="text-black font-black text-lg drop-shadow-md">✓</span>
                  ) : (
                    <NodeIcon className="w-1/2 h-1/2 text-white drop-shadow-md" />
                  )}
                </motion.button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Pokemon Style Boss Battle Overlay */}
      <AnimatePresence>
        {activeBoss && (
          <PokemonBossBattle 
            activeBoss={activeBoss} 
            player={player} 
            handleBossAnswer={handleBossAnswer} 
          />
        )}
      </AnimatePresence>

      {/* Normal Modals */}
      <AnimatePresence>
        {activeQuiz && (
          <Modal title={activeQuiz.title} kicker={activeQuiz.kicker}>
            <p className="text-lg mb-6 leading-relaxed text-black">{activeQuiz.question.prompt}</p>
            <div className="grid gap-3">
              {activeQuiz.question.options.map((opt, idx) => (
                <button 
                  key={idx}
                  onClick={() => handleQuizAnswer(idx === activeQuiz.question.answer)}
                  className="w-full text-left p-4 border-2 border-gray-400 bg-white hover:bg-gray-100 hover:border-game-green transition-colors text-black font-semibold shadow-sm"
                >
                  <span className="text-game-red mr-2">▶</span> {opt}
                </button>
              ))}
            </div>
          </Modal>
        )}

        {gameOver && (
          <Modal title="Bạn đã hết HP" kicker="Game Over">
            <p className="text-lg mb-6 text-center text-black">Hành trình tạm dừng, nhưng tri thức vẫn còn đó. Hãy thử lại và chọn đáp án cẩn thận hơn.</p>
            <div className="flex justify-center">
              <button onClick={restart} className="pixel-button">Restart</button>
            </div>
          </Modal>
        )}

        {showCertificate && (
          <Modal title="Chúc mừng!" kicker="Victory">
            <div className="relative w-full h-80 bg-no-repeat bg-center shadow-[0_0_50px_rgba(255,230,64,0.8)] flex flex-col items-center justify-center" 
                 style={{ backgroundImage: "url('/Images/scrolls.jpg')", backgroundSize: '100% 100%' }}>
              
              <div className="relative mb-4 mt-6">
                <div className="absolute inset-0 bg-yellow-400 blur-xl opacity-30 rounded-full animate-pulse"></div>
                <img src="/Images/models1.jpg" alt="Hero Model" 
                     className="relative w-32 h-32 object-cover rounded-full border-4 border-yellow-600 shadow-2xl z-10" />
              </div>

              <div className="relative z-10 p-6 text-center text-amber-900 max-w-[80%]">
                <h3 className="text-[16px] font-extrabold mb-3 uppercase tracking-tighter" style={{ fontFamily: "'Press Start 2P', cursive" }}>Bằng Chứng Nhận</h3>
                <p className="text-[10px] leading-relaxed mb-4 font-bold italic">Hoàn thành xuất sắc khóa học Thiết Kế Web</p>
                <strong className="block text-[14px] text-blue-900 mb-2 uppercase">Learning Adventure Graduate</strong>
                <p className="text-[8px] text-amber-800/80 font-bold">HTML • CSS • JS • BOOTSTRAP</p>
              </div>
            </div>
            <div className="flex justify-center gap-4 mt-6">
              <button onClick={() => setShowCertificate(false)} className="pixel-button border-gray-400 text-gray-300">Đóng</button>
              <button onClick={restart} className="pixel-button">Chơi lại</button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

// Sub-component for Pokemon Style Boss Battle
function PokemonBossBattle({ activeBoss, player, handleBossAnswer }) {
  const [hit, setHit] = useState(false);
  const [playerAnim, setPlayerAnim] = useState('idle');
  const [isAnimating, setIsAnimating] = useState(false);

  const totalHp = activeBoss.questions.length;
  const hpPercentage = (activeBoss.hp / totalHp) * 100;

  const onAttack = (isCorrect) => {
    if (isAnimating) return;
    setIsAnimating(true);

    if (isCorrect) {
      // Player attacks Boss
      setPlayerAnim('attack');
      setTimeout(() => {
        setHit(true);
        setTimeout(() => {
          setHit(false);
          setPlayerAnim('idle');
          handleBossAnswer(true);
          setIsAnimating(false);
        }, 500);
      }, 200);
    } else {
      // Boss attacks Player
      setHit(true); // boss flash/dash
      setTimeout(() => {
        setHit(false);
        setPlayerAnim('hit');
        setTimeout(() => {
          setPlayerAnim('idle');
          handleBossAnswer(false);
          setIsAnimating(false);
        }, 500);
      }, 200);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col bg-[#1a1a2e] font-mono text-white"
      style={{ backgroundImage: 'linear-gradient(to bottom, #1a1a2e, #4a00e0)' }}
    >
      <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] pointer-events-none"></div>

      <div className="flex-1 relative p-8">
        
        {/* Boss Side (Top Right) */}
        <div className="absolute top-12 right-12 flex flex-col items-end gap-4 w-80">
          <div className="pokemon-dialog w-full p-4 transform translate-y-8 z-10 shadow-xl">
            <h3 className="text-xl font-bold uppercase mb-2 text-black">{activeBoss.boss.name}</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-yellow-600">HP</span>
              <div className="flex-1 h-3 bg-gray-300 rounded-full border-2 border-black overflow-hidden relative">
                <motion.div 
                  initial={{ width: '100%' }}
                  animate={{ width: `${hpPercentage}%` }}
                  className={`h-full ${hpPercentage > 50 ? 'bg-green-500' : hpPercentage > 20 ? 'bg-yellow-500' : 'bg-red-500'}`}
                ></motion.div>
              </div>
            </div>
          </div>
          <motion.div 
            animate={hit && isAnimating && playerAnim === 'hit' ? { x: [-10, -30, 0], y: [10, 30, 0] } : {}}
            transition={{ duration: 0.2 }}
            className={`relative ${hit && playerAnim === 'attack' ? 'hit-animation' : 'animate-boss-idle'}`}
          >
            <div className="w-48 h-48 bg-gradient-to-tr from-purple-800 to-red-600 rounded-full shadow-[0_0_50px_rgba(255,0,0,0.6)] flex items-center justify-center border-8 border-black">
              {activeBoss.boss.id === 'colosum' ? (
                <Crown className="w-24 h-24 text-yellow-400" />
              ) : (
                <Castle className="w-24 h-24 text-white" />
              )}
            </div>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-32 h-6 bg-black/60 rounded-[100%]"></div>
          </motion.div>
        </div>

        {/* Player Side (Bottom Left) */}
        <div className="absolute bottom-12 left-12 flex flex-col items-start gap-4">
          
          {/* Player HP Box (Pokemon Style) */}
          <div className="pokemon-dialog p-4 transform -translate-y-8 z-10 shadow-xl min-w-[280px]">
            <h3 className="text-lg font-bold uppercase mb-2 text-black">Hiệp Sĩ Code</h3>
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                {Array.from({ length: player.maxHp }).map((_, i) => (
                  <Heart key={i} className={`w-5 h-5 ${i < player.hp ? 'fill-game-red text-game-red drop-shadow-[0_0_6px_rgba(255,62,73,0.8)]' : 'text-gray-400'}`} />
                ))}
              </div>
              {player.items.includes('shield') && !player.shieldUsed && (
                <ShieldAlert className="w-6 h-6 text-yellow-500 drop-shadow-[0_0_8px_yellow]" title="Lớp Giáp (1 Lần)" />
              )}
            </div>
          </div>

          {/* Player Sprite */}
          <motion.div 
            animate={
              playerAnim === 'attack' ? { x: [0, 40, 0], y: [0, -40, 0] } :
              playerAnim === 'hit' ? { x: [-10, 10, -10, 10, 0], filter: ['brightness(1)', 'brightness(2) contrast(2)', 'brightness(1)'] } :
              { y: [0, -5, 0] }
            }
            transition={
              playerAnim === 'attack' ? { duration: 0.3 } :
              playerAnim === 'hit' ? { duration: 0.4 } :
              { duration: 2, repeat: Infinity }
            }
            className={`relative ${playerAnim === 'hit' ? 'drop-shadow-[0_0_20px_red]' : ''}`}
          >
            <div className="w-32 h-32 bg-game-blue rounded-full shadow-[0_0_30px_rgba(71,167,255,0.6)] flex items-center justify-center border-4 border-white">
              <Sword className="w-16 h-16 text-white rotate-45" />
            </div>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-24 h-4 bg-black/60 rounded-[100%]"></div>
          </motion.div>
        </div>
      </div>

      <div className="h-64 p-6 bg-gradient-to-t from-black to-transparent">
        <div className="pokemon-dialog w-full h-full flex p-0 overflow-hidden relative">
          {isAnimating && <div className="absolute inset-0 z-20 cursor-not-allowed"></div>}
          <div className="flex-[3] p-6 border-r-4 border-gray-400 flex flex-col justify-center">
            <p className="text-2xl leading-relaxed text-black">
              <span className="font-bold text-red-600">Lượt {activeBoss.index + 1}: </span> 
              {activeBoss.questions[activeBoss.index].prompt}
            </p>
          </div>
          <div className="flex-[2] grid grid-cols-1 md:grid-cols-2 gap-2 p-4 bg-white">
            {activeBoss.questions[activeBoss.index].options.map((opt, idx) => (
              <button 
                key={idx}
                disabled={isAnimating}
                onClick={() => onAttack(idx === activeBoss.questions[activeBoss.index].answer)}
                className="w-full h-full text-left p-4 border-4 border-transparent hover:border-red-500 rounded-lg hover:bg-gray-100 transition-colors text-black font-bold flex items-center disabled:opacity-50"
              >
                <span className="mr-2 text-red-500">▶</span> {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Modal({ title, kicker, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="w-[min(720px,100%)] max-h-[90vh] overflow-auto p-10 pokemon-dialog"
      >
        <div className="mb-8 border-b-4 border-gray-400 pb-4 relative z-10">
          {kicker && <p className="text-gray-500 uppercase text-[10px] tracking-widest mb-2">{kicker}</p>}
          <h2 className="text-black text-[18px] uppercase m-0">{title}</h2>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

function Confetti() {
  const pieces = Array.from({ length: 50 });
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {pieces.map((_, i) => {
        const left = Math.random() * 100;
        const animDuration = 2 + Math.random() * 3;
        const delay = Math.random() * 2;
        const colors = ['#ff3e49', '#19ff31', '#47a7ff', '#ffe640', '#ff00ff'];
        const bg = colors[Math.floor(Math.random() * colors.length)];
        return (
          <motion.div
            key={i}
            initial={{ top: '-10%', left: `${left}%`, rotate: 0 }}
            animate={{ top: '110%', rotate: 360, left: `${left + (Math.random() * 10 - 5)}%` }}
            transition={{ duration: animDuration, delay, repeat: Infinity, ease: 'linear' }}
            className="absolute w-3 h-3 border border-black shadow-sm"
            style={{ backgroundColor: bg }}
          />
        );
      })}
    </div>
  );
}

export default MapScreen;
