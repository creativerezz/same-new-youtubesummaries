"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Download,
  Copy,
  Sparkles,
  MessageSquare,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import {
  summarizeTranscript,
  extractWisdom,
  chatAboutVideo,
} from "@/lib/api";

interface TranscriptItem {
  text: string;
  start: number;
  duration: number;
}

interface TranscriptViewerProps {
  videoId: string;
  transcript: TranscriptItem[];
  onClose: () => void;
}

export function TranscriptViewer({
  videoId,
  transcript,
  onClose,
}: TranscriptViewerProps) {
  const [summary, setSummary] = useState<string>("");
  const [wisdom, setWisdom] = useState<string>("");
  const [chatHistory, setChatHistory] = useState<
    Array<{ role: string; content: string }>
  >([]);
  const [chatMessage, setChatMessage] = useState("");
  const [loading, setLoading] = useState<
    "summary" | "wisdom" | "chat" | null
  >(null);
  const [copied, setCopied] = useState(false);

  const fullText = transcript.map((item) => item.text).join(" ");

  const handleCopy = () => {
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (format: "txt" | "json") => {
    const content =
      format === "json" ? JSON.stringify(transcript, null, 2) : fullText;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transcript-${videoId}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSummarize = async () => {
    setLoading("summary");
    try {
      const result = await summarizeTranscript(videoId);
      setSummary(result.summary);
    } catch (error) {
      console.error("Failed to summarize:", error);
      setSummary("Failed to generate summary. Please try again.");
    } finally {
      setLoading(null);
    }
  };

  const handleExtractWisdom = async () => {
    setLoading("wisdom");
    try {
      const result = await extractWisdom(videoId);
      setWisdom(result.wisdom);
    } catch (error) {
      console.error("Failed to extract wisdom:", error);
      setWisdom("Failed to extract wisdom. Please try again.");
    } finally {
      setLoading(null);
    }
  };

  const handleChat = async () => {
    if (!chatMessage.trim()) return;

    setLoading("chat");
    const userMessage = chatMessage;
    setChatMessage("");

    const newHistory = [
      ...chatHistory,
      { role: "user", content: userMessage },
    ];
    setChatHistory(newHistory);

    try {
      const result = await chatAboutVideo(videoId, {
        message: userMessage,
        conversation_history: chatHistory,
      });

      setChatHistory([
        ...newHistory,
        { role: "assistant", content: result.response },
      ]);
    } catch (error) {
      console.error("Failed to chat:", error);
      setChatHistory([
        ...newHistory,
        {
          role: "assistant",
          content: "Failed to get response. Please try again.",
        },
      ]);
    } finally {
      setLoading(null);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>YouTube Transcript</DialogTitle>
          <DialogDescription>
            Video ID: {videoId} • {transcript.length} segments
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="transcript" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="transcript">Transcript</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="wisdom">Wisdom</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
          </TabsList>

          <TabsContent
            value="transcript"
            className="flex-1 overflow-y-auto space-y-4 mt-4"
          >
            <div className="flex gap-2 flex-wrap">
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopy}
              >
                {copied ? (
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                ) : (
                  <Copy className="w-4 h-4 mr-2" />
                )}
                {copied ? "Copied!" : "Copy Text"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDownload("txt")}
              >
                <Download className="w-4 h-4 mr-2" />
                Download TXT
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDownload("json")}
              >
                <Download className="w-4 h-4 mr-2" />
                Download JSON
              </Button>
            </div>

            <Card className="p-4">
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {transcript.map((item, index) => (
                  <div key={index} className="flex gap-3">
                    <Badge variant="outline" className="shrink-0 h-6">
                      {Math.floor(item.start / 60)}:
                      {String(Math.floor(item.start % 60)).padStart(2, "0")}
                    </Badge>
                    <p className="text-sm">{item.text}</p>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent
            value="summary"
            className="flex-1 overflow-y-auto space-y-4 mt-4"
          >
            {!summary ? (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <Sparkles className="w-12 h-12 text-rose-500" />
                <p className="text-gray-600">
                  Generate an AI-powered summary of this video
                </p>
                <Button onClick={handleSummarize} disabled={loading === "summary"}>
                  {loading === "summary" && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Generate Summary
                </Button>
              </div>
            ) : (
              <Card className="p-6">
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap">{summary}</p>
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent
            value="wisdom"
            className="flex-1 overflow-y-auto space-y-4 mt-4"
          >
            {!wisdom ? (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <Sparkles className="w-12 h-12 text-rose-500" />
                <p className="text-gray-600">
                  Extract key insights, quotes, and wisdom from this video
                </p>
                <Button
                  onClick={handleExtractWisdom}
                  disabled={loading === "wisdom"}
                >
                  {loading === "wisdom" && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Extract Wisdom
                </Button>
              </div>
            ) : (
              <Card className="p-6">
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-sm">
                    {wisdom}
                  </pre>
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent
            value="chat"
            className="flex-1 overflow-hidden flex flex-col gap-4 mt-4"
          >
            <div className="flex-1 overflow-y-auto space-y-4">
              {chatHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-4">
                  <MessageSquare className="w-12 h-12 text-rose-500" />
                  <p className="text-gray-600 text-center">
                    Ask questions about this video.
                    <br />
                    The AI has access to the full transcript.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {chatHistory.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <Card
                        className={`p-3 max-w-[80%] ${
                          msg.role === "user"
                            ? "bg-rose-50 border-rose-200"
                            : ""
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">
                          {msg.content}
                        </p>
                      </Card>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Separator />

            <div className="flex gap-2">
              <Textarea
                placeholder="Ask a question about this video..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleChat();
                  }
                }}
                className="min-h-[60px]"
              />
              <Button
                onClick={handleChat}
                disabled={loading === "chat" || !chatMessage.trim()}
                className="shrink-0"
              >
                {loading === "chat" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Send"
                )}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
