import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { StarRating } from "@/components/star-rating";
import { ReviewCard } from "@/components/review-card";
import { BookingModal } from "@/components/booking-modal";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  GraduationCap,
  Clock,
  Calendar,
  CheckCircle2,
  MessageSquare,
  Star,
  ArrowLeft,
} from "lucide-react";
import type { TutorWithProfile, ReviewWithDetails } from "@shared/schema";

export function TutorProfilePage() {
  const [, params] = useRoute("/tutor/:id");
  const { user } = useAuth();
  const { toast } = useToast();
  const [bookingOpen, setBookingOpen] = useState(false);

  const { data: tutor, isLoading } = useQuery<TutorWithProfile>({
    queryKey: [`/api/tutors/${params?.id}`],
    enabled: !!params?.id,
  });

  const { data: reviews = [] } = useQuery<ReviewWithDetails[]>({
    queryKey: [`/api/tutors/${params?.id}/reviews`],
    enabled: !!params?.id,
  });

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const handleBook = async (data: {
    subject: string;
    date: Date;
    time: string;
    duration: number;
    notes?: string;
  }) => {
    if (!user || !tutor) return;

    const [hours, minutes] = data.time.split(":").map(Number);
    const scheduledAt = new Date(data.date);
    scheduledAt.setHours(hours, minutes, 0, 0);

    const hourlyRate = tutor.tutorProfile?.hourlyRate
      ? parseFloat(tutor.tutorProfile.hourlyRate)
      : 0;
    const price = (hourlyRate * data.duration) / 60;

    await apiRequest("POST", "/api/sessions", {
      tutorId: tutor.id,
      studentId: user.id,
      subject: data.subject,
      scheduledAt: scheduledAt.toISOString(),
      duration: data.duration,
      price: price.toFixed(2),
      notes: data.notes,
    });

    queryClient.invalidateQueries({ queryKey: [`/api/sessions?userId=${user.id}`] });
    toast({
      title: "Session booked!",
      description: "Your tutoring session has been scheduled.",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-8 w-32 mb-8" />
          <div className="flex flex-col md:flex-row gap-8">
            <Skeleton className="h-48 w-48 rounded-xl" />
            <div className="flex-1 space-y-4">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
          <Card className="p-12 text-center">
            <h2 className="text-lg font-medium mb-2">Tutor not found</h2>
            <p className="text-muted-foreground mb-4">
              The tutor you're looking for doesn't exist or has been removed.
            </p>
            <Link href="/browse">
              <Button>Browse Tutors</Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  const hourlyRate = tutor.tutorProfile?.hourlyRate
    ? parseFloat(tutor.tutorProfile.hourlyRate)
    : 0;
  const avgRating = tutor.tutorProfile?.avgRating
    ? parseFloat(tutor.tutorProfile.avgRating)
    : 0;
  const subjects = tutor.tutorProfile?.subjects || [];
  const credentials = tutor.tutorProfile?.credentials || [];

  const ratingDistribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((r) => r.rating === rating).length,
    percentage: reviews.length
      ? (reviews.filter((r) => r.rating === rating).length / reviews.length) * 100
      : 0,
  }));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/browse">
          <Button variant="ghost" className="mb-6" data-testid="button-back-browse">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Browse
          </Button>
        </Link>

        {/* Hero Section */}
        <div className="flex flex-col md:flex-row gap-8 mb-8">
          <Avatar className="h-40 w-40 md:h-48 md:w-48 border-4 border-border shadow-lg mx-auto md:mx-0">
            <AvatarImage src={tutor.profileImage || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-4xl font-bold">
              {getInitials(tutor.firstName, tutor.lastName)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-bold" data-testid="text-tutor-profile-name">
                  {tutor.firstName} {tutor.lastName}
                </h1>
                {tutor.university && (
                  <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground mt-2">
                    <GraduationCap className="h-4 w-4" />
                    <span>{tutor.university.name}</span>
                  </div>
                )}
                <div className="flex items-center justify-center md:justify-start gap-3 mt-3">
                  <StarRating rating={avgRating} size="md" showValue />
                  <span className="text-muted-foreground">
                    ({tutor.tutorProfile?.totalReviews || 0} reviews)
                  </span>
                </div>
              </div>

              <div className="text-center md:text-right">
                <span className="text-3xl font-bold text-primary" data-testid="text-tutor-profile-rate">
                  ${hourlyRate}
                </span>
                <span className="text-muted-foreground">/hour</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-6 text-sm">
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{tutor.tutorProfile?.responseTime || "< 1 hour"} response</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{tutor.tutorProfile?.totalSessions || 0} sessions</span>
              </div>
              {tutor.isVerified && (
                <div className="flex items-center gap-1.5 text-green-600">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Verified</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-4">
              {subjects.map((subject) => (
                <Badge key={subject} variant="secondary">
                  {subject}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Booking CTA */}
        <div className="sticky top-20 z-40 bg-background/80 backdrop-blur-sm -mx-4 px-4 py-4 border-b mb-8 md:hidden">
          <Button
            className="w-full"
            size="lg"
            onClick={() => setBookingOpen(true)}
            disabled={!user || user.id === tutor.id}
            data-testid="button-book-session-mobile"
          >
            Book Session - ${hourlyRate}/hr
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2">
            <Tabs defaultValue="about">
              <TabsList className="w-full grid grid-cols-3">
                <TabsTrigger value="about" data-testid="tab-about">About</TabsTrigger>
                <TabsTrigger value="subjects" data-testid="tab-subjects">Subjects</TabsTrigger>
                <TabsTrigger value="reviews" data-testid="tab-reviews">Reviews</TabsTrigger>
              </TabsList>

              <TabsContent value="about" className="mt-6">
                <Card className="p-6">
                  <h3 className="font-semibold mb-4">About</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {tutor.bio || "This tutor hasn't added a bio yet."}
                  </p>

                  {credentials.length > 0 && (
                    <>
                      <h3 className="font-semibold mt-8 mb-4">Credentials & Education</h3>
                      <ul className="space-y-3">
                        {credentials.map((credential, index) => (
                          <li key={index} className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>{credential}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </Card>
              </TabsContent>

              <TabsContent value="subjects" className="mt-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  {subjects.map((subject) => (
                    <Card key={subject} className="p-4">
                      <h4 className="font-medium">{subject}</h4>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm text-muted-foreground">Expert level</span>
                        <span className="font-semibold text-primary">${hourlyRate}/hr</span>
                      </div>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6 space-y-6">
                <Card className="p-6">
                  <div className="flex items-center gap-8">
                    <div className="text-center">
                      <div className="text-4xl font-bold">{avgRating.toFixed(1)}</div>
                      <StarRating rating={avgRating} size="sm" />
                      <p className="text-sm text-muted-foreground mt-1">
                        {reviews.length} review{reviews.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <div className="flex-1 space-y-2">
                      {ratingDistribution.map(({ rating, count, percentage }) => (
                        <div key={rating} className="flex items-center gap-2">
                          <span className="text-sm w-12">{rating} star</span>
                          <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full bg-yellow-400 rounded-full"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-sm text-muted-foreground w-8">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                {reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <ReviewCard key={review.id} review={review} />
                    ))}
                  </div>
                ) : (
                  <Card className="p-8 text-center">
                    <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-medium mb-2">No reviews yet</h3>
                    <p className="text-sm text-muted-foreground">
                      Be the first to leave a review for this tutor.
                    </p>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar - Desktop Booking */}
          <div className="hidden md:block">
            <Card className="sticky top-24 p-6">
              <div className="text-center mb-6">
                <span className="text-3xl font-bold text-primary">${hourlyRate}</span>
                <span className="text-muted-foreground">/hour</span>
              </div>

              <Button
                className="w-full mb-4"
                size="lg"
                onClick={() => setBookingOpen(true)}
                disabled={!user || user.id === tutor.id}
                data-testid="button-book-session"
              >
                Book Session
              </Button>

              <Button variant="outline" className="w-full" data-testid="button-message-tutor">
                <MessageSquare className="h-4 w-4 mr-2" />
                Send Message
              </Button>

              <div className="mt-6 pt-6 border-t space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Response time</span>
                  <span>{tutor.tutorProfile?.responseTime || "< 1 hour"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sessions completed</span>
                  <span>{tutor.tutorProfile?.totalSessions || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Member since</span>
                  <span>
                    {tutor.createdAt
                      ? new Date(tutor.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          year: "numeric",
                        })
                      : "Recently"}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <BookingModal
        tutor={tutor}
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        onBook={handleBook}
      />
    </div>
  );
}
