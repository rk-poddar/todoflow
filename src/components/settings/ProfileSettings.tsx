import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useUser } from '@clerk/clerk-react';
import { Camera, Copy, Edit, Github, Mail, MoreVertical, Phone, Plus, Shield, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';

interface ClerkError {
  errors?: Array<{
    message: string;
    longMessage?: string;
    code?: string;
  }>;
}

export function ProfileSettings() {
  const { user } = useUser();
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);
  const [newUsername, setNewUsername] = useState(user?.username || '');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
  const [isPhoneDialogOpen, setIsPhoneDialogOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Error",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Error",
        description: "Image size should be less than 5MB",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsUpdating(true);
      await user?.setProfileImage({ file });
      toast({
        title: "Success",
        description: "Profile picture updated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update profile picture",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  const handleUsernameUpdate = async () => {
    try {
      setIsUpdating(true);
      await user?.update({
        username: newUsername,
      });
      toast({
        title: "Success",
        description: "Username updated successfully",
      });
      setIsDialogOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update username",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      // Modern clipboard API
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "Text copied to clipboard",
      });
    } catch (err) {
      // Fallback for older browsers and some mobile devices
      try {
        // Create temporary input element
        const textArea = document.createElement('textarea');
        textArea.value = text;
        
        // Make it invisible
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        // Execute copy command
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        if (successful) {
          toast({
            title: "Copied!",
            description: "Text copied to clipboard",
          });
        } else {
          throw new Error('Copy failed');
        }
      } catch (fallbackErr) {
        toast({
          title: "Copy failed",
          description: "Please select and copy manually",
          variant: "destructive",
        });
      }
    }
  };

  const handleAddEmail = async () => {
    if (!newEmail) return;

    try {
      setIsUpdating(true);
      await user?.createEmailAddress({
        email: newEmail,
      });
      toast({
        title: "Success",
        description: "Verification email sent. Please check your inbox.",
      });
      setIsEmailDialogOpen(false);
      setNewEmail('');
    } catch (error: unknown) {
      const clerkError = error as ClerkError;
      toast({
        title: "Error",
        description: clerkError?.errors?.[0]?.message || "Failed to add email address",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddPhone = async () => {
    if (!newPhone) return;

    try {
      setIsUpdating(true);
      await user?.createPhoneNumber({
        phoneNumber: newPhone,
      });
      toast({
        title: "Success",
        description: "Verification code sent. Please check your phone.",
      });
      setIsPhoneDialogOpen(false);
      setNewPhone('');
    } catch (error: unknown) {
      const clerkError = error as ClerkError;
      toast({
        title: "Error",
        description: clerkError?.errors?.[0]?.message || "Failed to add phone number",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePhone = (phone: string) => {
    // Basic phone validation - can be made more strict based on requirements
    return /^\+?[\d\s-]{8,}$/.test(phone);
  };

  const handleConnectOAuth = async (provider: 'oauth_google' | 'oauth_github' | 'oauth_microsoft') => {
    try {
      setIsUpdating(true);
      await user?.createExternalAccount({
        strategy: provider,
        redirectUrl: window.location.origin + '/settings?tab=profile',
      });
    } catch (error: unknown) {
      const clerkError = error as ClerkError;
      toast({
        title: "Error",
        description: clerkError?.errors?.[0]?.message || "Failed to connect account",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDisconnectOAuth = async (provider: string) => {
    try {
      setIsUpdating(true);
      const account = user?.externalAccounts.find(acc => acc.provider === provider);
      if (account) {
        await account.destroy();
        toast({
          title: "Success",
          description: `Successfully disconnected ${provider} account`,
        });
      }
    } catch (error: unknown) {
      const clerkError = error as ClerkError;
      toast({
        title: "Error",
        description: clerkError?.errors?.[0]?.message || "Failed to disconnect account",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteEmail = async (emailId: string) => {
    try {
      setIsUpdating(true);
      const emailToDelete = user?.emailAddresses.find(email => email.id === emailId);
      if (emailToDelete) {
        await emailToDelete.destroy();
        toast({
          title: "Success",
          description: "Email address deleted successfully",
        });
      }
    } catch (error: unknown) {
      const clerkError = error as ClerkError;
      toast({
        title: "Error",
        description: clerkError?.errors?.[0]?.message || "Failed to delete email address",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeletePhone = async (phoneId: string) => {
    try {
      setIsUpdating(true);
      const phoneToDelete = user?.phoneNumbers.find(phone => phone.id === phoneId);
      if (phoneToDelete) {
        await phoneToDelete.destroy();
        toast({
          title: "Success",
          description: "Phone number deleted successfully",
        });
      }
    } catch (error: unknown) {
      const clerkError = error as ClerkError;
      toast({
        title: "Error",
        description: clerkError?.errors?.[0]?.message || "Failed to delete phone number",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSetPrimaryEmail = async (emailId: string) => {
    try {
      setIsUpdating(true);
      const emailToSetPrimary = user?.emailAddresses.find(email => email.id === emailId);
      if (emailToSetPrimary) {
        await user?.update({
          primaryEmailAddressId: emailId
        });
        toast({
          title: "Success",
          description: "Primary email updated successfully",
        });
      }
    } catch (error: unknown) {
      const clerkError = error as ClerkError;
      toast({
        title: "Error",
        description: clerkError?.errors?.[0]?.longMessage || clerkError?.errors?.[0]?.message || "Failed to update primary email",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSetPrimaryPhone = async (phoneId: string) => {
    try {
      setIsUpdating(true);
      const phoneToSetPrimary = user?.phoneNumbers.find(phone => phone.id === phoneId);
      if (phoneToSetPrimary) {
        await user?.update({
          primaryPhoneNumberId: phoneId
        });
        toast({
          title: "Success",
          description: "Primary phone number updated successfully",
        });
      }
    } catch (error: unknown) {
      const clerkError = error as ClerkError;
      toast({
        title: "Error",
        description: clerkError?.errors?.[0]?.longMessage || clerkError?.errors?.[0]?.message || "Failed to update primary phone number",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleResendEmailVerification = async (emailId: string) => {
    try {
      setIsUpdating(true);
      const emailToVerify = user.emailAddresses.find(email => email.id === emailId);
      if (emailToVerify) {
        await emailToVerify.prepareVerification({ strategy: "email_code" });
        toast({
          title: "Verification email sent",
          description: "Please check your email for the verification link.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send verification email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleResendPhoneVerification = async (phoneId: string) => {
    try {
      setIsUpdating(true);
      const phoneToVerify = user.phoneNumbers.find(phone => phone.id === phoneId);
      if (phoneToVerify) {
        await phoneToVerify.prepareVerification();
        toast({
          title: "Verification code sent",
          description: "Please check your phone for the verification code.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send verification code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="xs:gap-4 md:gap-6 md:grid-cols-2">
      <Card className="md:col-span-2 group hover:shadow-md transition-shadow duration-200">
        <CardHeader className="p-4 xs:p-5 md:p-6 pb-2 xs:pb-3">
          <CardTitle className="text-base xs:text-lg md:text-xl">Profile Information</CardTitle>
          <CardDescription className="text-xs xs:text-sm">
            Update your profile information and manage your account
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 xs:p-5 md:p-6 pt-2 xs:pt-3 space-y-3 xs:space-y-4 md:space-y-6">
          <div className="flex flex-col xs:flex-row items-center gap-3 xs:gap-6 pb-3 xs:pb-4 md:pb-6 border-b">
            <div className="relative">
              <Avatar className="w-20 h-20 xs:w-24 xs:h-24 md:w-32 md:h-32 border-2 border-border">
                <AvatarImage src={user?.imageUrl} alt={user?.username || "Avatar"} />
                <AvatarFallback className="text-2xl xs:text-3xl md:text-4xl">
                  {user?.firstName?.[0] || user?.username?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0 right-0">
                <Button
                  onClick={triggerImageUpload}
                  disabled={isUpdating}
                  size="icon"
                  variant="secondary"
                  className="h-7 w-7 xs:h-8 xs:w-8 rounded-full shadow"
                >
                  <Camera className="h-3 w-3 xs:h-4 xs:w-4" />
                  <span className="sr-only">Upload new image</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </Button>
              </div>
            </div>
            <div className="space-y-1 xs:space-y-2 text-center xs:text-left">
              <h2 className="text-lg xs:text-xl md:text-2xl font-bold">
                {user?.firstName} {user?.lastName}
              </h2>
              <div className="flex flex-col xs:flex-row items-center gap-2">
                <p className="text-xs xs:text-sm text-muted-foreground">
                  @{user?.username || 'username'}
                </p>
                <Button
                  onClick={() => setIsDialogOpen(true)}
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-xs xs:text-sm"
                >
                  <Edit className="w-3 h-3 mr-1" /> Edit
                </Button>
              </div>
            </div>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-base xs:text-lg md:text-xl">Edit Username</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 xs:space-y-4 py-3 xs:py-4">
                <div className="space-y-1 xs:space-y-2">
                  <Label htmlFor="username" className="text-sm xs:text-base">Username</Label>
                  <Input
                    id="username"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="h-9 xs:h-10"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={handleUsernameUpdate}
                  disabled={isUpdating || !newUsername || newUsername === user?.username}
                  className="w-full xs:w-auto"
                >
                  {isUpdating ? "Updating..." : "Update username"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Card className="group hover:shadow-md transition-shadow duration-200">
            <CardHeader className="p-3 xs:p-4 md:p-6 pb-1 xs:pb-2 md:pb-3">
              <CardTitle className="text-sm xs:text-base md:text-lg flex items-center gap-2">
                <Mail className="w-4 h-4 xs:w-5 xs:h-5 text-primary" />
                Email addresses
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 xs:p-4 md:p-6 pt-1 xs:pt-2 space-y-2 xs:space-y-3 md:space-y-4">
              {user?.emailAddresses.map((email) => (
                <div key={email.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2 max-w-[80%]">
                    <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm truncate">{email.emailAddress}</span>
                    {email.id === user.primaryEmailAddressId && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        Primary
                      </span>
                    )}
                    {!email.verification?.status && (
                      <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-500">
                        Unverified
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-10 w-10 md:h-8 md:w-8 rounded-md"
                      onClick={() => copyToClipboard(email.emailAddress)}
                      aria-label={`Copy ${email.emailAddress}`}
                    >
                      <Copy className="w-5 h-5 md:w-4 md:h-4" />
                    </Button>
                    {email.id !== user.primaryEmailAddressId && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-10 w-10 md:h-8 md:w-8 rounded-md"
                            disabled={isUpdating}
                            aria-label="More options"
                          >
                            <MoreVertical className="w-5 h-5 md:w-4 md:h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleSetPrimaryEmail(email.id)}>
                            Set as primary
                          </DropdownMenuItem>
                          {!email.verification?.status && (
                            <DropdownMenuItem onClick={() => handleResendEmailVerification(email.id)}>
                              Resend verification
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeleteEmail(email.id)}
                          >
                            Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              ))}
              <Dialog open={isEmailDialogOpen} onOpenChange={setIsEmailDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full mt-3 flex items-center justify-center gap-2 h-10"
                  >
                    <Plus className="w-4 h-4" />
                    Add email address
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Add email address</DialogTitle>
                    <DialogDescription>
                      Enter a new email address. A verification email will be sent.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email address</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        className="h-10"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={handleAddEmail}
                      disabled={isUpdating || !newEmail || !validateEmail(newEmail)}
                    >
                      {isUpdating ? "Adding..." : "Add email"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-md transition-shadow duration-200">
            <CardHeader className="p-3 xs:p-4 md:p-6 pb-1 xs:pb-2 md:pb-3">
              <CardTitle className="text-sm xs:text-base md:text-lg flex items-center gap-2">
                <Phone className="w-4 h-4 xs:w-5 xs:h-5 text-primary" />
                Phone numbers
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 xs:p-4 md:p-6 pt-1 xs:pt-2 space-y-2 xs:space-y-3 md:space-y-4">
              {user?.phoneNumbers.map((phone) => (
                <div key={phone.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2 max-w-[65%]">
                    <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm truncate">{phone.phoneNumber}</span>
                    {phone.id === user.primaryPhoneNumberId && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        Primary
                      </span>
                    )}
                    {!phone.verification?.status && (
                      <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-500">
                        Unverified
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-10 w-10 md:h-8 md:w-8 rounded-md"
                      onClick={() => copyToClipboard(phone.phoneNumber)}
                      aria-label={`Copy ${phone.phoneNumber}`}
                    >
                      <Copy className="w-5 h-5 md:w-4 md:h-4" />
                    </Button>
                    {phone.id !== user.primaryPhoneNumberId && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-10 w-10 md:h-8 md:w-8 rounded-md"
                            disabled={isUpdating}
                            aria-label="More options"
                          >
                            <MoreVertical className="w-5 h-5 md:w-4 md:h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleSetPrimaryPhone(phone.id)}>
                            Set as primary
                          </DropdownMenuItem>
                          {!phone.verification?.status && (
                            <DropdownMenuItem onClick={() => handleResendPhoneVerification(phone.id)}>
                              Resend verification
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeletePhone(phone.id)}
                          >
                            Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              ))}
              <Dialog open={isPhoneDialogOpen} onOpenChange={setIsPhoneDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full mt-3 flex items-center justify-center gap-2 h-10"
                  >
                    <Plus className="w-4 h-4" />
                    Add phone number
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Add phone number</DialogTitle>
                    <DialogDescription>
                      Enter a new phone number. A verification code will be sent.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+1234567890"
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        className="h-10"
                      />
                      <p className="text-xs text-muted-foreground">
                        Include country code (e.g., +1 for US)
                      </p>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={handleAddPhone}
                      disabled={isUpdating || !newPhone || !validatePhone(newPhone)}
                    >
                      {isUpdating ? "Adding..." : "Add phone"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-md transition-shadow duration-200">
            <CardHeader className="p-3 xs:p-4 md:p-6 pb-1 xs:pb-2 md:pb-3">
              <CardTitle className="text-sm xs:text-base md:text-lg flex items-center gap-2">
                <Shield className="w-4 h-4 xs:w-5 xs:h-5 text-primary" />
                Connected accounts
              </CardTitle>
              <CardDescription className="text-xs">
                Connect your accounts to enable single sign-on and other features.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 xs:p-4 md:p-6 pt-1 xs:pt-2 space-y-2 xs:space-y-3 md:space-y-4">
              {user?.externalAccounts.map((account) => (
                <div
                  key={account.id}
                  className="flex items-center justify-between py-2"
                >
                  <div className="flex items-center gap-2 max-w-[65%]">
                    {account.provider === 'google' && (
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                          fill="currentColor"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="currentColor"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="currentColor"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="currentColor"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                    )}
                    {account.provider === 'github' && <Github className="w-5 h-5" />}
                    {account.provider === 'microsoft' && (
                      <svg className="w-5 h-5" viewBox="0 0 23 23">
                        <path fill="#f25022" d="M1 1h10v10H1z"/>
                        <path fill="#00a4ef" d="M1 12h10v10H1z"/>
                        <path fill="#7fba00" d="M12 1h10v10H12z"/>
                        <path fill="#ffb900" d="M12 12h10v10H12z"/>
                      </svg>
                    )}
                    <div className="flex flex-col overflow-hidden">
                      <span className="capitalize text-sm truncate">{account.provider}</span>
                      <span className="text-xs text-muted-foreground truncate">Connected account</span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8"
                    onClick={() => handleDisconnectOAuth(account.provider)}
                    disabled={isUpdating}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}

              <div className="grid grid-cols-1 xs:grid-cols-3 gap-2 mt-3">
                {!user?.externalAccounts.some(acc => acc.provider === 'google') && (
                  <Button
                    variant="outline"
                    className="w-full h-10 flex items-center justify-center gap-2"
                    onClick={() => handleConnectOAuth('oauth_google')}
                    disabled={isUpdating}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Connect Google
                  </Button>
                )}

                {!user?.externalAccounts.some(acc => acc.provider === 'github') && (
                  <Button
                    variant="outline"
                    className="w-full h-10 flex items-center justify-center gap-2"
                    onClick={() => handleConnectOAuth('oauth_github')}
                    disabled={isUpdating}
                  >
                    <Github className="w-4 h-4" />
                    Connect GitHub
                  </Button>
                )}

                {!user?.externalAccounts.some(acc => acc.provider === 'microsoft') && (
                  <Button
                    variant="outline"
                    className="w-full h-10 flex items-center justify-center gap-2"
                    onClick={() => handleConnectOAuth('oauth_microsoft')}
                    disabled={isUpdating}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 23 23">
                      <path fill="#f25022" d="M1 1h10v10H1z"/>
                      <path fill="#00a4ef" d="M1 12h10v10H1z"/>
                      <path fill="#7fba00" d="M12 1h10v10H12z"/>
                      <path fill="#ffb900" d="M12 12h10v10H12z"/>
                    </svg>
                    Connect Microsoft
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
} 