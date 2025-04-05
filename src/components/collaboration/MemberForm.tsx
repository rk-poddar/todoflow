import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { TeamMember } from '@/store/memberStore';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

const memberFormSchema = z.object({
  name: z.string().min(2, {
    message: 'Name must be at least 2 characters.',
  }),
  email: z.string().email({
    message: 'Please enter a valid email address.',
  }),
  role: z.string().min(1, {
    message: 'Please select a role.',
  }),
  avatar: z.string().optional(),
  initials: z.string().max(3).optional(),
});

type MemberFormValues = z.infer<typeof memberFormSchema>;

interface MemberFormProps {
  onComplete: (member: Omit<TeamMember, 'id' | 'createdAt' | 'status' | 'lastActive'>) => void;
  onCancel: () => void;
  initialValues?: Partial<TeamMember>;
  hideButtons?: boolean;
  formId?: string;
}

export default function MemberForm({ 
  onComplete, 
  onCancel, 
  initialValues = {},
  hideButtons = false,
  formId
}: MemberFormProps) {
  const isEditMode = Boolean(initialValues.id);

  const defaultValues: Partial<MemberFormValues> = {
    name: initialValues.name || '',
    email: initialValues.email || '',
    role: initialValues.role || '',
    avatar: initialValues.avatar || '',
    initials: initialValues.initials || '',
  };

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberFormSchema),
    defaultValues,
  });

  function generateInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 3);
  }

  function handleSubmit(data: MemberFormValues) {
    onComplete({
      name: data.name,
      email: data.email,
      role: data.role,
      avatar: data.avatar || undefined,
      initials: data.initials || generateInitials(data.name),
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 xs:space-y-5 md:space-y-6" id={formId}>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="space-y-1 xs:space-y-2">
              <FormLabel className="text-xs md:text-sm">Full Name</FormLabel>
              <FormControl>
                <Input 
                  placeholder="John Doe" 
                  {...field} 
                  className="h-8 xs:h-9 text-xs md:text-sm"
                />
              </FormControl>
              <FormMessage className="text-[10px] xs:text-xs" />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem className="space-y-1 xs:space-y-2">
              <FormLabel className="text-xs md:text-sm">Email</FormLabel>
              <FormControl>
                <Input 
                  placeholder="john@example.com" 
                  type="email" 
                  {...field} 
                  className="h-8 xs:h-9 text-xs md:text-sm"
                />
              </FormControl>
              <FormMessage className="text-[10px] xs:text-xs" />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem className="space-y-1 xs:space-y-2">
              <FormLabel className="text-xs md:text-sm">Role</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger className="h-8 xs:h-9 text-xs md:text-sm">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Project Manager" className="text-xs md:text-sm">Project Manager</SelectItem>
                  <SelectItem value="Designer" className="text-xs md:text-sm">Designer</SelectItem>
                  <SelectItem value="Developer" className="text-xs md:text-sm">Developer</SelectItem>
                  <SelectItem value="Content Writer" className="text-xs md:text-sm">Content Writer</SelectItem>
                  <SelectItem value="Marketing Specialist" className="text-xs md:text-sm">Marketing Specialist</SelectItem>
                  <SelectItem value="QA Engineer" className="text-xs md:text-sm">QA Engineer</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage className="text-[10px] xs:text-xs" />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="avatar"
          render={({ field }) => (
            <FormItem className="space-y-1 xs:space-y-2">
              <FormLabel className="text-xs md:text-sm">Avatar URL (Optional)</FormLabel>
              <FormControl>
                <Input 
                  placeholder="https://example.com/avatar.jpg" 
                  {...field} 
                  className="h-8 xs:h-9 text-xs md:text-sm"
                />
              </FormControl>
              <FormMessage className="text-[10px] xs:text-xs" />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="initials"
          render={({ field }) => (
            <FormItem className="space-y-1 xs:space-y-2">
              <FormLabel className="text-xs md:text-sm">
                Initials <span className="text-[10px] xs:text-xs text-muted-foreground">(Optional)</span>
              </FormLabel>
              <FormControl>
                <Input 
                  placeholder="JD" 
                  maxLength={3} 
                  {...field} 
                  onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  className="h-8 xs:h-9 text-xs md:text-sm"
                />
              </FormControl>
              <FormMessage className="text-[10px] xs:text-xs" />
            </FormItem>
          )}
        />
        
        {!hideButtons && (
          <div className="flex justify-between gap-2 pt-2 xs:pt-3 md:pt-4">
            <Button 
              variant="outline" 
              type="button" 
              onClick={onCancel}
              className="h-7 xs:h-8 text-xs xs:text-sm"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              className="h-7 xs:h-8 text-xs xs:text-sm"
            >
              {isEditMode ? 'Update Member' : 'Add Member'}
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
} 