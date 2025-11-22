import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle2, XCircle, AlertCircle } from "lucide-react";

interface PasswordAnalysis {
  strength: number;
  label: string;
  color: string;
  entropy: number;
  timeToCrack: string;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumbers: boolean;
  hasSpecial: boolean;
  length: number;
  suggestions: string[];
}

const PasswordAnalyzer = () => {
  const [password, setPassword] = useState("");
  const [analysis, setAnalysis] = useState<PasswordAnalysis | null>(null);

  const analyzePassword = (pwd: string): PasswordAnalysis => {
    const length = pwd.length;
    const hasUppercase = /[A-Z]/.test(pwd);
    const hasLowercase = /[a-z]/.test(pwd);
    const hasNumbers = /[0-9]/.test(pwd);
    const hasSpecial = /[^A-Za-z0-9]/.test(pwd);

    // Calculate character set size
    let charsetSize = 0;
    if (hasLowercase) charsetSize += 26;
    if (hasUppercase) charsetSize += 26;
    if (hasNumbers) charsetSize += 10;
    if (hasSpecial) charsetSize += 32;

    // Calculate entropy
    const entropy = length * Math.log2(charsetSize || 1);

    // Determine strength
    let strength = 0;
    let label = "Very Weak";
    let color = "weak";

    if (length >= 8) strength += 20;
    if (length >= 12) strength += 20;
    if (length >= 16) strength += 10;
    if (hasUppercase) strength += 15;
    if (hasLowercase) strength += 15;
    if (hasNumbers) strength += 10;
    if (hasSpecial) strength += 10;

    if (strength >= 80) {
      label = "Very Strong";
      color = "success";
    } else if (strength >= 60) {
      label = "Strong";
      color = "success";
    } else if (strength >= 40) {
      label = "Medium";
      color = "warning";
    } else if (strength >= 20) {
      label = "Weak";
      color = "weak";
    }

    // Estimate time to crack (simplified)
    const combinations = Math.pow(charsetSize, length);
    const attemptsPerSecond = 1e9; // 1 billion attempts per second
    const seconds = combinations / attemptsPerSecond;
    
    let timeToCrack = "";
    if (seconds < 1) timeToCrack = "< 1 second";
    else if (seconds < 60) timeToCrack = `${Math.round(seconds)} seconds`;
    else if (seconds < 3600) timeToCrack = `${Math.round(seconds / 60)} minutes`;
    else if (seconds < 86400) timeToCrack = `${Math.round(seconds / 3600)} hours`;
    else if (seconds < 31536000) timeToCrack = `${Math.round(seconds / 86400)} days`;
    else if (seconds < 31536000 * 100) timeToCrack = `${Math.round(seconds / 31536000)} years`;
    else timeToCrack = "centuries+";

    // Generate suggestions
    const suggestions: string[] = [];
    if (length < 12) suggestions.push("Use at least 12 characters");
    if (!hasUppercase) suggestions.push("Add uppercase letters");
    if (!hasLowercase) suggestions.push("Add lowercase letters");
    if (!hasNumbers) suggestions.push("Include numbers");
    if (!hasSpecial) suggestions.push("Add special characters (!@#$%^&*)");
    if (suggestions.length === 0) suggestions.push("Excellent password! 🔒");

    return {
      strength,
      label,
      color,
      entropy,
      timeToCrack,
      hasUppercase,
      hasLowercase,
      hasNumbers,
      hasSpecial,
      length,
      suggestions,
    };
  };

  useEffect(() => {
    if (password) {
      setAnalysis(analyzePassword(password));
    } else {
      setAnalysis(null);
    }
  }, [password]);

  return (
    <Card className="p-6 space-y-6 bg-card border-border hover:shadow-lg transition-shadow">
      <div className="flex items-center gap-3">
        <Shield className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold text-foreground">Password Strength Analyzer</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-2 block">
            Enter Password to Analyze
          </label>
          <Input
            type="password"
            placeholder="Type your password..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-secondary border-border text-foreground font-mono"
          />
        </div>

        {analysis && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Strength: {analysis.label}</span>
                <span className="text-sm text-muted-foreground">{analysis.strength}%</span>
              </div>
              <Progress 
                value={analysis.strength} 
                className="h-2"
                style={{
                  background: 'hsl(var(--secondary))',
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Entropy</p>
                <p className="text-lg font-mono font-bold text-primary">
                  {analysis.entropy.toFixed(1)} bits
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Time to Crack</p>
                <p className="text-lg font-mono font-bold text-accent">
                  {analysis.timeToCrack}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Character Types</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant={analysis.hasUppercase ? "default" : "secondary"} className="gap-1">
                  {analysis.hasUppercase ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  Uppercase
                </Badge>
                <Badge variant={analysis.hasLowercase ? "default" : "secondary"} className="gap-1">
                  {analysis.hasLowercase ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  Lowercase
                </Badge>
                <Badge variant={analysis.hasNumbers ? "default" : "secondary"} className="gap-1">
                  {analysis.hasNumbers ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  Numbers
                </Badge>
                <Badge variant={analysis.hasSpecial ? "default" : "secondary"} className="gap-1">
                  {analysis.hasSpecial ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  Special
                </Badge>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Suggestions</p>
              <ul className="space-y-1">
                {analysis.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <AlertCircle className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />
                    <span className="text-foreground">{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default PasswordAnalyzer;
