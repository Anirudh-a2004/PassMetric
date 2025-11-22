import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, List, Sparkles } from "lucide-react";
import { toast } from "sonner";

const WordlistGenerator = () => {
  const [baseWords, setBaseWords] = useState("");
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSpecial, setIncludeSpecial] = useState(false);
  const [includeCaps, setIncludeCaps] = useState(true);
  const [minLength, setMinLength] = useState(8);
  const [maxLength, setMaxLength] = useState(16);
  const [wordlist, setWordlist] = useState<string[]>([]);

  const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
  const allCaps = (str: string) => str.toUpperCase();

  const generateWordlist = () => {
    if (!baseWords.trim()) {
      toast.error("Please enter at least one base word");
      return;
    }

    const words = baseWords.split(/[,\n]/).map(w => w.trim()).filter(w => w);
    const generated = new Set<string>();

    words.forEach(word => {
      // Base word
      if (word.length >= minLength && word.length <= maxLength) {
        generated.add(word);
      }

      // Capitalized variations
      if (includeCaps) {
        const cap = capitalize(word);
        if (cap.length >= minLength && cap.length <= maxLength) {
          generated.add(cap);
        }
        const upper = allCaps(word);
        if (upper.length >= minLength && upper.length <= maxLength) {
          generated.add(upper);
        }
      }

      // Number variations
      if (includeNumbers) {
        for (let i = 0; i <= 999; i++) {
          const withNum = `${word}${i}`;
          if (withNum.length >= minLength && withNum.length <= maxLength) {
            generated.add(withNum);
          }
          
          if (includeCaps) {
            const capNum = `${capitalize(word)}${i}`;
            if (capNum.length >= minLength && capNum.length <= maxLength) {
              generated.add(capNum);
            }
          }
          
          if (i >= 100) break; // Limit iterations for performance
        }

        // Common year patterns
        const years = [2020, 2021, 2022, 2023, 2024];
        years.forEach(year => {
          const withYear = `${word}${year}`;
          if (withYear.length >= minLength && withYear.length <= maxLength) {
            generated.add(withYear);
          }
        });
      }

      // Special character variations
      if (includeSpecial) {
        const specials = ['!', '@', '#', '$', '*'];
        specials.forEach(char => {
          const withSpecial = `${word}${char}`;
          if (withSpecial.length >= minLength && withSpecial.length <= maxLength) {
            generated.add(withSpecial);
          }
          
          if (includeNumbers) {
            for (let i = 0; i <= 99; i++) {
              const combined = `${word}${i}${char}`;
              if (combined.length >= minLength && combined.length <= maxLength) {
                generated.add(combined);
              }
              if (i >= 20) break;
            }
          }
        });
      }

      // Leet speak variations
      const leetMap: { [key: string]: string } = {
        'a': '4', 'e': '3', 'i': '1', 'o': '0', 's': '5', 't': '7'
      };
      let leetWord = word.toLowerCase();
      Object.entries(leetMap).forEach(([letter, num]) => {
        leetWord = leetWord.replace(new RegExp(letter, 'g'), num);
      });
      if (leetWord !== word && leetWord.length >= minLength && leetWord.length <= maxLength) {
        generated.add(leetWord);
      }
    });

    const list = Array.from(generated).sort();
    setWordlist(list);
    toast.success(`Generated ${list.length} passwords`);
  };

  const downloadWordlist = () => {
    if (wordlist.length === 0) {
      toast.error("Generate a wordlist first");
      return;
    }

    const blob = new Blob([wordlist.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wordlist.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Wordlist downloaded!");
  };

  return (
    <Card className="p-6 space-y-6 bg-card border-border hover:shadow-lg transition-shadow">
      <div className="flex items-center gap-3">
        <List className="w-6 h-6 text-accent" />
        <h2 className="text-2xl font-bold text-foreground">Custom Wordlist Generator</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-2 block">
            Base Words (comma or line separated)
          </label>
          <textarea
            placeholder="password, admin, user&#10;welcome, login"
            value={baseWords}
            onChange={(e) => setBaseWords(e.target.value)}
            className="w-full min-h-[100px] px-3 py-2 bg-secondary border border-border rounded-md text-foreground font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Min Length
            </label>
            <Input
              type="number"
              value={minLength}
              onChange={(e) => setMinLength(parseInt(e.target.value) || 1)}
              className="bg-secondary border-border text-foreground"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Max Length
            </label>
            <Input
              type="number"
              value={maxLength}
              onChange={(e) => setMaxLength(parseInt(e.target.value) || 20)}
              className="bg-secondary border-border text-foreground"
            />
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">Options</p>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="caps" 
                checked={includeCaps}
                onCheckedChange={(checked) => setIncludeCaps(checked as boolean)}
              />
              <Label htmlFor="caps" className="text-sm cursor-pointer">
                Include capitalization variations
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="numbers" 
                checked={includeNumbers}
                onCheckedChange={(checked) => setIncludeNumbers(checked as boolean)}
              />
              <Label htmlFor="numbers" className="text-sm cursor-pointer">
                Append numbers (0-99, years)
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="special" 
                checked={includeSpecial}
                onCheckedChange={(checked) => setIncludeSpecial(checked as boolean)}
              />
              <Label htmlFor="special" className="text-sm cursor-pointer">
                Add special characters (!@#$*)
              </Label>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button 
            onClick={generateWordlist}
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Generate Wordlist
          </Button>
          <Button 
            onClick={downloadWordlist}
            variant="secondary"
            disabled={wordlist.length === 0}
            className="bg-secondary hover:bg-secondary/80"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        </div>

        {wordlist.length > 0 && (
          <div className="space-y-2 animate-in fade-in duration-300">
            <div className="flex justify-between items-center">
              <p className="text-sm font-medium text-muted-foreground">
                Preview ({wordlist.length} entries)
              </p>
            </div>
            <ScrollArea className="h-[300px] w-full rounded-md border border-border bg-secondary p-4">
              <div className="space-y-1 font-mono text-sm">
                {wordlist.slice(0, 1000).map((word, index) => (
                  <div key={index} className="text-foreground hover:text-primary transition-colors">
                    {word}
                  </div>
                ))}
                {wordlist.length > 1000 && (
                  <div className="text-muted-foreground italic">
                    ... and {wordlist.length - 1000} more
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    </Card>
  );
};

export default WordlistGenerator;
