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
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { Task, TaskPriority, TaskStatus, useTaskStore } from '@/store/taskStore';
import { addDays, addMonths, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, isToday, startOfMonth, startOfWeek, subMonths } from 'date-fns';
import { AnimatePresence } from 'framer-motion';
import { CalendarPlus, ChevronLeft, ChevronRight, Filter, Plus, Search } from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';
import { DndProvider, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import CalendarTaskItem from './CalendarTaskItem';

// Item type for drag and drop
const ITEM_TYPE = 'TASK';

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
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-2 xs:mb-3">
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
      
      <div className="grid grid-cols-7 gap-1 xs:gap-1.5 flex-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div 
            key={day} 
            className="text-center text-[10px] xs:text-xs md:text-sm font-medium text-muted-foreground py-1 xs:py-1.5"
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
                      'p-1 xs:p-1.5 h-full min-h-[45px] xs:min-h-[55px] md:min-h-[70px] cursor-pointer border rounded-md transition-colors relative group',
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
  const { updateTask } = useTaskStore();
  const [{ isOver }, drop] = useDrop({
    accept: ITEM_TYPE,
    drop: (item: { id: string }) => {
      updateTask(item.id, { dueDate: date });
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });
  
  return (
    <div 
      ref={drop}
      className={cn(
        'h-full w-full rounded-lg transition-colors',
        isOver ? 'bg-primary/10' : 'bg-transparent'
      )}
    >
      {children}
    </div>
  );
};

const TaskCalendar = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedView, setSelectedView] = useState('day');
  const [formOpen, setFormOpen] = useState(false);
  const [viewType, setViewType] = useState<'calendar' | 'list'>('calendar');
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority[]>([]);
  
  const { tasks, updateTask, deleteTask, completeTask } = useTaskStore();
  
  // Filter tasks based on search query and priority filter
  const filteredTasks = useMemo(() => {
    let filtered = tasks;
    
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(query) || 
        (task.description && task.description.toLowerCase().includes(query))
      );
    }
    
    // Apply priority filter
    if (priorityFilter.length > 0) {
      filtered = filtered.filter(task => priorityFilter.includes(task.priority));
    }
    
    // Apply date filter based on selectedView
    if (selectedDate) {
      filtered = filtered.filter(task => {
      if (!task.dueDate) return false;
        
      const taskDate = new Date(task.dueDate);
        
        if (selectedView === 'day') {
          // Show tasks for the specific day
          return isSameDay(taskDate, selectedDate);
        } else if (selectedView === 'week') {
          // Show tasks within the same week
          const start = startOfWeek(selectedDate);
          const end = endOfWeek(selectedDate);
          return taskDate >= start && taskDate <= end;
        } else if (selectedView === 'month') {
          // Show tasks within the same month
          return isSameMonth(taskDate, selectedDate);
        }
        return true;
      });
    }
    
    return filtered;
  }, [tasks, searchQuery, priorityFilter, selectedDate, selectedView]);
  
  // Toggle priority in filter
  const togglePriorityFilter = (priority: TaskPriority) => {
    if (priorityFilter.includes(priority)) {
      setPriorityFilter(priorityFilter.filter(p => p !== priority));
    } else {
      setPriorityFilter([...priorityFilter, priority]);
    }
  };

  // Function to check if a day has tasks
  const dayHasTasks = useCallback((date: Date) => {
    // Only check for tasks with a due date
    return tasks.some(task => {
      if (!task.dueDate) return false;
      
      const taskDate = new Date(task.dueDate);
      
      // Only consider tasks matching current priority filter if filter is active
      if (priorityFilter.length > 0 && !priorityFilter.includes(task.priority)) {
        return false;
      }
      
      // Check if the task is on the specific date
      return isSameDay(taskDate, date);
    });
  }, [tasks, priorityFilter]);

  // Handler for adding a new task
  const handleAddTask = () => {
    setEditTask(null);
    setFormOpen(true);
  };
  
  // Handler for adding a task on a specific date
  
  // Handler for task form submit
  const handleTaskComplete = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const { addTask, updateTask } = useTaskStore.getState();
    
    if (editTask) {
      // Update existing task
      updateTask(editTask.id, taskData);
    } else {
      // Add new task with the selected date as the due date
      addTask({
        ...taskData,
        dueDate: selectedDate,
      });
    }
    
    setFormOpen(false);
    setEditTask(null);
  };
  
  // Handler for editing a task
  const handleEditTask = (task: Task) => {
    setEditTask(task);
    setFormOpen(true);
  };
  
  // Handler for deleting a task
  const handleDeleteTask = (id: string) => {
    deleteTask(id);
  };
  
  // Handler for marking a task as complete
  const handleCompleteTask = (id: string) => {
    completeTask(id);
  };
  
  // Handler for updating a task's status
  const handleUpdateStatus = (id: string, status: TaskStatus) => {
    updateTask(id, { status });
  };

  // Group tasks by date for the list view
  const tasksByDate = useMemo(() => {
    const groupedTasks: Record<string, Task[]> = {};
    
    filteredTasks.forEach(task => {
      if (!task.dueDate) return;
      
      const dateKey = format(new Date(task.dueDate), 'yyyy-MM-dd');
      if (!groupedTasks[dateKey]) {
        groupedTasks[dateKey] = [];
      }
      groupedTasks[dateKey].push(task);
    });
    
    return groupedTasks;
  }, [filteredTasks]);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col gap-3 xs:gap-4 h-full">
        <div className="flex flex-col sm:flex-row gap-2 xs:gap-3 items-start sm:items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Tabs 
              value={selectedView} 
              onValueChange={(value) => setSelectedView(value as 'day' | 'week' | 'month')}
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
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 gap-1 text-xs">
                  <Filter size={14} />
                  <span>
                    {priorityFilter.length > 0 ? 
                      `${priorityFilter.length} Filter${priorityFilter.length > 1 ? 's' : ''}` : 
                      'Priority'}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-2">
                <DropdownMenuLabel className="text-sm font-semibold px-2 py-1 mb-1">Priority</DropdownMenuLabel>
                <div className="space-y-1">
                  <DropdownMenuCheckboxItem
                    checked={priorityFilter.includes('high')}
                    onCheckedChange={() => togglePriorityFilter('high')}
                    className="rounded hover:bg-muted"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-red-500"></span>
                      High
                    </span>
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    checked={priorityFilter.includes('medium')}
                    onCheckedChange={() => togglePriorityFilter('medium')}
                    className="rounded hover:bg-muted"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-yellow-500"></span>
                      Medium
                    </span>
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    checked={priorityFilter.includes('low')}
                    onCheckedChange={() => togglePriorityFilter('low')}
                    className="rounded hover:bg-muted"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                      Low
                    </span>
                  </DropdownMenuCheckboxItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-3 xs:gap-4 md:gap-6 flex-1 min-h-0">
          <div className="col-span-1 lg:col-span-5 flex flex-col">
            <Card className="h-full flex flex-col">
              <CardHeader className="p-3 xs:p-4 md:p-6 space-y-1 xs:space-y-2 flex-shrink-0">
                <CardTitle className="text-base xs:text-lg">Tasks Calendar</CardTitle>
                <CardDescription className="text-xs xs:text-sm">
                  {selectedView === 'day' 
                    ? 'Daily task view'
                    : selectedView === 'week'
                    ? 'Weekly task schedule'
                    : 'Monthly task overview'}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-2 xs:p-3 md:p-6 pt-0 flex-1 flex flex-col min-h-0">
                {selectedView === 'month' ? (
                  <MonthViewCalendar
                    selectedDate={selectedDate}
                    setSelectedDate={setSelectedDate}
                    dayHasTasks={dayHasTasks}
                    onAddTask={handleAddTask}
                  />
                ) : (
                  <DateDropZone date={selectedDate}>
                    <div className="relative flex-1 flex flex-col">
                    <CalendarComponent
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                        className="rounded-md border task-calendar-container h-full"
                      modifiers={{
                        hasTasks: (date) => dayHasTasks(date),
                        today: (date) => isToday(date),
                      }}
                        modifiersClassNames={{
                          hasTasks: "has-tasks-indicator"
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
                    </div>
                  </DateDropZone>
                )}
              </CardContent>
              <CardFooter className="flex justify-center p-3 xs:p-4 md:p-6 pt-0 flex-shrink-0">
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
          
          <div className="col-span-1 lg:col-span-2 flex flex-col">
            <Card className="h-full flex flex-col">
              <CardHeader className="p-3 xs:p-4 md:p-6 space-y-1 xs:space-y-2 flex-shrink-0">
                <div className="flex flex-col space-y-1">
                  <CardTitle className="text-base xs:text-lg">
                    {selectedView === 'day' 
                      ? (selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : 'Select a date')
                      : selectedView === 'week'
                      ? (selectedDate 
                        ? `Week of ${format(startOfWeek(selectedDate), 'MMM d')} - ${format(endOfWeek(selectedDate), 'MMM d, yyyy')}` 
                        : 'Select a week')
                      : (selectedDate 
                        ? `${format(selectedDate, 'MMMM yyyy')}` 
                        : 'Select a month')}
                  </CardTitle>
                  <CardDescription className="text-xs xs:text-sm flex items-center gap-2">
                    {filteredTasks.length === 0
                      ? 'No tasks scheduled'
                      : `${filteredTasks.length} task${
                          filteredTasks.length === 1 ? '' : 's'
                        } scheduled`}
                    {selectedDate && (
                      <Badge variant="outline" className="ml-0.5 text-[10px] xs:text-xs">
                        {selectedView === 'day' ? 'Day view' : selectedView === 'week' ? 'Week view' : 'Month view'}
                      </Badge>
                    )}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-2 xs:p-3 md:p-6 pt-0 flex-1 min-h-0 flex flex-col">
                <AnimatePresence>
                  {selectedView === 'day' ? (
                    filteredTasks.length > 0 ? (
                      <div className="space-y-1.5 xs:space-y-2 overflow-y-auto max-h-[50vh] pr-1 flex-1">
                        {filteredTasks.map((task) => (
                          <CalendarTaskItem
                            key={task.id}
                            task={task}
                            onEdit={handleEditTask}
                            onDelete={handleDeleteTask}
                            onComplete={handleCompleteTask}
                            onUpdateStatus={handleUpdateStatus}
                          />
                        ))}
                      </div>
                    ) : selectedDate ? (
                      <div className="flex flex-1 items-center justify-center rounded-md border border-dashed">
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
                      <div className="flex flex-1 items-center justify-center rounded-md border border-dashed">
                        <p className="text-xs xs:text-sm text-muted-foreground">
                          Select a date to see tasks
                        </p>
                      </div>
                    )
                  ) : (
                    Object.keys(tasksByDate).length > 0 ? (
                      <div className={`space-y-3 xs:space-y-4 overflow-y-auto pr-1 flex-1 ${selectedView === 'month' ? 'max-h-[74vh]' : 'max-h-[50vh]'}`}>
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
                              {dateTasks.map((task) => (
                                <CalendarTaskItem
                                  key={task.id}
                                  task={task}
                                  onEdit={handleEditTask}
                                  onDelete={handleDeleteTask}
                                  onComplete={handleCompleteTask}
                                  onUpdateStatus={handleUpdateStatus}
                                />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-1 items-center justify-center rounded-md border border-dashed">
                        <div className="text-center">
                          <p className="text-xs xs:text-sm text-muted-foreground mb-1.5 xs:mb-2">
                            No tasks for this {selectedView}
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
        
        <Dialog open={formOpen} onOpenChange={() => setFormOpen(false)}>
          <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
            <DialogHeader className="px-6 pt-6 pb-3 border-b">
              <DialogTitle className="text-lg">
                {editTask ? 'Edit task' : 'Create new task'}
              </DialogTitle>
            </DialogHeader>
            <div className="px-6 py-4 overflow-y-auto flex-1">
              <TaskForm
                initialValues={editTask || { 
                  status: 'todo',
                  priority: 'medium',
                  dueDate: selectedDate,
                  tags: []
                }}
                onComplete={handleTaskComplete}
                onCancel={() => setFormOpen(false)}
                compact={true}
                hideButtons={true}
                formId="add-task-calendar-form"
              />
            </div>
            <div className="px-6 py-4 border-t mt-auto">
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFormOpen(false)}
                  className="h-8 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  form="add-task-calendar-form"
                  className="h-8 text-xs"
                >
                  {editTask ? 'Update Task' : 'Create Task'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DndProvider>
  );
};

export default TaskCalendar;
