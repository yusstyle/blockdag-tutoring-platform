import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, Calendar as CalendarIcon, Clock, Wallet } from "lucide-react";
import type { TutorWithProfile } from "@shared/schema";
import { useAuth } from "@/lib/auth-context";

interface BookingModalProps {
  tutor: TutorWithProfile;
  open: boolean;
  onClose: () => void;
  onBook: (data: BookingData) => Promise<void>;
}

interface BookingData {
  subject: string;
  date: Date;
  time: string;
  duration: number;
  notes?: string;
}

const bookingSchema = z.object({
  subject: z.string().min(1, "Please select a subject"),
  date: z.date({ required_error: "Please select a date" }),
  time: z.string().min(1, "Please select a time"),
  duration: z.number().min(30).max(120),
  notes: z.string().optional(),
});

type BookingFormData = z.infer<typeof bookingSchema>;

const timeSlots = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
  "18:00", "18:30", "19:00", "19:30", "20:00", "20:30",
];

const durations = [
  { value: 30, label: "30 min" },
  { value: 60, label: "1 hour" },
  { value: 90, label: "1.5 hours" },
  { value: 120, label: "2 hours" },
];

export function BookingModal({ tutor, open, onClose, onBook }: BookingModalProps) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      subject: "",
      duration: 60,
      notes: "",
    },
  });

  const watchedValues = form.watch();
  const subjects = tutor.tutorProfile?.subjects || [];
  const hourlyRate = tutor.tutorProfile?.hourlyRate ? parseFloat(tutor.tutorProfile.hourlyRate) : 0;
  const totalPrice = (hourlyRate * (watchedValues.duration || 60)) / 60;

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const handleClose = () => {
    setStep(1);
    setBookingComplete(false);
    form.reset();
    onClose();
  };

  const handleNext = async () => {
    if (step === 1) {
      const valid = await form.trigger("subject");
      if (valid) setStep(2);
    } else if (step === 2) {
      const valid = await form.trigger(["date", "time", "duration"]);
      if (valid) setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const onSubmit = async (data: BookingFormData) => {
    setIsSubmitting(true);
    try {
      await onBook({
        subject: data.subject,
        date: data.date,
        time: data.time,
        duration: data.duration,
        notes: data.notes,
      });
      setBookingComplete(true);
    } catch (error) {
      console.error("Booking failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {bookingComplete ? "Booking Confirmed!" : "Book a Session"}
          </DialogTitle>
          {!bookingComplete && (
            <DialogDescription>
              Schedule a tutoring session with {tutor.firstName}
            </DialogDescription>
          )}
        </DialogHeader>

        {bookingComplete ? (
          <div className="py-8 text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Session Booked Successfully!</h3>
            <p className="text-muted-foreground mb-6">
              You will receive a confirmation email with the meeting details.
            </p>
            <Button onClick={handleClose} data-testid="button-close-booking">
              Done
            </Button>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={tutor.profileImage || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {getInitials(tutor.firstName, tutor.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{tutor.firstName} {tutor.lastName}</p>
                  <p className="text-sm text-muted-foreground">${hourlyRate}/hour</p>
                </div>
              </div>

              <div className="flex gap-2 mb-4">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`flex-1 h-1 rounded-full transition-colors ${
                      s <= step ? "bg-primary" : "bg-muted"
                    }`}
                  />
                ))}
              </div>

              {step === 1 && (
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Subject</FormLabel>
                      <div className="grid grid-cols-2 gap-2">
                        {subjects.map((subject) => (
                          <Button
                            key={subject}
                            type="button"
                            variant={field.value === subject ? "default" : "outline"}
                            className="justify-start"
                            onClick={() => field.onChange(subject)}
                            data-testid={`button-subject-${subject}`}
                          >
                            {subject}
                          </Button>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <CalendarIcon className="h-4 w-4" />
                          Select Date
                        </FormLabel>
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date()}
                          className="rounded-md border"
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          Select Time
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-time">
                              <SelectValue placeholder="Choose a time slot" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {timeSlots.map((time) => (
                              <SelectItem key={time} value={time}>
                                {time}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration</FormLabel>
                        <div className="flex gap-2">
                          {durations.map((dur) => (
                            <Button
                              key={dur.value}
                              type="button"
                              variant={field.value === dur.value ? "default" : "outline"}
                              size="sm"
                              onClick={() => field.onChange(dur.value)}
                              data-testid={`button-duration-${dur.value}`}
                            >
                              {dur.label}
                            </Button>
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-muted/50 space-y-3">
                    <h4 className="font-medium">Session Summary</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subject</span>
                        <span className="font-medium">{watchedValues.subject}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Date</span>
                        <span className="font-medium">
                          {watchedValues.date?.toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Time</span>
                        <span className="font-medium">{watchedValues.time}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Duration</span>
                        <span className="font-medium">{watchedValues.duration} minutes</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t">
                        <span className="font-medium">Total</span>
                        <span className="font-bold text-primary">${totalPrice.toFixed(2)} DAG</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                    <Wallet className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Your balance: </span>
                    <Badge variant="secondary">
                      {parseFloat(user?.dagCredits || "0").toFixed(2)} DAG
                    </Badge>
                  </div>

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Any specific topics or questions you'd like to cover..."
                            className="resize-none"
                            {...field}
                            data-testid="input-booking-notes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              <div className="flex gap-3 pt-4">
                {step > 1 && (
                  <Button type="button" variant="outline" onClick={handleBack} data-testid="button-back">
                    Back
                  </Button>
                )}
                {step < 3 ? (
                  <Button type="button" className="flex-1" onClick={handleNext} data-testid="button-next">
                    Continue
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={isSubmitting}
                    data-testid="button-confirm-booking"
                  >
                    {isSubmitting ? "Booking..." : "Confirm & Pay"}
                  </Button>
                )}
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
