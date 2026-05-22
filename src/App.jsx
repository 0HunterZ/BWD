import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Trophy, Volume2, VolumeX } from 'lucide-react';
import { STORY_TEXT } from './data/constants';
import MapScreen from './components/MapScreen';
import { useGameEngine } from './hooks/useGameEngine';

function App() {
  const engine = useGameEngine();
  const [screen, setScreen] = useState('start'); // start, story, map
  
  const audioRef = useRef(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.4;
      if (screen !== 'start' && !isMuted) {
        audioRef.current.play().catch(e => console.log("Audio play blocked by browser"));
      }
    }
  }, [screen, isMuted]);

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      audioRef.current?.play();
    } else {
      setIsMuted(true);
      audioRef.current?.pause();
    }
  };

  return (
    <div className="w-full h-screen bg-[#05070a] text-white overflow-hidden select-none">
      <audio ref={audioRef} src="https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3" loop />
      
      {/* Audio Toggle Button */}
      {screen !== 'start' && (
        <button 
          onClick={toggleMute} 
          className="absolute top-6 left-1/2 -translate-x-1/2 z-50 bg-black border-4 border-white p-2 hover:bg-white/20 transition-none shadow-[4px_4px_0_#000]"
        >
          {isMuted ? <VolumeX className="w-5 h-5 text-gray-400" /> : <Volume2 className="w-5 h-5 text-game-green" />}
        </button>
      )}

      <AnimatePresence mode="wait">
        
        {/* START SCREEN */}
        {screen === 'start' && (
          <motion.div 
            key="start"
            className="absolute inset-0 flex items-center justify-center bg-black"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-[url('/Images/background.png')] bg-cover bg-center opacity-40"></div>
            
            <div className="z-10 pixel-panel max-w-lg w-full text-center p-8">
              <h1 className="text-3xl font-black mb-2 text-game-yellow uppercase leading-relaxed text-shadow-sm">Learning<br/>Adventure</h1>
              <p className="text-[10px] text-gray-300 mb-6 uppercase tracking-widest">Nền Tảng Thiết Kế Web</p>
              
              {engine.highStreak > 0 && (
                <div className="flex items-center justify-center gap-2 mb-8 bg-black/50 p-2 border border-yellow-600/50">
                  <Trophy className="w-4 h-4 text-game-yellow" />
                  <span className="text-[10px] text-game-yellow uppercase tracking-wider">Kỷ lục Combo: {engine.highStreak}</span>
                </div>
              )}
              
              <div className="space-y-4 flex flex-col items-center mt-4">
                <button 
                  onClick={() => setScreen('story')}
                  className="pixel-button w-full text-[12px]"
                >
                  Bắt Đầu
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* STORY SCREEN */}
        {screen === 'story' && (
          <StoryScreen key="story" onComplete={() => setScreen('map')} />
        )}

        {/* MAP SCREEN */}
        {screen === 'map' && (
          <motion.div 
            key="map"
            className="absolute inset-0"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <MapScreen engine={engine} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {engine.toast && (
          <motion.div 
            initial={{ opacity: 0, y: 20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-6 left-1/2 z-[60] pixel-panel p-4 shadow-[4px_4px_0_rgba(0,0,0,1)] max-w-xl text-center text-[10px] uppercase"
          >
            {engine.toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StoryScreen({ onComplete }) {
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      setText(STORY_TEXT.slice(0, i));
      i++;
      if (i > STORY_TEXT.length) {
        clearInterval(timer);
        setDone(true);
      }
    }, 30);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.section 
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex items-center justify-center bg-black"
    >
      <div className="absolute inset-0 bg-[url('/Images/background.png')] bg-cover bg-center opacity-40"></div>
      <div className="relative z-10 pixel-panel p-10 max-w-3xl flex flex-col items-center min-h-[400px]">
        <h2 className="text-game-yellow text-[16px] uppercase font-bold mb-6">Khởi Đầu Hành Trình</h2>
        <p className="text-[#f3ffe9] text-[10px] leading-[2.5] whitespace-pre-wrap min-h-[160px] text-center uppercase">
          {text}
        </p>
        <AnimatePresence>
          {done && (
            <motion.button 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={onComplete}
              className="pixel-button mt-8 text-[10px] animate-pulse-fast"
            >
              Tiến Vào Thế Giới
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

export default App;
