import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { SessionCard } from "@/components/session-card";
import { StarRating } from "@/components/star-rating";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Calendar, Clock, CheckCircle2, Search } from "lucide-react";
import type { SessionWithDetails } from "@shared/schema";

export function SessionsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reviewSession, setReviewSession] = useState<SessionWithDetails | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const { data: sessions = [], isLoading } = useQuery<SessionWithDetails[]>({
    queryKey: [`/api/sessions?userId=${user?.id}`],
    enabled: !!user,
  });

  const cancelMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      await apiRequest("PATCH", `/api/sessions/${sessionId}`, { status: "cancelled" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/sessions?userId=${user?.id}`] });
      toast({
        title: "Session cancelled",
        description: "Your session has been cancelled successfully.",
      });
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (data: { sessionId: string; tutorId: string; rating: number; comment: string }) => {
      await apiRequest("POST", "/api/reviews", {
        sessionId: data.sessionId,
        reviewerId: user?.id,
        tutorId: data.tutorId,
        rating: data.rating,
        comment: data.comment,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/sessions?userId=${user?.id}`] });
      setReviewSession(null);
      setRating(5);
      setComment("");
      toast({
        title: "Review submitted",
        description: "Thank you for your feedback!",
      });
    },
  });

  const upcomingSessions = sessions.filter(
    (s) => new Date(s.scheduledAt) > new Date() && s.status !== "cancelled"
  );

  const pastSessions = sessions.filter(
    (s) => new Date(s.scheduledAt) <= new Date() || s.status === "cancelled"
  );

  const handleCancel = (session: SessionWithDetails) => {
    cancelMutation.mutate(session.id);
  };

  const handleReview = (session: SessionWithDetails) => {
    setReviewSession(session);
  };

  const submitReview = () => {
    if (!reviewSession) return;
    reviewMutation.mutate({
      sessionId: reviewSession.id,
      tutorId: reviewSession.tutorId,
      rating,
      comment,
    });
  };

  const SessionList = ({ sessions, emptyMessage }: { sessions: SessionWithDetails[]; emptyMessage: string }) => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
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
      );
    }

    if (sessions.length === 0) {
      return (
        <Card className="p-12 text-center">
          <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-medium mb-2">No sessions</h3>
          <p className="text-muted-foreground mb-4">{emptyMessage}</p>
          <Link href="/browse">
            <Button data-testid="button-find-tutor-sessions">Find a Tutor</Button>
          </Link>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {sessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            onCancel={() => handleCancel(session)}
            onReview={() => handleReview(session)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl font-bold">My Sessions</h1>
            <p className="text-muted-foreground mt-1">
              View and manage your tutoring sessions
            </p>
          </div>
          <Link href="/browse">
            <Button data-testid="button-book-new">
              <Search className="h-4 w-4 mr-2" />
              Book New Session
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="p-4 text-center">
            <Calendar className="h-6 w-6 mx-auto text-primary mb-2" />
            <div className="text-2xl font-bold" data-testid="text-upcoming-count">
              {upcomingSessions.length}
            </div>
            <p className="text-sm text-muted-foreground">Upcoming</p>
          </Card>
          <Card className="p-4 text-center">
            <CheckCircle2 className="h-6 w-6 mx-auto text-green-600 mb-2" />
            <div className="text-2xl font-bold" data-testid="text-completed-count">
              {pastSessions.filter((s) => s.status === "completed").length}
            </div>
            <p className="text-sm text-muted-foreground">Completed</p>
          </Card>
          <Card className="p-4 text-center">
            <Clock className="h-6 w-6 mx-auto text-muted-foreground mb-2" />
            <div className="text-2xl font-bold" data-testid="text-hours-count">
              {Math.round(
                pastSessions
                  .filter((s) => s.status === "completed")
                  .reduce((acc, s) => acc + s.duration, 0) / 60
              )}h
            </div>
            <p className="text-sm text-muted-foreground">Learning Time</p>
          </Card>
        </div>

        <Tabs defaultValue="upcoming">
          <TabsList className="w-full grid grid-cols-2">
            <TabsTrigger value="upcoming" data-testid="tab-upcoming">
              Upcoming ({upcomingSessions.length})
            </TabsTrigger>
            <TabsTrigger value="past" data-testid="tab-past">
              Past ({pastSessions.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="mt-6">
            <SessionList
              sessions={upcomingSessions}
              emptyMessage="You don't have any upcoming sessions. Book a tutor to get started!"
            />
          </TabsContent>

          <TabsContent value="past" className="mt-6">
            <SessionList
              sessions={pastSessions}
              emptyMessage="You haven't had any sessions yet."
            />
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!reviewSession} onOpenChange={() => setReviewSession(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave a Review</DialogTitle>
            <DialogDescription>
              How was your session with {reviewSession?.tutor.firstName}?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-3">Rate your experience</p>
              <StarRating
                rating={rating}
                size="lg"
                interactive
                onChange={setRating}
              />
            </div>

            <div>
              <DialogTitle className="sr-only">Leave a Review</DialogTitle>
              <DialogDescription className="sr-only">Provide feedback on your session</DialogDescription>
              <Textarea
                placeholder="Share your experience (optional)"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="min-h-24"
                data-testid="input-review-comment"
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setReviewSession(null)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={submitReview}
                disabled={reviewMutation.isPending}
                data-testid="button-submit-review"
              >
                {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
