import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, CheckCircle2, ArrowLeft, MapPin, Bed, Bath, Maximize, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { BrandMark } from "@/components/BrandMark";
import { DEMO_CREDENTIALS, signInDemo } from "@/lib/demo-auth";
import { useToast } from "@/hooks/use-toast";

const FEATURED_PROPERTY_IMAGE =
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=900&q=80";

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (email.trim().toLowerCase() === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password) {
      signInDemo(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.fullName);
      setLoading(false);
      navigate("/dashboard");
      return;
    }
    setLoading(false);
    toast({
      title: "Invalid credentials",
      description: `Use ${DEMO_CREDENTIALS.email} / ${DEMO_CREDENTIALS.password} for local demo access.`,
      variant: "destructive",
    });
  };

  const handleGoogleSignIn = async () => {
    signInDemo(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.fullName);
    navigate("/dashboard");
  };

  const fillDemoCredentials = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
  };

  return (
    <div className="min-h-screen lg:h-screen flex overflow-hidden">
      {/* Left side — architectural showcase */}
      <div className="hidden lg:flex lg:w-1/2 bg-cta-bg relative overflow-hidden flex-col justify-between p-8 xl:p-10 gap-4">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 right-0 w-80 h-80 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-primary/5 blur-3xl" />
        </div>

        <div className="relative z-10 shrink-0">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <BrandMark className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-cta-foreground">
              Keystone <span className="text-primary">AI</span>
            </span>
          </Link>
        </div>

        <div className="relative z-10 space-y-5 max-w-lg">
          <div className="space-y-2">
            <h2 className="font-display text-2xl xl:text-3xl font-bold text-cta-foreground leading-tight tracking-tight">
              Your brokerage desk, ready when you are.
            </h2>
            <p className="text-cta-foreground/65 leading-relaxed text-sm max-w-md">
              Pick up right where you left off with prioritized buyers, call takeaways, and scheduled tours.
            </p>
          </div>

          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2.5 text-cta-foreground/85">
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
              <span>Prioritized buyer pipeline & urgency scoring</span>
            </li>
            <li className="flex items-center gap-2.5 text-cta-foreground/85">
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
              <span>Call transcripts, objections & sentiment insights</span>
            </li>
            <li className="flex items-center gap-2.5 text-cta-foreground/85">
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
              <span>Direct tour scheduling & portfolio matching</span>
            </li>
          </ul>

          {/* Real architectural property card */}
          <div className="rounded-xl overflow-hidden border border-cta-foreground/10 bg-black/25 backdrop-blur-sm">
            <div className="relative aspect-[16/8.5] overflow-hidden">
              <img
                src={FEATURED_PROPERTY_IMAGE}
                alt="Frond N Villa, Palm Jumeirah"
                className="w-full h-full object-cover"
              />
              <Badge className="absolute top-3 left-3 text-[10px] font-medium">
                3 Matched Buyers
              </Badge>
              <Badge variant="secondary" className="absolute top-3 right-3 text-[10px] font-medium bg-black/60 text-white border-0">
                Palm Jumeirah
              </Badge>
            </div>
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-cta-foreground">AED 10,500,000</p>
                <p className="text-xs text-cta-foreground/65 flex items-center gap-1 truncate mt-0.5">
                  <MapPin className="h-3 w-3 text-primary shrink-0" />
                  Frond N Villa, Palm Jumeirah
                </p>
              </div>
              <div className="flex items-center gap-2.5 text-[11px] text-cta-foreground/70 shrink-0">
                <span className="flex items-center gap-1"><Bed className="h-3 w-3" />5</span>
                <span className="flex items-center gap-1"><Bath className="h-3 w-3" />6</span>
                <span className="flex items-center gap-1"><Maximize className="h-3 w-3" />5,800</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 shrink-0">
          <p className="text-xs text-cta-foreground/45">Trusted by 2,000+ real estate agents across the UAE</p>
        </div>
      </div>

      {/* Right side — form */}
      <div className="flex-1 flex items-center justify-center bg-background px-4 py-16 relative overflow-y-auto">
        <Link
          to="/"
          className="absolute top-6 left-6 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          className="absolute top-6 right-6 p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="w-full max-w-md">
          <div className="lg:hidden mb-6">
            <Link to="/" className="flex items-center justify-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
                <BrandMark className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-display text-2xl font-bold text-foreground">
                Keystone <span className="text-primary">AI</span>
              </span>
            </Link>
          </div>
          <Card className="border-border/80 shadow-sm">
            <CardHeader className="text-center pb-4">
              <CardTitle className="font-display text-2xl tracking-tight">Welcome back</CardTitle>
              <CardDescription>Sign in to your Keystone AI workspace</CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full flex items-center gap-3"
                  onClick={handleGoogleSignIn}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                    <span className="bg-card px-2 text-muted-foreground">or continue with email</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-border/70 bg-muted/40 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground truncate">
                    Demo: <span className="font-medium text-foreground">{DEMO_CREDENTIALS.email}</span> · <span className="font-medium text-foreground">{DEMO_CREDENTIALS.password}</span>
                  </span>
                  <Button type="button" variant="secondary" size="sm" className="h-7 px-2.5 text-xs shrink-0" onClick={fillDemoCredentials}>
                    Fill
                  </Button>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? "Signing in…" : "Sign In"}
                </Button>
                <p className="text-sm text-muted-foreground text-center">
                  Don't have an account?{" "}
                  <Link to="/signup" className="text-primary font-medium hover:underline">Sign up</Link>
                </p>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
