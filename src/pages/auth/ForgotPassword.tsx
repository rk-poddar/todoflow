import { useSignIn } from "@clerk/clerk-react";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";

const ForgotPassword = () => {
  const { isLoaded, signIn } = useSignIn();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resetCompleted, setResetCompleted] = useState(false);
  const [emailAddressId, setEmailAddressId] = useState<string | undefined>(undefined);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !email) return;
    
    try {
      setIsLoading(true);
      
      // Start the password reset process
      const result = await signIn.create({
        identifier: email,
      });
      
      // Get the first email ID from the result
      const firstEmailId = result.supportedFirstFactors.find(
        factor => factor.strategy === "reset_password_email_code"
      )?.emailAddressId;
      
      if (!firstEmailId) {
        throw new Error("Password reset is not available for this email");
      }
      
      // Store the email address ID for later use (e.g., resending code)
      setEmailAddressId(firstEmailId);
      
      // Prepare for the reset password step with the email ID
      await signIn.prepareFirstFactor({
        strategy: "reset_password_email_code",
        emailAddressId: firstEmailId,
      });
      
      setVerifyingCode(true);
      toast({
        title: "Code sent",
        description: "We've sent a verification code to your email.",
      });
    } catch (error: unknown) {
      const clerkError = error as { errors?: Array<{ message: string }> };
      toast({
        title: "Failed to send code",
        description: clerkError.errors?.[0]?.message || "Please check your email and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !verificationCode || !newPassword) return;
    
    // Check if passwords match
    if (newPassword !== confirmPassword) {
      toast({
        title: "Passwords don't match",
        description: "Please make sure your passwords match.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setIsLoading(true);
      
      // Reset the password with the code
      const result = await signIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code: verificationCode,
        password: newPassword,
      });
      
      if (result.status === "complete") {
        setResetCompleted(true);
        toast({
          title: "Password reset successful",
          description: "Your password has been reset successfully!",
        });
      }
    } catch (error: unknown) {
      const clerkError = error as { errors?: Array<{ message: string }> };
      toast({
        title: "Password reset failed",
        description: clerkError.errors?.[0]?.message || "Failed to reset your password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md p-6 shadow-lg">
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          className="p-0 h-auto mb-4"
          onClick={() => navigate("/sign-in")}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to sign in
        </Button>
        <h1 className="text-2xl font-bold mb-2">Reset your password</h1>
        <p className="text-muted-foreground">
          {resetCompleted
            ? "Your password has been reset successfully."
            : verifyingCode
            ? "Enter the verification code sent to your email and create a new password."
            : "Enter your email address and we'll send you a verification code to reset your password."}
        </p>
      </div>

      {resetCompleted ? (
        <div className="space-y-4">
          <p className="text-center text-sm">
            Your password has been reset successfully.
          </p>
          <Button
            className="w-full"
            onClick={() => navigate("/sign-in")}
          >
            Back to sign in
          </Button>
        </div>
      ) : !verifyingCode ? (
        <form onSubmit={handleRequestReset} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !email}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : null}
            Send reset code
          </Button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div className="space-y-6">
            <div className="text-center">
              <Label htmlFor="verificationCode" className="text-base">Verification code</Label>
            </div>
            <InputOTP
              maxLength={6}
              value={verificationCode}
              onChange={(value) => setVerificationCode(value)}
            >
              <InputOTPGroup>
                {Array.from({ length: 6 }, (_, i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
            </InputOTP>
            <p className="text-sm text-muted-foreground text-center">
              We've sent a verification code to {email}
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="newPassword">New password</Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="pr-10"
                required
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
            <p className="text-xs text-muted-foreground">
              Password must be at least 8 characters long
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pr-10"
                required
              />
            </div>
          </div>
          
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !verificationCode || !newPassword || !confirmPassword}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : null}
            Reset password
          </Button>
          
          <div className="text-center">
            <Button
              type="button"
              variant="link"
              size="sm"
              disabled={isLoading}
              onClick={async () => {
                if (isLoaded) {
                  try {
                    setIsLoading(true);
                    
                    // Check if we already have the emailAddressId
                    if (!emailAddressId) {
                      // If not, get it again
                      const result = await signIn.create({
                        identifier: email,
                      });
                      
                      const newEmailId = result.supportedFirstFactors.find(
                        factor => factor.strategy === "reset_password_email_code"
                      )?.emailAddressId;
                      
                      if (newEmailId) {
                        setEmailAddressId(newEmailId);
                        
                        await signIn.prepareFirstFactor({
                          strategy: "reset_password_email_code",
                          emailAddressId: newEmailId,
                        });
                      } else {
                        throw new Error("Password reset is not available for this email");
                      }
                    } else {
                      // Use the stored emailAddressId
                      await signIn.prepareFirstFactor({
                        strategy: "reset_password_email_code",
                        emailAddressId: emailAddressId,
                      });
                    }
                    
                    toast({
                      title: "Code resent",
                      description: "A new verification code has been sent to your email.",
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
                }
              }}
            >
              Resend code
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
};

export default ForgotPassword; 