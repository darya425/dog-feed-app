import { useState, useCallback } from 'react';
import './App.css';

const MOTIVATIONAL_PHRASES = [
  'Каждый добрый поступок имеет значение',
  'Животные тоже умеют любить безусловно',
  'Один жест — целый мир для питомца',
  'Забота о животных делает нас лучше',
  'Твоя доброта возвращается сторицей',
  'Помоги тому, кто не может попросить',
  'Маленький жест — огромная радость',
  'Животные не предают, помни об этом',
  'Накорми — и сердце станет теплее',
  'Быть добрым — это сила, не слабость',
  'Каждая душа заслуживает заботы',
  'Ты изменил чей-то день к лучшему',
  'Любовь к животным — путь к добру',
  'Пустая миска — это легко исправить',
  'Твоё сердце достаточно велико',
];

interface FloatingPhrase {
  id: number;
  text: string;
  x: number;
  y: number;
  delay: number;
  duration: number;
  rotation: number;
  size: number;
}

function useDogImage(happy: boolean): string {
  return happy ? 'happy' : 'sad';
}

const playMySong = () => {
  const audio = new Audio('/funny-music.mp3');
  audio.play();
};

const reloadPage = () => {
  window.location.reload();
};

function App() {
  const [isFed, setIsFed] = useState(false);
  const [phrases, setPhrases] = useState<FloatingPhrase[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [buttonPulse, setButtonPulse] = useState(false);

  // Audio context for sounds
  const playClickSound = useCallback(() => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {
      console.log('Audio not supported');
    }
  }, []);

  const playHappySound = useCallback(() => {
    try {
      const ctx = new AudioContext();
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
        gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.3);
        osc.start(ctx.currentTime + i * 0.15);
        osc.stop(ctx.currentTime + i * 0.15 + 0.3);
      });
    } catch {
      console.log('Audio not supported');
    }
  }, []);

  const handleFeed = useCallback(() => {
    if (isFed || isAnimating) return;
    playClickSound();
    setButtonPulse(true);
    setIsAnimating(true);

    setTimeout(() => {
      setIsFed(true);
      playHappySound();
      playMySong();
      setButtonPulse(false);

      // Generate floating phrases
      const newPhrases: FloatingPhrase[] = Array.from({ length: 14 }, (_, i) => ({
        id: i,
        text: MOTIVATIONAL_PHRASES[Math.floor(Math.random() * MOTIVATIONAL_PHRASES.length)],
        x: Math.random() * 85 + 5,
        y: Math.random() * 80 + 5,
        delay: Math.random() * 1.5,
        duration: 3 + Math.random() * 3,
        rotation: (Math.random() - 0.5) * 20,
        size: 0.85 + Math.random() * 0.4,
      }));
      setPhrases(newPhrases);
      setIsAnimating(false);
    }, 400);
  }, [isFed, isAnimating, playClickSound, playHappySound]);

  useDogImage(isFed);

  return (
    <div className="background">
      <div className="app">
        {phrases.map(phrase => (
          <div
            key={phrase.id}
            className="floating-phrase"
            style={{
              left: `${phrase.x}%`,
              top: `${phrase.y}%`,
              animationDelay: `${phrase.delay}s`,
              animationDuration: `${phrase.duration}s`,
              transform: `rotate(${phrase.rotation}deg) scale(${phrase.size})`,
            }}
          >
            {phrase.text}
          </div>
        ))}

        <div className={`card ${isFed ? 'card-bg-happy' : 'card-bg-sad'} ${isAnimating ? 'card--animating' : ''}`}>
          <div className="card-content">
            {!isFed ? (
              <>
                <h2 className="card-title">Я ещё не ел сегодня...</h2>
                <p className="card-subtitle">Смотри, моя миска совсем пустая 🥺</p>
                <button
                  className={`feed-button ${buttonPulse ? 'feed-button--pulse' : ''}`}
                  onClick={handleFeed}
                  disabled={isAnimating}
                >
                  <span className="button-icon">🍖</span>
                  <span>Покормить собаку</span>
                </button>
              </>
            ) : (
              <>
                <h2 className="card-title card-title--happy">Спасибо! Ты лучший! 🐾</h2>
                <p className="card-subtitle card-subtitle--happy">Ты сделал меня счастливым! Гав-гав! 🎉</p>
                <div className="happy-badge">
                  <span>✨ Миска полная! ✨</span>
                </div>
              </>
            )}
          </div>
        </div>

        {isFed && (
          <div className="footer-hint">
            <span>Обновите страницу, чтобы покормить снова </span>
            <button className="reload-button" onClick={reloadPage}>
              🔄
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
