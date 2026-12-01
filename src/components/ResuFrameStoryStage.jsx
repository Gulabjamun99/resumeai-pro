import React, { useState, useEffect } from 'react';
import { Clock, Lightbulb, Sparkles, CheckCircle2, Users, Share2 } from 'lucide-react';

const SCENES = [
  {
    id: 'struggle',
    pill: '1. Struggle',
    durationMs: 11000,
    badge: '3+ Hours Wasted',
    badgeColor: 'bg-rose-600'
  },
  {
    id: 'bike',
    pill: '2. Friend on Bike',
    durationMs: 10000,
    badge: 'Help Arrives!',
    badgeColor: 'bg-amber-500'
  },
  {
    id: 'build',
    pill: '3. 2-Min Build',
    durationMs: 8000,
    badge: '96% ATS Score ✓',
    badgeColor: 'bg-blue-600'
  },
  {
    id: 'share',
    pill: '4. Share!',
    durationMs: 9000,
    badge: 'Spreading the Word',
    badgeColor: 'bg-emerald-600'
  }
];

function ZooCharacter({ mood = 'neutral', scale = 1, className = '' }) {
  return (
    <svg
      viewBox="0 0 110 140"
      className={className}
      style={{ transform: `scale(${scale})` }}
      fill="none"
    >
      <defs>
        <radialGradient id="zooBodyGrad" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </radialGradient>
        <radialGradient id="zooGroundShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#64748B" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#64748B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="55" cy="132" rx="28" ry="6" fill="url(#zooGroundShadow)" />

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
          <path d="M32 78 Q16 70 22 50" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <path d="M32 78 Q16 70 22 50" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M78 78 Q94 70 88 50" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <path d="M78 78 Q94 70 88 50" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M32 78 Q18 88 26 98" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <path d="M32 78 Q18 88 26 98" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M78 78 Q94 72 90 60" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <path d="M78 78 Q94 72 90 60" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}

      {/* Body & Head */}
      <ellipse cx="55" cy="86" rx="25" ry="26" fill="url(#zooBodyGrad)" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="55" cy="40" r="27" fill="url(#zooBodyGrad)" stroke="#CBD5E1" strokeWidth="1.5" />

      {/* Eyes */}
      <ellipse cx="45" cy="38" rx="4.2" ry={mood === 'happy' ? '3.2' : '5'} fill="#0F172A" />
      <ellipse cx="65" cy="38" rx="4.2" ry={mood === 'happy' ? '3.2' : '5'} fill="#0F172A" />
      <circle cx="46.5" cy="36.2" r="1.4" fill="#FFFFFF" />
      <circle cx="66.5" cy="36.2" r="1.4" fill="#FFFFFF" />

      {/* Mood Details */}
      {mood === 'stressed' && (
        <>
          <path d="M39 29 L49 32" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M71 29 L61 32" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M47 51 Q55 46 63 51" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" fill="none" />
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

/** Cute Stylized Scooter/Bike SVG for parked state */
function MiniBikeSvg({ className = '' }) {
  return (
    <svg viewBox="0 0 120 70" className={className} fill="none">
      {/* Wheels */}
      <circle cx="26" cy="52" r="13" fill="#1E293B" />
      <circle cx="26" cy="52" r="6" fill="#CBD5E1" />
      <circle cx="92" cy="52" r="13" fill="#1E293B" />
      <circle cx="92" cy="52" r="6" fill="#CBD5E1" />
      {/* Frame */}
      <path d="M26 52 L48 34 L76 34 L92 52" stroke="#4F46E5" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M72 20 L84 20 L92 52" stroke="#6366F1" strokeWidth="5" strokeLinecap="round" />
      {/* Seat */}
      <rect x="38" y="27" width="22" height="7" rx="3.5" fill="#0F172A" />
      {/* Headlight */}
      <circle cx="88" cy="26" r="4.5" fill="#FDE047" />
    </svg>
  );
}

/** ZooZoo Character actually SEATED on the bike gripping the handlebars */
function ZooRiderOnBike({ className = '' }) {
  return (
    <svg viewBox="0 0 150 135" className={className} fill="none">
      <defs>
        <radialGradient id="riderBodyGrad" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </radialGradient>
      </defs>

      {/* Speed / Motion lines behind bike */}
      <path d="M6 94 H22" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.6" />
      <path d="M2 104 H16" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.45" />

      {/* Ground shadow */}
      <ellipse cx="78" cy="126" rx="46" ry="6" fill="#64748B" fillOpacity="0.2" />

      {/* Back & Front Wheels */}
      <g>
        <circle cx="42" cy="108" r="15" fill="#1E293B" />
        <circle cx="42" cy="108" r="7" fill="#CBD5E1" />
        <line x1="42" y1="95" x2="42" y2="121" stroke="#64748B" strokeWidth="2" />
        <line x1="29" y1="108" x2="55" y2="108" stroke="#64748B" strokeWidth="2" />
      </g>
      <g>
        <circle cx="114" cy="108" r="15" fill="#1E293B" />
        <circle cx="114" cy="108" r="7" fill="#CBD5E1" />
        <line x1="114" y1="95" x2="114" y2="121" stroke="#64748B" strokeWidth="2" />
        <line x1="101" y1="108" x2="127" y2="108" stroke="#64748B" strokeWidth="2" />
      </g>

      {/* Bike Frame & Handlebar */}
      <path d="M42 108 L64 86 L95 86 L114 108" stroke="#4F46E5" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M90 66 L104 66 L114 108" stroke="#6366F1" strokeWidth="5.5" strokeLinecap="round" />
      {/* Headlight */}
      <circle cx="110" cy="74" r="4.5" fill="#FDE047" />
      {/* Seat */}
      <rect x="52" y="79" width="24" height="7" rx="3.5" fill="#0F172A" />

      {/* Seated Leg on Pedal */}
      <path d="M62 78 Q72 88 74 104" stroke="#CBD5E1" strokeWidth="8.5" strokeLinecap="round" />
      <path d="M62 78 Q72 88 74 104" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />

      {/* Seated Torso (resting directly on seat!) */}
      <ellipse cx="64" cy="64" rx="20" ry="20" fill="url(#riderBodyGrad)" stroke="#CBD5E1" strokeWidth="1.5" />

      {/* Arm reaching forward to grip handlebar */}
      <path d="M72 58 Q86 64 96 66" stroke="#CBD5E1" strokeWidth="7.5" strokeLinecap="round" />
      <path d="M72 58 Q86 64 96 66" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />

      {/* Round Head */}
      <circle cx="67" cy="29" r="22" fill="url(#riderBodyGrad)" stroke="#CBD5E1" strokeWidth="1.5" />
      <ellipse cx="60" cy="27" rx="3.4" ry="4" fill="#0F172A" />
      <ellipse cx="76" cy="27" rx="3.4" ry="4" fill="#0F172A" />
      <circle cx="61.2" cy="25.5" r="1.2" fill="#FFFFFF" />
      <circle cx="77.2" cy="25.5" r="1.2" fill="#FFFFFF" />
      <path d="M61 36 Q68 42 76 36" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <circle cx="53" cy="33" r="2.8" fill="#FDA4AF" fillOpacity="0.65" />
      <circle cx="82" cy="33" r="2.8" fill="#FDA4AF" fillOpacity="0.65" />
    </svg>
  );
}

export default function ResuFrameStoryStage() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [beat, setBeat] = useState(0); // Sub-step inside each scene for rich storytelling

  // Auto-advance scenes according to each scene's durationMs (8s - 11s)
  useEffect(() => {
    setBeat(0);
    const b1 = setTimeout(() => setBeat(1), 3300);
    const b2 = setTimeout(() => setBeat(2), 6800);
    const nextScene = setTimeout(() => {
      setSceneIdx((prev) => (prev + 1) % SCENES.length);
    }, SCENES[sceneIdx].durationMs);

    return () => {
      clearTimeout(b1);
      clearTimeout(b2);
      clearTimeout(nextScene);
    };
  }, [sceneIdx]);

  const current = SCENES[sceneIdx];

  const dynamicCaption =
    sceneIdx === 0
      ? beat === 0
        ? 'Searching everywhere, struggling for hours with broken resume layouts...'
        : beat === 1
        ? 'Text keeps overflowing to 3 pages — ATS keeps rejecting the format!'
        : 'Exhausted and worried before tomorrow’s big interview...'
      : sceneIdx === 1
      ? beat === 0
        ? 'A friend rides up on his bike and spots him stressed out...'
        : beat === 1
        ? 'He hops off the bike: "Hey! Why so worried about your resume?"'
        : 'Friend shows ResuFrame: "Relax — build a clean ATS CV in 2 minutes!"'
      : sceneIdx === 2
      ? beat === 0
        ? 'He opens ResuFrame — AI formats sections, bullets & A4 fit automatically...'
        : 'Done in under 2 minutes! 96% ATS Score & crisp PDF/Word ready.'
      : beat === 0
      ? 'Overjoyed, he rushes over to show his friends...'
      : 'Everyone celebrates: "I built my CV in 2 mins on ResuFrame too!"';

  return (
    <div className="relative bg-white/95 backdrop-blur border border-indigo-200/80 rounded-3xl p-4 sm:p-5 shadow-2xl shadow-indigo-200/40 overflow-hidden">
      <style>{`
        @keyframes zooPaceSlow {
          0%, 100% { transform: translateX(-34px) rotate(-3deg); }
          50% { transform: translateX(34px) rotate(3deg); }
        }
        @keyframes zooRideIn {
          0% { transform: translateX(-140px); opacity: 0.2; }
          100% { transform: translateX(0px); opacity: 1; }
        }
        @keyframes zooRunRight {
          0% { transform: translateX(-60px); }
          100% { transform: translateX(0px); }
        }
        @keyframes zooJump {
          0%, 100% { transform: translateY(0px) scale(1); }
          45% { transform: translateY(-13px) scale(1.03); }
        }
        @keyframes zooFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes zooFillSlow {
          0% { width: 8%; }
          100% { width: 100%; }
        }
        @keyframes sceneProgress {
          0% { width: 0%; }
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
      <div className="relative bg-gradient-to-br from-slate-50 via-white to-indigo-50/50 border border-slate-200/90 rounded-2xl p-4 sm:p-5 min-h-[268px] flex flex-col justify-between overflow-hidden">
        {/* Top-right status badge */}
        <div className={`self-end inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white text-[10.5px] font-bold shadow-md ${current.badgeColor} transition-colors duration-500`}>
          {sceneIdx === 0 && <Clock className="w-3 h-3 animate-spin" />}
          {sceneIdx === 1 && <Lightbulb className="w-3 h-3 animate-pulse" />}
          {sceneIdx === 2 && <Sparkles className="w-3 h-3 animate-pulse" />}
          {sceneIdx === 3 && <Share2 className="w-3 h-3" />}
          <span>{current.badge}</span>
        </div>

        {/* SCENE 1: 11s Detailed Struggle */}
        {sceneIdx === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center relative py-2">
            <div className="absolute left-4 top-4 w-13 h-16 bg-white border border-rose-200 rounded-md shadow-xs -rotate-12 p-1.5 opacity-90" style={{ animation: 'zooFloat 2.4s ease-in-out infinite' }}>
              <div className="w-6 h-1 bg-rose-400 rounded mb-1" />
              <div className="w-full h-1 bg-slate-200 rounded mb-1" />
              <div className="w-4/5 h-1 bg-slate-200 rounded" />
              <span className="text-[8px] font-bold text-rose-500 block mt-1">
                {beat === 0 ? 'Messy!' : '3 Pages!'}
              </span>
            </div>

            <div className="absolute right-5 top-5 w-14 h-16 bg-white border border-amber-200 rounded-md shadow-xs rotate-12 p-1.5 opacity-90" style={{ animation: 'zooFloat 2.8s ease-in-out infinite' }}>
              <div className="w-5 h-1 bg-amber-400 rounded mb-1" />
              <div className="w-full h-1 bg-slate-200 rounded mb-1" />
              <span className="text-[8px] font-bold text-amber-600 block mt-1">
                {beat === 2 ? 'No Time!' : '3+ Hrs'}
              </span>
            </div>

            <div style={beat < 2 ? { animation: 'zooPaceSlow 3.2s ease-in-out infinite' } : undefined}>
              <ZooCharacter mood="stressed" className="w-24 h-28" />
            </div>

            <div className="mt-1 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-[10.5px] font-bold text-rose-700 text-center transition-all">
              {beat === 0 && '"Ugh, why won’t these margins align?!"'}
              {beat === 1 && '"Still overflowing onto Page 3... ATS will reject this!"'}
              {beat === 2 && '"Interview is tomorrow — how do I fix this fast?"'}
            </div>
          </div>
        )}

        {/* SCENE 2: 10s Friend Rides In Seated on Bike, Stops, Dismounts & Recommends ResuFrame */}
        {sceneIdx === 1 && (
          <div className="flex-1 flex items-end justify-center gap-3 sm:gap-5 relative py-2">
            {/* Friend riding in SEATED on bike (beat 0), then standing beside parked bike (beat >= 1) */}
            <div
              className="flex flex-col items-center relative"
              style={beat === 0 ? { animation: 'zooRideIn 2.6s ease-out forwards' } : undefined}
            >
              {beat >= 1 && (
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-2xl rounded-bl-xs shadow-md max-w-[165px] text-center mb-1.5">
                  {beat === 1
                    ? '"Hey! Why so stressed?"'
                    : '"Use ResuFrame — ready in 2 mins!"'}
                </div>
              )}
              {beat === 0 ? (
                <ZooRiderOnBike className="w-32 h-28" />
              ) : (
                <div className="relative flex items-end">
                  <MiniBikeSvg className="w-20 h-12 mb-1 opacity-70 -mr-5" />
                  <ZooCharacter mood="happy" scale={0.9} className="w-20 h-24 z-10" />
                </div>
              )}
            </div>

            {/* Stressed Hero -> Gets Lightbulb Idea */}
            <div className="flex flex-col items-center">
              {beat === 2 && (
                <div className="mb-1 w-7 h-7 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-600 shadow-xs animate-bounce">
                  <Lightbulb className="w-4 h-4" />
                </div>
              )}
              {beat === 1 && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-[9.5px] font-bold px-2.5 py-1 rounded-xl mb-1">
                  "CV won’t format!"
                </div>
              )}
              <ZooCharacter mood={beat === 2 ? 'idea' : 'stressed'} className="w-22 h-26" />
            </div>
          </div>
        )}

        {/* SCENE 3: 8s Using ResuFrame & Finishing in 2 Mins */}
        {sceneIdx === 2 && (
          <div className="flex-1 flex items-center justify-center gap-4 py-2">
            <div style={{ animation: beat >= 1 ? 'zooJump 1.3s ease-in-out infinite' : 'zooFloat 2s ease-in-out infinite' }}>
              <ZooCharacter mood="happy" className="w-22 h-26" />
            </div>

            <div className="w-48 bg-white border border-indigo-200 rounded-xl p-3 shadow-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-indigo-900">ResuFrame</span>
                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                  {beat === 0 ? 'Building...' : '1:54 min ✓'}
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full" style={{ animation: 'zooFillSlow 3.2s ease-out forwards' }} />
              </div>
              <div className="space-y-1 pt-1">
                <div className="w-24 h-1.5 bg-slate-800 rounded" />
                <div className="w-full h-1 bg-slate-200 rounded" />
                <div className="w-5/6 h-1 bg-slate-200 rounded" />
              </div>
              <div className="flex items-center gap-1 text-[9.5px] font-bold text-emerald-700 pt-0.5">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>{beat === 0 ? 'Aligning ATS Layout...' : '96% ATS Ready!'}</span>
              </div>
            </div>
          </div>
        )}

        {/* SCENE 4: 9s Happy & Running to Share with Friends */}
        {sceneIdx === 3 && (
          <div className="flex-1 flex flex-col items-center justify-center py-1 relative">
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10.5px] font-bold px-3 py-1 rounded-full mb-1 shadow-2xs inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {beat === 0
                  ? '"Guys! Check out my new resume!"'
                  : '"Built in 2 mins on ResuFrame — try it!"'}
              </span>
            </div>

            <div className="flex items-end justify-center gap-1 sm:gap-2">
              <div style={{ animation: 'zooRunRight 1.4s ease-out forwards' }}>
                <div style={{ animation: 'zooJump 1.2s ease-in-out infinite' }}>
                  <ZooCharacter mood="happy" className="w-22 h-26" />
                </div>
              </div>
              <ZooCharacter mood="happy" scale={0.8} className="w-16 h-20 opacity-95" />
              <ZooCharacter mood="neutral" scale={0.78} className="w-16 h-20 opacity-90" />
              <ZooCharacter mood="happy" scale={0.74} className="w-14 h-18 opacity-85 hidden sm:block" />
            </div>
          </div>
        )}

        {/* Story Caption + Smooth Scene Progress Bar */}
        <div className="mt-2 pt-2 border-t border-slate-200/70 space-y-1.5">
          <p className="text-[11px] font-semibold text-slate-700 text-center">{dynamicCaption}</p>
          <div className="w-full h-1 bg-slate-200/70 rounded-full overflow-hidden">
            <div
              key={sceneIdx}
              className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
              style={{ animation: `sceneProgress ${current.durationMs}ms linear forwards` }}
            />
          </div>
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
