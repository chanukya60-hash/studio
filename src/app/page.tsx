"use client";

import { useState } from "react";
import Link from "next/link";
import { Bot, LoaderCircle, Send, SlidersHorizontal, Sparkles, MessageSquare } from "lucide-react";
import { generateResponse } from "@/ai/flows/generate-response";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState("googleai/gemini-2.0-flash");
  const [temperature, setTemperature] = useState([0.7]);
  const [topP, setTopP] = useState([0.95]);
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || isLoading) return;

    setIsLoading(true);
    setError("");
    setResponse("");

    try {
      const result = await generateResponse({
        prompt,
        modelName: model,
        temperature: temperature[0],
        top_p: topP[0],
      });
      setResponse(result.response);
    } catch (e) {
      setError(e instanceof Error ? e.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto p-4 md:p-8 grid md:grid-cols-[320px_1fr] gap-8">
        <div className="flex flex-col gap-8 pt-16">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <SlidersHorizontal className="text-primary" />
                Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="model-select">Model</Label>
                <Select value={model} onValueChange={setModel} disabled={isLoading}>
                  <SelectTrigger id="model-select" className="w-full">
                    <SelectValue placeholder="Select a model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="googleai/gemini-2.0-flash">Gemini 2.0 Flash</SelectItem>
                    <SelectItem value="meta/llama3-8b-instruct">Llama 3 8B</SelectItem>
                    <SelectItem value="google/gemma-7b-it">Gemma 7B</SelectItem>
                    <SelectItem value="mistralai/mixtral-8x7b-instruct-v01">Mixtral 8x7B</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="temperature-slider" className="flex justify-between">
                  <span>Temperature</span>
                  <span className="font-mono text-muted-foreground">{temperature[0].toFixed(2)}</span>
                </Label>
                <Slider
                  id="temperature-slider"
                  min={0}
                  max={1}
                  step={0.01}
                  value={temperature}
                  onValueChange={setTemperature}
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="topp-slider" className="flex justify-between">
                  <span>Top P</span>
                  <span className="font-mono text-muted-foreground">{topP[0].toFixed(2)}</span>
                </Label>
                <Slider
                  id="topp-slider"
                  min={0}
                  max={1}
                  step={0.01}
                  value={topP}
                  onValueChange={setTopP}
                  disabled={isLoading}
                />
              </div>
            </CardContent>
          </Card>
           <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <MessageSquare className="text-primary" />
                Personal Assistant
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">Try out our new conversational assistant.</p>
              <Button asChild className="w-full">
                <Link href="/assistant">Go to Assistant</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-8">
          <header className="flex items-center gap-3">
            <Sparkles className="w-10 h-10 text-primary" />
            <h1 className="text-4xl font-bold font-headline">LLM Playground</h1>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your prompt here..."
              className="min-h-[150px] text-base resize-none shadow-sm font-body"
              disabled={isLoading}
            />
            <Button type="submit" size="lg" className="self-end bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isLoading || !prompt.trim()}>
              {isLoading ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Send />
                  Submit
                </>
              )}
            </Button>
          </form>

          {error && (
             <Alert variant="destructive">
               <AlertTitle>Error</AlertTitle>
               <AlertDescription>{error}</AlertDescription>
             </Alert>
          )}
          
          <div className="w-full">
            {isLoading && !response && (
              <Card className="shadow-lg animate-pulse">
                <CardHeader>
                   <CardTitle className="flex items-center gap-2 text-xl">
                     <Bot className="text-primary" /> Response
                   </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                   <Skeleton className="h-4 w-full" />
                   <Skeleton className="h-4 w-[90%]" />
                   <Skeleton className="h-4 w-[95%]" />
                   <Skeleton className="h-4 w-[80%]" />
                </CardContent>
              </Card>
            )}

            {response && !isLoading && (
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Bot className="text-primary" /> Response
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-4 rounded-md overflow-x-auto">
                    <pre className="whitespace-pre-wrap break-words">
                      <code className="font-code text-sm">{response}</code>
                    </pre>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
