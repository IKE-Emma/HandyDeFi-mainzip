import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Hammer, Users } from "lucide-react";

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState<"role" | "details">("role");
  const [role, setRole] = useState<"client" | "handyman" | null>(null);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleSelect = (selectedRole: "client" | "handyman") => {
    setRole(selectedRole);
    setStep("details");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.username || !formData.password || !formData.confirmPassword) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
          role: role,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        toast({
          title: "Registration Failed",
          description: error.message || "Please try again",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success!",
        description: "Account created successfully. Redirecting...",
      });

      setTimeout(() => {
        setLocation("/");
      }, 1500);
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred during registration",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container px-4 py-16 max-w-md mx-auto">
      <Card className="border-border/50 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Join the Marketplace</CardTitle>
          <CardDescription>
            {step === "role"
              ? "Tell us who you are"
              : "Create your account"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {step === "role" ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground text-center mb-6">
                Select your role to get started
              </p>

              <button
                onClick={() => handleRoleSelect("client")}
                className="w-full p-6 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all group text-left"
                data-testid="button-select-client"
              >
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8 text-black group-hover:scale-110 transition-transform flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold">I'm a Client</h3>
                    <p className="text-xs text-muted-foreground">
                      Looking for handymen
                    </p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => handleRoleSelect("handyman")}
                className="w-full p-6 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all group text-left"
                data-testid="button-select-handyman"
              >
                <div className="flex items-center gap-3">
                  <Hammer className="h-8 w-8 text-orange-600 group-hover:scale-110 transition-transform flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold">I'm a Handyman</h3>
                    <p className="text-xs text-muted-foreground">
                      Offering services
                    </p>
                  </div>
                </div>
              </button>

              <Button
                variant="ghost"
                className="w-full"
                onClick={() => setLocation("/")}
              >
                Back
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="mb-6 p-3 bg-muted/30 rounded-lg flex items-center gap-2">
                {role === "client" ? (
                  <>
                    <Users className="h-5 w-5 text-black" />
                    <span className="text-sm font-medium">Registering as Client</span>
                  </>
                ) : (
                  <>
                    <Hammer className="h-5 w-5 text-orange-600" />
                    <span className="text-sm font-medium">Registering as Handyman</span>
                  </>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  name="username"
                  placeholder="Choose a username"
                  value={formData.username}
                  onChange={handleInputChange}
                  data-testid="input-username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={formData.password}
                  onChange={handleInputChange}
                  data-testid="input-password"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  data-testid="input-confirm-password"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
                data-testid="button-create-account"
              >
                {isLoading ? "Creating account..." : "Create Account"}
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setStep("role")}
              >
                Change Role
              </Button>

              <div className="text-center text-sm">
                <span className="text-muted-foreground">Already have an account? </span>
                <button
                  onClick={() => setLocation("/")}
                  className="text-primary hover:underline font-medium"
                  data-testid="link-login"
                >
                  Sign in
                </button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
