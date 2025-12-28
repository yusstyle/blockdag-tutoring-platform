import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarRating } from "./star-rating";
import { format } from "date-fns";
import type { ReviewWithDetails } from "@shared/schema";

interface ReviewCardProps {
  review: ReviewWithDetails;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const displayName = review.isAnonymous
    ? "Anonymous Student"
    : `${review.reviewer.firstName} ${review.reviewer.lastName}`;

  return (
    <Card className="p-4" data-testid={`card-review-${review.id}`}>
      <div className="flex items-start gap-3">
        <Avatar className="h-10 w-10">
          {!review.isAnonymous && (
            <AvatarImage src={review.reviewer.profileImage || undefined} />
          )}
          <AvatarFallback className="bg-muted text-muted-foreground text-sm">
            {review.isAnonymous ? "A" : getInitials(review.reviewer.firstName, review.reviewer.lastName)}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-medium text-sm" data-testid="text-review-author">
                {displayName}
              </h4>
              <div className="flex items-center gap-2 mt-0.5">
                <StarRating rating={review.rating} size="sm" />
                <span className="text-xs text-muted-foreground">
                  {review.session.subject}
                </span>
              </div>
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {format(new Date(review.createdAt!), "MMM d, yyyy")}
            </span>
          </div>

          {review.comment && (
            <p className="text-sm text-muted-foreground mt-2" data-testid="text-review-comment">
              {review.comment}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
