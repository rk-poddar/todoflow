import TaskForm from '@/components/tasks/TaskForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TaskProgress } from '@/components/ui/task-progress';
import { cn } from '@/lib/utils';
import { Task, TaskPriority, TaskStatus, useTaskStore } from '@/store/taskStore';
import { addDays, addMonths, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, isToday, startOfMonth, startOfWeek, subMonths } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarPlus, CheckCircle, ChevronLeft, ChevronRight, Edit, MoreHorizontal, Plus, Search, Trash } from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

// Item type for drag and drop
const ITEM_TYPE = 'TASK';

// Draggable task item component
const DraggableTaskItem = ({ task, onEdit, onDelete, onComplete }) => {
  const [{ isDragging }, drag] = useDrag({
    type: ITEM_TYPE,
    item: { id: task.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  // Determine status badge color
  const statusColorClass = 
    task.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-800/30' :
    task.status === 'in-progress' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800/30' :
    'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800/30';

  return (
    <motion.div
      ref={drag}
      key={task.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'rounded-md border p-2 xs:p-3 cursor-grab overflow-hidden',
        isDragging && 'opacity-40',
        task.status === 'completed' && 'opacity-60'
      )}
    >
      <div className="flex flex-col gap-1.5 xs:gap-2">
        {/* Header row with status badge */}
        <div className="flex justify-between items-start gap-1 xs:gap-2 w-full">
          <div className="flex-1 min-w-0"> {/* min-width ensures text truncation works */}
            <h3 className="font-medium leading-tight mb-0.5 xs:mb-1 flex items-center gap-1 text-xs xs:text-sm">
              {task.status === 'completed' && (
                <CheckCircle className="h-3 w-3 xs:h-3.5 xs:w-3.5 flex-shrink-0 text-green-500" />
              )}
              <span 
                className={cn(
                  "truncate",
                  task.status === 'completed' ? 'line-through text-muted-foreground' : ''
                )}
              >
                {task.title}
              </span>
            </h3>
          </div>
          <Badge
            variant="outline" 
            className={cn(
              "text-[10px] xs:text-xs px-1 xs:px-1.5 py-0 h-4 xs:h-5 whitespace-nowrap flex-shrink-0",
              statusColorClass
            )}
          >
            {task.status === 'todo' ? 'to do' : task.status}
          </Badge>
        </div>
        
        {/* Task description */}
        {task.description && (
          <p className="text-[10px] xs:text-xs text-muted-foreground line-clamp-2 mt-0">
            {task.description}
          </p>
        )}
        
        {/* Progress indicator */}
        <TaskProgress status={task.status} className="mt-1 xs:mt-2" />
        
        {/* Tags and actions row */}
        <div className="flex items-center justify-between mt-1">
          {/* Tags */}
          <div className="flex-1 min-w-0">
            {task.tags && task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 overflow-hidden">
                {task.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-1 xs:px-1.5 py-0 xs:py-0.5 rounded-full bg-secondary text-[10px] xs:text-xs truncate max-w-[80px] xs:max-w-[100px]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          
          {/* Priority badge and menu */}
          <div className="flex items-center gap-1 ml-1 xs:ml-2 flex-shrink-0">
            <Badge
              variant="outline" 
              className={cn(
                "text-[10px] xs:text-xs h-4 xs:h-5 px-1 xs:px-1.5 py-0",
                task.priority === 'high'
                  ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800/30'
                  : task.priority === 'medium'
                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800/30'
                  : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800/30'
              )}
            >
              {task.priority}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-5 w-5 xs:h-6 xs:w-6 ml-0.5 xs:ml-1">
                  <MoreHorizontal className="h-3 w-3 xs:h-3.5 xs:w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[160px]">
                <DropdownMenuItem onClick={() => onComplete(task.id)} className="text-xs xs:text-sm py-1.5">
                  Mark as {task.status === 'completed' ? 'incomplete' : 'complete'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(task)} className="text-xs xs:text-sm py-1.5">
                  <Edit className="h-3.5 w-3.5 xs:h-4 xs:w-4 mr-1.5 xs:mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="text-red-600 text-xs xs:text-sm py-1.5"
                  onClick={() => onDelete(task.id)}
                >
                  <Trash className="h-3.5 w-3.5 xs:h-4 xs:w-4 mr-1.5 xs:mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Month view calendar component
interface MonthViewCalendarProps {
  selectedDate: Date | undefined;
  setSelectedDate: (date: Date) => void;
  dayHasTasks: (date: Date) => boolean;
  onAddTask: () => void;
}

const MonthViewCalendar = ({ 
  selectedDate, 
  setSelectedDate, 
  dayHasTasks,
  onAddTask
}: MonthViewCalendarProps) => {
  const [currentMonth, setCurrentMonth] = useState(selectedDate || new Date());
  
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  
  const prevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };
  
  const nextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };
  
  const onDateClick = (day) => {
    setSelectedDate(day);
  };
  
  const dateRows = useMemo(() => {
    // Generate dates for month view
    const generateDates = () => {
      const dates = [];
      let day = startDate;
      
      while (day <= endDate) {
        dates.push(day);
        day = addDays(day, 1);
      }
      
      return dates;
    };
    
    const dates = generateDates();
    const rows = [];
    let days = [];
    
    dates.forEach((day, i) => {
      if (i % 7 === 0) {
        rows.push(days);
        days = [];
      }
      days.push(day);
      if (i === dates.length - 1) {
        rows.push(days);
      }
    });
    
    return rows.slice(1);
  }, [startDate, endDate]);
  
  return (
    <div className="h-full">
      <div className="flex justify-between items-center mb-2 xs:mb-4">
        <h2 className="font-semibold text-sm xs:text-base md:text-lg">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-1">
          <Button size="icon" variant="outline" onClick={prevMonth} className="h-7 w-7 xs:h-8 xs:w-8">
            <ChevronLeft className="h-3 w-3 xs:h-4 xs:w-4" />
          </Button>
          <Button size="icon" variant="outline" onClick={nextMonth} className="h-7 w-7 xs:h-8 xs:w-8">
            <ChevronRight className="h-3 w-3 xs:h-4 xs:w-4" />
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-1 xs:gap-1.5 md:gap-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div 
            key={day} 
            className="text-center text-[10px] xs:text-xs md:text-sm font-medium text-muted-foreground p-1 xs:p-1.5 md:p-2"
          >
            {day}
          </div>
        ))}
        
        {dateRows.map((week, weekIndex) => (
          <React.Fragment key={weekIndex}>
            {week.map((day, dayIndex) => {
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const hasTasks = dayHasTasks(day);
              const today = isToday(day);
              
              return (
                <DateDropZone key={dayIndex} date={day}>
                  <div
                    className={cn(
                      'p-1 xs:p-1.5 md:p-2 min-h-[50px] xs:min-h-[65px] md:min-h-[80px] cursor-pointer border rounded-md transition-colors relative group',
                      !isCurrentMonth && 'opacity-30',
                      isSelected && 'border-primary bg-primary/5',
                      today && 'border-primary',
                      hasTasks && 'bg-primary/10'
                    )}
                    onClick={() => onDateClick(day)}
                  >
                    <div className="flex justify-between items-center">
                      <span 
                        className={cn(
                          'text-[10px] xs:text-xs md:text-sm',
                          isCurrentMonth ? 'font-medium' : 'text-muted-foreground',
                          today && 'text-primary font-bold'
                        )}
                      >
                        {format(day, 'd')}
                      </span>
                      {hasTasks && (
                        <Badge 
                          variant="outline"
                          className="h-4 xs:h-5 px-1 text-[8px] xs:text-xs bg-primary/10"
                        >
                          •
                        </Badge>
                      )}
                    </div>
                    {isCurrentMonth && hasTasks && (
                      <div className="mt-0.5 xs:mt-1">
                        <div className="w-full h-0.5 xs:h-1 bg-primary/30 rounded-full" />
                      </div>
                    )}
                    
                    {/* Add task button - only visible on hover for current month dates */}
                    {isCurrentMonth && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-5 w-5 xs:h-6 xs:w-6 absolute bottom-0.5 xs:bottom-1 right-0.5 xs:right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDate(day);
                          onAddTask();
                        }}
                      >
                        <Plus className="h-2.5 w-2.5 xs:h-3 xs:w-3" />
                      </Button>
                    )}
                  </div>
                </DateDropZone>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

// Date drop zone component
const DateDropZone = ({ date, children }) => {
  const { updateTask, tasks } = useTaskStore();
  
  const [{ isOver }, drop] = useDrop({
    accept: ITEM_TYPE,
    drop: (item: { id: string }) => {
      const task = tasks.find(t => t.id === item.id);
      if (task) {
        updateTask(task.id, { dueDate: date });
      }
      return undefined;
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });
  
  return (
    <div 
      ref={drop}
      className={cn(
        'relative',
        isOver && 'bg-primary/10 rounded-md'
      )}
    >
      {children}
    </div>
  );
};

const TaskCalendar = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const { tasks, addTask, updateTask, deleteTask, completeTask } = useTaskStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [searchQuery, setSearchQuery] = useState('');

  // Memoized helper function to get tasks for a specific date
  const getTasksForDate = useCallback((date: Date): Task[] => {
    if (!date) return [];
    
    return tasks.filter((task) => {
      if (!task.dueDate) return false;
      return isSameDay(new Date(task.dueDate), date);
    });
  }, [tasks]);

  // Memoized helper function to get tasks for the selected week
  const getTasksForWeek = useCallback((date: Date): Task[] => {
    if (!date) return [];
    
    const weekStart = startOfWeek(date);
    const weekEnd = endOfWeek(date);
    
    return tasks.filter((task) => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate >= weekStart && taskDate <= weekEnd;
    });
  }, [tasks]);

  // Memoized helper function to get tasks for the selected month
  const getTasksForMonth = useCallback((date: Date): Task[] => {
    if (!date) return [];
    
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);
    
    return tasks.filter((task) => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate >= monthStart && taskDate <= monthEnd;
    });
  }, [tasks]);

  // Helper function to generate a "day cell modifier" to highlight days with tasks
  const dayHasTasks = useCallback((date: Date) => {
    const tasksOnDate = getTasksForDate(date);
    return tasksOnDate.length > 0;
  }, [getTasksForDate]);
  
  // Handle task edit
  const handleEditTask = useCallback((task: Task) => {
    setTaskToEdit(task);
    setIsFormOpen(true);
  }, []);
  
  // Handle task delete
  const handleDeleteTask = useCallback((id: string) => {
    deleteTask(id);
  }, [deleteTask]);
  
  // Handle task completion toggle
  const handleToggleComplete = useCallback((id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      if (task.status === 'completed') {
        updateTask(id, { status: 'in-progress' });
      } else {
        completeTask(id);
      }
    }
  }, [tasks, updateTask, completeTask]);
  
  // Handle add new task for selected date
  const handleAddTask = useCallback(() => {
    setTaskToEdit(null);
    setIsFormOpen(true);
  }, []);
  
  // Handle task form completion
  const handleTaskComplete = useCallback((taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (taskToEdit) {
      updateTask(taskToEdit.id, taskData);
    } else {
      // For new tasks, set the due date to the selected date if not provided
      if (!taskData.dueDate && selectedDate) {
        taskData.dueDate = selectedDate;
      }
      addTask(taskData);
    }
    setIsFormOpen(false);
    setTaskToEdit(null);
  }, [taskToEdit, updateTask, selectedDate, addTask]);
  
  // Close task form dialog
  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setTaskToEdit(null);
  }, []);
  
  // Get tasks based on current view mode
  const getDisplayTasks = useCallback(() => {
    if (viewMode === 'day') {
      return selectedDate ? getTasksForDate(selectedDate) : [];
    } else if (viewMode === 'week') {
      return selectedDate ? getTasksForWeek(selectedDate) : [];
    } else { // month view
      return selectedDate ? getTasksForMonth(selectedDate) : [];
    }
  }, [viewMode, selectedDate, getTasksForDate, getTasksForWeek, getTasksForMonth]);
  
  // Memoized filtered and searched tasks
  const filteredTasks = useMemo(() => {
    const displayTasks = getDisplayTasks();
    
    return displayTasks.filter(task => {
      // Apply status filter
      if (statusFilter !== 'all' && task.status !== statusFilter) {
        return false;
      }
      
      // Apply priority filter
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }
      
      // Apply search filter
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        return (
          task.title.toLowerCase().includes(query) ||
          (task.description && task.description.toLowerCase().includes(query)) ||
          (task.tags && task.tags.some(tag => tag.toLowerCase().includes(query)))
        );
      }
      
      return true;
    });
  }, [getDisplayTasks, statusFilter, priorityFilter, searchQuery]);
  
  // Group tasks by date for week/month view
  const tasksByDate = useMemo(() => filteredTasks.reduce((acc, task) => {
    if (!task.dueDate) return acc;
    
    const dateKey = format(new Date(task.dueDate), 'yyyy-MM-dd');
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(task);
    return acc;
  }, {} as Record<string, Task[]>), [filteredTasks]);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col gap-3 xs:gap-4">
        <div className="flex flex-col sm:flex-row gap-2 xs:gap-3 items-start sm:items-center justify-between">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Tabs 
              value={viewMode} 
              onValueChange={(value) => setViewMode(value as 'day' | 'week' | 'month')}
              className="mr-2 xs:mr-3"
            >
              <TabsList className="h-8 w-full">
                <TabsTrigger value="day" className="text-xs xs:text-sm h-6 xs:h-7">Day</TabsTrigger>
                <TabsTrigger value="week" className="text-xs xs:text-sm h-6 xs:h-7">Week</TabsTrigger>
                <TabsTrigger value="month" className="text-xs xs:text-sm h-6 xs:h-7">Month</TabsTrigger>
              </TabsList>
            </Tabs>
            
            <Button
              size="sm"
              variant="outline"
              onClick={handleAddTask}
              className="h-7 xs:h-8 text-xs xs:text-sm px-2 xs:px-3"
            >
              <Plus className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
              Add Task
            </Button>
          </div>
          
          <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-2">
            <div className="relative w-full sm:w-[200px]">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tasks..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <Select
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value as TaskStatus | 'all')}
            >
              <SelectTrigger className="w-full sm:w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="todo">To do</SelectItem>
                <SelectItem value="in-progress">In progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            
            <Select
              value={priorityFilter}
              onValueChange={(value) => setPriorityFilter(value as TaskPriority | 'all')}
            >
              <SelectTrigger className="w-full sm:w-[140px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All priorities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-3 xs:gap-4 md:gap-6">
          <div className="col-span-1 lg:col-span-5 max-h-[582px]">
            <Card className="h-full">
              <CardHeader className="p-3 xs:p-4 md:p-6 space-y-1 xs:space-y-2">
                <CardTitle className="text-base xs:text-lg">Tasks Calendar</CardTitle>
                <CardDescription className="text-xs xs:text-sm">
                  {viewMode === 'day' 
                    ? 'Daily task view'
                    : viewMode === 'week'
                    ? 'Weekly task schedule'
                    : 'Monthly task overview'}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-2 xs:p-3 md:p-6 pt-0">
                {viewMode === 'month' ? (
                  <MonthViewCalendar
                    selectedDate={selectedDate}
                    setSelectedDate={setSelectedDate}
                    dayHasTasks={dayHasTasks}
                    onAddTask={handleAddTask}
                  />
                ) : (
                  <DateDropZone date={selectedDate}>
                    <CalendarComponent
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      className="rounded-md border"
                      modifiers={{
                        hasTasks: (date) => dayHasTasks(date),
                        today: (date) => isToday(date),
                      }}
                      modifiersStyles={{
                        hasTasks: { 
                          fontWeight: "bold",
                          backgroundColor: "hsl(var(--primary) / 0.1)" 
                        },
                        today: {
                          border: "2px solid hsl(var(--primary))",
                          color: "hsl(var(--primary))"
                        }
                      }}
                    />
                  </DateDropZone>
                )}
              </CardContent>
              <CardFooter className="flex justify-center p-3 xs:p-4 md:p-6 pt-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleAddTask}
                  className="mt-1 xs:mt-2 h-7 xs:h-8 text-xs xs:text-sm"
                >
                  <CalendarPlus className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
                  Add task on {selectedDate ? format(selectedDate, 'MMM d, yyyy') : 'selected date'}
                </Button>
              </CardFooter>
            </Card>
          </div>
          
          <div className="col-span-1 lg:col-span-2">
            <Card className="h-full">
              <CardHeader className="p-3 xs:p-4 md:p-6 space-y-1 xs:space-y-2">
                <div className="flex flex-col space-y-1">
                  <CardTitle className="text-base xs:text-lg">
                    {viewMode === 'day' 
                      ? (selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'Select a date')
                      : viewMode === 'week'
                      ? (selectedDate ? `Week of ${format(startOfWeek(selectedDate), 'MMM d')} - ${format(endOfWeek(selectedDate), 'MMM d')}` : 'Select a week')
                      : (selectedDate ? `${format(selectedDate, 'MMMM yyyy')}` : 'Select a month')}
                  </CardTitle>
                  <CardDescription className="text-xs xs:text-sm">
                    {filteredTasks.length === 0
                      ? 'No tasks scheduled'
                      : `${filteredTasks.length} task${
                          filteredTasks.length === 1 ? '' : 's'
                        } scheduled`}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-2 xs:p-3 md:p-6 pt-0">
                <AnimatePresence>
                  {viewMode === 'day' ? (
                    filteredTasks.length > 0 ? (
                      <div className="space-y-1.5 xs:space-y-2">
                        {filteredTasks.map((task) => (
                          <DraggableTaskItem
                            key={task.id}
                            task={task}
                            onEdit={handleEditTask}
                            onDelete={handleDeleteTask}
                            onComplete={handleToggleComplete}
                          />
                        ))}
                      </div>
                    ) : selectedDate ? (
                      <div className="flex h-[150px] xs:h-[200px] items-center justify-center rounded-md border border-dashed">
                        <div className="text-center">
                          <p className="text-xs xs:text-sm text-muted-foreground mb-2">
                            No tasks for this date
                          </p>
                          <Button size="sm" variant="outline" onClick={handleAddTask} className="h-7 xs:h-8 text-xs xs:text-sm">
                            <Plus className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
                            Add task
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex h-[150px] xs:h-[200px] items-center justify-center rounded-md border border-dashed">
                        <p className="text-xs xs:text-sm text-muted-foreground">
                          Select a date to see tasks
                        </p>
                      </div>
                    )
                  ) : (
                    Object.keys(tasksByDate).length > 0 ? (
                      <div className="space-y-3 xs:space-y-4 overflow-y-auto max-h-[calc(100vh-25rem)] pr-1">
                        {Object.entries(tasksByDate).map(([dateKey, dateTasks]) => (
                          <div key={dateKey}>
                            <h3 className="text-xs xs:text-sm font-medium mb-1.5 xs:mb-2">
                              {format(new Date(dateKey), 'EEEE, MMMM d')}
                              {isToday(new Date(dateKey)) && (
                                <Badge variant="outline" className="ml-1 xs:ml-2 text-[10px] xs:text-xs">
                                  Today
                                </Badge>
                              )}
                            </h3>
                            <div className="space-y-1.5 xs:space-y-2">
                              {dateTasks.map((task: Task) => (
                                <DraggableTaskItem
                                  key={task.id}
                                  task={task}
                                  onEdit={handleEditTask}
                                  onDelete={handleDeleteTask}
                                  onComplete={handleToggleComplete}
                                />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex h-[150px] xs:h-[200px] items-center justify-center rounded-md border border-dashed">
                        <div className="text-center">
                          <p className="text-xs xs:text-sm text-muted-foreground mb-1.5 xs:mb-2">
                            No tasks for this {viewMode}
                          </p>
                          <Button size="sm" variant="outline" onClick={handleAddTask} className="h-7 xs:h-8 text-xs xs:text-sm">
                            <Plus className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
                            Add task
                          </Button>
                        </div>
                      </div>
                    )
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </div>
        </div>
        
        <Dialog open={isFormOpen} onOpenChange={handleCloseForm}>
          <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-3 xs:p-4 md:p-6">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-base xs:text-lg">
                {taskToEdit ? 'Edit task' : 'Create new task'}
              </DialogTitle>
            </DialogHeader>
            <TaskForm
              initialValues={taskToEdit || { 
                status: 'todo',
                priority: 'medium',
                dueDate: selectedDate,
                tags: []
              }}
              onComplete={handleTaskComplete}
              onCancel={handleCloseForm}
            />
          </DialogContent>
        </Dialog>
      </div>
    </DndProvider>
  );
};

export default TaskCalendar;
