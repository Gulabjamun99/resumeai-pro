import React, { useState, useEffect } from 'react';
import { Clock, Lightbulb, Sparkles, CheckCircle2, Users, Share2 } from 'lucide-react';

const SCENES = [
  {
    id: 'struggle',
    pill: '1. Struggle',
    badge: '2+ Hours Wasted',
    badgeColor: 'bg-rose-600',
    caption: 'Wandering around struggling with messy formatting and wasted hours...'
  },
  {
    id: 'discovery',
    pill: '2. Discovery',
    badge: 'Friend Tip!',
    badgeColor: 'bg-amber-500',
    caption: 'A friend recommends ResuFrame — "Build yours in just 2 minutes!"'
  },
  {
    id: 'build',
    pill: '3. 2-Min Build',
    badge: '96% ATS Score ✓',
    badgeColor: 'bg-blue-600',
    caption: 'One smart workflow — crisp, ATS-ready CV generated in under 2 minutes!'
  },
  {
    id: 'share',
    pill: '4. Share!',
    badge: 'Happy & Sharing',
    badgeColor: 'bg-emerald-600',
    caption: 'Proudly sharing with friends: "I built my resume in 2 mins on ResuFrame!"'
  }
];

/**
 * Cute 3D-shaded ZooZoo-inspired SVG character with radial body shading,
 * expressive eyes, and configurable pose/mood.
 */
