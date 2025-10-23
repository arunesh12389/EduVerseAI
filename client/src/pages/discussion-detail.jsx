import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThumbsUp, MessageCircle, ArrowLeft, Send, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function DiscussionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [replyContent, setReplyContent] = useState("");

  const { data: discussion, isLoading: discussionLoading } = useQuery({
    queryKey: ["/api/discussions", id],
    enabled: !!id,
  });

  const { data: replies, isLoading: repliesLoading } = useQuery({
    queryKey: ["/api/discussions", id, "replies"],
    enabled: !!id,
  });

  const replyMutation = useMutation({
    mutationFn: (newReply) =>
      apiRequest("POST", `/api/discussions/${id}/replies`, newReply),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/discussions", id, "replies"] });
      setReplyContent("");
      toast({ title: "Reply posted!" });
    },
    onError: (error) => {
      toast({
        title: "Failed to post reply",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handlePostReply = () => {
    if (!replyContent.trim()) return;
    replyMutation.mutate({ content: replyContent });
  };

  const MainPostSkeleton = () => (
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-3/4 mb-4" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 container px-4 md:px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {discussion && (
            <Link href={`/courses/${discussion.courseId}`}>
              <Button variant="ghost" className="mb-4" data-testid="button-back-to-course">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Course Discussions
              </Button>
            </Link>
          )}

          {discussionLoading ? (
            <MainPostSkeleton />
          ) : discussion ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl md:text-3xl">{discussion.title}</CardTitle>
                <div className="flex items-center gap-3 pt-4">
                  <Avatar>
                    <AvatarImage src={discussion.author?.avatar} />
                    <AvatarFallback>{discussion.author?.fullName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{discussion.author?.fullName}</p>
                    <p className="text-sm text-muted-foreground">
                      Posted on {new Date(discussion.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">{discussion.content}</p>
                <div className="flex items-center gap-4 mt-6 border-t pt-4">
                  <Button variant="ghost" size="sm">
                    <ThumbsUp className="h-4 w-4 mr-2" /> {discussion.likes}
                  </Button>
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <MessageCircle className="h-4 w-4" /> {replies?.length || 0} Replies
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <p>Discussion not found.</p>
          )}

          {/* Post Reply */}
          {user && (
            <Card>
              <CardHeader>
                <CardTitle>Post a Reply</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Avatar>
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback>{user.fullName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <Textarea
                      placeholder="Write your reply..."
                      rows={4}
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      disabled={replyMutation.isPending}
                      data-testid="input-reply-content"
                    />
                    <Button onClick={handlePostReply} disabled={replyMutation.isPending || !replyContent.trim()} data-testid="button-post-reply">
                      {replyMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      <span className="ml-2">Post Reply</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Replies Section */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold">Replies</h3>
            {repliesLoading ? (
              <Card><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
            ) : replies && replies.length > 0 ? (
              replies.map((reply) => (
                <Card key={reply.id} className="bg-muted/40" data-testid={`reply-${reply.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={reply.author?.avatar} />
                        <AvatarFallback>{reply.author?.fullName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 text-sm mb-1">
                          <p className="font-semibold">{reply.author?.fullName}</p>
                          <p className="text-muted-foreground">• {new Date(reply.createdAt).toLocaleDateString()}</p>
                        </div>
                        <p className="text-sm text-muted-foreground">{reply.content}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No replies yet. Be the first to reply!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}