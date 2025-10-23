import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function NewDiscussion() {
  const { id: courseId } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({ title: "", content: "" });

  const mutation = useMutation({
    mutationFn: (newDiscussion) =>
      apiRequest("POST", `/api/courses/${courseId}/discussions`, newDiscussion),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "discussions"] });
      toast({
        title: "Discussion started!",
        description: "Your new discussion is now live.",
      });
      setLocation(`/courses/${courseId}`);
    },
    onError: (error) => {
      toast({
        title: "Failed to post discussion",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      toast({
        title: "Missing fields",
        description: "Please provide a title and content for your discussion.",
        variant: "destructive",
      });
      return;
    }
    mutation.mutate(formData);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 container px-4 md:px-6 py-8">
        <Button
          variant="ghost"
          onClick={() => setLocation(`/courses/${courseId}`)}
          className="mb-4"
          data-testid="button-back-to-course"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Course
        </Button>
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <CardTitle>Start a New Discussion</CardTitle>
            <CardDescription>
              Share your thoughts, ask a question, or start a conversation with other learners.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="What's your discussion about?"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  disabled={mutation.isPending}
                  data-testid="input-discussion-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  placeholder="Elaborate on your topic..."
                  rows={8}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  disabled={mutation.isPending}
                  data-testid="input-discussion-content"
                />
              </div>
              <Button type="submit" disabled={mutation.isPending} className="w-full" data-testid="button-submit-discussion">
                {mutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Posting...
                  </>
                ) : (
                  "Post Discussion"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}