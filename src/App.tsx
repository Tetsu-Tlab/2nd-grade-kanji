
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pencil, BookOpen, ChevronLeft, Trophy, RotateCcw, Home, List, Star, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import questionsBase from './data/questions-base.json';
import './App.css';

type Mode = 'menu' | 'reading' | 'writing' | 'result' | 'list';

interface Question {
  kanji: string;
  sentence: string;
  answer: string;
  displayWord: string;
  isReading: boolean;
}

const App: React.FC = () => {
  const [mode, setMode] = useState<Mode>('menu');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([]);
  const [userInput, setUserInput] = useState('');
  const [showFeedback, setShowFeedback] = useState<'none' | 'correct' | 'incorrect'>('none');
  const [showAnswer, setShowAnswer] = useState(false);

  const startMode = (targetMode: 'reading' | 'writing') => {
    const qs = (questionsBase as any[]).map(q => {
      if (targetMode === 'reading') {
        return {
          kanji: q.kanji,
          sentence: q.reading_sentence,
          answer: q.reading_answer,
          displayWord: q.word,
          isReading: true
        };
      } else {
        return {
          kanji: q.kanji,
          sentence: q.writing_sentence,
          answer: q.writing_answer,
          displayWord: q.word,
          isReading: false
        };
      }
    });

    const shuffled = [...qs].sort(() => Math.random() - 0.5).slice(0, 10);
    setSelectedQuestions(shuffled as any);
    setMode(targetMode);
    setCurrentIndex(0);
    setScore(0);
    setUserInput('');
    setShowFeedback('none');
    setShowAnswer(false);
  };

  const handleCheck = () => {
    const current = selectedQuestions[currentIndex];
    const isCorrect = userInput.trim() === current.answer;

    if (isCorrect) {
      setScore(s => s + 1);
      setShowFeedback('correct');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6c5ce7', '#a29bfe', '#fd79a8', '#00b894']
      });
    } else {
      setShowFeedback('incorrect');
    }
    setShowAnswer(true);
  };

  const nextQuestion = () => {
    if (currentIndex + 1 < selectedQuestions.length) {
      setCurrentIndex(currentIndex + 1);
      setUserInput('');
      setShowFeedback('none');
      setShowAnswer(false);
    } else {
      setMode('result');
    }
  };

  return (
    <div className="scroll-container">
      <div className="container">
        <AnimatePresence mode="wait">
          {mode === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="menu-container"
            >
              <div className="mascot-area">
                <motion.div
                  className="mascot float"
                  animate={{ y: [0, -20, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                >
                  <div className="mascot-face">
                    <div className="eye left"></div>
                    <div className="eye right"></div>
                    <div className="mouth"></div>
                  </div>
                </motion.div>
                <div className="bubble">こんにちは！ いっしょに 漢字を おぼえよう！</div>
              </div>

              <h1 className="title">小2 かんじマスター</h1>
              <p className="subtitle">文部科学省の 160文字を ぜんぶ マスターしよう！</p>

              <div className="mode-cards">
                <button className="mode-card reading" onClick={() => startMode('reading')}>
                  <div className="icon-bg"><BookOpen size={40} /></div>
                  <h2>よみとり 部門</h2>
                  <p>かんじの よみかたを あてよう！</p>
                </button>

                <button className="mode-card writing" onClick={() => startMode('writing')}>
                  <div className="icon-bg"><Pencil size={40} /></div>
                  <h2>かきとり 部門</h2>
                  <p>かんじを かけるかな？</p>
                </button>
              </div>

              <button className="list-btn" onClick={() => setMode('list')}>
                <List size={20} /> かんじ 一覧（いちらん）を みる
              </button>
            </motion.div>
          )}

          {mode === 'list' && (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="list-container"
            >
              <div className="list-header">
                <button className="back-btn" onClick={() => setMode('menu')}>
                  <ChevronLeft /> もどる
                </button>
                <h1>小学校２年生の 漢字 160字</h1>
              </div>
              <div className="kanji-grid">
                {questionsBase.map((q: any, i: number) => (
                  <div key={i} className="kanji-item" title={q.reading_answer}>
                    {q.kanji}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {(mode === 'reading' || mode === 'writing') && selectedQuestions.length > 0 && (
            <motion.div
              key="game"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="game-container"
            >
              <div className="game-header">
                <button className="back-btn" onClick={() => setMode('menu')}>
                  <ChevronLeft /> メニュー
                </button>
                <div className="progress-group">
                  <div className="progress-label">第 {currentIndex + 1} 問 / {selectedQuestions.length}</div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${((currentIndex + 1) / selectedQuestions.length) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="stats-badge">
                  <Star size={16} fill="#f1c40f" color="#f1c40f" /> {score}
                </div>
              </div>

              <div className="question-card">
                <div className="question-hint">
                  {mode === 'reading' ? 'この かんじ、なんて よむ？' : '（ ）に 入る かんじを かこう！'}
                </div>

                <div className="sentence-box">
                  {selectedQuestions[currentIndex].sentence.split('').map((char, i) => (
                    <span
                      key={i}
                      className={char === '（' || char === '）' || char === '　' || char === '(' || char === ')' ? 'blank-char' : ''}
                    >
                      {char}
                    </span>
                  ))}
                </div>

                <div className="input-section">
                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder={mode === 'reading' ? 'ひらがなで かいてね' : 'かんじで かいてね'}
                    disabled={showAnswer}
                    onKeyDown={(e) => e.key === 'Enter' && !showAnswer && handleCheck()}
                    autoFocus
                  />
                  {!showAnswer ? (
                    <button className="check-btn" onClick={handleCheck}>できた！</button>
                  ) : (
                    <button className="next-btn" onClick={nextQuestion}>
                      {currentIndex + 1 === selectedQuestions.length ? '結果を見る' : 'つぎの問題へ'}
                    </button>
                  )}
                </div>

                <AnimatePresence>
                  {showAnswer && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`feedback-box ${showFeedback}`}
                    >
                      <div className="feedback-inner">
                        <div className="result-icon">
                          {showFeedback === 'correct' ? <Star size={48} fill="#ffeb3b" color="#fbc02d" /> : <div className="incorrect-mark">!</div>}
                        </div>
                        <div className="feedback-text">
                          <div className="feedback-title">
                            {showFeedback === 'correct' ? 'ピンポーン！ 正解です！' : 'おしい！ 正解は...'}
                          </div>
                          <div className="correct-answer">
                            <span>{selectedQuestions[currentIndex].answer}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {mode === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="result-container"
            >
              <div className="trophy-wrapper">
                <Trophy size={100} className="trophy-icon float" />
                <motion.div
                  className="stars"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
                >
                  <Star className="s1" size={20} fill="#f1c40f" color="#f1c40f" />
                  <Star className="s2" size={20} fill="#f1c40f" color="#f1c40f" />
                </motion.div>
              </div>

              <h1>よくがんばったね！</h1>
              <div className="final-score">
                <div className="score-num">{score}</div>
                <div className="total-num">/ {selectedQuestions.length}</div>
              </div>

              <div className="praise-box">
                <Heart size={24} fill="#fd79a8" color="#fd79a8" />
                <p>
                  {score === selectedQuestions.length ? 'すべて 正解！ 漢字博士だね！' :
                    score >= 8 ? 'すごい！ あとちょっとで 満点だよ！' :
                      score >= 5 ? 'がんばったね！ もう一度 やってみよう！' :
                        'ひとつずつ 覚えていこうね！'}
                </p>
              </div>

              <div className="result-actions">
                <button className="retry-btn home" onClick={() => setMode('menu')}>
                  <Home size={20} /> メニューへ
                </button>
                <button className="retry-btn active" onClick={() => startMode(mode as any)}>
                  <RotateCcw size={20} /> もういちど
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        :root {
          --bg-grad: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        }

        .scroll-container {
          min-height: 100vh;
          background: var(--bg-grad);
          padding: 2rem 1rem;
        }

        .title {
          font-size: 3.5rem;
          color: var(--primary);
          text-align: center;
          margin: 1rem 0;
          font-weight: 900;
          text-shadow: 2px 2px 0px rgba(255,255,255,0.8);
        }

        .mascot-area {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 2rem;
        }

        .mascot {
          width: 100px;
          height: 100px;
          background: var(--accent);
          border-radius: 40% 40% 50% 50%;
          position: relative;
          box-shadow: 0 10px 0 #d6336c;
        }

        .mascot-face {
          position: absolute;
          top: 30%;
          width: 100%;
          display: flex;
          justify-content: center;
          gap: 20px;
        }

        .eye { width: 10px; height: 10px; background: white; border-radius: 50%; }
        .mouth {
          position: absolute;
          top: 20px;
          width: 20px;
          height: 10px;
          border-bottom: 3px solid white;
          border-radius: 50%;
        }

        .bubble {
          background: white;
          padding: 0.8rem 1.5rem;
          border-radius: 20px;
          margin-top: 1rem;
          position: relative;
          box-shadow: var(--shadow-soft);
          font-weight: 700;
          color: var(--text-main);
        }

        .bubble::after {
          content: '';
          position: absolute;
          top: -10px;
          left: 50%;
          border-left: 10px solid transparent;
          border-right: 10px solid transparent;
          border-bottom: 10px solid white;
          transform: translateX(-50%);
        }

        .mode-cards {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin: 2rem 0;
        }

        .mode-card {
          background: white;
          padding: 2.5rem 1.5rem;
          border-radius: 30px;
          box-shadow: 0 15px 35px rgba(0,0,0,0.1);
          border: 6px solid white;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        .mode-card:hover {
          transform: translateY(-10px) scale(1.02);
          border-color: var(--secondary);
        }

        .list-btn {
          display: block;
          margin: 2rem auto;
          background: rgba(255,255,255,0.5);
          padding: 0.8rem 2rem;
          border-radius: 50px;
          color: var(--text-sub);
          font-weight: 700;
          border: 1px solid #ccc;
        }

        .list-container {
          background: white;
          padding: 2rem;
          border-radius: 30px;
          box-shadow: var(--shadow-soft);
        }

        .kanji-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
          gap: 10px;
          margin-top: 2rem;
        }

        .kanji-item {
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8f9fa;
          border-radius: 12px;
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--primary);
        }

        .game-header {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .progress-group {
          flex: 1;
        }

        .progress-label {
          font-size: 0.9rem;
          color: var(--text-sub);
          margin-bottom: 0.3rem;
          font-weight: 700;
        }

        .stats-badge {
          background: white;
          padding: 0.5rem 1.2rem;
          border-radius: 50px;
          font-weight: 900;
          color: #f39c12;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          box-shadow: var(--shadow-soft);
        }

        .question-card {
          background: white;
          padding: 3rem 2rem;
          border-radius: 40px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.1);
          position: relative;
        }

        .question-hint {
          background: var(--background);
          display: inline-block;
          padding: 0.5rem 1.5rem;
          border-radius: 50px;
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--primary);
          margin-bottom: 2rem;
        }

        .sentence-box {
          font-size: 2.8rem;
          margin-bottom: 3rem;
          line-height: 1.4;
          font-weight: 500;
        }

        .blank-char {
          color: var(--accent);
          font-weight: 900;
          border-bottom: 6px solid var(--accent);
          padding: 0 10px;
          margin: 0 5px;
        }

        input {
          width: 100%;
          max-width: 450px;
          font-size: 2.2rem;
          padding: 1.2rem;
          border-radius: 20px;
          border: 4px solid #eee;
          background: #fafafa;
          transition: all 0.3s ease;
        }

        input:focus {
          border-color: var(--secondary);
          background: white;
        }

        .check-btn, .next-btn {
          margin-top: 1rem;
          padding: 1.2rem 4rem;
          border-radius: 100px;
          font-size: 1.5rem;
          font-weight: 900;
          color: white;
          box-shadow: 0 10px 20px rgba(0,0,0,0.1);
        }

        .check-btn { background: var(--primary); }
        .next-btn { background: var(--success); }

        .feedback-box {
          margin-top: 2rem;
          overflow: hidden;
        }

        .feedback-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          padding: 1.5rem;
          border-radius: 25px;
        }

        .correct .feedback-inner { background: #e8f5e9; border: 3px solid #00b894; }
        .incorrect .feedback-inner { background: #ffebee; border: 3px solid #ff7675; }

        .feedback-title { font-size: 1rem; font-weight: 700; color: #636e72; }
        .correct-answer span { font-size: 2rem; font-weight: 900; color: var(--accent); }

        .result-container {
          background: white;
          padding: 4rem 2rem;
          border-radius: 50px;
          text-align: center;
          box-shadow: 0 30px 60px rgba(0,0,0,0.15);
        }

        .trophy-wrapper {
          position: relative;
          display: inline-block;
          margin-bottom: 2rem;
        }

        .stars {
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
        }
        .s1 { position: absolute; top: -10px; right: -10px; }
        .s2 { position: absolute; bottom: -10px; left: -10px; }

        .final-score {
          display: flex;
          align-items: baseline;
          justify-content: center;
          gap: 0.5rem;
          margin: 1rem 0;
        }

        .score-num { font-size: 6rem; font-weight: 900; color: var(--primary); }
        .total-num { font-size: 2rem; color: var(--text-sub); font-weight: 700; }

        .praise-box {
          background: #fff0f6;
          padding: 1.5rem;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 2.5rem;
        }

        .praise-box p { font-size: 1.2rem; font-weight: 700; color: #d6336c; }

        .retry-btn {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          padding: 1.2rem 2.5rem;
          border-radius: 20px;
          font-weight: 900;
          font-size: 1.1rem;
        }

        .retry-btn.home { background: #f1f2f6; color: var(--text-main); }
        .retry-btn.active { background: var(--primary); color: white; }
      `}</style>
    </div>
  );
};

export default App;
