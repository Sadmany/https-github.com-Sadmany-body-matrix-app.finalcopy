import { useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calculator, SkipForward } from 'lucide-react';
import type { HealthInputs } from '@/lib/calculations';

interface HealthFormProps {
  onCalculate: (inputs: HealthInputs) => void;
  onBack: () => void;
}

type UnitSystem = 'metric' | 'imperial';

const blockKeys = (e: React.KeyboardEvent) => {
  if (e.key === '-' || e.key === 'e' || e.key === 'E') e.preventDefault();
};

const sanitize = (val: string): string => {
  const n = Number(val);
  if (n < 0) return '0';
  return val;
};

const roundOnBlur = (val: string, setter: (v: string) => void) => {
  if (!val) return;
  const n = Number(val);
  if (isNaN(n)) return;
  setter(String(Math.round(n * 100) / 100));
};

const INPUT_LIMITS = {
  age: { min: 5, max: 110 },
  heightCm: { min: 54, max: 272 },
  heightFt: { min: 1, max: 8 },
  heightIn: { min: 0, max: 11 },
  weightKg: { min: 2, max: 300 },
  weightLbs: { min: 4, max: 660 },
  waistCm: { min: 40, max: 200 },
  waistIn: { min: 15, max: 79 },
};

export default function HealthForm({ onCalculate, onBack }: HealthFormProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<'left' | 'right'>('left');

  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('');
  const [heightUnit, setHeightUnit] = useState<UnitSystem>('metric');
  const [heightCm, setHeightCm] = useState('');
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');
  const [weightUnit, setWeightUnit] = useState<UnitSystem>('metric');
  const [weightKg, setWeightKg] = useState('');
  const [weightLbs, setWeightLbs] = useState('');
  const [activityLevel, setActivityLevel] = useState<HealthInputs['activityLevel']>('moderate');
  const [goal, setGoal] = useState<HealthInputs['goal']>('maintain');
  const [waistUnit, setWaistUnit] = useState<UnitSystem>('metric');
  const [waistCm, setWaistCm] = useState('');
  const [waistIn, setWaistIn] = useState('');
  const [error, setError] = useState('');

  const totalSteps = 7;

  // Sync helpers
  const handleHeightCmChange = (val: string) => {
    val = sanitize(val);
    setHeightCm(val);
    if (val) {
      const totalInches = Number(val) / 2.54;
      setHeightFt(String(Math.floor(totalInches / 12)));
      setHeightIn(String(Math.round(totalInches % 12)));
    } else {
      setHeightFt('');
      setHeightIn('');
    }
  };

  const handleHeightFtInChange = (ft: string, inches: string) => {
    ft = sanitize(ft);
    inches = sanitize(inches);
    setHeightFt(ft);
    setHeightIn(inches);
    const totalCm = (Number(ft || 0) * 30.48) + (Number(inches || 0) * 2.54);
    if (ft || inches) {
      setHeightCm(String(Math.round(totalCm * 10) / 10));
    } else {
      setHeightCm('');
    }
  };

  const handleWeightKgChange = (val: string) => {
    val = sanitize(val);
    setWeightKg(val);
    if (val) {
      setWeightLbs(String(Math.round(Number(val) * 2.2046 * 10) / 10));
    } else {
      setWeightLbs('');
    }
  };

  const handleWeightLbsChange = (val: string) => {
    val = sanitize(val);
    setWeightLbs(val);
    if (val) {
      setWeightKg(String(Math.round(Number(val) / 2.2046 * 10) / 10));
    } else {
      setWeightKg('');
    }
  };

  const handleWaistCmChange = (val: string) => {
    val = sanitize(val);
    setWaistCm(val);
    if (val) {
      setWaistIn(String(Math.round(Number(val) / 2.54 * 10) / 10));
    } else {
      setWaistIn('');
    }
  };

  const handleWaistInChange = (val: string) => {
    val = sanitize(val);
    setWaistIn(val);
    if (val) {
      setWaistCm(String(Math.round(Number(val) * 2.54 * 10) / 10));
    } else {
      setWaistCm('');
    }
  };

  const validate = useCallback((): boolean => {
    setError('');
    if (step === 1) {
      const a = Number(age);
      if (!age || a < INPUT_LIMITS.age.min || a > INPUT_LIMITS.age.max) {
        setError(`Please enter a realistic value between ${INPUT_LIMITS.age.min} and ${INPUT_LIMITS.age.max}.`);
        return false;
      }
    }
    if (step === 2) {
      if (heightUnit === 'metric') {
        const h = Number(heightCm);
        if (!heightCm || h < INPUT_LIMITS.heightCm.min || h > INPUT_LIMITS.heightCm.max) {
          setError(`Please enter a realistic value between ${INPUT_LIMITS.heightCm.min} and ${INPUT_LIMITS.heightCm.max} cm.`);
          return false;
        }
      } else {
        const ft = Number(heightFt);
        const inch = Number(heightIn || 0);
        if (!heightFt || ft < INPUT_LIMITS.heightFt.min || ft > INPUT_LIMITS.heightFt.max) {
          setError(`Feet must be between ${INPUT_LIMITS.heightFt.min} and ${INPUT_LIMITS.heightFt.max}.`);
          return false;
        }
        if (inch < INPUT_LIMITS.heightIn.min || inch > INPUT_LIMITS.heightIn.max) {
          setError(`Inches must be between ${INPUT_LIMITS.heightIn.min} and ${INPUT_LIMITS.heightIn.max}.`);
          return false;
        }
      }
    }
    if (step === 3) {
      if (weightUnit === 'metric') {
        const w = Number(weightKg);
        if (!weightKg || w < INPUT_LIMITS.weightKg.min || w > INPUT_LIMITS.weightKg.max) {
          setError(`Please enter a realistic value between ${INPUT_LIMITS.weightKg.min} and ${INPUT_LIMITS.weightKg.max} kg.`);
          return false;
        }
      } else {
        const w = Number(weightLbs);
        if (!weightLbs || w < INPUT_LIMITS.weightLbs.min || w > INPUT_LIMITS.weightLbs.max) {
          setError(`Please enter a realistic value between ${INPUT_LIMITS.weightLbs.min} and ${INPUT_LIMITS.weightLbs.max} lbs.`);
          return false;
        }
      }
    }
    if (step === 6 && (waistCm || waistIn)) {
      if (waistUnit === 'metric') {
        const w = Number(waistCm);
        if (w < INPUT_LIMITS.waistCm.min || w > INPUT_LIMITS.waistCm.max) {
          setError(`Please enter a realistic value between ${INPUT_LIMITS.waistCm.min} and ${INPUT_LIMITS.waistCm.max} cm.`);
          return false;
        }
      } else {
        const w = Number(waistIn);
        if (w < INPUT_LIMITS.waistIn.min || w > INPUT_LIMITS.waistIn.max) {
          setError(`Please enter a realistic value between ${INPUT_LIMITS.waistIn.min} and ${INPUT_LIMITS.waistIn.max} in.`);
          return false;
        }
      }
    }
    return true;
  }, [step, age, heightUnit, heightCm, heightFt, heightIn, weightUnit, weightKg, weightLbs, waistUnit, waistCm, waistIn]);

  const next = useCallback(() => {
    if (!validate()) return;
    setDirection('left');
    setStep(s => Math.min(s + 1, totalSteps - 1));
  }, [validate]);

  const back = useCallback(() => {
    setError('');
    setDirection('right');
    if (step === 0) { onBack(); return; }
    setStep(s => s - 1);
  }, [step, onBack]);

  const handleCalculate = useCallback(() => {
    if (!validate()) return;
    const finalHeightCm = heightUnit === 'metric' ? Number(heightCm) : (Number(heightFt) * 30.48 + Number(heightIn || 0) * 2.54);
    const finalWeightKg = weightUnit === 'metric' ? Number(weightKg) : Number(weightLbs) * 0.453592;
    let finalWaist: number | undefined;
    if (waistCm || waistIn) {
      finalWaist = waistUnit === 'metric' ? Number(waistCm) : Number(waistIn) * 2.54;
      if (!finalWaist || finalWaist <= 0) finalWaist = undefined;
    }
    onCalculate({
      gender, age: Number(age), heightCm: finalHeightCm, weightKg: finalWeightKg,
      activityLevel, goal, waistCm: finalWaist,
    });
  }, [validate, heightUnit, heightCm, heightFt, heightIn, weightUnit, weightKg, weightLbs, waistCm, waistIn, waistUnit, onCalculate, gender, age, activityLevel, goal]);

  const isLastStep = step === totalSteps - 1;

  // Enter key to proceed
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        const tag = (document.activeElement?.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') {
          // Still proceed even from input
        }
        if (isLastStep) {
          handleCalculate();
        } else {
          next();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isLastStep, handleCalculate, next]);

  // Backspace key to go back (when not in input)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        const tag = (document.activeElement?.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        e.preventDefault();
        back();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [back]);

  const activities = [
    { value: 'sedentary', label: 'Sedentary', desc: 'Little or no exercise' },
    { value: 'light', label: 'Light', desc: '1 to 3 days per week' },
    { value: 'moderate', label: 'Moderate', desc: '3 to 5 days per week' },
    { value: 'active', label: 'Active', desc: '6 to 7 days per week' },
    { value: 'very_active', label: 'Very Active', desc: 'Physical job or twice daily' },
  ] as const;

  const goals = [
    { value: 'lose' as const, label: 'Lose Fat', emoji: '🔥' },
    { value: 'maintain' as const, label: 'Maintain', emoji: '⚖️' },
    { value: 'gain' as const, label: 'Gain Muscle', emoji: '💪' },
    { value: 'gain_weight' as const, label: 'Gain Weight', emoji: '📈' },
  ];

  const UnitToggle = ({ value, onChange }: { value: UnitSystem; onChange: (v: UnitSystem) => void }) => (
    <div className="flex gap-1 bg-muted p-1 w-fit mx-auto mb-4" style={{ borderRadius: '28px' }}>
      {(['metric', 'imperial'] as const).map(u => (
        <button key={u} onClick={() => onChange(u)}
          className={`px-4 py-1.5 text-sm font-medium transition-all duration-150 ${value === u ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
          style={{ borderRadius: '24px' }}>
          {u === 'metric' ? 'Metric' : 'Imperial'}
        </button>
      ))}
    </div>
  );

  const inputClass = "w-32 mx-auto block text-center text-3xl font-mono font-bold bg-white border-b-2 border-transparent focus:border-primary py-3 px-4 text-foreground focus:outline-none transition-all";
  const inputStyle = { borderRadius: '28px', minWidth: '140px' };

  const animClass = direction === 'left' ? 'animate-slide-left' : 'animate-slide-right';

  const steps = [
    // Step 0: Gender
    <div key="gender" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">What's your gender?</h2>
      <div className="flex gap-4 justify-center">
        {(['male', 'female'] as const).map(g => (
          <button key={g} onClick={() => setGender(g)}
            className={`px-8 py-4 font-semibold text-lg transition-all duration-150 active:animate-bounce-press min-h-[44px] ${gender === g ? 'bg-primary text-primary-foreground btn-glow shadow-lg' : 'glass-card text-foreground hover:shadow-lg'}`}
            style={{ borderRadius: '28px' }}>
            {g === 'male' ? '♂ Male' : '♀ Female'}
          </button>
        ))}
      </div>
    </div>,

    // Step 1: Age
    <div key="age" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">How old are you?</h2>
      <input type="number" value={age} onChange={e => setAge(sanitize(e.target.value))} placeholder="0"
        onKeyDown={blockKeys} onBlur={() => roundOnBlur(age, setAge)}
        min={INPUT_LIMITS.age.min} max={INPUT_LIMITS.age.max}
        className={inputClass} style={inputStyle} />
      <p className="text-sm text-white/70">Years</p>
    </div>,

    // Step 2: Height
    <div key="height" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">What's your height?</h2>
      <UnitToggle value={heightUnit} onChange={setHeightUnit} />
      {heightUnit === 'metric' ? (
        <div className="flex items-end justify-center gap-2">
          <input type="number" value={heightCm} onChange={e => handleHeightCmChange(e.target.value)} placeholder="0"
            onKeyDown={blockKeys} onBlur={() => roundOnBlur(heightCm, setHeightCm)}
            min={INPUT_LIMITS.heightCm.min} max={INPUT_LIMITS.heightCm.max}
            className={inputClass} style={inputStyle} />
          <span className="text-white/70 pb-3">cm</span>
        </div>
      ) : (
        <div className="flex items-end justify-center gap-3">
          <div className="flex items-end gap-1">
            <input type="number" value={heightFt} onChange={e => handleHeightFtInChange(e.target.value, heightIn)} placeholder="0"
              onKeyDown={blockKeys} onBlur={() => roundOnBlur(heightFt, setHeightFt)}
              min={INPUT_LIMITS.heightFt.min} max={INPUT_LIMITS.heightFt.max}
              className={inputClass} style={{ ...inputStyle, minWidth: '100px' }} />
            <span className="text-white/70 pb-3">ft</span>
          </div>
          <div className="flex items-end gap-1">
            <input type="number" value={heightIn} onChange={e => handleHeightFtInChange(heightFt, e.target.value)} placeholder="0"
              onKeyDown={blockKeys} onBlur={() => roundOnBlur(heightIn, setHeightIn)}
              min={INPUT_LIMITS.heightIn.min} max={INPUT_LIMITS.heightIn.max}
              className={inputClass} style={{ ...inputStyle, minWidth: '100px' }} />
            <span className="text-white/70 pb-3">in</span>
          </div>
        </div>
      )}
    </div>,

    // Step 3: Weight
    <div key="weight" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">What's your weight?</h2>
      <UnitToggle value={weightUnit} onChange={setWeightUnit} />
      <div className="flex items-end justify-center gap-2">
        <input type="number"
          value={weightUnit === 'metric' ? weightKg : weightLbs}
          onChange={e => weightUnit === 'metric' ? handleWeightKgChange(e.target.value) : handleWeightLbsChange(e.target.value)}
          placeholder="0"
          onKeyDown={blockKeys}
          onBlur={() => weightUnit === 'metric' ? roundOnBlur(weightKg, setWeightKg) : roundOnBlur(weightLbs, setWeightLbs)}
          min={weightUnit === 'metric' ? INPUT_LIMITS.weightKg.min : INPUT_LIMITS.weightLbs.min}
          max={weightUnit === 'metric' ? INPUT_LIMITS.weightKg.max : INPUT_LIMITS.weightLbs.max}
          className={inputClass} style={inputStyle} />
        <span className="text-white/70 pb-3">{weightUnit === 'metric' ? 'kg' : 'lbs'}</span>
      </div>
    </div>,

    // Step 4: Activity
    <div key="activity" className={`space-y-4 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">Activity Level?</h2>
      <div className="space-y-2 max-w-sm mx-auto">
        {activities.map(a => (
          <button key={a.value} onClick={() => setActivityLevel(a.value)}
            className={`w-full text-left px-4 py-3 transition-all duration-150 active:animate-bounce-press min-h-[44px] ${activityLevel === a.value ? 'bg-primary text-primary-foreground btn-glow shadow-lg' : 'glass-card text-foreground hover:shadow-lg'}`}
            style={{ borderRadius: '28px' }}>
            <span className="font-semibold">{a.label}</span>
            <span className="text-sm opacity-75 ml-2">{a.desc}</span>
          </button>
        ))}
      </div>
    </div>,

    // Step 5: Goal
    <div key="goal" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">What's your goal?</h2>
      <div className="flex flex-wrap gap-3 justify-center">
        {goals.map(g => (
          <button key={g.value} onClick={() => setGoal(g.value)}
            className={`px-6 py-4 font-semibold text-lg transition-all duration-150 active:animate-bounce-press min-h-[44px] ${goal === g.value ? 'bg-primary text-primary-foreground btn-glow shadow-lg' : 'glass-card text-foreground hover:shadow-lg'}`}
            style={{ borderRadius: '28px' }}>
            <span className="mr-2">{g.emoji}</span>{g.label}
          </button>
        ))}
      </div>
    </div>,

    // Step 6: Waist
    <div key="waist" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">Waist Size <span className="text-white/60 text-base">(optional)</span></h2>
      <UnitToggle value={waistUnit} onChange={setWaistUnit} />
      <div className="flex items-end justify-center gap-2">
        <input type="number"
          value={waistUnit === 'metric' ? waistCm : waistIn}
          onChange={e => waistUnit === 'metric' ? handleWaistCmChange(e.target.value) : handleWaistInChange(e.target.value)}
          placeholder="0"
          onKeyDown={blockKeys}
          onBlur={() => waistUnit === 'metric' ? roundOnBlur(waistCm, setWaistCm) : roundOnBlur(waistIn, setWaistIn)}
          min={waistUnit === 'metric' ? INPUT_LIMITS.waistCm.min : INPUT_LIMITS.waistIn.min}
          max={waistUnit === 'metric' ? INPUT_LIMITS.waistCm.max : INPUT_LIMITS.waistIn.max}
          className={inputClass} style={inputStyle} />
        <span className="text-white/70 pb-3">{waistUnit === 'metric' ? 'cm' : 'in'}</span>
      </div>
    </div>,
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      {/* Progress bar */}
      <div className="w-full max-w-md mb-8">
        <div className="flex justify-between text-xs text-white/70 mb-2">
          <span>Step {step + 1} of {totalSteps}</span>
          <span>{Math.round(((step + 1) / totalSteps) * 100)}%</span>
        </div>
        <div className="h-1.5 bg-white/30 overflow-hidden" style={{ borderRadius: '28px' }}>
          <div className="h-full bg-primary transition-all duration-500 ease-out"
            style={{ width: `${((step + 1) / totalSteps) * 100}%`, borderRadius: '28px' }} />
        </div>
      </div>

      {/* Step content */}
      <div className="w-full max-w-md min-h-[280px] flex flex-col justify-center">
        {steps[step]}
        {error && <p className="text-destructive text-sm text-center mt-3 font-semibold bg-white/90 py-2 px-3" style={{ borderRadius: '16px' }}>{error}</p>}
      </div>

      {/* Navigation */}
      <div className="flex gap-3 mt-8 w-full max-w-md">
        <button onClick={back}
          className="flex items-center gap-1 px-5 py-3 bg-white/90 text-foreground font-medium transition-all duration-150 hover:shadow-lg active:animate-bounce-press min-h-[44px]"
          style={{ borderRadius: '28px' }}>
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex-1" />
        {isLastStep && (
          <button onClick={() => { setWaistCm(''); setWaistIn(''); handleCalculate(); }}
            className="flex items-center gap-1 px-5 py-3 bg-white/90 text-muted-foreground font-medium transition-all duration-150 hover:shadow-lg active:animate-bounce-press min-h-[44px]"
            style={{ borderRadius: '28px' }}>
            <SkipForward className="w-4 h-4" /> Skip
          </button>
        )}
        <button onClick={isLastStep ? handleCalculate : next}
          className="flex items-center gap-1 px-6 py-3 bg-primary text-primary-foreground font-semibold transition-all duration-150 btn-glow hover:brightness-110 active:animate-bounce-press min-h-[44px]"
          style={{ borderRadius: '28px' }}>
          {isLastStep ? <><Calculator className="w-4 h-4" /> Calculate</> : <>Next <ChevronRight className="w-4 h-4" /></>}
        </button>
      </div>
    </div>
  );
}
