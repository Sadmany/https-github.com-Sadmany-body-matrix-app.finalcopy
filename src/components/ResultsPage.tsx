import { useRef } from 'react';
import { Home, Download, Scale, Flame, Activity, Brain, Target, Heart, Droplets, Ruler, AlertTriangle } from 'lucide-react';
import type { HealthInputs, HealthResults } from '@/lib/calculations';
import { ACTIVITY_LABELS, GOAL_LABELS } from '@/lib/calculations';

interface ResultsPageProps {
  inputs: HealthInputs;
  results: HealthResults;
  onHome: () => void;
}

declare const html2canvas: any;

export default function ResultsPage({ inputs, results, onHome }: ResultsPageProps) {
  const reportRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!reportRef.current || typeof html2canvas === 'undefined') return;
    const canvas = await html2canvas(reportRef.current, {
      backgroundColor: '#0a0f1a',
      scale: 2,
      width: reportRef.current.scrollWidth,
      height: reportRef.current.scrollHeight,
      windowWidth: reportRef.current.scrollWidth,
      windowHeight: reportRef.current.scrollHeight,
      scrollX: 0,
      scrollY: 0,
      useCORS: true,
    });

    // Create 9:16 portrait canvas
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

    ctx.fillStyle = '#0a0f1a';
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

  return (
    <div className="min-h-screen px-4 py-8 pb-24">
      <div ref={reportRef} className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2 animate-fade-up" style={delay(0)}>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-primary glow-text">Your Health Matrix</h1>
        </div>

        {/* Health tip */}
        {results.isCritical ? (
          <div className="border-2 border-danger bg-danger/10 rounded-2xl p-5 text-center animate-fade-up flex items-start gap-3" style={delay(1)}>
            <AlertTriangle className="w-6 h-6 text-danger flex-shrink-0 mt-0.5" />
            <p className="text-danger font-semibold leading-relaxed text-left">{results.healthTip}</p>
          </div>
        ) : (
          <div className="glass-card-glow p-5 text-center animate-fade-up" style={delay(1)}>
            <p className="text-foreground leading-relaxed">{results.healthTip}</p>
          </div>
        )}

        {/* Metrics grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* BMI */}
          <div className="glass-card p-5 space-y-3 animate-fade-up" style={delay(2)}>
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Body Mass Index</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="metric-value">{results.bmi}</span>
              <span className={`text-sm font-semibold px-2 py-0.5 rounded-full ${
                results.bmiCategory === 'Normal' ? 'bg-success/20 text-success' :
                results.bmiCategory === 'Underweight' ? 'bg-info/20 text-info' :
                results.bmiCategory === 'Overweight' ? 'bg-warning/20 text-warning' : 'bg-danger/20 text-danger'
              }`}>{results.bmiCategory}</span>
            </div>
            <div className="relative h-4 rounded-full overflow-hidden">
              <div className="absolute inset-0 flex">
                <div className="h-full bg-info/60" style={{ width: '28.3%' }} />
                <div className="h-full bg-success/60" style={{ width: '21.7%' }} />
                <div className="h-full bg-warning/60" style={{ width: '16.7%' }} />
                <div className="h-full bg-danger/60" style={{ width: '33.3%' }} />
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
          <div className="glass-card p-5 space-y-3 animate-fade-up" style={delay(3)}>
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
          <div className="glass-card p-5 space-y-3 animate-fade-up" style={delay(4)}>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Daily Energy Expenditure</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="metric-value">{results.tdee.toLocaleString()}</span>
              <span className="text-muted-foreground text-sm">kcal/day</span>
            </div>
            <span className="inline-block text-xs font-medium bg-primary/15 text-primary px-2 py-1 rounded-full">
              {ACTIVITY_LABELS[inputs.activityLevel]}
            </span>
          </div>

          {/* LBM */}
          <div className="glass-card p-5 space-y-3 animate-fade-up" style={delay(5)}>
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Lean Body Mass</h3>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative w-24 h-24 flex-shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="hsl(var(--secondary))" strokeWidth="4" />
                  <circle cx="18" cy="18" r="14" fill="none" stroke="hsl(var(--primary))" strokeWidth="4"
                    strokeDasharray={`${results.lbmPercent * 0.88} ${88 - results.lbmPercent * 0.88}`}
                    strokeLinecap="round" className="transition-all duration-1000" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-mono text-sm font-bold text-foreground">{results.lbm}kg</span>
                </div>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-foreground">Lean: {results.lbmPercent}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-secondary" />
                  <span className="text-muted-foreground">Fat: {results.fatPercent}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* IBW */}
          <div className="glass-card p-5 space-y-3 animate-fade-up" style={delay(6)}>
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Ideal Body Weight</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="metric-value">{results.ibw}</span>
              <span className="text-muted-foreground text-sm">kg (ideal)</span>
            </div>
            <div className="relative h-4 bg-secondary rounded-full overflow-hidden">
              <div className="absolute h-full bg-success/30 rounded-full"
                style={{ left: `${ibwBarStart}%`, width: `${ibwBarWidth}%` }} />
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
          <div className="glass-card p-5 space-y-3 animate-fade-up" style={delay(7)}>
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Daily Macros</h3>
            </div>
            <p className="text-xs text-muted-foreground">Target: {results.targetCalories.toLocaleString()} kcal ({GOAL_LABELS[inputs.goal]})</p>
            <div className="h-6 flex rounded-full overflow-hidden">
              <div className="bg-primary/80 flex items-center justify-center" style={{ width: `${proteinPct}%` }}>
                <span className="text-[10px] font-bold text-primary-foreground truncate px-1">P</span>
              </div>
              <div className="bg-warning/70 flex items-center justify-center" style={{ width: `${fatPct}%` }}>
                <span className="text-[10px] font-bold text-primary-foreground truncate px-1">F</span>
              </div>
              <div className="bg-info/70 flex items-center justify-center" style={{ width: `${carbsPct}%` }}>
                <span className="text-[10px] font-bold text-primary-foreground truncate px-1">C</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div><span className="font-bold text-primary">{results.proteinG}g</span><br/><span className="text-muted-foreground">Protein</span></div>
              <div><span className="font-bold text-warning">{results.fatG}g</span><br/><span className="text-muted-foreground">Fat</span></div>
              <div><span className="font-bold text-info">{results.carbsG}g</span><br/><span className="text-muted-foreground">Carbs</span></div>
            </div>
          </div>

          {/* Water */}
          <div className="glass-card p-5 space-y-3 animate-fade-up" style={delay(8)}>
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">Daily Water Intake</h3>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative w-16 h-24 border-2 border-primary/40 rounded-b-2xl rounded-t-lg overflow-hidden flex-shrink-0">
                <div className="absolute bottom-0 w-full bg-primary/30 transition-all duration-1500 ease-out"
                  style={{ height: `${waterPercent}%` }}>
                  <div className="absolute inset-0 bg-primary/20 animate-pulse" />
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
            <div className="glass-card p-5 space-y-3 animate-fade-up" style={delay(9)}>
              <div className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-primary" />
                <h3 className="font-heading text-sm font-bold text-foreground">Waist to Height Ratio</h3>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="metric-value">{results.whr}</span>
                <span className={`text-sm font-semibold px-2 py-0.5 rounded-full ${
                  results.whrRisk === 'Healthy' ? 'bg-success/20 text-success' :
                  results.whrRisk === 'Moderate Risk' ? 'bg-warning/20 text-warning' : 'bg-danger/20 text-danger'
                }`}>{results.whrRisk}</span>
              </div>
              <div className="relative h-4 rounded-full overflow-hidden">
                <div className="absolute inset-0 flex">
                  <div className="h-full bg-success/60" style={{ width: '50%' }} />
                  <div className="h-full bg-warning/60" style={{ width: '18%' }} />
                  <div className="h-full bg-danger/60" style={{ width: '32%' }} />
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
        <div className="glass-card p-5 space-y-3 animate-fade-up" style={delay(10)}>
          <h3 className="font-heading text-sm font-bold text-foreground">Your Profile</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-sm">
            <div className="bg-secondary/50 rounded-lg p-2.5">
              <span className="text-muted-foreground text-xs">Gender</span>
              <p className="font-semibold text-foreground capitalize">{inputs.gender}</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-2.5">
              <span className="text-muted-foreground text-xs">Age</span>
              <p className="font-semibold text-foreground">{inputs.age} years</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-2.5">
              <span className="text-muted-foreground text-xs">Height</span>
              <p className="font-semibold text-foreground">{Math.round(inputs.heightCm)} cm</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-2.5">
              <span className="text-muted-foreground text-xs">Weight</span>
              <p className="font-semibold text-foreground">{Math.round(inputs.weightKg)} kg</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-2.5">
              <span className="text-muted-foreground text-xs">Activity</span>
              <p className="font-semibold text-foreground">{ACTIVITY_LABELS[inputs.activityLevel]}</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-2.5">
              <span className="text-muted-foreground text-xs">Goal</span>
              <p className="font-semibold text-foreground">{GOAL_LABELS[inputs.goal]}</p>
            </div>
            {inputs.waistCm && (
              <div className="bg-secondary/50 rounded-lg p-2.5">
                <span className="text-muted-foreground text-xs">Waist</span>
                <p className="font-semibold text-foreground">{Math.round(inputs.waistCm)} cm</p>
              </div>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground text-center italic animate-fade-up" style={delay(11)}>
          Results are estimates based on standard formulas. Consult a healthcare professional for personalized advice.
        </p>
      </div>

      {/* Action buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t border-border p-4">
        <div className="max-w-4xl mx-auto flex gap-3">
          <button onClick={onHome}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-border text-foreground font-medium transition-all duration-150 hover:border-primary/40 active:scale-95 min-h-[44px]">
            <Home className="w-4 h-4" /> Back to Home
          </button>
          <button onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-semibold transition-all duration-150 btn-glow hover:brightness-110 active:scale-95 min-h-[44px]">
            <Download className="w-4 h-4" /> Download Report
          </button>
        </div>
      </div>
    </div>
  );
}