function ZooCharacter({ mood = 'neutral', scale = 1, className = '' }) {
  return (
    <svg
      viewBox="0 0 110 140"
      className={className}
      style={{ transform: `scale(${scale})` }}
      fill="none"
    >
      <defs>
        <radialGradient id="zooBody" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </radialGradient>
        <radialGradient id="zooShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#64748B" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#64748B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="55" cy="132" rx="28" ry="6" fill="url(#zooShadow)" />

      {/* Legs */}
      <path d="M43 102 L40 126" stroke="#CBD5E1" strokeWidth="9" strokeLinecap="round" />
      <path d="M43 102 L40 126" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
      <path d="M67 102 L70 126" stroke="#CBD5E1" strokeWidth="9" strokeLinecap="round" />
      <path d="M67 102 L70 126" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />

      {/* Arms */}
      {mood === 'happy' ? (
        <>
          <path d="M32 76 Q14 52 22 40" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <path d="M32 76 Q14 52 22 40" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M78 76 Q96 52 88 40" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <path d="M78 76 Q96 52 88 40" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
        </>
      ) : mood === 'stressed' ? (
        <>
          <path d="M32 78 Q16 74 20 56" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <path d="M32 78 Q16 74 20 56" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M78 78 Q94 74 90 56" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <path d="M78 78 Q94 74 90 56" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M32 78 Q18 88 26 98" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <path d="M32 78 Q18 88 26 98" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M78 78 Q94 72 90 60" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <path d="M78 78 Q94 72 90 60" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}

      {/* Plump 3D Torso */}
      <ellipse cx="55" cy="86" rx="25" ry="26" fill="url(#zooBody)" stroke="#CBD5E1" strokeWidth="1.5" />

      {/* Big Expressive Round Head */}
      <circle cx="55" cy="40" r="27" fill="url(#zooBody)" stroke="#CBD5E1" strokeWidth="1.5" />

      {/* Eyes */}
      <ellipse cx="45" cy="38" rx="4.2" ry={mood === 'happy' ? '3.2' : '5'} fill="#0F172A" />
      <ellipse cx="65" cy="38" rx="4.2" ry={mood === 'happy' ? '3.2' : '5'} fill="#0F172A" />
      <circle cx="46.5" cy="36.2" r="1.4" fill="#FFFFFF" />
      <circle cx="66.5" cy="36.2" r="1.4" fill="#FFFFFF" />

      {/* Expression */}
      {mood === 'stressed' && (
        <>
          <path d="M39 29 L49 32" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M71 29 L61 32" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M47 51 Q55 46 63 51" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          {/* Sweat drop */}
          <path d="M84 26 Q88 33 84 37 Q80 33 84 26 Z" fill="#38BDF8" />
        </>
      )}
      {mood === 'idea' && (
        <>
          <circle cx="55" cy="50" r="4" fill="#334155" />
          <circle cx="38" cy="45" r="3" fill="#FDA4AF" fillOpacity="0.6" />
          <circle cx="72" cy="45" r="3" fill="#FDA4AF" fillOpacity="0.6" />
        </>
      )}
      {(mood === 'happy' || mood === 'neutral') && (
        <>
          <path d="M45 48 Q55 57 65 48" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <circle cx="37" cy="45" r="3.5" fill="#FDA4AF" fillOpacity="0.65" />
          <circle cx="73" cy="45" r="3.5" fill="#FDA4AF" fillOpacity="0.65" />
        </>
      )}
    </svg>
  );
}

export default function ResuFrameStoryStage() {
  const [sceneIdx, setSceneIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % SCENES.length);
    }, 3600);
    return () => clearInterval(timer);
  }, []);

  const current = SCENES[sceneIdx];

  return (
    <div className="relative bg-white/95 backdrop-blur border border-indigo-200/80 rounded-3xl p-4 sm:p-5 shadow-2xl shadow-indigo-200/40 overflow-hidden">
      <style>{`
        @keyframes zooPace {
          0%, 100% { transform: translateX(-28px) rotate(-3deg); }
          50% { transform: translateX(28px) rotate(3deg); }
        }
        @keyframes zooJump {
          0%, 100% { transform: translateY(0px) scale(1); }
          45% { transform: translateY(-14px) scale(1.03); }
        }
        @keyframes zooFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes zooFill {
          0% { width: 12%; }
          100% { width: 100%; }
        }
      `}</style>

      {/* Top Window Controls + Scene Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="ml-1.5 text-[11px] font-bold text-slate-500">2-Min Story</span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSceneIdx(idx)}
              className={`px-2 py-1 rounded-full text-[10px] font-bold transition cursor-pointer ${
                sceneIdx === idx
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-indigo-50'
              }`}
            >
              {s.pill}
            </button>
          ))}
        </div>
      </div>

      {/* Animated Stage Canvas */}
      <div className="relative bg-gradient-to-br from-slate-50 via-white to-indigo-50/50 border border-slate-200/90 rounded-2xl p-4 sm:p-5 min-h-[258px] flex flex-col justify-between overflow-hidden">
        {/* Top-right floating status badge */}
        <div className={`self-end inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white text-[10.5px] font-bold shadow-md ${current.badgeColor} transition-colors duration-500`}>
          {sceneIdx === 0 && <Clock className="w-3 h-3 animate-spin" />}
          {sceneIdx === 1 && <Lightbulb className="w-3 h-3 animate-pulse" />}
          {sceneIdx === 2 && <Sparkles className="w-3 h-3 animate-pulse" />}
          {sceneIdx === 3 && <Share2 className="w-3 h-3" />}
          <span>{current.badge}</span>
        </div>

        {/* SCENE 1: Struggle */}
        {sceneIdx === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center relative py-2">
            {/* Flying messy CV sheets */}
            <div className="absolute left-5 top-4 w-12 h-15 bg-white border border-rose-200 rounded-md shadow-xs -rotate-12 p-1.5 opacity-85" style={{ animation: 'zooFloat 2s ease-in-out infinite' }}>
              <div className="w-6 h-1 bg-rose-300 rounded mb-1" />
              <div className="w-full h-1 bg-slate-200 rounded mb-1" />
              <div className="w-4/5 h-1 bg-slate-200 rounded" />
              <span className="text-[8px] font-bold text-rose-500 block mt-1">Messy!</span>
            </div>
            <div className="absolute right-6 top-6 w-12 h-15 bg-white border border-amber-200 rounded-md shadow-xs rotate-12 p-1.5 opacity-85" style={{ animation: 'zooFloat 2.4s ease-in-out infinite' }}>
              <div className="w-5 h-1 bg-amber-300 rounded mb-1" />
              <div className="w-full h-1 bg-slate-200 rounded mb-1" />
              <span className="text-[8px] font-bold text-amber-600 block mt-1">2+ hrs</span>
            </div>

            <div style={{ animation: 'zooPace 2.2s ease-in-out infinite' }}>
              <ZooCharacter mood="stressed" className="w-24 h-28" />
            </div>
            <div className="mt-1 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-[10.5px] font-bold text-rose-700">
              &ldquo;Why is formatting a CV taking forever?!&rdquo;
            </div>
          </div>
        )}

        {/* SCENE 2: Friend Recommends ResuFrame */}
        {sceneIdx === 1 && (
          <div className="flex-1 flex items-center justify-center gap-3 sm:gap-5 relative py-2">
            {/* Hero getting lightbulb idea */}
            <div className="relative flex flex-col items-center">
              <div className="mb-1 w-7 h-7 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-600 shadow-xs animate-bounce">
                <Lightbulb className="w-4 h-4" />
              </div>
              <ZooCharacter mood="idea" className="w-22 h-26" />
            </div>

            {/* Speech Bubble from Friend */}
            <div className="flex flex-col items-center">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-[10.5px] font-bold px-3 py-2 rounded-2xl rounded-bl-xs shadow-md max-w-[170px] text-center mb-1">
                &ldquo;Try ResuFrame — ready in 2 mins!&rdquo;
              </div>
              <ZooCharacter mood="happy" scale={0.92} className="w-20 h-24" />
            </div>
          </div>
        )}

        {/* SCENE 3: 2-Minute Fast Build */}
        {sceneIdx === 2 && (
          <div className="flex-1 flex items-center justify-center gap-4 py-2">
            <div style={{ animation: 'zooFloat 2s ease-in-out infinite' }}>
              <ZooCharacter mood="happy" className="w-22 h-26" />
            </div>

            {/* Sleek ResuFrame Builder Card popping out */}
            <div className="w-44 bg-white border border-indigo-200 rounded-xl p-3 shadow-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-indigo-900">ResuFrame</span>
                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">2:00 min</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full" style={{ animation: 'zooFill 1.6s ease-out forwards' }} />
              </div>
              <div className="space-y-1 pt-1">
                <div className="w-24 h-1.5 bg-slate-800 rounded" />
                <div className="w-full h-1 bg-slate-200 rounded" />
                <div className="w-5/6 h-1 bg-slate-200 rounded" />
              </div>
              <div className="flex items-center gap-1 text-[9.5px] font-bold text-emerald-700 pt-0.5">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>96% ATS Ready!</span>
              </div>
            </div>
          </div>
        )}

        {/* SCENE 4: Happy & Sharing with Friends */}
        {sceneIdx === 3 && (
          <div className="flex-1 flex flex-col items-center justify-center py-1 relative">
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10.5px] font-bold px-3 py-1 rounded-full mb-1 shadow-2xs inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-emerald-600" />
              <span>&ldquo;Built my CV in 2 mins on ResuFrame!&rdquo;</span>
            </div>

            <div className="flex items-end justify-center gap-1 sm:gap-2">
              <ZooCharacter mood="neutral" scale={0.78} className="w-16 h-20 opacity-90" />
              <div style={{ animation: 'zooJump 1.1s ease-in-out infinite' }}>
                <ZooCharacter mood="happy" className="w-22 h-26" />
              </div>
              <ZooCharacter mood="happy" scale={0.78} className="w-16 h-20 opacity-90" />
              <ZooCharacter mood="neutral" scale={0.74} className="w-14 h-18 opacity-85 hidden sm:block" />
            </div>
          </div>
        )}

        {/* Story Caption Bar */}
        <div className="mt-2 pt-2 border-t border-slate-200/70 text-center">
          <p className="text-[11px] font-semibold text-slate-700">{current.caption}</p>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 px-1">
        <span>Build Your Career. Frame Your Future.</span>
        <span className="font-bold text-indigo-700">PDF &amp; Word Ready</span>
      </div>
    </div>
  );
}
