import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { useUser } from '@clerk/clerk-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

interface ClerkError {
  errors: Array<{
    message: string;
    longMessage?: string;
    code: string;
  }>;
}

const passwordFormSchema = z.object({
  currentPassword: z.string().min(8, 'Password must be at least 8 characters'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(8, 'Password must be at least 8 characters'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type PasswordFormValues = z.infer<typeof passwordFormSchema>;

export function SecuritySettings() {
  const { user } = useUser();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(data: PasswordFormValues) {
    try {
      setIsLoading(true);
      
      // Update password using Clerk
      await user?.updatePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });

      // Reset form
      form.reset();
      
      // Show success message
      toast({
        title: "Password updated",
        description: "Your password has been updated successfully.",
      });
    } catch (error) {
      // Show specific error message from Clerk
      const clerkError = error as ClerkError;
      toast({
        title: "Error",
        description: clerkError?.errors?.[0]?.message || "Failed to update password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="p-4 xs:p-5 md:p-6 pb-2 xs:pb-3">
        <CardTitle className="text-base xs:text-lg md:text-xl">Security</CardTitle>
        <CardDescription className="text-xs xs:text-sm">
          Manage your security preferences
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 xs:p-5 md:p-6 pt-2 xs:pt-3 space-y-4 xs:space-y-5 md:space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 xs:space-y-4">
            <FormField
              control={form.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm xs:text-base">Current Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Enter your current password"
                      className="h-9 xs:h-10"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs xs:text-sm" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm xs:text-base">New Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Enter your new password"
                      className="h-9 xs:h-10"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs xs:text-sm" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm xs:text-base">Confirm Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Confirm your new password"
                      className="h-9 xs:h-10"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs xs:text-sm" />
                </FormItem>
              )}
            />

            <div className="flex flex-col xs:flex-row items-center gap-2 pt-2">
              <Button type="submit" disabled={isLoading} className="w-full xs:w-auto">
                {isLoading ? "Updating..." : "Update password"}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => form.reset()}
                disabled={isLoading}
                className="w-full xs:w-auto mt-2 xs:mt-0"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
} 