import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Brain, MessageSquare, TrendingUp, Clock, FileText } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: enrollments, isLoading: enrollmentsLoading } = useQuery({
    queryKey: ["/api/enrollments"],
    enabled: !!user,
  });

  const { data: recentChats, isLoading: chatsLoading } = useQuery({
    queryKey: ["/api/ai-chats/recent"],
    enabled: !!user,
  });

  const { data: fetchedStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard-stats"],
    enabled: !!user,
  });

  const statCards = [
    { title: "Enrolled Courses", value: fetchedStats?.enrolledCourses, icon: BookOpen, color: "text-primary", bgColor: "bg-primary/10" },
    { title: "AI Questions Asked", value: fetchedStats?.aiQuestions, icon: Brain, color: "text-chart-2", bgColor: "bg-chart-2/10" },
    { title: "Discussion Posts", value: fetchedStats?.discussionPosts, icon: MessageSquare, color: "text-chart-3", bgColor: "bg-chart-3/10" },
    { title: "Learning Streak", value: `${fetchedStats?.learningStreak || 0} days`, icon: TrendingUp, color: "text-chart-4", bgColor: "bg-chart-4/10" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 container px-4 md:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Welcome back, {user?.fullName}!
          </h1>
          <p className="text-muted-foreground">
            Here's your learning progress and recent activity
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat) => (
            <Card key={stat.title} className="hover-elevate">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`h-8 w-8 rounded-md ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid={`stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {statsLoading ? <Skeleton className="h-8 w-1/4" /> : stat.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Continue Learning */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Continue Learning</h2>
              <Link href="/courses">
                <Button variant="outline" size="sm" data-testid="link-browse-courses">
                  Browse All Courses
                </Button>
              </Link>
            </div>

            {enrollmentsLoading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <Skeleton className="h-24 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : enrollments && enrollments.length > 0 ? (
              <div className="space-y-4">
                {enrollments.slice(0, 3).map((enrollment) => (
                  <Card key={enrollment._id} className="hover-elevate" data-testid={`course-card-${enrollment.courseId?._id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-1">
                            {enrollment.courseId?.title || "Course Title"}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            {enrollment.courseId?.instructorId?.fullName || "Instructor"}
                          </p>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Progress</span>
                              <span className="font-medium">{enrollment.progress}%</span>
                            </div>
                            <Progress value={parseInt(enrollment.progress)} />
                          </div>
                        </div>
                        <Link href={`/courses/${enrollment.courseId?._id}`}>
                          <Button data-testid={`button-continue-${enrollment.courseId?._id}`}>
                            Continue
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-semibold mb-2">No Enrolled Courses</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Start your learning journey by enrolling in a course
                  </p>
                  <Link href="/courses">
                    <Button data-testid="button-browse-courses-empty">
                      Browse Courses
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Recent Activity */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Recent AI Q&A</h2>
            {chatsLoading ? (
              <Card>
                <CardContent className="p-6">
                  <Skeleton className="h-32 w-full" />
                </CardContent>
              </Card>
            ) : recentChats && recentChats.length > 0 ? (
              <div className="space-y-4">
                {recentChats.slice(0, 5).map((chat) => (
                  <Card key={chat._id} className="hover-elevate">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="h-8 w-8 rounded-md bg-chart-2/10 flex items-center justify-center flex-shrink-0">
                          <Brain className="h-4 w-4 text-chart-2" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-2 mb-1">
                            {chat.question}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>{new Date(chat.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Brain className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    No AI questions yet. Upload a PDF and start asking!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}