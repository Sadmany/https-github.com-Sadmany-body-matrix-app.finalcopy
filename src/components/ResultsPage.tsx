import { useRef, useEffect } from 'react';
import { Home, Download, Scale, Flame, Activity, Brain, Target, Heart, Droplets, Ruler, AlertTriangle } from 'lucide-react';
import type { HealthInputs, HealthResults } from '@/lib/calculations';
import { ACTIVITY_LABELS, GOAL_LABELS } from '@/lib/calculations';

interface ResultsPageProps {
  inputs: HealthInputs;
  results: HealthResults;
  onHome: () => void;
  onBackToForm?: () => void;
}

declare const html2canvas: any;

const GoalBadge = () => (
  <span className="absolute top-3 right-3 px-2 py-0.5 text-[10px] font-bold text-primary-foreground bg-primary animate-pulse-glow shadow-lg"
    style={{ borderRadius: '28px', boxShadow: '0 0 12px rgba(255,109,0,0.5)' }}>
    Goal
  </span>
);

export default function ResultsPage({ inputs, results, onHome, onBackToForm }: ResultsPageProps) {
  const reportRef = useRef<HTMLDivElement>(null);
  const hasConflict = !!results.goalConflict;

  // Backspace to go back to form
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        const tag = (document.activeElement?.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        e.preventDefault();
        if (onBackToForm) onBackToForm();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onBackToForm]);

  const handleDownload = async () => {
    if (!reportRef.current || typeof html2canvas === 'undefined') return;
    const canvas = await html2canvas(reportRef.current, {
      backgroundColor: hasConflict ? '#C0392B' : '#FF9800',
      scale: 2,
      width: reportRef.current.scrollWidth,
      height: reportRef.current.scrollHeight,
      windowWidth: reportRef.current.scrollWidth,
      windowHeight: reportRef.current.scrollHeight,
      scrollX: 0,
      scrollY: 0,
      useCORS: true,
    });

    const targetRatio = 9 / 16;
    const srcW = canvas.width;
    const srcH = canvas.height;
    const portraitW = Math.max(srcW, Math.round(srcH * targetRatio));
    const portraitH = Math.max(srcH, Math.round(portraitW / targetRatio));

    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = portraitW;
    finalCanvas.height = portraitH;
    const ctx = finalCanvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = hasConflict ? '#C0392B' : '#FF9800';
    ctx.fillRect(0, 0, portraitW, portraitH);
    const offsetX = Math.round((portraitW - srcW) / 2);
    const offsetY = Math.round((portraitH - srcH) / 2);
    ctx.drawImage(canvas, offsetX, offsetY);

    const link = document.createElement('a');
    link.download = 'BodyMatrix_Report.jpg';
    link.href = finalCanvas.toDataURL('image/jpeg', 0.95);
    link.click();
  };

  const delay = (i: number) => ({ animationDelay: `${i * 100}ms`, opacity: 0, animationFillMode: 'forwards' as const });

  const bmiPos = Math.min(Math.max(results.bmi, 10), 40);
  const bmiPercent = ((bmiPos - 10) / 30) * 100;

  const waterPercent = Math.min((results.waterLiters / 4) * 100, 100);

  const macroTotal = results.proteinCal + results.fatCal + results.carbsCal;
  const proteinPct = macroTotal > 0 ? (results.proteinCal / macroTotal) * 100 : 33;
  const fatPct = macroTotal > 0 ? (results.fatCal / macroTotal) * 100 : 33;
  const carbsPct = macroTotal > 0 ? (results.carbsCal / macroTotal) * 100 : 34;

  const ibwMin = results.ibwLow;
  const ibwMax = results.ibwHigh;
  const ibwRange = ibwMax * 1.4;
  const ibwBarStart = (ibwMin / ibwRange) * 100;
  const ibwBarWidth = ((ibwMax - ibwMin) / ibwRange) * 100;
  const currentWeightPos = Math.min(Math.max((inputs.weightKg / ibwRange) * 100, 0), 100);

  const cardClass = "bg-white p-5 space-y-3 animate-fade-up relative";
  const cardStyle = { borderRadius: '28px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' };

  const pageStyle = hasConflict
    ? { background: 'linear-gradient(135deg, #C0392B 0%, #E53935 100%)' }
    : {};

  return (
    <div className="min-h-screen px-4 py-8 pb-24" style={pageStyle}>
      <div ref={reportRef} className="max-w-4xl mx-auto space-y-4">
        {/* Header */}
        <div className="text-center space-y-2 animate-fade-up" style={delay(0)}>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold glow-text">Your Health Matrix</h1>
          <p className="text-xs text-white/60">&copy; 2026 BodyMatrix. All rights reserved.</p>
        </div>

        {/* Health tip / warning */}
        {(results.isCritical || hasConflict) ? (
          <div className="bg-[#FF3D00] p-5 text-center animate-fade-up flex items-start gap-3" style={{ ...delay(1), borderRadius: '28px' }}>
            <AlertTriangle className="w-6 h-6 text-white flex-shrink-0 mt-0.5" />
            <p className="text-white font-semibold leading-relaxed text-left">{results.healthTip}</p>
          </div>
        ) : (
          <div className="bg-white p-5 text-center animate-fade-up" style={{ ...delay(1), borderRadius: '28px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
            <p className="text-foreground leading-relaxed">{results.healthTip}</p>
            <GoalBadge />
          </div>
        )}

        {/* Metrics grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {/* BMI */}
          <div className={cardClass} style={{ ...delay(2), ...cardStyle }}>
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Body Mass Index</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="metric-value">{results.bmi}</span>
              <span className={`text-sm font-semibold px-2 py-0.5 ${
                results.bmiCategory === 'Normal' ? 'bg-green-100 text-green-700' :
                results.bmiCategory === 'Underweight' ? 'bg-blue-100 text-blue-700' :
                results.bmiCategory === 'Overweight' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
              }`} style={{ borderRadius: '28px' }}>{results.bmiCategory}</span>
            </div>
            <div className="relative h-4 overflow-hidden" style={{ borderRadius: '28px' }}>
              <div className="absolute inset-0 flex">
                <div className="h-full bg-blue-200" style={{ width: '28.3%' }} />
                <div className="h-full bg-green-200" style={{ width: '21.7%' }} />
                <div className="h-full bg-yellow-200" style={{ width: '16.7%' }} />
                <div className="h-full bg-red-200" style={{ width: '33.3%' }} />
              </div>
              <div className="absolute top-0 h-full w-0.5 bg-foreground transition-all duration-1000"
                style={{ left: `${bmiPercent}%` }}>
                <div className="absolute -top-1 -left-1.5 w-3.5 h-3.5 rounded-full bg-foreground border-2 border-primary shadow-lg" />
              </div>
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>Underweight</span><span>Normal</span><span>Overweight</span><span>Obese</span>
            </div>
          </div>

          {/* BMR */}
          <div className={cardClass} style={{ ...delay(3), ...cardStyle }}>
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Basal Metabolic Rate</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="metric-value">{results.bmr.toLocaleString()}</span>
              <span className="text-muted-foreground text-sm">kcal/day</span>
            </div>
            <p className="text-xs text-muted-foreground">Minimum calories your body burns at complete rest.</p>
          </div>

          {/* TDEE */}
          <div className={cardClass} style={{ ...delay(4), ...cardStyle }}>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Daily Energy Expenditure</h3>
            </div>
            <GoalBadge />
            <div className="flex items-baseline gap-2">
              <span className="metric-value">{results.tdee.toLocaleString()}</span>
              <span className="text-muted-foreground text-sm">kcal/day</span>
            </div>
            <span className="inline-block text-xs font-medium bg-primary/15 text-primary px-2 py-1" style={{ borderRadius: '28px' }}>
              {ACTIVITY_LABELS[inputs.activityLevel]}
            </span>
          </div>

          {/* LBM */}
          <div className={cardClass} style={{ ...delay(5), ...cardStyle }}>
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Lean Body Mass</h3>
            </div>
            <div className="flex items-center gap-6">
              {/* Concentric rings */}
              <div className="relative w-24 h-24 flex-shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  {/* Outer ring - deep orange red */}
                  <circle cx="18" cy="18" r="16" fill="none" stroke="#FFE0B2" strokeWidth="3" />
                  <circle cx="18" cy="18" r="16" fill="none" stroke="#FF3D00" strokeWidth="3"
                    strokeDasharray={`${results.fatPercent * 1.005} ${100.5 - results.fatPercent * 1.005}`}
                    strokeLinecap="round" className="transition-all duration-1000" />
                  {/* Middle ring - neon green */}
                  <circle cx="18" cy="18" r="12.5" fill="none" stroke="#E8F5E9" strokeWidth="3" />
                  <circle cx="18" cy="18" r="12.5" fill="none" stroke="#76FF03" strokeWidth="3"
                    strokeDasharray={`${results.lbmPercent * 0.785} ${78.5 - results.lbmPercent * 0.785}`}
                    strokeLinecap="round" className="transition-all duration-1000" />
                  {/* Inner ring - cyan */}
                  <circle cx="18" cy="18" r="9" fill="none" stroke="#E0F7FA" strokeWidth="3" />
                  <circle cx="18" cy="18" r="9" fill="none" stroke="#00E5FF" strokeWidth="3"
                    strokeDasharray={`${(results.lbm / inputs.weightKg) * 56.5} ${56.5 - (results.lbm / inputs.weightKg) * 56.5}`}
                    strokeLinecap="round" className="transition-all duration-1000" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-mono text-xs font-bold text-foreground">{results.lbm}kg</span>
                </div>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: '#76FF03' }} />
                  <span className="text-foreground">Lean: {results.lbmPercent}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: '#FF3D00' }} />
                  <span className="text-muted-foreground">Fat: {results.fatPercent}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* IBW */}
          <div className={cardClass} style={{ ...delay(6), ...cardStyle }}>
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Ideal Body Weight</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="metric-value">{results.ibw}</span>
              <span className="text-muted-foreground text-sm">kg (ideal)</span>
            </div>
            <div className="relative h-4 bg-gray-100 overflow-hidden" style={{ borderRadius: '28px' }}>
              <div className="absolute h-full bg-green-200"
                style={{ left: `${ibwBarStart}%`, width: `${ibwBarWidth}%`, borderRadius: '28px' }} />
              <div className="absolute top-0 h-full w-1 bg-foreground rounded-full transition-all duration-1000"
                style={{ left: `${currentWeightPos}%` }}>
                <div className="absolute -top-1 -left-1.5 w-3.5 h-3.5 rounded-full bg-foreground border-2 border-primary" />
              </div>
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>{results.ibwLow} kg</span><span>You: {Math.round(inputs.weightKg)} kg</span><span>{results.ibwHigh} kg</span>
            </div>
          </div>

          {/* Macros */}
          <div className={cardClass} style={{ ...delay(7), ...cardStyle }}>
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Daily Macros</h3>
            </div>
            <GoalBadge />
            <p className="text-xs text-muted-foreground">Target: {results.targetCalories.toLocaleString()} kcal ({GOAL_LABELS[inputs.goal]})</p>
            <div className="h-6 flex overflow-hidden" style={{ borderRadius: '28px' }}>
              <div className="flex items-center justify-center" style={{ width: `${proteinPct}%`, background: '#FF6D00' }}>
                <span className="text-[10px] font-bold text-white truncate px-1">P</span>
              </div>
              <div className="flex items-center justify-center" style={{ width: `${fatPct}%`, background: '#76FF03' }}>
                <span className="text-[10px] font-bold text-gray-800 truncate px-1">F</span>
              </div>
              <div className="flex items-center justify-center" style={{ width: `${carbsPct}%`, background: '#00E5FF' }}>
                <span className="text-[10px] font-bold text-gray-800 truncate px-1">C</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div><span className="font-bold text-primary">{results.proteinG}g</span><br/><span className="text-muted-foreground">Protein</span></div>
              <div><span className="font-bold" style={{ color: '#76FF03' }}>{results.fatG}g</span><br/><span className="text-muted-foreground">Fat</span></div>
              <div><span className="font-bold" style={{ color: '#00BCD4' }}>{results.carbsG}g</span><br/><span className="text-muted-foreground">Carbs</span></div>
            </div>
          </div>

          {/* Water */}
          <div className={cardClass} style={{ ...delay(8), ...cardStyle }}>
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Daily Water Intake</h3>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative w-16 h-24 border-2 border-primary/40 overflow-hidden flex-shrink-0" style={{ borderRadius: '0 0 16px 16px', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}>
                <div className="absolute bottom-0 w-full transition-all duration-1000 ease-out"
                  style={{ height: `${waterPercent}%`, background: 'rgba(255,109,0,0.25)' }}>
                  <div className="absolute inset-0 animate-pulse" style={{ background: 'rgba(255,109,0,0.15)' }} />
                </div>
              </div>
              <div>
                <span className="metric-value">{results.waterLiters}</span>
                <span className="text-muted-foreground ml-1">L</span>
                <p className="text-sm text-muted-foreground mt-1">{results.waterMl.toLocaleString()} ml</p>
              </div>
            </div>
          </div>

          {/* WHtR */}
          {results.whr !== undefined && (
            <div className={cardClass} style={{ ...delay(9), ...cardStyle }}>
              <div className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-primary" />
                <h3 className="font-heading text-sm font-bold text-foreground">Waist to Height Ratio</h3>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="metric-value">{results.whr}</span>
                <span className={`text-sm font-semibold px-2 py-0.5 ${
                  results.whrRisk === 'Healthy' ? 'bg-green-100 text-green-700' :
                  results.whrRisk === 'Moderate Risk' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                }`} style={{ borderRadius: '28px' }}>{results.whrRisk}</span>
              </div>
              <div className="relative h-4 overflow-hidden" style={{ borderRadius: '28px' }}>
                <div className="absolute inset-0 flex">
                  <div className="h-full bg-green-200" style={{ width: '50%' }} />
                  <div className="h-full bg-yellow-200" style={{ width: '18%' }} />
                  <div className="h-full bg-red-200" style={{ width: '32%' }} />
                </div>
                <div className="absolute top-0 h-full w-0.5 bg-foreground transition-all duration-1000"
                  style={{ left: `${Math.min(results.whr / 0.8 * 100, 100)}%` }}>
                  <div className="absolute -top-1 -left-1.5 w-3.5 h-3.5 rounded-full bg-foreground border-2 border-primary" />
                </div>
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>Healthy (≤0.5)</span><span>Moderate</span><span>High (≥0.6)</span>
              </div>
            </div>
          )}
        </div>

        {/* Profile summary */}
        <div className={cardClass} style={{ ...delay(10), ...cardStyle }}>
          <h3 className="font-heading text-sm font-bold text-foreground">Your Profile</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-sm">
            {[
              { label: 'Gender', value: inputs.gender },
              { label: 'Age', value: `${inputs.age} years` },
              { label: 'Height', value: `${Math.round(inputs.heightCm)} cm` },
              { label: 'Weight', value: `${Math.round(inputs.weightKg)} kg` },
              { label: 'Activity', value: ACTIVITY_LABELS[inputs.activityLevel] },
              { label: 'Goal', value: GOAL_LABELS[inputs.goal] },
              ...(inputs.waistCm ? [{ label: 'Waist', value: `${Math.round(inputs.waistCm)} cm` }] : []),
            ].map(item => (
              <div key={item.label} className="bg-gray-50 p-2.5" style={{ borderRadius: '16px' }}>
                <span className="text-muted-foreground text-xs">{item.label}</span>
                <p className="font-semibold text-foreground capitalize">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-white/70 text-center italic animate-fade-up" style={delay(11)}>
          Results are estimates based on standard formulas. Consult a healthcare professional for personalized advice.
        </p>
      </div>

      {/* Action buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-border p-4">
        <div className="max-w-4xl mx-auto flex gap-3">
          <button onClick={onHome}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-100 text-foreground font-medium transition-all duration-150 hover:shadow-lg active:animate-bounce-press min-h-[44px]"
            style={{ borderRadius: '28px' }}>
            <Home className="w-4 h-4" /> Back to Home
          </button>
          <button onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground font-semibold transition-all duration-150 btn-glow hover:brightness-110 active:animate-bounce-press min-h-[44px]"
            style={{ borderRadius: '28px' }}>
            <Download className="w-4 h-4" /> Download Report
          </button>
        </div>
      </div>
    </div>
  );
}
