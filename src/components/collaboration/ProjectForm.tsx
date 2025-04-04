import { Button } from '@/components/ui/button';
import { Calendar } from "@/components/ui/calendar";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from '@/components/ui/command';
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
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useMemberStore } from '@/store/memberStore';
import { Project, ProjectStatus } from '@/store/projectStore';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from "date-fns";
import { Calendar as CalendarIcon, Check, ChevronsUpDown } from "lucide-react";
import { useForm } from 'react-hook-form';
import * as z from 'zod';

const projectFormSchema = z.object({
  name: z.string().min(2, {
    message: 'Project name must be at least 2 characters.',
  }),
  description: z.string().optional(),
  status: z.enum(['In Progress', 'On Hold', 'Completed']),
  completion: z.number().min(0).max(100),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  teamMembers: z.array(z.string()).optional(),
}).refine(data => {
  // If both dates are provided, make sure end date is after start date
  if (data.startDate && data.endDate) {
    return data.endDate >= data.startDate;
  }
  return true;
}, {
  message: "End date must be after start date",
  path: ["endDate"]
});

type ProjectFormValues = z.infer<typeof projectFormSchema>;

interface ProjectFormProps {
  project?: Project;
  onSubmit: (data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

export default function ProjectForm({ project, onSubmit, onCancel }: ProjectFormProps) {
  const { members } = useMemberStore();
  
  // Filter out any team member IDs that don't exist in the current members list
  const validTeamMembers = project?.teamMembers?.filter(
    memberId => members.some(member => member.id === memberId)
  ) || [];
  
  const defaultValues: Partial<ProjectFormValues> = project
    ? {
        name: project.name,
        description: project.description || '',
        status: project.status,
        completion: project.completion,
        startDate: project.startDate ? new Date(project.startDate) : undefined,
        endDate: project.endDate ? new Date(project.endDate) : undefined,
        teamMembers: validTeamMembers,
      }
    : {
        name: '',
        description: '',
        status: 'In Progress',
        completion: 0,
        startDate: undefined,
        endDate: undefined,
        teamMembers: [],
      };

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues,
  });

  function handleSubmit(data: ProjectFormValues) {
    onSubmit({
      name: data.name,
      description: data.description,
      status: data.status as ProjectStatus,
      completion: data.completion,
      startDate: data.startDate,
      endDate: data.endDate,
      teamMembers: data.teamMembers || [],
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 xs:space-y-5 md:space-y-6 pt-1 xs:pt-2">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="space-y-1 xs:space-y-2">
              <FormLabel className="text-xs md:text-sm">Project Name</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Enter project name" 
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
          name="description"
          render={({ field }) => (
            <FormItem className="space-y-1 xs:space-y-2">
              <FormLabel className="text-xs md:text-sm">Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter project description"
                  className="resize-none h-20 text-xs md:text-sm"
                  {...field}
                />
              </FormControl>
              <FormMessage className="text-[10px] xs:text-xs" />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-1 gap-4 xs:gap-5 md:gap-6 xs:grid-cols-2">
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="space-y-1 xs:space-y-2">
                <FormLabel className="text-xs md:text-sm">Status</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger className="h-8 xs:h-9 text-xs md:text-sm">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="In Progress" className="text-xs md:text-sm">In Progress</SelectItem>
                    <SelectItem value="On Hold" className="text-xs md:text-sm">On Hold</SelectItem>
                    <SelectItem value="Completed" className="text-xs md:text-sm">Completed</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage className="text-[10px] xs:text-xs" />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="completion"
            render={({ field }) => (
              <FormItem className="space-y-1 xs:space-y-2">
                <FormLabel className="text-xs md:text-sm">Completion (%)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="Completion percentage"
                    className="h-8 xs:h-9 text-xs md:text-sm"
                    {...field}
                    onChange={(e) =>
                      field.onChange(Number(e.target.value))
                    }
                  />
                </FormControl>
                <FormMessage className="text-[10px] xs:text-xs" />
              </FormItem>
            )}
          />
        </div>
        
        <div className="grid grid-cols-1 gap-4 xs:gap-5 md:gap-6 xs:grid-cols-2">
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem className="flex flex-col space-y-1 xs:space-y-2">
                <FormLabel className="text-xs md:text-sm">Start Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal h-8 xs:h-9 text-xs md:text-sm",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Select start date</span>
                        )}
                        <CalendarIcon className="ml-auto h-3 w-3 xs:h-4 xs:w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      initialFocus
                      className="text-xs md:text-sm"
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage className="text-[10px] xs:text-xs" />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="endDate"
            render={({ field }) => (
              <FormItem className="flex flex-col space-y-1 xs:space-y-2">
                <FormLabel className="text-xs md:text-sm">End Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal h-8 xs:h-9 text-xs md:text-sm",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Select end date</span>
                        )}
                        <CalendarIcon className="ml-auto h-3 w-3 xs:h-4 xs:w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      initialFocus
                      className="text-xs md:text-sm"
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage className="text-[10px] xs:text-xs" />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="teamMembers"
          render={({ field }) => (
            <FormItem className="space-y-1 xs:space-y-2">
              <FormLabel className="text-xs md:text-sm">Team Members</FormLabel>
              <FormControl>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "w-full justify-between h-8 xs:h-9 text-xs md:text-sm pl-3",
                          !field.value?.length && "text-muted-foreground"
                        )}
                      >
                        {field.value?.length
                          ? `${field.value.length} member${field.value.length > 1 ? "s" : ""} selected`
                          : "Select team members"}
                        <ChevronsUpDown className="ml-2 h-3 w-3 xs:h-4 xs:w-4 shrink-0 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0">
                    <Command className="w-full">
                      <CommandInput 
                        placeholder="Search members..." 
                        className="h-8 text-xs md:text-sm" 
                      />
                      <CommandEmpty className="text-xs py-2">No members found.</CommandEmpty>
                      {members.length > 0 ? (
                        <CommandGroup className="max-h-[200px] overflow-auto">
                          {members.map((member) => {
                            const isSelected = field.value?.includes(member.id);
                            return (
                              <CommandItem
                                key={member.id}
                                value={member.id}
                                onSelect={() => {
                                  const newValue = isSelected
                                    ? field.value?.filter(id => id !== member.id)
                                    : [...(field.value || []), member.id];
                                  field.onChange(newValue);
                                }}
                                className="text-xs md:text-sm"
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-3 w-3 xs:h-4 xs:w-4",
                                    isSelected ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {member.name} ({member.role})
                              </CommandItem>
                            );
                          })}
                        </CommandGroup>
                      ) : (
                        <div className="py-6 text-center text-xs text-muted-foreground">
                          No team members available
                        </div>
                      )}
                    </Command>
                  </PopoverContent>
                </Popover>
              </FormControl>
              <FormMessage className="text-[10px] xs:text-xs" />
            </FormItem>
          )}
        />
        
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
            {project ? 'Update Project' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Form>
  );
} 