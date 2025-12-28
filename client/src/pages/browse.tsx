import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { TutorCard } from "@/components/tutor-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Search, SlidersHorizontal, Star, Users, X } from "lucide-react";
import type { TutorWithProfile, University, Subject } from "@shared/schema";

const subjectCategories = [
  "All Subjects",
  "Mathematics",
  "Computer Science",
  "Physics",
  "Chemistry",
  "Biology",
  "Engineering",
  "Business",
  "Economics",
  "Languages",
];

export function BrowsePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All Subjects");
  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [priceRange, setPriceRange] = useState([0, 100]);
  const [minRating, setMinRating] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const { data: tutors = [], isLoading } = useQuery<TutorWithProfile[]>({
    queryKey: ["/api/tutors"],
  });

  const { data: universities = [] } = useQuery<University[]>({
    queryKey: ["/api/universities"],
  });

  const filteredTutors = tutors.filter((tutor) => {
    const matchesSearch =
      !searchQuery ||
      `${tutor.firstName} ${tutor.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tutor.tutorProfile?.subjects?.some((s) =>
        s.toLowerCase().includes(searchQuery.toLowerCase())
      );

    const matchesSubject =
      selectedSubject === "All Subjects" ||
      tutor.tutorProfile?.subjects?.some((s) =>
        s.toLowerCase().includes(selectedSubject.toLowerCase())
      );

    const matchesUniversity =
      !selectedUniversity || tutor.universityId === selectedUniversity;

    const hourlyRate = tutor.tutorProfile?.hourlyRate
      ? parseFloat(tutor.tutorProfile.hourlyRate)
      : 0;
    const matchesPrice = hourlyRate >= priceRange[0] && hourlyRate <= priceRange[1];

    const rating = tutor.tutorProfile?.avgRating
      ? parseFloat(tutor.tutorProfile.avgRating)
      : 0;
    const matchesRating = rating >= minRating;

    return matchesSearch && matchesSubject && matchesUniversity && matchesPrice && matchesRating;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedSubject("All Subjects");
    setSelectedUniversity("");
    setPriceRange([0, 100]);
    setMinRating(0);
  };

  const hasActiveFilters =
    searchQuery ||
    selectedSubject !== "All Subjects" ||
    selectedUniversity ||
    priceRange[0] > 0 ||
    priceRange[1] < 100 ||
    minRating > 0;

  const FilterContent = () => (
    <div className="space-y-6">
      <div>
        <h4 className="font-medium mb-3">Subject</h4>
        <div className="flex flex-wrap gap-2">
          {subjectCategories.map((subject) => (
            <Badge
              key={subject}
              variant={selectedSubject === subject ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setSelectedSubject(subject)}
            >
              {subject}
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-medium mb-3">University</h4>
        <Select value={selectedUniversity} onValueChange={setSelectedUniversity}>
          <SelectTrigger data-testid="select-filter-university">
            <SelectValue placeholder="All Universities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default">All Universities</SelectItem>
            {universities.map((uni) => (
              <SelectItem key={uni.id} value={uni.id}>
                {uni.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <h4 className="font-medium mb-3">
          Price Range: ${priceRange[0]} - ${priceRange[1]}/hr
        </h4>
        <Slider
          value={priceRange}
          onValueChange={setPriceRange}
          min={0}
          max={100}
          step={5}
          className="mt-2"
          data-testid="slider-price-range"
        />
      </div>

      <div>
        <h4 className="font-medium mb-3">Minimum Rating</h4>
        <div className="flex gap-2">
          {[0, 3, 4, 4.5].map((rating) => (
            <Button
              key={rating}
              variant={minRating === rating ? "default" : "outline"}
              size="sm"
              onClick={() => setMinRating(rating)}
              data-testid={`button-rating-${rating}`}
            >
              {rating === 0 ? (
                "Any"
              ) : (
                <>
                  <Star className="h-3.5 w-3.5 mr-1 fill-current" />
                  {rating}+
                </>
              )}
            </Button>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <Button
          variant="outline"
          className="w-full"
          onClick={clearFilters}
          data-testid="button-clear-filters"
        >
          <X className="h-4 w-4 mr-2" />
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Desktop Filters Sidebar */}
          <aside className="hidden md:block w-72 flex-shrink-0">
            <Card className="sticky top-24 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold">Filters</h3>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="h-auto py-1"
                  >
                    Clear
                  </Button>
                )}
              </div>
              <FilterContent />
            </Card>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Search and Mobile Filter */}
            <div className="flex gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search tutors by name or subject..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-tutors"
                />
              </div>

              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                <SheetTrigger asChild className="md:hidden">
                  <Button variant="outline" size="icon" data-testid="button-mobile-filters">
                    <SlidersHorizontal className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterContent />
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-muted-foreground" />
                <span className="text-muted-foreground" data-testid="text-tutor-count">
                  {filteredTutors.length} tutor{filteredTutors.length !== 1 ? "s" : ""} found
                </span>
              </div>
              <Select defaultValue="rating">
                <SelectTrigger className="w-40" data-testid="select-sort">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="sessions">Most Sessions</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Results Grid */}
            {isLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="p-6">
                    <div className="flex items-start gap-4">
                      <Skeleton className="h-16 w-16 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : filteredTutors.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTutors.map((tutor) => (
                  <TutorCard key={tutor.id} tutor={tutor} />
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No tutors found</h3>
                <p className="text-muted-foreground mb-6">
                  Try adjusting your filters or search query to find tutors.
                </p>
                <Button variant="outline" onClick={clearFilters} data-testid="button-clear-empty">
                  Clear Filters
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

