import { useState, useRef, useEffect, useCallback } from 'react';
import { Shield, ChevronRight, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Scenario, Difficulty, ThemeColor, ThemeConfig, SCENARIO_INFO, DIFFICULTY_INFO } from './types';

interface MainMenuProps {
  theme: ThemeColor;
  t: ThemeConfig;
  onStart: (scenario: Scenario, difficulty: Difficulty) => void;
  onThemeChange: () => void;
}

/* ===== ANTIGRAVITY-STYLE CONSTELLATION PARTICLE CANVAS ===== */
function ParticleBackground({ themeColor }: { themeColor: ThemeColor }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const animRef = useRef<number>(0);
  const particlesRef = useRef<{ x: number; y: number; vx: number; vy: number; baseX: number; baseY: number; size: number }[]>([]);
  const initRef = useRef(false);

  const getColor = () => {
    switch (themeColor) {
      case 'green': return '34, 197, 94';
      case 'amber': return '245, 158, 11';
      case 'cyan': return '6, 182, 212';
      case 'bw': return '255, 255, 255';
      case 'wb': return '0, 0, 0';
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    const PARTICLE_COUNT = 90;
    const CONNECT_DIST = 140;
    const MOUSE_RADIUS = 180;
    const MOUSE_FORCE = 0.04;
    const RETURN_FORCE = 0.008;
    const FRICTION = 0.96;

    // Initialize particles spread across entire viewport
    if (!initRef.current || particlesRef.current.length === 0) {
      particlesRef.current = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        particlesRef.current.push({
          x, y,
          baseX: x, baseY: y,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          size: Math.random() * 1.8 + 0.8,
        });
      }
      initRef.current = true;
    }

    const handleResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      // Redistribute base positions
      particlesRef.current.forEach(p => {
        p.baseX = Math.random() * w;
        p.baseY = Math.random() * h;
      });
    };
    const handleMouseMove = (e: MouseEvent) => { mouseRef.current = { x: e.clientX, y: e.clientY }; };
    const handleMouseLeave = () => { mouseRef.current = { x: -9999, y: -9999 }; };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    const animate = () => {
      ctx.clearRect(0, 0, w, h);
      const color = getColor();
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const pts = particlesRef.current;

      // Update particles
      for (const p of pts) {
        // Gravitational pull toward cursor
        const dx = mx - p.x;
        const dy = my - p.y;
        const distMouse = Math.sqrt(dx * dx + dy * dy);
        if (distMouse < MOUSE_RADIUS && distMouse > 1) {
          const force = (MOUSE_RADIUS - distMouse) / MOUSE_RADIUS * MOUSE_FORCE;
          p.vx += (dx / distMouse) * force;
          p.vy += (dy / distMouse) * force;
        }

        // Gentle return to base position
        p.vx += (p.baseX - p.x) * RETURN_FORCE;
        p.vy += (p.baseY - p.y) * RETURN_FORCE;

        // Friction
        p.vx *= FRICTION;
        p.vy *= FRICTION;

        // Move
        p.x += p.vx;
        p.y += p.vy;

        // Draw particle
        const brightnessFactor = distMouse < MOUSE_RADIUS ? 0.4 + 0.5 * (1 - distMouse / MOUSE_RADIUS) : 0.35;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${brightnessFactor})`;
        ctx.fill();
      }

      // Draw connections
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECT_DIST) {
            const opacity = 0.15 * (1 - dist / CONNECT_DIST);
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = `rgba(${color}, ${opacity})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      // Draw lines from cursor to nearby particles
      if (mx > 0 && my > 0) {
        for (const p of pts) {
          const dx = mx - p.x;
          const dy = my - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MOUSE_RADIUS) {
            const opacity = 0.2 * (1 - dist / MOUSE_RADIUS);
            ctx.beginPath();
            ctx.moveTo(mx, my);
            ctx.lineTo(p.x, p.y);
            ctx.strokeStyle = `rgba(${color}, ${opacity})`;
            ctx.lineWidth = 0.4;
            ctx.stroke();
          }
        }
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [themeColor]);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />;
}

