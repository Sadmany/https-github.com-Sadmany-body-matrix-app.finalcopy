import { Activity, Brain, Droplets, Flame, Heart, Scale, Target, Ruler } from 'lucide-react';
import { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

interface LandingPageProps {
  onGetStarted: () => void;
}

const features = [
  { icon: Scale, label: 'BMI', desc: 'Body Mass Index' },
  { icon: Flame, label: 'BMR', desc: 'Basal Metabolic Rate' },
  { icon: Activity, label: 'TDEE', desc: 'Daily Energy Expenditure' },
  { icon: Brain, label: 'LBM', desc: 'Lean Body Mass' },
  { icon: Target, label: 'IBW', desc: 'Ideal Body Weight' },
  { icon: Heart, label: 'Macros', desc: 'Daily Macro Split' },
  { icon: Droplets, label: 'Hydration', desc: 'Water Intake' },
  { icon: Ruler, label: 'WHtR', desc: 'Waist to Height Ratio' },
];

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const [showPrivacy, setShowPrivacy] = useState(false);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden">
      <div className="relative z-10 max-w-4xl w-full text-center space-y-10">
        {/* Logo */}
        <div className="space-y-4 animate-fade-up" style={{ animationDelay: '0ms' }}>
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold glow-text tracking-wider">
            BODY<span className="text-white/80">MATRIX</span>
          </h1>
          <h2 className="font-heading text-xl sm:text-2xl font-semibold text-white tracking-wide">
            Smart Health Tracker
          </h2>
          <p className="text-white/80 text-lg sm:text-xl max-w-xl mx-auto leading-relaxed">
            Your personal health calculator. Get instant insights into your body composition, metabolism, and nutrition, all in one place.
          </p>
        </div>

        {/* CTA */}
        <div className="animate-fade-up" style={{ animationDelay: '200ms' }}>
          <button
            onClick={onGetStarted}
            className="px-10 py-4 bg-primary text-primary-foreground font-heading font-bold text-lg rounded-lg btn-glow transition-all duration-150 hover:brightness-110 active:animate-bounce-press min-h-[44px]"
            style={{ borderRadius: '28px' }}
          >
            Get Started
          </button>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" style={{ animationDelay: '400ms' }}>
          {features.map((f, i) => (
            <div
              key={f.label}
              className="glass-card flex flex-col items-center gap-2 hover:shadow-lg transition-shadow duration-200 animate-fade-up"
              style={{ animationDelay: `${400 + i * 50}ms` }}
            >
              <f.icon className="w-6 h-6 text-primary" />
              <span className="font-heading text-sm font-semibold text-foreground">{f.label}</span>
              <span className="text-xs text-muted-foreground">{f.desc}</span>
            </div>
          ))}
        </div>

        {/* QR Code Section */}
        <div className="animate-fade-up flex flex-col items-center gap-3" style={{ animationDelay: '600ms' }}>
          <h3 className="font-heading text-lg font-bold text-white">Scan Me</h3>
          <div className="glass-card inline-block">
            <QRCodeCanvas
              value="https://body-matrix-app.lovable.app/"
              size={160}
              bgColor="#FFFFFF"
              fgColor="#FF6D00"
              level="M"
            />
          </div>
          <p className="text-sm text-white/70">Scan to access on a different device</p>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 mt-16 text-center text-sm text-white/70 space-y-2">
        <p>&copy; 2026 BodyMatrix. All rights reserved.</p>
        <button
          onClick={() => setShowPrivacy(true)}
          className="underline hover:text-white transition-colors duration-150"
        >
          Privacy Policy
        </button>
      </footer>

      {/* Privacy Modal */}
      {showPrivacy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowPrivacy(false)}>
          <div className="glass-card-glow max-w-lg w-full p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <h2 className="font-heading text-xl font-bold text-primary">Privacy Policy</h2>
            <ul className="space-y-2 text-sm text-muted-foreground leading-relaxed">
              <li>• No personal data is collected or stored on any server.</li>
              <li>• All calculations happen locally in your browser.</li>
              <li>• No cookies are used for tracking.</li>
              <li>• This app is for informational purposes only and is not a substitute for professional medical advice.</li>
            </ul>
            <button
              onClick={() => setShowPrivacy(false)}
              className="w-full py-2 bg-primary text-primary-foreground font-semibold transition-all duration-150 active:animate-bounce-press"
              style={{ borderRadius: '28px' }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
