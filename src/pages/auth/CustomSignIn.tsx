import { useSignIn } from "@clerk/clerk-react";
import { Eye, EyeOff, Loader2, Mail, Phone } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";

const CustomSignIn = () => {
  const { isLoaded, signIn, setActive } = useSignIn();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [code, setCode] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [activeTab, setActiveTab] = useState<"email" | "phone">("email");
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleContinueWithEmail = async () => {
    if (!isLoaded || !identifier) return;
    
    try {
      setIsLoading(true);
      
      // Check if the identifier exists
      await signIn.create({
        identifier,
      });
      
      setShowPasswordSection(true);
    } catch (error: unknown) {
      const clerkError = error as { errors?: Array<{ message: string }> };
      toast({
        title: "Error",
        description: clerkError.errors?.[0]?.message || "Please check your email or username and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignInWithPassword = async () => {
    if (!isLoaded || !identifier || !password) return;
    
    try {
      setIsLoading(true);
      
      const result = await signIn.attemptFirstFactor({
        strategy: "password",
        password,
      });
      
      if (result.status === "complete") {
        // Sign in was successful, set the session active
        await setActive({ session: result.createdSessionId });
        toast({
          title: "Success",
          description: "You have successfully signed in!",
        });
        navigate("/");
      } else if (result.status === "needs_second_factor") {
        // Two-factor authentication is required
        setVerifyingCode(true);
      }
    } catch (error: unknown) {
      const clerkError = error as { errors?: Array<{ message: string }> };
      toast({
        title: "Sign in failed",
        description: clerkError.errors?.[0]?.message || "Please check your password and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySecondFactor = async () => {
    if (!isLoaded || !code) return;
    
    try {
      setIsLoading(true);
      
      const result = await signIn.attemptSecondFactor({
        strategy: "totp",
        code,
      });
      
      if (result.status === "complete") {
        // Sign in was successful, set the session active
        await setActive({ session: result.createdSessionId });
        toast({
          title: "Success",
          description: "You have successfully signed in!",
        });
        navigate("/");
      }
    } catch (error: unknown) {
      const clerkError = error as { errors?: Array<{ message: string }> };
      toast({
        title: "Verification failed",
        description: clerkError.errors?.[0]?.message || "Please check your verification code and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignInWithGoogle = async () => {
    if (!isLoaded) return;
    
    try {
      setIsLoading(true);
      await signIn.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: "/sso-callback",
        redirectUrlComplete: "/",
      });
    } catch (error: unknown) {
      const clerkError = error as { errors?: Array<{ message: string }> };
      toast({
        title: "Google sign in failed",
        description: clerkError.errors?.[0]?.message || "Failed to authenticate with Google.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const handleSendPhoneCode = async () => {
    if (!isLoaded || !phoneNumber) return;
    
    try {
      setIsLoading(true);
      
      // Create a sign-in attempt with the phone number
      const result = await signIn.create({
        identifier: phoneNumber,
      });
      
      // Get the first phone number ID from the result
      const firstPhoneNumberId = result.supportedFirstFactors.find(
        factor => factor.strategy === "phone_code"
      )?.phoneNumberId;
      
      if (!firstPhoneNumberId) {
        throw new Error("Phone authentication not available for this number");
      }
      
      // Prepare the phone code factor with the phoneNumberId
      await signIn.prepareFirstFactor({
        strategy: "phone_code",
        phoneNumberId: firstPhoneNumberId,
      });
      
      setVerifyingCode(true);
      toast({
        title: "Code sent",
        description: "We've sent a verification code to your phone number.",
      });
    } catch (error: unknown) {
      const clerkError = error as { errors?: Array<{ message: string }> };
      toast({
        title: "Failed to send code",
        description: clerkError.errors?.[0]?.message || "Please check your phone number and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyPhoneCode = async () => {
    if (!isLoaded || !code) return;
    
    try {
      setIsLoading(true);
      
      const result = await signIn.attemptFirstFactor({
        strategy: "phone_code",
        code,
      });
      
      if (result.status === "complete") {
        // Sign in was successful, set the session active
        await setActive({ session: result.createdSessionId });
        toast({
          title: "Success",
          description: "You have successfully signed in!",
        });
        navigate("/");
      }
    } catch (error: unknown) {
      const clerkError = error as { errors?: Array<{ message: string }> };
      toast({
        title: "Verification failed",
        description: clerkError.errors?.[0]?.message || "Please check your verification code and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md p-6 shadow-lg">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-2">Sign in to TodoFlow</h1>
        <p className="text-muted-foreground">
          Welcome back! Please sign in to continue
        </p>
      </div>
      
      {!verifyingCode ? (
        <>
          <Button
            variant="outline"
            className="w-full flex items-center justify-center gap-2 mb-6"
            onClick={handleSignInWithGoogle}
            disabled={isLoading}
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </Button>
          
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                or
              </span>
            </div>
          </div>

          <Tabs 
            value={activeTab} 
            onValueChange={(v) => setActiveTab(v as "email" | "phone")} 
            className="mb-6"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </TabsTrigger>
              <TabsTrigger value="phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Phone
              </TabsTrigger>
            </TabsList>
            <TabsContent value="email" className="pt-4">
              {!showPasswordSection ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="identifier">Email address or username</Label>
                    <Input
                      id="identifier"
                      placeholder="Enter email or username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                    />
                  </div>
                  <Button
                    className="w-full"
                    onClick={handleContinueWithEmail}
                    disabled={isLoading || !identifier}
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : null}
                    Continue
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      <Link
                        to="/reset-password"
                        className="text-xs text-primary hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pr-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className="sr-only">
                          {showPassword ? "Hide password" : "Show password"}
                        </span>
                      </Button>
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={handleSignInWithPassword}
                    disabled={isLoading || !password}
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : null}
                    Sign in
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={() => {
                      setShowPasswordSection(false);
                      setPassword("");
                    }}
                  >
                    Back
                  </Button>
                </div>
              )}
            </TabsContent>
            <TabsContent value="phone" className="pt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone number</Label>
                  <Input
                    id="phone"
                    placeholder="+1 (555) 000-0000"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={handleSendPhoneCode}
                  disabled={isLoading || !phoneNumber}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : null}
                  Send code
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </>
      ) : (
        <div className="space-y-6">
          <div className="text-center">
            <Label htmlFor="code" className="text-base">Verification code</Label>
          </div>
          <InputOTP
            maxLength={6}
            value={code}
            onChange={(value) => setCode(value)}
          >
            <InputOTPGroup>
              {Array.from({ length: 6 }, (_, i) => (
                <InputOTPSlot key={i} index={i} />
              ))}
            </InputOTPGroup>
          </InputOTP>
          <p className="text-sm text-muted-foreground text-center">
            We've sent a verification code to {activeTab === "email" ? identifier : phoneNumber}
          </p>
          <div className="text-center">
            <Button
              type="button"
              variant="link"
              size="sm"
              className="text-sm text-muted-foreground hover:text-primary"
              disabled={isLoading}
              onClick={async () => {
                if (!isLoaded) return;
                try {
                  setIsLoading(true);
                  if (activeTab === "email") {
                    // Resend email verification code
                    const result = await signIn.create({
                      identifier,
                    });
                    
                    // Get the first email address ID from the result
                    const firstEmailId = result.supportedFirstFactors.find(
                      factor => factor.strategy === "email_code"
                    )?.emailAddressId;
                    
                    if (!firstEmailId) {
                      throw new Error("Email verification is not available");
                    }
                    
                    await signIn.prepareFirstFactor({
                      strategy: "email_code",
                      emailAddressId: firstEmailId,
                    });
                  } else {
                    // Resend phone verification code
                    const result = await signIn.create({
                      identifier: phoneNumber,
                    });
                    const firstPhoneNumberId = result.supportedFirstFactors.find(
                      factor => factor.strategy === "phone_code"
                    )?.phoneNumberId;
                    if (!firstPhoneNumberId) {
                      throw new Error("Phone authentication not available for this number");
                    }
                    await signIn.prepareFirstFactor({
                      strategy: "phone_code",
                      phoneNumberId: firstPhoneNumberId,
                    });
                  }
                  toast({
                    title: "Code resent",
                    description: `A new verification code has been sent to your ${activeTab === "email" ? "email" : "phone"}.`,
                  });
                } catch (error) {
                  const clerkError = error as { errors?: Array<{ message: string }> };
                  toast({
                    title: "Failed to resend code",
                    description: clerkError.errors?.[0]?.message || "Failed to resend verification code. Please try again.",
                    variant: "destructive",
                  });
                } finally {
                  setIsLoading(false);
                }
              }}
            >
              Resend code
            </Button>
          </div>
          <div className="space-y-4">
            <Button
              className="w-full"
              onClick={activeTab === "email" ? handleVerifySecondFactor : handleVerifyPhoneCode}
              disabled={isLoading || code.length < 6}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              Verify code
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => {
                setVerifyingCode(false);
                setCode("");
                if (activeTab === "email") {
                  setShowPasswordSection(true);
                }
              }}
            >
              Back
            </Button>
          </div>
        </div>
      )}

      <div className="mt-6 text-center">
        <p className="text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link to="/sign-up" className="text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </Card>
  );
};

export default CustomSignIn; 