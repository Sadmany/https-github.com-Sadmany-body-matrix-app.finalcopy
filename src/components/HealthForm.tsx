import { useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calculator, SkipForward } from 'lucide-react';
import type { HealthInputs } from '@/lib/calculations';

interface HealthFormProps {
  onCalculate: (inputs: HealthInputs) => void;
  onBack: () => void;
}

type UnitSystem = 'metric' | 'imperial';

const blockKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (e.key === '-' || e.key === 'e' || e.key === 'E') e.preventDefault();
};

const clampOnBlur = (setter: (v: string) => void) => (e: React.FocusEvent<HTMLInputElement>) => {
  const val = e.target.value;
  if (!val) return;
  const num = parseFloat(val);
  if (num < 0) { setter('0'); return; }
  setter(String(Math.round(num * 100) / 100));
};

const INPUT_LIMITS = {
  age: { min: 5, max: 110, label: 'age', unit: '' },
  heightCm: { min: 54, max: 272, label: 'height', unit: 'cm' },
  heightFt: { min: 1, max: 8, label: 'feet', unit: 'ft' },
  heightIn: { min: 0, max: 11, label: 'inches', unit: 'in' },
  weightKg: { min: 2, max: 300, label: 'weight', unit: 'kg' },
  weightLbs: { min: 4, max: 660, label: 'weight', unit: 'lbs' },
  waistCm: { min: 40, max: 200, label: 'waist', unit: 'cm' },
  waistIn: { min: 15, max: 79, label: 'waist', unit: 'in' },
};

