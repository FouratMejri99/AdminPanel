import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { auth, db } from "@/config/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [signInError, setSignInError] = useState('');
    const [isLoading, setIsLoading] = useState(false)
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSignInError("")
        setEmailError('');
        setPasswordError('');

        if (!email.trim()) {
            setEmailError('Email cannot be empty');
            return;
        }

        if (!password.trim()) {
            setPasswordError('Password cannot be empty');
            return;
        }

        setIsLoading(true);
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Check if user is an agency
            const agencyRef = doc(db, "agencies", user.uid);
            const agencyDoc = await getDoc(agencyRef);

            if (agencyDoc.exists()) {
                setSignInError('Compte introuvable !');

                // Logout non-admin user
                await auth.signOut();
                return; // Exit the function
            }

            // Check if user is a tnker or tnker pro
            const userRef = doc(db, "users", user.uid);
            const userDoc = await getDoc(userRef);

            if (userDoc.exists()) {
                setSignInError('Compte introuvable !');

                // Logout non-admin user
                await auth.signOut();
                return; // Exit the function
            }

            navigate('/');
        } catch (error) {
            setPassword('')
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                setSignInError('Invalid email or password');
            } else {
                console.error('Error signing in:', error);
                setSignInError('An unexpected error occurred. Please try again later.');
            }
        } finally {
            setIsLoading(false);
        }
    };
    return (
        <main className="h-screen flex-col items-center sm:justify-center grid lg:grid-cols-2">
            <div className="absolute right-4 top-4">
                <img src="/images/Logo Tinker black T.svg" alt="Tnker logo" className="w-full" />
            </div>
            <div className="relative hidden h-full bg-muted dark:border-r lg:flex">
                <div className="absolute inset-0 bg-cover" style={{ backgroundImage: "url(/images/login_slide_image.jpeg)" }} />
            </div>
            <div className="mx-auto w-full space-y-6 sm:w-[450px] p-4 sm:p-0">
                <h1 className="text-[1.25rem] md:text-2xl font-semibold tracking-tight">Sign in to Tnker Admin Panel</h1>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4">
                        <div className="grid gap-1">
                            {emailError && <p className="text-destructive">{emailError}</p>}
                            <Input
                                id="email"
                                placeholder="Enter Email Address"
                                type="email"
                                autoCapitalize="none"
                                autoComplete="email"
                                autoCorrect="off"
                                disabled={isLoading}
                                className={`${emailError ? "border-destructive" : ""} py-6 hover:border-foreground focus:border-none transition-all`}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="grid gap-1">
                            {passwordError && <p className="text-destructive">{passwordError}</p>}
                            <Input
                                id="password"
                                placeholder="Enter password"
                                type="password"
                                disabled={isLoading}
                                className={`${passwordError ? "border-destructive" : ""} py-6 hover:border-foreground focus:border-none transition-all`}
                                onChange={(e) => setPassword(e.target.value)}
                                value={password}
                            />
                        </div>
                        {signInError && <p className="text-destructive text-center">{signInError}</p>}
                        <Button disabled={isLoading} className="font-bold uppercase tracking-wider p-6 w-full" type="submit">
                            {isLoading && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            Sign In
                        </Button>
                    </div>
                </form>
                <p className="text-right text-sm text-muted-foreground">
                    <Link href="#" className="underline underline-offset-4 hover:text-primary">Forgot Password?</Link>
                </p>
            </div>
        </main>
    );
}

export default Login;