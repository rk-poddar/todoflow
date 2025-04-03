import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/components/ui/use-toast';
import { useUser } from '@clerk/clerk-react';
import { Camera, Check, Copy, Edit, Github, Mail, MoreVertical, Phone, Plus, Shield, Trash2 } from 'lucide-react';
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Text copied to clipboard",
    });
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
    <div className="space-y-6">
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleImageUpload}
      />
      
      <Card className="group hover:shadow-md transition-shadow duration-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Profile details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <div className="relative group">
              <Avatar className="h-24 w-24 ring-2 ring-primary/20 transition-all duration-200 group-hover:ring-primary/40">
                <AvatarImage src={user?.imageUrl} />
                <AvatarFallback className="text-lg">{user?.firstName?.[0]}{user?.lastName?.[0]}</AvatarFallback>
              </Avatar>
              <Button 
                size="icon" 
                variant="secondary" 
                className="absolute -bottom-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                onClick={triggerImageUpload}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <span className="animate-spin">⌛</span>
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </Button>
            </div>
            <div>
              <h2 className="text-2xl font-semibold">{user?.fullName}</h2>
              <p className="text-sm text-muted-foreground">Member since {new Date(user?.createdAt || '').toLocaleDateString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="group hover:shadow-md transition-shadow duration-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5 text-primary" />
            Username
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">{user?.username}</p>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-6 w-6"
                        onClick={() => copyToClipboard(user?.username || '')}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Copy username</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  Update username
                </Button>
              </DialogTrigger>
            </div>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Update username</DialogTitle>
                <DialogDescription>
                  Enter a new username for your account.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={handleUsernameUpdate}
                  disabled={isUpdating || !newUsername}
                >
                  {isUpdating ? (
                    <span className="flex items-center gap-2">
                      Updating...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      Update
                    </span>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      <Card className="group hover:shadow-md transition-shadow duration-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-primary" />
            Email addresses
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {user?.emailAddresses.map((email) => (
            <div key={email.id} className="flex items-center justify-between group/email p-2 rounded-lg hover:bg-muted/50 transition-colors duration-200">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span>{email.emailAddress}</span>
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
              <div className="flex items-center gap-2">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-8 w-8 opacity-0 group-hover/email:opacity-100 transition-opacity duration-200"
                        onClick={() => copyToClipboard(email.emailAddress)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Copy email</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                {email.id !== user.primaryEmailAddressId && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        disabled={isUpdating}
                      >
                        <MoreVertical className="w-4 h-4" />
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
              <Button variant="outline" className="w-full mt-4">
                <Plus className="w-4 h-4 mr-2" />
                Add email address
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add email address</DialogTitle>
                <DialogDescription>
                  Enter a new email address. A verification email will be sent.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={handleAddEmail}
                  disabled={isUpdating || !newEmail || !validateEmail(newEmail)}
                >
                  {isUpdating ? (
                    <span className="flex items-center gap-2">
                      Adding...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      Add email
                    </span>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      <Card className="group hover:shadow-md transition-shadow duration-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="w-5 h-5 text-primary" />
            Phone numbers
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {user?.phoneNumbers.map((phone) => (
            <div key={phone.id} className="flex items-center justify-between group/phone p-2 rounded-lg hover:bg-muted/50 transition-colors duration-200">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{phone.phoneNumber}</span>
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
              <div className="flex items-center gap-2">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-8 w-8 opacity-0 group-hover/phone:opacity-100 transition-opacity duration-200"
                        onClick={() => copyToClipboard(phone.phoneNumber)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Copy phone number</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                {phone.id !== user.primaryPhoneNumberId && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        disabled={isUpdating}
                      >
                        <MoreVertical className="w-4 h-4" />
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
              <Button variant="outline" className="w-full mt-4">
                <Plus className="w-4 h-4 mr-2" />
                Add phone number
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add phone number</DialogTitle>
                <DialogDescription>
                  Enter a new phone number. A verification code will be sent.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1234567890"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    Include country code (e.g., +1 for US)
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={handleAddPhone}
                  disabled={isUpdating || !newPhone || !validatePhone(newPhone)}
                >
                  {isUpdating ? (
                    <span className="flex items-center gap-2">
                      Adding...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      Add phone
                    </span>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      <Card className="group hover:shadow-md transition-shadow duration-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Connected accounts
          </CardTitle>
          <CardDescription>
            Connect your accounts to enable single sign-on and other features.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {user?.externalAccounts.map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors duration-200"
            >
              <div className="flex items-center gap-3">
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
                <span className="capitalize">{account.provider}</span>
                <span className="text-sm text-muted-foreground">
                  Connected account
                </span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => handleDisconnectOAuth(account.provider)}
                disabled={isUpdating}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {!user?.externalAccounts.some(acc => acc.provider === 'google') && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => handleConnectOAuth('oauth_google')}
                disabled={isUpdating}
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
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
                className="w-full"
                onClick={() => handleConnectOAuth('oauth_github')}
                disabled={isUpdating}
              >
                <Github className="w-4 h-4 mr-2" />
                Connect GitHub
              </Button>
            )}

            {!user?.externalAccounts.some(acc => acc.provider === 'microsoft') && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => handleConnectOAuth('oauth_microsoft')}
                disabled={isUpdating}
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 23 23">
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
    </div>
  );
} 