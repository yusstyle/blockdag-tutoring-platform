import { useAuth } from "@/lib/auth-context";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { StatsCard } from "@/components/stats-card";
import { SessionCard } from "@/components/session-card";
import { TutorCard } from "@/components/tutor-card";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Home,
  Search,
  Calendar,
  MessageSquare,
  Settings,
  Wallet,
  Star,
  Clock,
  TrendingUp,
  LogOut,
  GraduationCap,
  Users,
  BookOpen,
} from "lucide-react";
import type { SessionWithDetails, TutorWithProfile } from "@shared/schema";

const studentMenuItems = [
  { title: "Dashboard", icon: Home, href: "/dashboard" },
  { title: "Find Tutors", icon: Search, href: "/browse" },
  { title: "My Sessions", icon: Calendar, href: "/sessions" },
  { title: "Messages", icon: MessageSquare, href: "/messages" },
  { title: "Settings", icon: Settings, href: "/settings" },
];

const tutorMenuItems = [
  { title: "Dashboard", icon: Home, href: "/dashboard" },
  { title: "Session Requests", icon: Calendar, href: "/requests" },
  { title: "My Students", icon: Users, href: "/students" },
  { title: "Messages", icon: MessageSquare, href: "/messages" },
  { title: "Settings", icon: Settings, href: "/settings" },
];

export function DashboardPage() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();

  const isTutor = user?.role === "tutor" || user?.role === "both";
  const menuItems = isTutor ? tutorMenuItems : studentMenuItems;

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<SessionWithDetails[]>({
    queryKey: [`/api/sessions?userId=${user?.walletAddress || user?.id}`],
    enabled: !!user,
  });

  const { data: recommendedTutors = [], isLoading: tutorsLoading } = useQuery<TutorWithProfile[]>({
    queryKey: [`/api/tutors/recommended?userId=${user?.walletAddress || user?.id}`],
    enabled: !!user && user.role !== "tutor",
  });

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const upcomingSessions = sessions.filter(
    (s) => new Date(s.scheduledAt) > new Date() && s.status !== "cancelled"
  );

  const completedSessions = sessions.filter((s) => s.status === "completed");

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  if (!user) {
    setLocation("/login");
    return null;
  }

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarHeader className="p-4">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <span className="font-display text-sm font-bold text-primary-foreground">2T</span>
                </div>
                <span className="font-display font-bold">2torDAG</span>
              </div>
            </Link>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={location === item.href}
                      >
                        <Link href={item.href}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="p-4 border-t">
            <div className="flex items-center gap-2 rounded-lg bg-muted p-3 mb-3">
              <Wallet className="h-4 w-4 text-primary" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">DAG Credits</p>
                <p className="font-semibold" data-testid="text-sidebar-credits">
                  {parseFloat((user as any).dagCredits || "0").toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={(user as any).profileImage || undefined} />
                <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                  {getInitials(user.firstName, user.lastName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-sidebar-logout">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-4 border-b bg-background/80 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div>
                <h1 className="text-xl font-semibold">
                  Welcome back, {user.firstName}!
                </h1>
                {(user as any).university && (
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>{(user as any).university.name}</span>
                  </div>
                )}
              </div>
            </div>
            <ThemeToggle />
          </header>

          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto space-y-8">
              {/* Quick Actions */}
              <div className="flex flex-wrap gap-3">
                {isTutor ? (
                  <>
                    <Link href="/requests">
                      <Button data-testid="button-view-requests">
                        <Calendar className="h-4 w-4 mr-2" />
                        View Requests
                      </Button>
                    </Link>
                    <Link href="/settings">
                      <Button variant="outline" data-testid="button-edit-profile">
                        <Settings className="h-4 w-4 mr-2" />
                        Edit Profile
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/browse">
                      <Button data-testid="button-find-tutor">
                        <Search className="h-4 w-4 mr-2" />
                        Find a Tutor
                      </Button>
                    </Link>
                    <Link href="/sessions">
                      <Button variant="outline" data-testid="button-view-history">
                        <Clock className="h-4 w-4 mr-2" />
                        View History
                      </Button>
                    </Link>
                  </>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {isTutor ? (
                  <>
                    <StatsCard
                      icon={Calendar}
                      value={upcomingSessions.length}
                      label="Upcoming Sessions"
                    />
                    <StatsCard
                      icon={BookOpen}
                      value={completedSessions.length}
                      label="Completed Sessions"
                    />
                    <StatsCard
                      icon={Star}
                      value={(user as any).tutorProfile?.avgRating ? parseFloat((user as any).tutorProfile.avgRating).toFixed(1) : "0.0"}
                      label="Average Rating"
                    />
                    <StatsCard
                      icon={TrendingUp}
                      value={`$${(completedSessions.length * 25).toFixed(0)}`}
                      label="Total Earnings"
                    />
                  </>
                ) : (
                  <>
                    <StatsCard
                      icon={Calendar}
                      value={upcomingSessions.length}
                      label="Upcoming Sessions"
                    />
                    <StatsCard
                      icon={BookOpen}
                      value={completedSessions.length}
                      label="Completed Sessions"
                    />
                    <StatsCard
                      icon={Clock}
                      value={`${completedSessions.length * 60}m`}
                      label="Learning Time"
                    />
                    <StatsCard
                      icon={Wallet}
                      value={parseFloat((user as any).dagCredits || "0").toFixed(0)}
                      label="DAG Credits"
                    />
                  </>
                )}
              </div>

              {/* Upcoming Sessions */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Upcoming Sessions</h2>
                  <Link href="/sessions">
                    <Button variant="ghost" size="sm" data-testid="link-all-sessions">
                      View All
                    </Button>
                  </Link>
                </div>

                {sessionsLoading ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {[1, 2].map((i) => (
                      <Card key={i} className="p-4">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-12 w-12 rounded-full" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : upcomingSessions.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {upcomingSessions.slice(0, 4).map((session) => (
                      <SessionCard key={session.id} session={session} />
                    ))}
                  </div>
                ) : (
                  <Card className="p-8 text-center">
                    <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-medium mb-2">No upcoming sessions</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {isTutor
                        ? "You don't have any scheduled sessions yet."
                        : "Book a session with a tutor to get started."}
                    </p>
                    {!isTutor && (
                      <Link href="/browse">
                        <Button data-testid="button-find-tutor-empty">Find a Tutor</Button>
                      </Link>
                    )}
                  </Card>
                )}
              </section>

              {/* Recommended Tutors (Students only) */}
              {!isTutor && (
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Recommended Tutors</h2>
                    <Link href="/browse">
                      <Button variant="ghost" size="sm" data-testid="link-browse-tutors">
                        Browse All
                      </Button>
                    </Link>
                  </div>

                  {tutorsLoading ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[1, 2, 3].map((i) => (
                        <Card key={i} className="p-6">
                          <div className="flex items-center gap-4">
                            <Skeleton className="h-16 w-16 rounded-full" />
                            <div className="flex-1 space-y-2">
                              <Skeleton className="h-4 w-32" />
                              <Skeleton className="h-3 w-24" />
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : recommendedTutors.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {recommendedTutors.slice(0, 6).map((tutor) => (
                        <TutorCard key={tutor.id} tutor={tutor} />
                      ))}
                    </div>
                  ) : (
                    <Card className="p-8 text-center">
                      <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-medium mb-2">No tutors yet</h3>
                      <p className="text-sm text-muted-foreground">
                        Be the first to browse tutors in your university network.
                      </p>
                    </Card>
                  )}
                </section>
              )}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
