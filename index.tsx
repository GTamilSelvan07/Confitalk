
import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

// --- Types & Data ---

interface Topic {
  id: string;
  title: string;
  category: 'Everyday' | 'Work' | 'Study' | 'Travel';
  band: string;
  image: string;
  promptZH: string;
  promptEN: string;
}

const TOPICS: Topic[] = [
  {
    id: 't4',
    title: 'A Historical Place',
    category: 'Travel',
    band: 'Band 6.5+',
    image: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    promptEN: 'Describe a historical place you have visited (e.g., The Great Wall). You should say: where it is, what it looks like, what you learned there, and explain why you found it interesting.',
    promptZH: '描述一个你去过的历史古迹（例如长城）。你应该说：它在哪里，看起来怎么样，你在那里学到了什么，并解释为什么你觉得它很有趣。'
  },
  {
    id: 't1',
    title: 'A Memorable Journey',
    category: 'Everyday',
    band: 'Band 5-6',
    image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    promptEN: 'Describe a journey that you remember well. You should say: where you went, how you travelled, why you went there, and explain why this journey was memorable.',
    promptZH: '描述一次你记忆犹新的旅行。你应该说：去了哪里，怎么去的，为什么去，并解释为什么这次旅行令你难忘。'
  },
  {
    id: 't2',
    title: 'An Ideal Job',
    category: 'Work',
    band: 'Band 6-7',
    image: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    promptEN: 'Describe a job you would like to have in the future. You should say: what the job is, what skills it requires, why you want to do it, and explain why you think you would be good at it.',
    promptZH: '描述一份你未来想从事的工作。你应该说：是什么工作，需要什么技能，为什么想做，并解释为什么你觉得自己适合这份工作。'
  }
];

const SUGGESTED_PHRASES = [
  "Breathtaking scenery",
  "Rich cultural heritage",
  "Once-in-a-lifetime experience",
  "Architectural marvel"
];

// --- Icons (SVGs) ---

const IconChevronLeft = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
);
const IconMic = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
);
const IconSparkles = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
);

// --- Shared Components ---

const Button = ({ variant = 'primary', children, onClick, className = '', disabled = false, icon = null }: any) => {
  const baseStyle: any = {
    height: '56px', padding: '0 24px', width: '100%', fontSize: '1rem',
    borderRadius: '16px', border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600,
    opacity: disabled ? 0.6 : 1, transition: 'transform 0.1s'
  };
  
  const styles: any = {
    primary: { background: '#4F46E5', color: 'white', boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)' },
    secondary: { background: 'white', color: '#1E293B' },
    ghost: { background: 'transparent', color: 'rgba(255,255,255,0.8)' }
  };

  return (
    <button 
      className={className}
      onClick={onClick}
      disabled={disabled}
      style={{ ...baseStyle, ...styles[variant] }}
    >
      {icon && <span style={{marginRight: 8}}>{icon}</span>}
      {children}
    </button>
  );
};

// --- Unified Video Session (The Core Experience) ---

