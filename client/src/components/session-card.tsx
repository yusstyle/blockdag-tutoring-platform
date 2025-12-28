import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Clock, Video, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import type { SessionWithDetails } from "@shared/schema";
import { useAuth } from "@/lib/auth-context";

interface SessionCardProps {
  session: SessionWithDetails;
  onJoin?: () => void;
  onCancel?: () => void;
  onReview?: () => void;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500",
  confirmed: "bg-blue-500",
  completed: "bg-green-500",
  cancelled: "bg-red-500",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function SessionCard({ session, onJoin, onCancel, onReview }: SessionCardProps) {
  const { user } = useAuth();
  const isStudent = user?.id === session.studentId;
  const otherUser = isStudent ? session.tutor : session.student;

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const sessionDate = new Date(session.scheduledAt);
  const isUpcoming = sessionDate > new Date() && session.status !== "cancelled";
  const canJoin = session.status === "confirmed" && isUpcoming;
  const canReview = session.status === "completed" && isStudent;

  return (
    <Card className="overflow-hidden" data-testid={`card-session-${session.id}`}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={otherUser.profileImage || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {getInitials(otherUser.firstName, otherUser.lastName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h4 className="font-semibold" data-testid="text-session-participant">
                {otherUser.firstName} {otherUser.lastName}
              </h4>
              <p className="text-sm text-muted-foreground" data-testid="text-session-subject">
                {session.subject}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${statusColors[session.status]}`} />
            <Badge variant="secondary" className="text-xs">
              {statusLabels[session.status]}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4 p-3 rounded-lg bg-muted/50">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm" data-testid="text-session-date">
              {format(sessionDate, "MMM d, yyyy")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm" data-testid="text-session-time">
              {format(sessionDate, "h:mm a")} ({session.duration} min)
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <span className="font-semibold text-primary" data-testid="text-session-price">
            ${parseFloat(session.price).toFixed(2)} DAG
          </span>

          <div className="flex gap-2">
            {canJoin && (
              <Button size="sm" onClick={onJoin} data-testid="button-join-session">
                <Video className="h-4 w-4 mr-1.5" />
                Join
              </Button>
            )}
            {isUpcoming && session.status === "pending" && (
              <Button size="sm" variant="outline" onClick={onCancel} data-testid="button-cancel-session">
                Cancel
              </Button>
            )}
            {canReview && (
              <Button size="sm" variant="secondary" onClick={onReview} data-testid="button-review-session">
                <MessageSquare className="h-4 w-4 mr-1.5" />
                Review
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