export default function MainMenu({ theme, t, onStart, onThemeChange }: MainMenuProps) {
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const canStart = selectedScenario && selectedDifficulty;

  const handleStart = () => {
    if (canStart) onStart(selectedScenario, selectedDifficulty);
  };

  // Scroll to bottom when difficulty appears or start button appears
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [selectedScenario, selectedDifficulty]);

  return (
    <div className={`h-screen w-screen ${t.bgApp} ${t.primary} font-mono flex flex-col relative overflow-hidden`}>
      {/* Particle Background */}
      <ParticleBackground themeColor={theme} />

      {/* Theme Switcher */}
      <button
        onClick={onThemeChange}
        className={`fixed top-4 right-4 w-5 h-5 rounded-full ${t.glow} hover:bg-white transition-colors cursor-pointer opacity-80 hover:opacity-100 border border-black shadow-[0_0_10px_currentColor] z-50`}
      />

      {/* Scrollable Content */}
      <div ref={containerRef} className="flex-1 overflow-y-auto z-10 relative">
        <div className="min-h-full flex flex-col items-center justify-start p-4 sm:p-8 pt-8 sm:pt-12 max-w-4xl mx-auto w-full">
          
          {/* Logo Section */}
          <motion.div
            className="flex flex-col items-center gap-2 mb-6 sm:mb-8"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              animate={{
                rotateY: [0, 360],
              }}
              transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              style={{ perspective: 400 }}
            >
              <Shield className={`w-14 h-14 sm:w-18 sm:h-18 ${t.primaryBright}`} strokeWidth={1.5} />
            </motion.div>
            <motion.h1
              className={`text-2xl sm:text-4xl font-bold tracking-wider ${t.primaryBright}`}
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              SOC SIMULATOR
            </motion.h1>
            <motion.p
              className={`text-sm sm:text-base tracking-[0.3em] uppercase ${t.primaryDim}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              — ZERO —
            </motion.p>
            <p className={`text-[11px] sm:text-xs ${t.primaryDim} text-center max-w-md mt-1`}>
              Simulatore interattivo di Security Operations Center.<br />
              Scegli uno scenario e il livello di difficoltà per iniziare.
            </p>
            <div className={`mt-5 p-3 sm:px-4 text-[10px] sm:text-[11px] border border-current/20 rounded-lg bg-white/5 text-center max-w-xl shadow-sm ${t.primaryDim}`}>
              <strong>⚠️ DISCLAIMER:</strong> Progetto a scopo formativo. Lo strumento principale del simulatore è il chatbot situato all'interno del <strong>SOC Terminal</strong>. Ogni interazione, scenario e contenuto generato all'interno dell'applicazione è interamente elaborato dall'intelligenza artificiale di <strong>Google Gemini</strong>.
            </div>
          </motion.div>

          {/* Scenario Selection */}
          <motion.div
            className="w-full mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <h2 className={`text-[10px] sm:text-xs uppercase tracking-widest ${t.primaryDim} mb-3 text-center`}>
              ▸ Seleziona Scenario di Attacco
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {(Object.keys(SCENARIO_INFO) as Scenario[]).map((key, idx) => {
                const info = SCENARIO_INFO[key];
                const isSelected = selectedScenario === key;
                return (
                  <motion.button
                    key={key}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + idx * 0.08, duration: 0.35 }}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedScenario(key)}
                    className={`text-left p-3 rounded-lg border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? `${t.borderFocus} bg-white/5 shadow-[0_0_15px_rgba(255,255,255,0.05)]`
                        : `${t.border} hover:bg-white/[0.02]`
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">{info.icon}</span>
                      {isSelected && <ChevronRight className={`w-3 h-3 ml-auto ${t.primaryBright}`} />}
                    </div>
                    <span className={`font-bold text-[11px] block mb-0.5 ${isSelected ? t.primaryBright : t.primary}`}>
                      {info.name}
                    </span>
                    <p className={`text-[9px] sm:text-[10px] leading-snug ${t.primaryDim}`}>
                      {info.description}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Difficulty Selection */}
          <AnimatePresence>
            {selectedScenario && (
              <motion.div
                className="w-full mb-4"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35 }}
              >
                <h2 className={`text-[10px] sm:text-xs uppercase tracking-widest ${t.primaryDim} mb-3 text-center`}>
                  ▸ Seleziona Livello di Difficoltà
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(Object.keys(DIFFICULTY_INFO) as Difficulty[]).map((key, idx) => {
                    const info = DIFFICULTY_INFO[key];
                    const isSelected = selectedDifficulty === key;
                    return (
                      <motion.button
                        key={key}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.08, duration: 0.3 }}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setSelectedDifficulty(key)}
                        className={`text-left p-3 rounded-lg border transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? `${t.borderFocus} bg-white/5 shadow-[0_0_15px_rgba(255,255,255,0.05)]`
                            : `${t.border} hover:bg-white/[0.02]`
                        }`}
                      >
                        <span className={`font-bold text-[11px] block mb-0.5 ${isSelected ? t.primaryBright : t.primary}`}>
                          {info.label}
                        </span>
                        <p className={`text-[9px] sm:text-[10px] leading-snug ${t.primaryDim}`}>
                          {info.description}
                        </p>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Start Button */}
          <AnimatePresence>
            {canStart && (
              <motion.div className="py-4">
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={handleStart}
                  className={`flex items-center gap-3 px-6 py-2.5 rounded-lg border ${t.borderFocus} ${t.primaryBright} font-bold text-xs uppercase tracking-widest cursor-pointer transition-shadow hover:shadow-[0_0_25px_rgba(255,255,255,0.1)] animate-pulse-glow`}
                >
                  <Zap className="w-4 h-4" />
                  Avvia Simulazione
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Spacer */}
          <div className="h-4" />
        </div>
      </div>
    </div>
  );
}
