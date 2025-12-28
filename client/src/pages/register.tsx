import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { useMetaMask } from "@/lib/use-metamask";
import { Navbar } from "@/components/navbar";
import { Eye, EyeOff, GraduationCap, Users, BookOpen, Wallet, CheckCircle2, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { University } from "@shared/schema";

const registerSchema = z.object({
  email: z
    .string()
    .email("Please enter a valid email")
    .refine(
      (email) => email.endsWith(".edu") || email.includes("university") || email.includes("ac."),
      "Please use your university email address"
    ),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  role: z.enum(["student", "tutor", "both"]),
  universityId: z.string().optional(),
  walletAddress: z.string().min(1, "Wallet connection required"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

const roleOptions = [
  {
    value: "student",
    label: "Student",
    description: "Find tutors and get help",
    icon: BookOpen,
  },
  {
    value: "tutor",
    label: "Tutor",
    description: "Help others and earn credits",
    icon: Users,
  },
  {
    value: "both",
    label: "Both",
    description: "Learn and teach",
    icon: GraduationCap,
  },
];

export function RegisterPage() {
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const { register } = useAuth();
  const { toast } = useToast();
  const { account, isConnected, isLoading: walletLoading, connectWallet, error: walletError } = useMetaMask();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(0); // Start at wallet connection step

  const { data: universities = [] } = useQuery<University[]>({
    queryKey: ["/api/universities"],
  });

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      role: "student",
      universityId: "",
      walletAddress: "",
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const role = params.get("role");
    if (role && ["student", "tutor", "both"].includes(role)) {
      form.setValue("role", role as "student" | "tutor" | "both");
    }
  }, [searchString, form]);

  // Update wallet address in form when connected
  useEffect(() => {
    if (account && isConnected) {
      form.setValue("walletAddress", account);
      // Move to step 1 after wallet connects
      if (step === 0) {
        setStep(1);
      }
    }
  }, [account, isConnected, form, step]);

  const handleNext = async () => {
    if (step === 1) {
      const valid = await form.trigger(["email", "password", "confirmPassword"]);
      if (valid) setStep(2);
    } else if (step === 2) {
      const valid = await form.trigger(["firstName", "lastName", "role"]);
      if (valid) setStep(3);
    }
  };

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      await register({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
        universityId: data.universityId,
        walletAddress: data.walletAddress,
      });
      toast({
        title: "Welcome to 2torDAG!",
        description: "Your account has been created successfully.",
      });
      setLocation("/dashboard");
    } catch (error) {
      toast({
        title: "Registration failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="flex items-center justify-center px-4 py-12 sm:py-16">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 rounded-lg bg-primary flex items-center justify-center mb-4">
              <GraduationCap className="h-6 w-6 text-primary-foreground" />
            </div>
            <CardTitle className="font-display text-2xl">Join 2torDAG</CardTitle>
            <CardDescription>
              Create your account to start learning or teaching
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="flex gap-2 mb-6">
              {[0, 1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`flex-1 h-1 rounded-full transition-colors ${
                    s <= step ? "bg-primary" : "bg-muted"
                  }`}
                />
              ))}
            </div>

            {step === 0 ? (
              <div className="space-y-4">
                <div className="rounded-lg border-2 border-dashed border-primary/30 p-6 text-center">
                  <Wallet className="h-12 w-12 mx-auto text-primary mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Connect Your Web3 Wallet</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    You'll need a MetaMask wallet to register and use 2torDAG
                  </p>
                  {walletError && (
                    <div className="flex items-center gap-2 text-destructive text-sm mb-4 bg-destructive/10 p-3 rounded-md">
                      <AlertCircle className="h-4 w-4" />
                      {walletError}
                    </div>
                  )}
                  {isConnected && account ? (
                    <div className="flex items-center gap-2 text-green-600 text-sm mb-4 bg-green-50 dark:bg-green-950 p-3 rounded-md">
                      <CheckCircle2 className="h-4 w-4" />
                      Connected: {account.slice(0, 6)}...{account.slice(-4)}
                    </div>
                  ) : (
                    <Button
                      onClick={connectWallet}
                      disabled={walletLoading}
                      size="lg"
                      className="w-full"
                      data-testid="button-connect-wallet-register"
                    >
                      <Wallet className="h-5 w-5 mr-2" />
                      {walletLoading ? "Connecting..." : "Connect MetaMask"}
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Don't have MetaMask? <a href="https://metamask.io" target="_blank" rel="noreferrer" className="text-primary hover:underline">Download it here</a>
                </p>
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  {step === 1 && (
                  <>
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>University Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="you@university.edu"
                              {...field}
                              data-testid="input-register-email"
                            />
                          </FormControl>
                          <FormDescription>
                            Use your .edu email to verify your university
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="Create a strong password"
                                {...field}
                                data-testid="input-register-password"
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-0 top-0 h-full px-3"
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? (
                                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                  <Eye className="h-4 w-4 text-muted-foreground" />
                                )}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Confirm your password"
                              {...field}
                              data-testid="input-register-confirm-password"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}

                {step === 2 && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>First Name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="John"
                                {...field}
                                data-testid="input-register-first-name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Doe"
                                {...field}
                                data-testid="input-register-last-name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>I want to...</FormLabel>
                          <div className="grid gap-3">
                            {roleOptions.map((option) => (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() => field.onChange(option.value)}
                                className={`flex items-center gap-4 p-4 rounded-lg border text-left transition-colors ${
                                  field.value === option.value
                                    ? "border-primary bg-primary/5"
                                    : "border-border hover:border-primary/50"
                                }`}
                                data-testid={`button-role-${option.value}`}
                              >
                                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                                  field.value === option.value
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted"
                                }`}>
                                  <option.icon className="h-5 w-5" />
                                </div>
                                <div>
                                  <p className="font-medium">{option.label}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {option.description}
                                  </p>
                                </div>
                              </button>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}

                {step === 3 && (
                  <FormField
                    control={form.control}
                    name="universityId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Your University</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-university">
                              <SelectValue placeholder="Choose your university" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {universities.map((uni) => (
                              <SelectItem key={uni.id} value={uni.id}>
                                {uni.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          We'll detect your university from your email if not listed
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <div className="flex gap-3 pt-4">
                  {step > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(step - 1)}
                      data-testid="button-back"
                    >
                      Back
                    </Button>
                  )}
                  {step < 3 ? (
                    <Button
                      type="button"
                      className="flex-1"
                      onClick={handleNext}
                      data-testid="button-next"
                    >
                      Continue
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={isLoading}
                      data-testid="button-register-submit"
                    >
                      {isLoading ? "Creating account..." : "Create Account"}
                    </Button>
                  )}
                </div>

                <div className="mt-6 text-center text-sm">
                  <span className="text-muted-foreground">Already have an account? </span>
                  <Link href="/login">
                    <span className="font-medium text-primary hover:underline cursor-pointer" data-testid="link-login">
                      Sign in
                    </span>
                  </Link>
                </div>
              </form>
            </Form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

