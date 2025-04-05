import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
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
import { useProjectStore } from '@/store/projectStore';
import { Task } from '@/store/taskStore';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { CalendarIcon, X } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

const taskFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  status: z.enum(['todo', 'in-progress', 'completed'] as const),
  priority: z.enum(['low', 'medium', 'high'] as const),
  dueDate: z.date().optional(),
  tags: z.array(z.string()).optional(),
  assignedTo: z.string().optional(),
  projectId: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

interface TaskFormProps {
  onComplete: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel?: () => void;
  initialValues?: Partial<Task>;
  compact?: boolean;
  hideButtons?: boolean;
  formId?: string;
}

export default function TaskForm({ 
  onComplete, 
  onCancel, 
  initialValues = {}, 
  compact = false,
  hideButtons = false,
  formId = "task-form"
}: TaskFormProps) {
  const isEditMode = Boolean(initialValues.id);
  
  const defaultValues: Partial<TaskFormValues> = {
    title: initialValues.title || '',
    description: initialValues.description || '',
    status: initialValues.status || 'todo',
    priority: initialValues.priority || 'medium',
    dueDate: initialValues.dueDate ? new Date(initialValues.dueDate) : undefined,
    assignedTo: initialValues.assignedTo || 'unassigned',
    tags: initialValues.tags || [],
    projectId: initialValues.projectId || 'none',
  };
  
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues,
  });
  
  // Handle tag input separately since it's not directly part of the form fields
  const [tagInput, setTagInput] = useState('');
  const tags = form.watch('tags') || [];
  
  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        form.setValue('tags', [...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };
  
  const removeTag = (tag: string) => {
    form.setValue(
      'tags', 
      tags.filter(t => t !== tag)
    );
  };
  
  const { projects } = useProjectStore();
  const { members } = useMemberStore();
  
  function handleSubmit(data: TaskFormValues) {
    // When editing, preserve fields not in the form
    if (isEditMode) {
      onComplete({
        ...initialValues, // Keep existing values
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority || 'medium',
        dueDate: data.dueDate,
        tags: tags,
        assignedTo: data.assignedTo === 'unassigned' ? undefined : data.assignedTo,
        projectId: data.projectId === 'none' ? undefined : data.projectId,
        // Preserve position and completed state
        position: initialValues.position || 0,
        completed: initialValues.completed || false,
      });
    } else {
      // For new tasks
      onComplete({
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority || 'medium',
        dueDate: data.dueDate,
        tags: tags,
        assignedTo: data.assignedTo === 'unassigned' ? undefined : data.assignedTo,
        projectId: data.projectId === 'none' ? undefined : data.projectId,
        position: 0,
        completed: false,
      });
    }
  }

  const handleCancel = () => {
    form.reset();
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <Form {...form}>
      <form 
        id={formId}
        onSubmit={form.handleSubmit(handleSubmit)} 
        className={cn("pt-2", compact ? "space-y-3" : "space-y-6")}
      >
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem className={compact ? "space-y-1.5" : ""}>
              <FormLabel className={compact ? "text-sm" : ""}>Title</FormLabel>
              <FormControl>
                <Input placeholder="Task title" {...field} className={compact ? "h-8" : ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem className={compact ? "space-y-1.5" : ""}>
              <FormLabel className={compact ? "text-sm" : ""}>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Task description (optional)"
                  className={cn("resize-none", compact ? "h-16 text-sm" : "")}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className={cn("grid grid-cols-1 gap-6 md:grid-cols-2", compact ? "gap-3" : "gap-6")}>
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className={compact ? "space-y-1.5" : ""}>
                <FormLabel className={compact ? "text-sm" : ""}>Status</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger className={compact ? "h-8 text-sm" : ""}>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="todo">Todo</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem className={compact ? "space-y-1.5" : ""}>
                <FormLabel className={compact ? "text-sm" : ""}>Priority</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger className={compact ? "h-8 text-sm" : ""}>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="projectId"
            render={({ field }) => (
              <FormItem className={compact ? "space-y-1.5" : ""}>
                <FormLabel className={compact ? "text-sm" : ""}>Project</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={!!initialValues.projectId}
                >
                  <FormControl>
                    <SelectTrigger className={compact ? "h-8 text-sm" : ""}>
                      <SelectValue placeholder="Select a project (optional)" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">No Project</SelectItem>
                    {projects.map(project => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="assignedTo"
            render={({ field }) => (
              <FormItem className={compact ? "space-y-1.5" : ""}>
                <FormLabel className={compact ? "text-sm" : ""}>Assigned To</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger className={compact ? "h-8 text-sm" : ""}>
                      <SelectValue placeholder="Assign to team member (optional)" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {members.map(member => (
                      <SelectItem key={member.id} value={member.email}>
                        {member.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => (
            <FormItem className={compact ? "space-y-1.5" : "flex flex-col"}>
              <FormLabel className={compact ? "text-sm" : ""}>Due Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground",
                        compact ? "h-8 text-sm" : ""
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormItem className={compact ? "space-y-1.5" : ""}>
          <FormLabel className={compact ? "text-sm" : ""}>Tags</FormLabel>
          <div className={cn("flex flex-wrap gap-1 mb-2", compact ? "gap-1" : "gap-1 mb-2")}>
            {tags.map((tag) => (
              <span
                key={tag}
                className={cn("inline-flex items-center rounded-full bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground", compact ? "text-sm" : "")}
              >
                {tag}
                <button
                  type="button"
                  className={cn("ml-1 text-xs font-medium hover:text-destructive", compact ? "text-sm" : "")}
                  onClick={() => removeTag(tag)}
                >
                  <X className={cn("h-3 w-3", compact ? "h-4 w-4" : "")} />
                </button>
              </span>
            ))}
          </div>
          <FormControl>
            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="Type tag and press Enter"
              className={compact ? "h-8" : ""}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
        
        {!hideButtons && (
          <div className={cn("flex justify-between space-x-2 pt-4", compact ? "space-x-1" : "space-x-2 pt-4")}>
            <Button variant="outline" type="button" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit">
              {isEditMode ? 'Update Task' : 'Create Task'}
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}
