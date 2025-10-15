import { useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Brain, Send, Loader2, Copy, Clock, FileText } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function NoteViewer() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [question, setQuestion] = useState("");

  const { data: note, isLoading: noteLoading } = useQuery({
    queryKey: ["/api/notes", id],
  });

  const { data: chatHistory, isLoading: chatsLoading } = useQuery({
    queryKey: ["/api/notes", id, "chats"],
  });

  const askAiMutation = useMutation({
    mutationFn: (question) =>
      apiRequest("POST", `/api/notes/${id}/ask`, { question }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes", id, "chats"] });
      setQuestion("");
    },
    onError: (error) => {
      toast({
        title: "AI request failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAskQuestion = () => {
    if (!question.trim()) return;
    askAiMutation.mutate(question);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Answer copied to clipboard.",
    });
  };

  if (noteLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 container px-4 md:px-6 py-8">
          <Skeleton className="h-full w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 container px-4 md:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">{note?.title}</h1>
          <p className="text-sm text-muted-foreground">
            {note?.fileName} • {note?.fileSize}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-[calc(100vh-16rem)]">
          {/* PDF Viewer */}
          <div className="lg:col-span-3">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  PDF Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[calc(100%-5rem)]">
                <div className="h-full bg-muted/30 rounded-md flex items-center justify-center">
                  <div className="text-center">
                    <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">
                      PDF viewer integration (requires backend PDF processing)
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      File: {note?.fileName}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Chat Panel */}
          <div className="lg:col-span-2">
            <Card className="h-full flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-chart-2" />
                  AI Assistant
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col p-0">
                {/* Chat History */}
                <ScrollArea className="flex-1 px-6">
                  {chatsLoading ? (
                    <div className="space-y-4 py-4">
                      {[1, 2].map((i) => (
                        <Skeleton key={i} className="h-24 w-full" />
                      ))}
                    </div>
                  ) : chatHistory && chatHistory.length > 0 ? (
                    <div className="space-y-4 py-4">
                      {chatHistory.map((chat) => (
                        <div key={chat.id} className="space-y-3" data-testid={`chat-${chat.id}`}>
                          {/* User Question */}
                          <div className="bg-primary/10 rounded-md p-4">
                            <p className="text-sm font-medium text-primary mb-1">You</p>
                            <p className="text-sm">{chat.question}</p>
                          </div>

                          {/* AI Answer */}
                          <div className="bg-chart-2/10 rounded-md p-4 relative group">
                            <div className="flex items-start justify-between mb-1">
                              <p className="text-sm font-medium text-chart-2">AI Assistant</p>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => copyToClipboard(chat.answer)}
                                data-testid={`button-copy-${chat.id}`}
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                            <p className="text-sm whitespace-pre-wrap">{chat.answer}</p>
                            {chat.responseTime && (
                              <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                <span>{chat.responseTime}s</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center p-6">
                        <Brain className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                          Ask a question about this PDF
                        </p>
                      </div>
                    </div>
                  )}
                </ScrollArea>

                {/* Input Area */}
                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Ask AI about this document..."
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleAskQuestion()}
                      disabled={askAiMutation.isPending}
                      data-testid="input-ai-question"
                    />
                    <Button
                      onClick={handleAskQuestion}
                      disabled={!question.trim() || askAiMutation.isPending}
                      data-testid="button-ask-ai"
                    >
                      {askAiMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  {askAiMutation.isPending && (
                    <p className="text-xs text-muted-foreground mt-2">
                      AI is analyzing the document...
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