function validateField(key: keyof typeof INPUT_LIMITS, value: string): string | null {
  if (!value) return null;
  const num = Number(value);
  const lim = INPUT_LIMITS[key];
  if (num < lim.min || num > lim.max) {
    return `Please enter a realistic value between ${lim.min} and ${lim.max}.`;
  }
  return null;
}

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
  const [fieldError, setFieldError] = useState('');

  const totalSteps = 7;

  // Sync helpers
  const handleHeightCmChange = (val: string) => {
    setHeightCm(val);
    setFieldError(val ? (validateField('heightCm', val) || '') : '');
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
    setHeightFt(ft);
    setHeightIn(inches);
    if (ft) setFieldError(validateField('heightFt', ft) || '');
    if (inches) {
      const inErr = validateField('heightIn', inches);
      if (inErr) setFieldError(inErr);
    }
    const totalCm = (Number(ft || 0) * 30.48) + (Number(inches || 0) * 2.54);
    if (ft || inches) {
      setHeightCm(String(Math.round(totalCm * 10) / 10));
    } else {
      setHeightCm('');
    }
  };

  const handleWeightKgChange = (val: string) => {
    setWeightKg(val);
    setFieldError(val ? (validateField('weightKg', val) || '') : '');
    if (val) {
      setWeightLbs(String(Math.round(Number(val) * 2.2046 * 10) / 10));
    } else {
      setWeightLbs('');
    }
  };

  const handleWeightLbsChange = (val: string) => {
    setWeightLbs(val);
    setFieldError(val ? (validateField('weightLbs', val) || '') : '');
    if (val) {
      setWeightKg(String(Math.round(Number(val) / 2.2046 * 10) / 10));
    } else {
      setWeightKg('');
    }
  };

  const handleWaistCmChange = (val: string) => {
    setWaistCm(val);
    setFieldError(val ? (validateField('waistCm', val) || '') : '');
    if (val) {
      setWaistIn(String(Math.round(Number(val) / 2.54 * 10) / 10));
    } else {
      setWaistIn('');
    }
  };

  const handleWaistInChange = (val: string) => {
    setWaistIn(val);
    setFieldError(val ? (validateField('waistIn', val) || '') : '');
    if (val) {
      setWaistCm(String(Math.round(Number(val) * 2.54 * 10) / 10));
    } else {
      setWaistCm('');
    }
  };

  const validate = useCallback((): boolean => {
    setError('');
    setFieldError('');
    if (step === 1) {
      const err = validateField('age', age);
      if (!age || err) { setError(err || 'Please enter your age.'); return false; }
    }
    if (step === 2) {
      if (heightUnit === 'metric') {
        const err = validateField('heightCm', heightCm);
        if (!heightCm || err) { setError(err || 'Please enter your height.'); return false; }
      } else {
        const ftErr = validateField('heightFt', heightFt);
        if (!heightFt || ftErr) { setError(ftErr || 'Please enter your height.'); return false; }
        if (heightIn) {
          const inErr = validateField('heightIn', heightIn);
          if (inErr) { setError(inErr); return false; }
        }
      }
    }
    if (step === 3) {
      if (weightUnit === 'metric') {
        const err = validateField('weightKg', weightKg);
        if (!weightKg || err) { setError(err || 'Please enter your weight.'); return false; }
      } else {
        const err = validateField('weightLbs', weightLbs);
        if (!weightLbs || err) { setError(err || 'Please enter your weight.'); return false; }
      }
    }
    if (step === 6) {
      if (waistUnit === 'metric' && waistCm) {
        const err = validateField('waistCm', waistCm);
        if (err) { setError(err); return false; }
      }
      if (waistUnit === 'imperial' && waistIn) {
        const err = validateField('waistIn', waistIn);
        if (err) { setError(err); return false; }
      }
    }
    return true;
  }, [step, age, heightUnit, heightCm, heightFt, heightIn, weightUnit, weightKg, weightLbs, waistUnit, waistCm, waistIn]);

  const next = () => {
    if (!validate()) return;
    setDirection('left');
    setFieldError('');
    setStep(s => Math.min(s + 1, totalSteps - 1));
  };

  const back = () => {
    setError('');
    setFieldError('');
    setDirection('right');
    if (step === 0) { onBack(); return; }
    setStep(s => s - 1);
  };

  const handleCalculate = () => {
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
  };

  // Keyboard shortcuts: Enter = next, Backspace = back
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const active = document.activeElement;
      const isInput = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT');

      if (e.key === 'Enter') {
        const isLast = step === totalSteps - 1;
        if (isLast) {
          handleCalculate();
        } else {
          next();
        }
      }

      if (e.key === 'Backspace' && !isInput) {
        e.preventDefault();
        back();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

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
    { value: 'gain_weight' as const, label: 'Gain Weight', emoji: '⬆️' },
  ];

  const inputClass = "w-32 text-center text-3xl font-mono font-bold bg-secondary border border-border rounded-xl py-3 px-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all";

  const UnitToggle = ({ value, onChange }: { value: UnitSystem; onChange: (v: UnitSystem) => void }) => (
    <div className="flex gap-1 bg-secondary rounded-lg p-1 w-fit mx-auto mb-4">
      {(['metric', 'imperial'] as const).map(u => (
        <button key={u} onClick={() => onChange(u)}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-150 ${value === u ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
          {u === 'metric' ? 'Metric' : 'Imperial'}
        </button>
      ))}
    </div>
  );

  const animClass = direction === 'left' ? 'animate-slide-left' : 'animate-slide-right';

  const steps = [
    // Step 0: Gender
    <div key="gender" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">What's your gender?</h2>
      <div className="flex gap-4 justify-center">
        {(['male', 'female'] as const).map(g => (
          <button key={g} onClick={() => setGender(g)}
            className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-150 active:scale-95 min-h-[44px] ${gender === g ? 'bg-primary text-primary-foreground btn-glow' : 'glass-card text-foreground hover:border-primary/40'}`}>
            {g === 'male' ? '♂ Male' : '♀ Female'}
          </button>
        ))}
      </div>
    </div>,

    // Step 1: Age
    <div key="age" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">How old are you?</h2>
      <input type="number" value={age} onChange={e => { setAge(e.target.value); setFieldError(e.target.value ? (validateField('age', e.target.value) || '') : ''); }}
        placeholder="0" min={0} onKeyDown={blockKeys} onBlur={clampOnBlur(setAge)}
        className={inputClass} />
      <p className="text-sm text-muted-foreground">Years</p>
      {fieldError && step === 1 && <p className="text-destructive text-sm">{fieldError}</p>}
    </div>,

    // Step 2: Height
    <div key="height" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">What's your height?</h2>
      <UnitToggle value={heightUnit} onChange={setHeightUnit} />
      {heightUnit === 'metric' ? (
        <div className="flex items-end justify-center gap-2">
          <input type="number" value={heightCm} onChange={e => handleHeightCmChange(e.target.value)} placeholder="0"
            min={0} onKeyDown={blockKeys} onBlur={clampOnBlur(setHeightCm)}
            className={inputClass} />
          <span className="text-muted-foreground pb-3">cm</span>
        </div>
      ) : (
        <div className="flex items-end justify-center gap-3">
          <div className="flex items-end gap-1">
            <input type="number" value={heightFt} onChange={e => handleHeightFtInChange(e.target.value, heightIn)} placeholder="0"
              min={0} onKeyDown={blockKeys} onBlur={clampOnBlur(setHeightFt)}
              className="w-20 text-center text-3xl font-mono font-bold bg-secondary border border-border rounded-xl py-3 px-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" />
            <span className="text-muted-foreground pb-3">ft</span>
          </div>
          <div className="flex items-end gap-1">
            <input type="number" value={heightIn} onChange={e => handleHeightFtInChange(heightFt, e.target.value)} placeholder="0"
              min={0} onKeyDown={blockKeys} onBlur={clampOnBlur(setHeightIn)}
              className="w-20 text-center text-3xl font-mono font-bold bg-secondary border border-border rounded-xl py-3 px-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" />
            <span className="text-muted-foreground pb-3">in</span>
          </div>
        </div>
      )}
      {fieldError && step === 2 && <p className="text-destructive text-sm">{fieldError}</p>}
    </div>,

    // Step 3: Weight
    <div key="weight" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">What's your weight?</h2>
      <UnitToggle value={weightUnit} onChange={setWeightUnit} />
      <div className="flex items-end justify-center gap-2">
        <input type="number"
          value={weightUnit === 'metric' ? weightKg : weightLbs}
          onChange={e => weightUnit === 'metric' ? handleWeightKgChange(e.target.value) : handleWeightLbsChange(e.target.value)}
          placeholder="0" min={0} onKeyDown={blockKeys}
          onBlur={clampOnBlur(weightUnit === 'metric' ? setWeightKg : setWeightLbs)}
          className={inputClass} />
        <span className="text-muted-foreground pb-3">{weightUnit === 'metric' ? 'kg' : 'lbs'}</span>
      </div>
      {fieldError && step === 3 && <p className="text-destructive text-sm">{fieldError}</p>}
    </div>,

    // Step 4: Activity
    <div key="activity" className={`space-y-4 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">Activity Level?</h2>
      <div className="space-y-2 max-w-sm mx-auto">
        {activities.map(a => (
          <button key={a.value} onClick={() => setActivityLevel(a.value)}
            className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-150 active:scale-95 min-h-[44px] ${activityLevel === a.value ? 'bg-primary text-primary-foreground btn-glow' : 'glass-card text-foreground hover:border-primary/40'}`}>
            <span className="font-semibold">{a.label}</span>
            <span className="text-sm opacity-75 ml-2">{a.desc}</span>
          </button>
        ))}
      </div>
    </div>,

    // Step 5: Goal
    <div key="goal" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">What's your goal?</h2>
      <div className="flex flex-wrap gap-3 justify-center">
        {goals.map(g => (
          <button key={g.value} onClick={() => setGoal(g.value)}
            className={`px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-150 active:scale-95 min-h-[44px] ${goal === g.value ? 'bg-primary text-primary-foreground btn-glow' : 'glass-card text-foreground hover:border-primary/40'}`}>
            <span className="mr-2">{g.emoji}</span>{g.label}
          </button>
        ))}
      </div>
    </div>,

    // Step 6: Waist
    <div key="waist" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">Waist Size <span className="text-muted-foreground text-base">(optional)</span></h2>
      <UnitToggle value={waistUnit} onChange={setWaistUnit} />
      <div className="flex items-end justify-center gap-2">
        <input type="number"
          value={waistUnit === 'metric' ? waistCm : waistIn}
          onChange={e => waistUnit === 'metric' ? handleWaistCmChange(e.target.value) : handleWaistInChange(e.target.value)}
          placeholder="0" min={0} onKeyDown={blockKeys}
          onBlur={clampOnBlur(waistUnit === 'metric' ? setWaistCm : setWaistIn)}
          className={inputClass} />
        <span className="text-muted-foreground pb-3">{waistUnit === 'metric' ? 'cm' : 'in'}</span>
      </div>
      {fieldError && step === 6 && <p className="text-destructive text-sm">{fieldError}</p>}
    </div>,
  ];

  const isLastStep = step === totalSteps - 1;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      {/* Progress bar */}
      <div className="w-full max-w-md mb-8">
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          <span>Step {step + 1} of {totalSteps}</span>
          <span>{Math.round(((step + 1) / totalSteps) * 100)}%</span>
        </div>
        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
            style={{ width: `${((step + 1) / totalSteps) * 100}%` }} />
        </div>
      </div>

      {/* Step content */}
      <div className="w-full max-w-md min-h-[280px] flex flex-col justify-center">
        {steps[step]}
        {error && <p className="text-destructive text-sm text-center mt-3">{error}</p>}
      </div>

      {/* Navigation */}
      <div className="flex gap-3 mt-8 w-full max-w-md">
        <button onClick={back}
          className="flex items-center gap-1 px-5 py-3 rounded-xl border border-border text-foreground font-medium transition-all duration-150 hover:border-primary/40 active:scale-95 min-h-[44px]">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex-1" />
        {isLastStep && (
          <button onClick={() => { setWaistCm(''); setWaistIn(''); handleCalculate(); }}
            className="flex items-center gap-1 px-5 py-3 rounded-xl border border-border text-muted-foreground font-medium transition-all duration-150 hover:border-primary/40 active:scale-95 min-h-[44px]">
            <SkipForward className="w-4 h-4" /> Skip
          </button>
        )}
        <button onClick={isLastStep ? handleCalculate : next}
          className="flex items-center gap-1 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold transition-all duration-150 btn-glow hover:brightness-110 active:scale-95 min-h-[44px]">
          {isLastStep ? <><Calculator className="w-4 h-4" /> Calculate</> : <>Next <ChevronRight className="w-4 h-4" /></>}
        </button>
      </div>
    </div>
  );
}
