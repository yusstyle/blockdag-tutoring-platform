import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { StarRating } from "@/components/star-rating";
import {
  Users,
  GraduationCap,
  Calendar,
  Star,
  Shield,
  Zap,
  Globe,
  Wallet,
  ArrowRight,
  CheckCircle2,
  Video,
  MessageSquare,
  Lock,
  ChevronRight,
} from "lucide-react";
import heroImage from "@assets/generated_images/university_tutoring_hero_image.png";
import testimonial1 from "@assets/generated_images/female_student_testimonial.png";
import testimonial2 from "@assets/generated_images/male_student_testimonial.png";
import testimonial3 from "@assets/generated_images/female_tutor_testimonial.png";
import { Navbar } from "@/components/navbar";

const stats = [
  { icon: Users, value: "10,000+", label: "Students" },
  { icon: GraduationCap, value: "500+", label: "Universities" },
  { icon: Calendar, value: "50,000", label: "Sessions" },
  { icon: Star, value: "4.9", label: "Average Rating" },
];

const howItWorks = [
  {
    step: 1,
    title: "Verify Your University",
    description: "Sign up with your .edu email to join your university's tutoring network.",
    icon: Shield,
  },
  {
    step: 2,
    title: "Find Your Tutor",
    description: "Browse verified tutors from your university or worldwide. Filter by subject, rating, and price.",
    icon: Users,
  },
  {
    step: 3,
    title: "Book & Learn",
    description: "Schedule sessions, pay with DAG credits, and connect via secure video calls.",
    icon: Video,
  },
];

const universities = [
  { name: "Stanford University", students: 2340, tutors: 156, subjects: ["Computer Science", "Mathematics", "Physics"] },
  { name: "MIT", students: 1890, tutors: 142, subjects: ["Engineering", "AI/ML", "Chemistry"] },
  { name: "Harvard University", students: 2100, tutors: 128, subjects: ["Business", "Law", "Medicine"] },
  { name: "UC Berkeley", students: 1560, tutors: 98, subjects: ["Data Science", "Economics", "Biology"] },
];

const studentBenefits = [
  "Access to verified university tutors worldwide",
  "Pay only for what you learn - no subscriptions",
  "Secure video sessions with screen sharing",
  "Build your learning reputation on the blockchain",
  "Get help from peers who recently aced your courses",
];

const tutorBenefits = [
  "Set your own rates and schedule",
  "Low platform fees (2-5% vs industry 20-30%)",
  "Portable reputation across universities",
  "Instant payments in DAG credits",
  "Help students while earning extra income",
];

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Computer Science Student",
    university: "Stanford",
    rating: 5,
    text: "Found an amazing algorithms tutor who helped me ace my finals. The matching system is incredible!",
    image: testimonial1,
  },
  {
    name: "Marcus Johnson",
    role: "Physics Major",
    university: "MIT",
    rating: 5,
    text: "As a tutor, I love how I can help students while earning. The low fees mean more goes into my pocket.",
    image: testimonial2,
  },
  {
    name: "Emily Rodriguez",
    role: "Graduate Tutor",
    university: "Harvard",
    rating: 5,
    text: "The platform's reputation system helped me build trust quickly. Now I have regular students every week.",
    image: testimonial3,
  },
];

