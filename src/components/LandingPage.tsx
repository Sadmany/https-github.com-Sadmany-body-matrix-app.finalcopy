import { Activity, Brain, Droplets, Flame, Heart, Scale, Target, Ruler } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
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
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl w-full text-center space-y-10">
        {/* Logo */}
        <div className="space-y-4 animate-fade-up" style={{ animationDelay: '0ms' }}>
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold text-primary glow-text tracking-wider">
            BODY<span className="text-foreground">MATRIX</span>
          </h1>
          <h2 className="font-heading text-xl sm:text-2xl font-semibold text-accent tracking-wide">
            Smart Health Tracker
          </h2>
          <p className="text-muted-foreground text-lg sm:text-xl max-w-xl mx-auto leading-relaxed">
            Your personal health calculator. Get instant insights into your body composition, metabolism, and nutrition, all in one place.
          </p>
        </div>

        {/* CTA */}
        <div className="animate-fade-up" style={{ animationDelay: '200ms' }}>
          <button
            onClick={onGetStarted}
            className="px-10 py-4 bg-primary text-primary-foreground font-heading font-bold text-lg rounded-xl btn-glow transition-all duration-150 hover:brightness-110 active:scale-95 min-h-[44px]"
          >
            Get Started
          </button>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 animate-fade-up" style={{ animationDelay: '400ms' }}>
          {features.map((f, i) => (
            <div
              key={f.label}
              className="glass-card p-4 flex flex-col items-center gap-2 hover:border-primary/40 transition-colors duration-200"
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
          <h3 className="font-heading text-lg font-bold text-accent">Scan Me</h3>
          <div className="glass-card p-4 inline-block">
            <QRCodeCanvas
              value="https://body-matrix-app.lovable.app/"
              size={160}
              bgColor="transparent"
              fgColor="hsl(175, 80%, 50%)"
              level="M"
            />
          </div>
          <p className="text-sm text-muted-foreground">Scan to access on a different device</p>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 mt-16 text-center text-sm text-muted-foreground space-y-2">
        <p>© 2026 Sadman Sakib Amlan. All rights reserved.</p>
        <button
          onClick={() => setShowPrivacy(true)}
          className="underline hover:text-primary transition-colors duration-150"
        >
          Privacy Policy
        </button>
      </footer>

      {/* Privacy Modal */}
      {showPrivacy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm" onClick={() => setShowPrivacy(false)}>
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
              className="w-full py-2 bg-primary text-primary-foreground font-semibold rounded-lg transition-all duration-150 active:scale-95"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
