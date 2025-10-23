import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, FileText, MessageSquare, Upload, Brain } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

async function uploadFileRequest(courseId, formData) {
  const token = localStorage.getItem("eduverse-token");
  const response = await fetch(`/api/courses/${courseId}/notes`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });
  const responseData = await response.json();
  if (!response.ok) {
    throw new Error(responseData.error || 'File upload failed');
  }
  return responseData;
}


export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [noteTitle, setNoteTitle] = useState("");

  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ["/api/courses", id],
    enabled: !!id,
  });

  const { data: notes, isLoading: notesLoading } = useQuery({
    queryKey: ["/api/courses", id, "notes"],
    enabled: !!id,
  });

  const { data: discussions, isLoading: discussionsLoading } = useQuery({
    queryKey: ["/api/courses", id, "discussions"],
    enabled: !!id,
  });

  const { data: enrollments } = useQuery({
    // CORRECTED: The key should be consistent across the app for this data
    queryKey: ["/api/enrollments"],
    enabled: !!user,
  });


  const enrollMutation = useMutation({
    mutationFn: (courseId) => apiRequest("POST", "/api/enrollments", { courseId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard-stats"] });
      toast({
        title: "Enrolled successfully!",
        description: "You can now access this course.",
      });
    },
    onError: (error) => {
      toast({
        title: "Enrollment failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (formData) => uploadFileRequest(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", id, "notes"] });
      toast({
        title: "Note uploaded successfully!",
        description: "Your PDF is now available in the course.",
      });
      setUploadDialogOpen(false);
      setUploadFile(null);
      setNoteTitle("");
    },
    onError: (error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = () => {
    if (!uploadFile || !noteTitle) {
      toast({
        title: "Missing information",
        description: "Please provide both a title and select a file.",
        variant: "destructive",
      });
      return;
    }
    const formData = new FormData();
    formData.append('title', noteTitle);
    formData.append('file', uploadFile);
    
    uploadMutation.mutate(formData);
  };

const isEnrolled = enrollments?.some(e => e.courseId?._id === id);  
const isInstructor = user?._id === course?.instructorId?._id;
  if (courseLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 container px-4 md:px-6 py-8">
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 container px-4 md:px-6 py-8">
          <Card>
            <CardContent className="p-12 text-center">
              <h2 className="text-2xl font-bold mb-2">Course not found</h2>
              <p className="text-muted-foreground mb-4">
                The course you're looking for doesn't exist.
              </p>
              <Link href="/courses">
                <Button>Browse Courses</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 container px-4 md:px-6 py-8">
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl md:text-4xl font-bold">{course.title}</h1>
                <Badge variant="secondary">{course.category}</Badge>
              </div>
              <p className="text-muted-foreground mb-4">{course.description}</p>
              <p className="text-sm text-muted-foreground">
                Instructor: {course.instructorId?.fullName}
              </p>
            </div>
            {!isEnrolled && !isInstructor && user && (
              <Button 
                size="lg" 
                data-testid="button-enroll-course"
                onClick={() => enrollMutation.mutate(course._id)}
                disabled={enrollMutation.isPending}
              >
                {enrollMutation.isPending ? "Enrolling..." : "Enroll Now"}
              </Button>
            )}
            {isEnrolled && (
              <Badge variant="default" className="text-base px-4 py-2">
                Enrolled
              </Badge>
            )}
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="notes" data-testid="tab-notes">Notes & PDFs</TabsTrigger>
            <TabsTrigger value="discussions" data-testid="tab-discussions">Discussions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>About This Course</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{course.description}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Course Features</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Course Materials</p>
                      <p className="text-sm text-muted-foreground">{notes?.length || 0} PDFs</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-md bg-chart-3/10 flex items-center justify-center">
                      <MessageSquare className="h-5 w-5 text-chart-3" />
                    </div>
                    <div>
                      <p className="font-medium">Discussions</p>
                      <p className="text-sm text-muted-foreground">{discussions?.length || 0} threads</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-md bg-chart-2/10 flex items-center justify-center">
                      <Brain className="h-5 w-5 text-chart-2" />
                    </div>
                    <div>
                      <p className="font-medium">AI Assistant</p>
                      <p className="text-sm text-muted-foreground">24/7 available</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Course Notes & PDFs</h2>
              {(isEnrolled || isInstructor) && (
                <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-upload-note">
                      <Upload className="h-4 w-4 mr-2" />
                      Upload PDF
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Upload Course Material</DialogTitle>
                      <DialogDescription>
                        Upload a PDF note or study material for this course
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="note-title">Title</Label>
                        <Input
                          id="note-title"
                          placeholder="e.g., Week 1 Lecture Notes"
                          value={noteTitle}
                          onChange={(e) => setNoteTitle(e.target.value)}
                          data-testid="input-note-title"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pdf-file">PDF File</Label>
                        <Input
                          id="pdf-file"
                          type="file"
                          accept=".pdf"
                          onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                          data-testid="input-pdf-file"
                        />
                      </div>
                      <Button
                        onClick={handleFileUpload}
                        disabled={uploadMutation.isPending}
                        className="w-full"
                        data-testid="button-upload-submit"
                      >
                        {uploadMutation.isPending ? "Uploading..." : "Upload"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>

            {notesLoading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
                ))}
              </div>
            ) : notes && notes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {notes.map((note) => (
                  <Card key={note._id} className="hover-elevate" data-testid={`note-card-${note._id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="h-12 w-12 rounded-md bg-destructive/10 flex items-center justify-center flex-shrink-0">
                          <FileText className="h-6 w-6 text-destructive" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold mb-1">{note.title}</h3>
                          <p className="text-sm text-muted-foreground mb-2">
                            <a href={note.fileUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">{note.fileName}</a> • {note.fileSize}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Uploaded by {note.uploader?.fullName}
                          </p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Link href={`/notes/${note._id}`}>
                            <Button size="sm" variant="outline" data-testid={`button-view-note-${note._id}`}>
                              <Brain className="h-4 w-4 mr-1" />
                              Ask AI
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No notes yet</h3>
                  <p className="text-muted-foreground mb-4">
                    {isEnrolled || isInstructor ? "Upload the first PDF for this course" : "Enroll to access course materials"}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

           <TabsContent value="discussions" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Course Discussions</h2>
              {(isEnrolled || isInstructor) && (
                <Link href={`/courses/${id}/new-discussion`}>
                  <Button data-testid="button-new-discussion">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    New Discussion
                  </Button>
                </Link>
              )}
            </div>

            {discussionsLoading ? (
              <div className="space-y-4">{[1, 2].map((i) => <Card key={i}><CardContent className="p-6"><Skeleton className="h-24 w-full" /></CardContent></Card>)}</div>
            ) : discussions && discussions.length > 0 ? (
              <div className="space-y-4">
                {discussions.map((discussion) => (
                  <Card key={discussion._id} className="hover-elevate" data-testid={`discussion-card-${discussion._id}`}>
                    <CardContent className="p-6">
                      <Link href={`/discussions/${discussion._id}`}>
                        <h3 className="font-semibold text-lg mb-2 hover:text-primary transition-colors">{discussion.title}</h3>
                      </Link>
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{discussion.content}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{discussion.author?.fullName}</span>
                          <span>•</span>
                          <span>{discussion.replyCount || 0} replies</span>
                          <span>•</span>
                          <span>{discussion.likes || 0} likes</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <MessageSquare className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No discussions yet</h3>
                  <p className="text-muted-foreground mb-4">
                    {isEnrolled || isInstructor ? "Start the first discussion for this course" : "Enroll to participate in discussions"}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}