const web3Features = [
  { icon: Lock, title: "Secure Identity", description: "Your university credentials are verified but private" },
  { icon: Wallet, title: "DAG Credits", description: "Low-fee payments that settle instantly" },
  { icon: Globe, title: "Global Access", description: "Connect with tutors from any university worldwide" },
  { icon: Zap, title: "Fast Matching", description: "AI-powered algorithm finds your perfect tutor" },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Students collaborating"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <Badge className="mb-6 bg-primary/20 text-primary-foreground border-primary/30 hover:bg-primary/30">
            Powered by BlockDAG Technology
          </Badge>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Decentralized Tutoring
            <br />
            <span className="text-primary">For Universities Worldwide</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto mb-10">
            Connect with verified tutors from your university and beyond. 
            Learn, teach, and build your academic reputation on the blockchain.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register?role=student">
              <Button size="lg" className="text-lg px-8 py-6" data-testid="button-hero-student">
                <GraduationCap className="mr-2 h-5 w-5" />
                Register as Student
              </Button>
            </Link>
            <Link href="/register?role=tutor">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6 bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20" data-testid="button-hero-tutor">
                <Users className="mr-2 h-5 w-5" />
                Register as Tutor
              </Button>
            </Link>
          </div>

          <div className="flex items-center justify-center gap-4 mt-8 opacity-60">
            {["Stanford", "MIT", "Harvard", "Berkeley"].map((uni) => (
              <Badge key={uni} variant="outline" className="bg-white/5 border-white/10 text-white/80">
                {uni}
              </Badge>
            ))}
            <span className="text-white/60 text-sm">& 500+ more</span>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-12 border-b bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-lg bg-primary/10 mb-3">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold" data-testid={`text-stat-${stat.label.toLowerCase()}`}>
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Simple Process</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              How 2torDAG Works
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Get started in minutes. Our platform makes it easy to connect with the right tutor.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((step, index) => (
              <div key={step.step} className="relative">
                <Card className="p-8 text-center h-full">
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                    {step.step}
                  </div>
                  <div className="inline-flex items-center justify-center h-16 w-16 rounded-xl bg-primary/10 mb-6 mt-4">
                    <step.icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-display text-xl font-semibold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </Card>
                {index < howItWorks.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 z-10">
                    <ChevronRight className="h-8 w-8 text-muted-foreground/30" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* University Network */}
      <section className="py-20 sm:py-24 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Global Network</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Universities Around the World
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Join thousands of students and tutors from top universities globally.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {universities.map((uni) => (
              <Card key={uni.name} className="overflow-hidden hover-elevate transition-all duration-200">
                <div className="h-24 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent relative">
                  <div className="absolute bottom-4 left-4">
                    <div className="h-12 w-12 rounded-lg bg-card border flex items-center justify-center">
                      <span className="font-display text-lg font-bold text-primary">
                        {uni.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold truncate">{uni.name}</h3>
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <span>{uni.students} students</span>
                    <span>{uni.tutors} tutors</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {uni.subjects.slice(0, 2).map((subject) => (
                      <Badge key={subject} variant="secondary" className="text-xs">
                        {subject}
                      </Badge>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link href="/universities">
              <Button variant="outline" size="lg" data-testid="button-view-all-universities">
                View All Universities
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* For Students / For Tutors */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Students */}
            <Card className="p-8 sm:p-10">
              <Badge variant="outline" className="mb-6">For Students</Badge>
              <h3 className="font-display text-2xl sm:text-3xl font-bold mb-6">
                Get Help When You Need It
              </h3>
              <ul className="space-y-4">
                {studentBenefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
              <Link href="/register?role=student">
                <Button className="mt-8" size="lg" data-testid="button-start-learning">
                  Start Learning
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </Card>

            {/* Tutors */}
            <Card className="p-8 sm:p-10 bg-primary/5">
              <Badge className="mb-6 bg-primary/20 border-primary/30">For Tutors</Badge>
              <h3 className="font-display text-2xl sm:text-3xl font-bold mb-6">
                Earn While You Teach
              </h3>
              <ul className="space-y-4">
                {tutorBenefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 p-4 rounded-lg bg-card border">
                <p className="text-sm text-muted-foreground mb-2">Average tutor earnings</p>
                <p className="text-2xl font-bold">$250 - $800 <span className="text-base font-normal text-muted-foreground">/month</span></p>
              </div>
              <Link href="/register?role=tutor">
                <Button className="mt-6" size="lg" data-testid="button-start-tutoring">
                  Start Tutoring
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* Platform Preview */}
      <section className="py-20 sm:py-24 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Web3 Features</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Built for the Future of Education
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Leveraging blockchain technology for secure, transparent, and efficient tutoring.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {web3Features.map((feature) => (
              <Card key={feature.title} className="p-6 text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-lg bg-primary/10 mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>

          <Card className="mt-12 p-8 bg-gradient-to-br from-card via-card to-primary/5">
            <div className="grid md:grid-cols-3 gap-8 items-center">
              <div className="md:col-span-2">
                <h3 className="font-display text-xl font-semibold mb-3">
                  Live Session Experience
                </h3>
                <p className="text-muted-foreground mb-4">
                  HD video calls, screen sharing, collaborative whiteboard, and secure payments - all in one platform.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Badge variant="secondary">
                    <Video className="h-3.5 w-3.5 mr-1.5" />
                    HD Video
                  </Badge>
                  <Badge variant="secondary">
                    <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
                    Live Chat
                  </Badge>
                  <Badge variant="secondary">
                    <Lock className="h-3.5 w-3.5 mr-1.5" />
                    End-to-End Encrypted
                  </Badge>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="h-32 w-32 rounded-2xl bg-primary/20 flex items-center justify-center">
                  <Video className="h-16 w-16 text-primary" />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Success Stories</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              What Our Community Says
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="h-12 w-12 border-2 border-border">
                    <AvatarImage src={testimonial.image} />
                    <AvatarFallback>{testimonial.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold">{testimonial.name}</h4>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <StarRating rating={testimonial.rating} size="sm" />
                <p className="mt-4 text-muted-foreground">{testimonial.text}</p>
                <Badge variant="outline" className="mt-4">{testimonial.university}</Badge>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative py-24 sm:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-6">
            Ready to Transform Your Learning?
          </h2>
          <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
            Join thousands of students and tutors already using 2torDAG to connect, learn, and grow together.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <Input
              type="email"
              placeholder="Enter your .edu email"
              className="h-12"
              data-testid="input-email-signup"
            />
            <Button size="lg" className="h-12" data-testid="button-get-started-cta">
              Get Started
            </Button>
          </div>

          <p className="text-sm text-muted-foreground mt-4">
            Free to join. No credit card required.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 bg-card/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <span className="font-display text-sm font-bold text-primary-foreground">2T</span>
                </div>
                <span className="font-display font-bold">2torDAG</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Decentralized tutoring for universities worldwide.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/browse"><span className="hover:text-foreground cursor-pointer">Browse Tutors</span></Link></li>
                <li><Link href="/universities"><span className="hover:text-foreground cursor-pointer">Universities</span></Link></li>
                <li><Link href="/how-it-works"><span className="hover:text-foreground cursor-pointer">How It Works</span></Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><span className="hover:text-foreground cursor-pointer">Help Center</span></li>
                <li><span className="hover:text-foreground cursor-pointer">Blog</span></li>
                <li><span className="hover:text-foreground cursor-pointer">API Docs</span></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><span className="hover:text-foreground cursor-pointer">About</span></li>
                <li><span className="hover:text-foreground cursor-pointer">Privacy</span></li>
                <li><span className="hover:text-foreground cursor-pointer">Terms</span></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-12 pt-8 text-center text-sm text-muted-foreground">
            2024 2torDAG. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
