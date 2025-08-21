"use client";

import { useState, useRef, useEffect } from "react";
import { Send, User, Bot, LoaderCircle, Sparkles, Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { assistant, assistantTextToSpeech } from "@/ai/flows/assistant";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          handleSendMessage(null, transcript);
        };

        recognitionRef.current.onend = () => {
          setIsRecording(false);
        };
        
        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsRecording(false);
        };
      }
    }
  }, []);

  const handleSendMessage = async (e: React.FormEvent | null, text: string = input) => {
    if(e) e.preventDefault();
    if (!text.trim()) return;

    const newMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);
    setAudioUrl(null);

    try {
      const result = await assistant({ prompt: text });
      setMessages([...newMessages, { role: "assistant", content: result.response }]);
      const audioData = await assistantTextToSpeech(result.response);
      setAudioUrl(audioData);
    } catch (error) {
      console.error("Error calling assistant flow:", error);
      setMessages([...newMessages, { role: "assistant", content: "Sorry, I had trouble getting a response." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) return;

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
       {audioUrl && <audio src={audioUrl} autoPlay />}
      <header className="flex items-center gap-3 p-4 border-b">
        <Sparkles className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold font-headline">Personal Assistant</h1>
      </header>
      
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((message, index) => (
            <div key={index} className={`flex items-start gap-3 ${message.role === "user" ? "justify-end" : ""}`}>
              {message.role === "assistant" && (
                <Avatar className="w-10 h-10 border">
                  <AvatarFallback><Bot /></AvatarFallback>
                </Avatar>
              )}
              <div className={`rounded-lg px-4 py-3 max-w-[80%] ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                <p className="text-sm">{message.content}</p>
              </div>
              {message.role === "user" && (
                <Avatar className="w-10 h-10 border">
                  <AvatarFallback><User /></AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3">
              <Avatar className="w-10 h-10 border">
                <AvatarFallback><Bot /></AvatarFallback>
              </Avatar>
              <div className="rounded-lg px-4 py-3 bg-muted w-full max-w-[80%]">
                <Skeleton className="h-4 w-1/4" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 md:p-6 border-t bg-background">
        <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto flex items-center gap-3">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isRecording ? "Listening..." : "Ask your assistant anything..."}
            className="flex-1 resize-none shadow-sm"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
            disabled={isLoading || isRecording}
          />
           <Button type="button" size="icon" className="h-10 w-10" onClick={toggleRecording} disabled={isLoading}>
            {isRecording ? <MicOff /> : <Mic />}
            <span className="sr-only">{isRecording ? "Stop recording" : "Start recording"}</span>
          </Button>
          <Button type="submit" size="icon" className="h-10 w-10" disabled={isLoading || !input.trim() || isRecording}>
            {isLoading ? <LoaderCircle className="animate-spin" /> : <Send />}
            <span className="sr-only">Send message</span>
          </Button>
        </form>
      </div>
    </main>
  );
}
