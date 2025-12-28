import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, BookOpen, MapPin } from "lucide-react";
import type { University } from "@shared/schema";
import { Link } from "wouter";

interface UniversityCardProps {
  university: University;
  topSubjects?: string[];
}

export function UniversityCard({ university, topSubjects = [] }: UniversityCardProps) {
  return (
    <Card className="overflow-hidden hover-elevate transition-all duration-200 group" data-testid={`card-university-${university.id}`}>
      <div className="relative h-32 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4">
          <div className="h-14 w-14 rounded-lg bg-card border border-border flex items-center justify-center shadow-sm">
            <span className="font-display text-xl font-bold text-primary">
              {university.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 pt-2">
        <h3 className="font-semibold text-lg truncate" data-testid="text-university-name">
          {university.name}
        </h3>
        
        {university.location && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
            <MapPin className="h-3.5 w-3.5" />
            <span className="truncate">{university.location}</span>
          </div>
        )}

        <div className="flex items-center gap-4 mt-3 text-sm">
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span data-testid="text-university-students">{university.studentCount || 0} students</span>
          </div>
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-muted-foreground" />
            <span data-testid="text-university-tutors">{university.tutorCount || 0} tutors</span>
          </div>
        </div>

        {topSubjects.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {topSubjects.slice(0, 3).map((subject) => (
              <Badge key={subject} variant="secondary" className="text-xs">
                {subject}
              </Badge>
            ))}
          </div>
        )}

        <Link href={`/university/${university.id}`}>
          <Button variant="outline" className="w-full mt-4" data-testid={`button-explore-university-${university.id}`}>
            Explore
          </Button>
        </Link>
      </div>
    </Card>
  );
}
