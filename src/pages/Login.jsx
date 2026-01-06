import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Context } from "@/context/AuthContext";
import { Loader2, Lock, Mail, Shield } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// MVP Login Credentials
// Email: admin@admin.com
// Password: admin123
const ADMIN_CREDENTIALS = {
  email: "admin@admin.com",
  password: "admin123",
};

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [signInError, setSignInError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user, setUser } = useContext(Context);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSignInError("");
    setEmailError("");
    setPasswordError("");

    if (!email.trim()) {
      setEmailError("Email cannot be empty");
      return;
    }

    if (!password.trim()) {
      setPasswordError("Password cannot be empty");
      return;
    }

    setIsLoading(true);

    // Simulate API call delay
    setTimeout(() => {
      // Check credentials
      if (
        email.toLowerCase() === ADMIN_CREDENTIALS.email.toLowerCase() &&
        password === ADMIN_CREDENTIALS.password
      ) {
        // Create user object
        const userData = {
          email: ADMIN_CREDENTIALS.email,
          displayName: "Admin",
          uid: "admin-user-id",
        };

        // Store in localStorage
        localStorage.setItem("adminUser", JSON.stringify(userData));

        // Update context
        setUser(userData);

        // Navigate to dashboard
        navigate("/");
      } else {
        setPassword("");
        setSignInError("Invalid email or password");
      }
      setIsLoading(false);
    }, 500); // Small delay for better UX
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-yellow-50 via-white to-yellow-50 dark:from-black dark:via-slate-950 dark:to-black p-4">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-400/10 dark:bg-yellow-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-500/10 dark:bg-yellow-400/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-yellow-300/5 dark:bg-yellow-600/5 rounded-full blur-3xl"></div>
      </div>

      {/* Logo */}
      <div className="absolute top-8 left-8 z-10">
        <img
          src="/images/Logo Tinker black T.svg"
          alt="Admin Panel logo"
          className="h-12 dark:hidden drop-shadow-lg"
        />
        <img
          src="/images/Logo Tinker w N.svg"
          alt="Admin Panel logo"
          className="h-12 hidden dark:block drop-shadow-lg"
        />
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-md relative z-10">
        <Card className="border-0 shadow-2xl bg-white/80 dark:bg-black/80 backdrop-blur-xl">
          <CardHeader className="space-y-4 text-center pb-8 pt-10">
            <div className="flex justify-center mb-2">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 border-2 border-black dark:border-yellow-500 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(234,179,8,1)] transition-transform hover:scale-105">
                  <Shield className="w-10 h-10 text-black" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full border-2 border-black dark:border-yellow-500 animate-ping"></div>
              </div>
            </div>
            <div className="space-y-2">
              <CardTitle className="text-4xl font-extrabold text-black dark:text-yellow-400 tracking-tight">
                Welcome Back
              </CardTitle>
              <CardDescription className="text-base text-slate-600 dark:text-slate-400 pt-2">
                Sign in to access your admin dashboard
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-10">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-sm font-semibold text-black dark:text-yellow-400"
                >
                  Email Address
                </Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-yellow-600 dark:text-yellow-400 w-5 h-5 transition-colors group-focus-within:text-yellow-700 dark:group-focus-within:text-yellow-300" />
                  <Input
                    id="email"
                    placeholder="admin@admin.com"
                    type="email"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect="off"
                    disabled={isLoading}
                    value={email}
                    className={`pl-12 h-14 text-base border-2 rounded-lg transition-all ${
                      emailError
                        ? "border-destructive focus-visible:ring-destructive focus-visible:ring-2"
                        : "border-black/20 dark:border-yellow-500/30 focus-visible:border-yellow-500 dark:focus-visible:border-yellow-400 focus-visible:ring-2 focus-visible:ring-yellow-500/20 dark:focus-visible:ring-yellow-400/20 bg-white dark:bg-black"
                    }`}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {emailError && (
                  <p className="text-sm text-destructive mt-1.5 font-medium">
                    {emailError}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-sm font-semibold text-black dark:text-yellow-400"
                >
                  Password
                </Label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-yellow-600 dark:text-yellow-400 w-5 h-5 transition-colors group-focus-within:text-yellow-700 dark:group-focus-within:text-yellow-300" />
                  <Input
                    id="password"
                    placeholder="Enter your password"
                    type="password"
                    disabled={isLoading}
                    value={password}
                    className={`pl-12 h-14 text-base border-2 rounded-lg transition-all ${
                      passwordError
                        ? "border-destructive focus-visible:ring-destructive focus-visible:ring-2"
                        : "border-black/20 dark:border-yellow-500/30 focus-visible:border-yellow-500 dark:focus-visible:border-yellow-400 focus-visible:ring-2 focus-visible:ring-yellow-500/20 dark:focus-visible:ring-yellow-400/20 bg-white dark:bg-black"
                    }`}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {passwordError && (
                  <p className="text-sm text-destructive mt-1.5 font-medium">
                    {passwordError}
                  </p>
                )}
              </div>

              {signInError && (
                <div className="p-4 rounded-lg bg-destructive/10 border-2 border-destructive/30 backdrop-blur-sm">
                  <p className="text-sm text-destructive text-center font-medium">
                    {signInError}
                  </p>
                </div>
              )}

              <Button
                disabled={isLoading}
                className="w-full h-14 text-base font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-black border-2 border-black dark:border-yellow-500 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(234,179,8,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[2px_2px_0px_0px_rgba(234,179,8,1)] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none rounded-lg"
                type="submit"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>

              <div className="mt-8 p-5 rounded-xl bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:to-amber-950/30 border-2 border-yellow-200 dark:border-yellow-800/50 backdrop-blur-sm">
                <p className="text-xs text-center text-black dark:text-yellow-200 space-y-1.5">
                  <strong className="text-yellow-800 dark:text-yellow-400 block mb-2 text-sm">
                    Demo Credentials
                  </strong>
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-medium">Email:</span>
                    <code className="text-xs bg-yellow-100 dark:bg-yellow-900/50 px-2 py-1 rounded border border-yellow-300 dark:border-yellow-700 font-mono">
                      admin@admin.com
                    </code>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-medium">Password:</span>
                    <code className="text-xs bg-yellow-100 dark:bg-yellow-900/50 px-2 py-1 rounded border border-yellow-300 dark:border-yellow-700 font-mono">
                      admin123
                    </code>
                  </div>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
