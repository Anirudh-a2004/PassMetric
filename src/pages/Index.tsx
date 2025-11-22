import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PasswordAnalyzer from "@/components/PasswordAnalyzer";
import WordlistGenerator from "@/components/WordlistGenerator";
import { Shield, Terminal } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <header className="text-center mb-12 space-y-4">
          <div className="mb-4">
            <h1 className="text-5xl font-bold text-gradient-cyber">
              PassMetric
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Advanced password analysis and custom wordlist generation
          </p>
        </header>

        {/* Main Content */}
        <Tabs defaultValue="analyzer" className="space-y-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 bg-card border border-border">
            <TabsTrigger 
              value="analyzer"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              Password Analyzer
            </TabsTrigger>
            <TabsTrigger 
              value="generator"
              className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
            >
              Wordlist Generator
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analyzer" className="animate-in fade-in duration-500">
            <PasswordAnalyzer />
          </TabsContent>

          <TabsContent value="generator" className="animate-in fade-in duration-500">
            <WordlistGenerator />
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="mt-16 text-center text-sm text-muted-foreground border-t border-border pt-8">
          <p>
            PassMetric - Powerful password analysis tools
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