const UnifiedVideoSession = ({ topic, onExit }: { topic: Topic, onExit: () => void }) => {
  // Phases: 
  // 1. connect: Intro animation
  // 2. brainstorm: AI asks "What ideas do you have?" -> User speaks
  // 3. learn: AI suggests phrases -> User practices
  // 4. speak: The main 2 min monologue
  // 5. feedback: Results
  // 6. summary: End
  
  const [phase, setPhase] = useState<'connect' | 'brainstorm' | 'learn' | 'speak' | 'feedback' | 'summary'>('connect');
  
  // AI State
  const [aiState, setAiState] = useState<'speaking' | 'listening' | 'idle' | 'processing'>('idle');
  const [coachMessage, setCoachMessage] = useState('');
  
  // Timer for Speak phase
  const [timer, setTimer] = useState(120);
  
  // Simulated Interaction Delays
  useEffect(() => {
    if (phase === 'connect') {
      setCoachMessage("Connecting to AI Coach...");
      setTimeout(() => {
        setPhase('brainstorm');
        setCoachMessage(`Hi! Let's talk about "${topic.title}". What comes to mind? (Speak in Mandarin or English)`);
        setAiState('speaking');
        setTimeout(() => setAiState('idle'), 3000);
      }, 2500);
    }
  }, [phase]);

  // Handlers
  const handleMicClick = () => {
    if (phase === 'brainstorm') {
      simulateListening("That's a great start! Ancient history is fascinating.", 'learn');
    } else if (phase === 'learn') {
      simulateListening("Excellent pronunciation! Now, let's put it all together.", 'speak');
    } else if (phase === 'speak') {
       if (aiState === 'idle') {
         startSpeakingTimer();
       } else {
         stopSpeakingTimer();
       }
    }
  };

  const simulateListening = (response: string, nextPhase: any) => {
    setAiState('listening');
    setCoachMessage("Listening...");
    setTimeout(() => {
      setAiState('processing');
      setTimeout(() => {
        setCoachMessage(response);
        setAiState('speaking');
        setTimeout(() => {
           setPhase(nextPhase);
           setAiState('idle');
           if (nextPhase === 'learn') setCoachMessage("Try using these phrases in your answer. Say them with me.");
           if (nextPhase === 'speak') setCoachMessage("Your turn! Describe the historical place for 2 minutes.");
        }, 3000);
      }, 1500);
    }, 3000); // Simulate user speaking duration
  };

  const timerRef = useRef<any>(null);
  const startSpeakingTimer = () => {
    setAiState('listening'); // User is speaking
    timerRef.current = setInterval(() => {
      setTimer(t => {
        if (t <= 1) {
          stopSpeakingTimer();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const stopSpeakingTimer = () => {
    clearInterval(timerRef.current);
    setAiState('processing');
    setCoachMessage("Analyzing your fluency and vocabulary...");
    setTimeout(() => {
      setPhase('feedback');
      setAiState('speaking');
      setCoachMessage("Well done! Here is your feedback.");
    }, 3000);
  };

  return (
    <div className="app-shell">
      
      {/* 1. Background Layer (Multimodal Visuals) */}
      <div 
        style={{ 
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
          zIndex: 1, overflow: 'hidden'
        }}
      >
        <img 
          src={topic.image} 
          className="animate-cinematic"
          style={{ 
            width: '100%', height: '100%', objectFit: 'cover', 
            opacity: (phase === 'speak' && aiState === 'listening') ? 0.8 : 0.4,
            transition: 'opacity 1s ease'
          }} 
        />
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.8) 100%)' }}></div>
      </div>

      {/* 2. AI Coach Layer */}
      <div style={{ position: 'absolute', top: '12%', left: 0, right: 0, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        
        {/* Avatar */}
        <div 
          className="animate-float"
          style={{ 
            width: '140px', height: '140px', borderRadius: '50%', 
            border: `3px solid ${aiState === 'speaking' ? '#4F46E5' : 'rgba(255,255,255,0.8)'}`,
            boxShadow: aiState === 'speaking' ? '0 0 30px rgba(79, 70, 229, 0.6)' : '0 10px 30px rgba(0,0,0,0.5)',
            overflow: 'hidden', position: 'relative', transition: 'all 0.3s'
          }}
        >
          <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          {aiState === 'listening' && (
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '100%', background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <div className="listening-pulse" style={{ width: 40, height: 40, borderRadius: '50%', background: '#4F46E5' }}></div>
            </div>
          )}
        </div>

        {/* Coach Speech Bubble (Captions) */}
        <div className="glass-panel animate-fade-in" style={{ marginTop: '24px', padding: '16px 24px', maxWidth: '85%', borderRadius: '24px' }}>
          <p style={{ margin: 0, fontSize: '1rem', fontWeight: 500, lineHeight: 1.4, textAlign: 'center' }}>
            {coachMessage}
          </p>
        </div>
      </div>

      {/* 3. AR Overlay Layer (Context Specific) */}
      <div style={{ position: 'absolute', top: '40%', left: 0, width: '100%', zIndex: 5, padding: '24px', pointerEvents: 'none' }}>
        
        {/* Phase: Brainstorm - Show Prompt */}
        {phase === 'brainstorm' && (
           <div className="animate-slide-up" style={{ textAlign: 'center' }}>
             <h3 style={{ fontSize: '1.5rem', fontWeight: 700, textShadow: '0 2px 10px rgba(0,0,0,0.5)', marginBottom: '8px' }}>Brainstorming</h3>
             <div className="glass-card" style={{ display: 'inline-block' }}>
               <p style={{ margin: 0 }}>{topic.promptZH}</p>
             </div>
           </div>
        )}

        {/* Phase: Learn - Floating Phrases */}
        {phase === 'learn' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
            {SUGGESTED_PHRASES.map((phrase, i) => (
              <div 
                key={i} 
                className="glass-card ar-phrase" 
                style={{ animationDelay: `${i * 0.2}s`, transform: 'translateY(20px)', opacity: 0 }}
              >
                <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>✨ {phrase}</span>
              </div>
            ))}
          </div>
        )}

        {/* Phase: Feedback - Scorecard */}
        {phase === 'feedback' && (
          <div className="animate-slide-up glass-panel" style={{ padding: '24px', pointerEvents: 'auto' }}>
             <div className="flex-between" style={{ marginBottom: '20px' }}>
               <div>
                 <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Estimated Band</div>
                 <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#818CF8' }}>6.5</div>
               </div>
               <div style={{ textAlign: 'right' }}>
                 <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Fluency</div>
                 <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#34D399' }}>Good</div>
               </div>
             </div>
             <Button onClick={() => setPhase('summary')}>See Details</Button>
          </div>
        )}
      </div>

      {/* 4. Controls Layer (Bottom) */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', zIndex: 20, padding: '32px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        
        {/* Audio Visualizer (Active when user listening) */}
        {aiState === 'listening' && (
          <div style={{ display: 'flex', gap: '8px', height: '30px', marginBottom: '24px', alignItems: 'center' }}>
            {[1,2,3,4,5].map(i => <div key={i} className="audio-bar" />)}
          </div>
        )}

        {/* Timer during speak phase */}
        {phase === 'speak' && (
           <div style={{ marginBottom: '20px', fontSize: '1.2rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
             {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
           </div>
        )}

        {/* Main Interaction Button */}
        {phase !== 'feedback' && phase !== 'summary' && (
          <div style={{ position: 'relative' }}>
            <button 
              className="btn-mic"
              onClick={handleMicClick}
              disabled={aiState === 'processing' || aiState === 'speaking'}
              style={{ 
                background: aiState === 'listening' ? '#FB7185' : 'white',
                color: aiState === 'listening' ? 'white' : '#4F46E5',
                transform: aiState === 'listening' ? 'scale(1.1)' : 'scale(1)',
                opacity: (aiState === 'speaking' || aiState === 'processing') ? 0.5 : 1
              }}
            >
              {aiState === 'listening' ? (
                <div style={{ width: 24, height: 24, background: 'currentColor', borderRadius: 4 }} /> 
              ) : (
                <IconMic />
              )}
            </button>
            {/* Hint text */}
            <div style={{ position: 'absolute', top: '110%', left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: '0.85rem', opacity: 0.8 }}>
              {aiState === 'listening' ? 'Tap to stop' : aiState === 'speaking' ? 'Coach speaking...' : 'Tap to speak'}
            </div>
          </div>
        )}

        {/* Summary Actions */}
        {phase === 'summary' && (
           <div className="glass-panel animate-slide-up" style={{ width: '100%', padding: '24px' }}>
              <h3 className="text-center" style={{ marginBottom: '16px' }}>Session Complete!</h3>
              <div style={{ display: 'flex', gap: '12px' }}>
                <Button onClick={() => setPhase('connect')} variant="secondary">Retry</Button>
                <Button onClick={onExit}>Done</Button>
              </div>
           </div>
        )}

        {/* Self View PIP (Always visible except summary) */}
        {phase !== 'summary' && (
           <div style={{ position: 'absolute', bottom: '32px', right: '24px', width: '80px', height: '110px', background: '#334155', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.3)', overflow: 'hidden', boxShadow: '0 4px 10px rgba(0,0,0,0.3)' }}>
              <div style={{ width: '100%', height: '100%', background: '#1E293B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}>You</div>
           </div>
        )}
      </div>

    </div>
  );
};

// --- Landing & Gallery (Dark Mode for Consistency) ---

const LandingScreen = ({ onStart }: { onStart: () => void }) => (
  <div className="flex-col animate-fade-in" style={{ height: '100%', background: '#0F172A', color: 'white' }}>
    <div className="flex-between" style={{ padding: '24px' }}>
      <span className="font-bold" style={{ fontSize: '1.25rem', color: '#818CF8' }}>ConfiTalk AI</span>
      <span style={{ fontSize: '0.9rem', opacity: 0.7 }}>Beta</span>
    </div>
    <div className="flex-col flex-center" style={{ flex: 1, padding: '32px', textAlign: 'center' }}>
      <div className="animate-float" style={{ width: 120, height: 120, borderRadius: '50%', background: 'linear-gradient(135deg, #4F46E5 0%, #FB7185 100%)', marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(79, 70, 229, 0.4)' }}>
        <IconMic />
      </div>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '16px', background: 'linear-gradient(to right, #fff, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        Speak with Confidence.
      </h1>
      <p style={{ opacity: 0.7, marginBottom: '40px', fontSize: '1.1rem' }}>
        The first completely voice-driven IELTS coach. No typing, just talking.
      </p>
      <Button onClick={onStart}>Start AI Session</Button>
    </div>
  </div>
);

const GalleryScreen = ({ onSelectTopic }: { onSelectTopic: (t: Topic) => void }) => (
  <div className="flex-col animate-fade-in" style={{ minHeight: '100vh', background: '#0F172A', padding: '24px', color: 'white' }}>
    <h2 style={{ fontSize: '2rem', marginBottom: '24px' }}>Choose Topic</h2>
    <div style={{ display: 'grid', gap: '20px' }}>
      {TOPICS.map(topic => (
        <div 
          key={topic.id} 
          onClick={() => onSelectTopic(topic)}
          className="card" 
          style={{ 
            height: '200px', background: `url(${topic.image}) center/cover`, 
            position: 'relative', border: 'none', cursor: 'pointer' 
          }}
        >
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }} />
          <div style={{ position: 'absolute', bottom: 20, left: 20 }}>
            <div style={{ fontSize: '0.8rem', color: '#818CF8', fontWeight: 600, textTransform: 'uppercase' }}>{topic.category}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{topic.title}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// --- App Orchestrator ---

const App = () => {
  const [view, setView] = useState<'landing' | 'gallery' | 'session'>('landing');
  const [topic, setTopic] = useState<Topic | null>(null);

  return (
    <div className="app-shell">
      {view === 'landing' && <LandingScreen onStart={() => setView('gallery')} />}
      {view === 'gallery' && <GalleryScreen onSelectTopic={(t) => { setTopic(t); setView('session'); }} />}
      {view === 'session' && topic && <UnifiedVideoSession topic={topic} onExit={() => setView('gallery')} />}
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
