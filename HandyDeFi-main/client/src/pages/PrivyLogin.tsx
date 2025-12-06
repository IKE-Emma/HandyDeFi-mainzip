import { useState } from 'react';
import { useLocation } from 'wouter';
import { usePrivyWallet } from '@/lib/privy-wallet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { LogIn, Mail, Loader2 } from 'lucide-react';

export default function PrivyLogin() {
  const [, setLocation] = useLocation();
  const { loginWithEmail, isLoading } = usePrivyWallet();
  const [email, setEmail] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    await loginWithEmail(email);
    setTimeout(() => setLocation('/onboarding'), 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-6 md:py-8">
      <Card className="w-full max-w-md border-border/50 shadow-xl">
        <CardHeader className="space-y-2">
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mx-auto mb-2">
            <LogIn className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl text-center">Sign in with Privy</CardTitle>
          <CardDescription className="text-center">
            Seamless wallet onboarding. No private keys to manage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="pl-10"
                  data-testid="input-privy-email"
                />
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg text-sm space-y-2">
              <p className="font-semibold text-blue-900 dark:text-blue-100">What's included:</p>
              <ul className="text-blue-800 dark:text-blue-200 space-y-1 text-xs">
                <li>✓ Embedded wallet creation</li>
                <li>✓ Secure transaction signing</li>
                <li>✓ No seed phrase hassles</li>
                <li>✓ One-click onboarding</li>
              </ul>
            </div>

            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 font-semibold h-10 md:h-11"
              disabled={!email || isLoading}
              data-testid="button-privy-login"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Wallet...
                </>
              ) : (
                <>
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In & Create Wallet
                </>
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              By signing in, you agree to create an embedded wallet on Movement Network
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
