import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarRating } from "./star-rating";
import { Clock, GraduationCap } from "lucide-react";
import type { TutorWithProfile } from "@shared/schema";
import { Link } from "wouter";

interface TutorCardProps {
  tutor: TutorWithProfile;
}

export function TutorCard({ tutor }: TutorCardProps) {
  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const hourlyRate = tutor.tutorProfile?.hourlyRate
    ? parseFloat(tutor.tutorProfile.hourlyRate)
    : 0;
  const avgRating = tutor.tutorProfile?.avgRating
    ? parseFloat(tutor.tutorProfile.avgRating)
    : 0;
  const subjects = tutor.tutorProfile?.subjects || [];

  return (
    <Card className="overflow-hidden hover-elevate transition-all duration-200" data-testid={`card-tutor-${tutor.id}`}>
      <div className="p-6">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16 border-2 border-border">
            <AvatarImage src={tutor.profileImage || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
              {getInitials(tutor.firstName, tutor.lastName)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-lg truncate" data-testid="text-tutor-name">
                  {tutor.firstName} {tutor.lastName}
                </h3>
                {tutor.university && (
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-0.5">
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span className="truncate" data-testid="text-tutor-university">{tutor.university.name}</span>
                  </div>
                )}
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-primary" data-testid="text-tutor-rate">
                  ${hourlyRate}
                </span>
                <span className="text-sm text-muted-foreground">/hr</span>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <StarRating rating={avgRating} size="sm" />
              <span className="text-sm text-muted-foreground">
                ({tutor.tutorProfile?.totalReviews || 0} reviews)
              </span>
            </div>

            {subjects.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {subjects.slice(0, 3).map((subject) => (
                  <Badge key={subject} variant="secondary" className="text-xs">
                    {subject}
                  </Badge>
                ))}
                {subjects.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{subjects.length - 3} more
                  </Badge>
                )}
              </div>
            )}

            <div className="flex items-center gap-3 mt-4 pt-4 border-t">
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                <span>{tutor.tutorProfile?.responseTime || "< 1 hour"}</span>
              </div>
              <div className="text-sm text-muted-foreground">
                {tutor.tutorProfile?.totalSessions || 0} sessions
              </div>
            </div>
          </div>
        </div>

        <Link href={`/tutor/${tutor.id}`}>
          <Button className="w-full mt-4" variant="outline" data-testid={`button-view-tutor-${tutor.id}`}>
            View Profile
          </Button>
        </Link>
      </div>
    </Card>
  );
}
