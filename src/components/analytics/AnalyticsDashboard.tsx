import {
    Card, CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from '@/components/ui/card';
import {
    ChartContainer
} from '@/components/ui/chart';
import { TaskProgress } from '@/components/ui/task-progress';
import { useProjectStore } from '@/store/projectStore';
import { useTaskStore } from '@/store/taskStore';
import { addDays, format, isWithinInterval, startOfWeek, subDays } from 'date-fns';
import { useMemo } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer, Tooltip,
    XAxis,
    YAxis
} from 'recharts';

const AnalyticsDashboard = () => {
  // Use memoization to prevent infinite updates
  const tasks = useTaskStore(state => state.tasks);
  const projects = useProjectStore(state => state.projects);
  const getTotalFocusTime = useTaskStore(state => state.getTotalFocusTime);
  const getFocusTimeByDay = useTaskStore(state => state.getFocusTimeByDay);
  
  // Memoize all task calculations to prevent unnecessary re-renders
  const {
    totalTasks,
    completionRate,
    statusDistribution,
    priorityDistribution,
    highPriorityTasks,
    weeklyData,
    totalFocusTimeMinutes,
    averageFocusTimePerTask,
    averageCompletionTime,
    tasksCompletedByDay,
    focusTimeByDay,
    productivityScore,
    completedTasks
  } = useMemo(() => {
    // Calculate task statistics
    const todoTasks = tasks.filter(task => task.status === 'todo');
    const inProgressTasks = tasks.filter(task => task.status === 'in-progress');
    const completedTasks = tasks.filter(task => task.status === 'completed');
    
    const totalTasks = tasks.length;
    const completionRate = totalTasks > 0 
      ? Math.round((completedTasks.length / totalTasks) * 100) 
      : 0;
    
    // Calculate focus time statistics
    const totalFocusTimeSeconds = getTotalFocusTime();
    console.log('Total focus time in seconds:', totalFocusTimeSeconds);
    const totalFocusTimeMinutes = Math.round(totalFocusTimeSeconds / 60);
    
    const tasksWithFocus = tasks.filter(task => task.focusSessions && task.focusSessions.length > 0);
    console.log('Tasks with focus sessions:', tasksWithFocus.length);
    const averageFocusTimePerTask = tasksWithFocus.length > 0
      ? Math.round((totalFocusTimeSeconds / tasksWithFocus.length) / 60)
      : 0;
    
    // Calculate average time to complete tasks (from creation to completion)
    const tasksWithCompletionTime = completedTasks.filter(task => task.updatedAt && task.createdAt);
    const totalCompletionTimeHours = tasksWithCompletionTime.reduce((total, task) => {
      const createdDate = new Date(task.createdAt);
      const completedDate = new Date(task.updatedAt);
      const diffHours = (completedDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60);
      return total + diffHours;
    }, 0);
    
    const averageCompletionTime = tasksWithCompletionTime.length > 0
      ? Math.round(totalCompletionTimeHours / tasksWithCompletionTime.length * 10) / 10
      : 0;
    
    // Task status distribution data for pie chart
    const statusDistribution = [
      { name: 'To Do', value: todoTasks.length, color: '#94a3b8' },
      { name: 'In Progress', value: inProgressTasks.length, color: '#3b82f6' },
      { name: 'Completed', value: completedTasks.length, color: '#22c55e' },
    ];
    
    // Priority distribution
    const highPriorityTasks = tasks.filter(task => task.priority === 'high').length;
    const mediumPriorityTasks = tasks.filter(task => task.priority === 'medium').length;
    const lowPriorityTasks = tasks.filter(task => task.priority === 'low').length;
    
    const priorityDistribution = [
      { name: 'High', value: highPriorityTasks, color: '#ef4444' },
      { name: 'Medium', value: mediumPriorityTasks, color: '#f59e0b' },
      { name: 'Low', value: lowPriorityTasks, color: '#3b82f6' },
    ];
    
    // Weekly task completion data
    const today = new Date();
    const startDate = startOfWeek(today);
    
    const weeklyData = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(startDate, i);
      const tasksForDay = tasks.filter(task => {
        if (!task.updatedAt) return false;
        const updatedDate = new Date(task.updatedAt);
        return isWithinInterval(updatedDate, {
          start: subDays(date, 1),
          end: date,
        });
      });
      
      const completedForDay = tasksForDay.filter(task => task.status === 'completed').length;
      
      return {
        name: format(date, 'EEE'),
        completed: completedForDay,
        created: tasksForDay.length - completedForDay,
      };
    });
    
    // Get focus time data by day for the last 7 days
    const rawFocusTimeByDay = getFocusTimeByDay(7);
    console.log('Focus time by day raw data:', rawFocusTimeByDay);

    const focusTimeData = rawFocusTimeByDay.map(day => ({
      name: format(new Date(day.date), 'EEE'),
      minutes: Math.round(day.duration / 60),
      date: day.date
    }));
    console.log('Focus time chart data:', focusTimeData);
    
    // Calculate tasks completed by day
    const tasksCompletedByDay = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() - (6 - i));
      date.setHours(0, 0, 0, 0);
      const dateStr = format(date, 'yyyy-MM-dd');
      
      const completedForDay = completedTasks.filter(task => {
        if (!task.updatedAt) return false;
        const updatedDate = new Date(task.updatedAt);
        updatedDate.setHours(0, 0, 0, 0);
        return format(updatedDate, 'yyyy-MM-dd') === dateStr;
      }).length;
      
      return {
        name: format(date, 'EEE'),
        completed: completedForDay,
        date: dateStr
      };
    });
    
    // Calculate a productivity score (0-100)
    // Based on: completion rate, focus time, high-priority task completion
    const highPriorityCompletionRate = tasks.filter(t => t.priority === 'high').length > 0
      ? (tasks.filter(t => t.priority === 'high' && t.status === 'completed').length / 
         tasks.filter(t => t.priority === 'high').length * 100)
      : 100;
      
    const focusTimeScore = totalFocusTimeMinutes > 300 ? 100 : (totalFocusTimeMinutes / 300) * 100;
    
    // If there are no tasks, set productivity score to 0
    const productivityScore = tasks.length === 0 
      ? 0 
      : Math.round(
          (completionRate * 0.4) + (highPriorityCompletionRate * 0.4) + (focusTimeScore * 0.2)
        );

    return {
      todoTasks,
      inProgressTasks,
      completedTasks,
      totalTasks,
      completionRate,
      statusDistribution,
      priorityDistribution,
      highPriorityTasks,
      weeklyData,
      totalFocusTimeMinutes,
      averageFocusTimePerTask,
      averageCompletionTime,
      focusTimeByDay: focusTimeData,
      tasksCompletedByDay,
      productivityScore
    };
  }, [tasks, getTotalFocusTime, getFocusTimeByDay]);

  // Memoize project calculations
  const {
    completedProjects,
    totalProjects,
    projectCompletionRate,
    projectStatusDistribution
  } = useMemo(() => {
    // Calculate project statistics
    const completedProjects = projects.filter(p => 
      p.status === 'Completed' || p.completion >= 100
    ).length;
    const inProgressProjects = projects.filter(p => 
      p.status === 'In Progress' && p.completion < 100
    ).length;
    const onHoldProjects = projects.filter(p => 
      p.status === 'On Hold' && p.completion < 100
    ).length;
    
    const totalProjects = projects.length;
    
    // Calculate overall project completion rate based on individual project completion percentages
    const projectCompletionRate = totalProjects > 0 
      ? Math.round(
          projects.reduce((total, project) => total + project.completion, 0) / totalProjects
        ) 
      : 0;
    
    // Project status distribution data for pie chart
    const projectStatusDistribution = [
      { name: 'In Progress', value: inProgressProjects, color: '#3b82f6' },
      { name: 'Completed', value: completedProjects, color: '#22c55e' },
      { name: 'On Hold', value: onHoldProjects, color: '#f59e0b' },
    ];

    return {
      completedProjects,
      inProgressProjects,
      onHoldProjects,
      totalProjects,
      projectCompletionRate,
      projectStatusDistribution
    };
  }, [projects]);

  // Format time function for display
  const formatMinutes = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  // Chart configuration
  const chartConfig = {
    todo: {
      label: "To Do",
      color: "#94a3b8"
    },
    inprogress: {
      label: "In Progress",
      color: "#3b82f6"
    },
    completed: {
      label: "Completed",
      color: "#22c55e"
    },
    high: {
      label: "High",
      color: "#ef4444"
    },
    medium: {
      label: "Medium",
      color: "#f59e0b"
    },
    low: {
      label: "Low",
      color: "#3b82f6"
    },
    created: {
      label: "Created",
      color: "#94a3b8"
    },
    focus: {
      label: "Focus Time",
      color: "#8b5cf6"
    },
    projectInProgress: {
      label: "In Progress",
      color: "#3b82f6"
    },
    projectCompleted: {
      label: "Completed",
      color: "#22c55e" 
    },
    projectOnHold: {
      label: "On Hold",
      color: "#f59e0b"
    }
  };

  // Custom label for Pie charts
  const RADIAN = Math.PI / 180;
  type PieChartLabelProps = {
    cx: number;
    cy: number;
    midAngle: number;
    innerRadius: number;
    outerRadius: number;
    percent: number;
    name: string;
  };

  const renderCustomizedLabel = ({ 
    cx, 
    cy, 
    midAngle, 
    innerRadius, 
    outerRadius, 
    percent
  }: PieChartLabelProps) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
  
    return percent > 0 ? (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    ) : null;
  };

  return (
    <div className="space-y-6 xs:space-y-8 md:space-y-10">
      {/* Productivity Overview */}
      <div>
        <div className="flex items-center gap-2 mb-4 xs:mb-5 md:mb-6">
          <h2 className="text-lg xs:text-xl md:text-2xl font-bold">Productivity Overview</h2>
          <div className="h-px flex-1 bg-border"></div>
        </div>
        
        <div className="grid grid-cols-2 xs:grid-cols-2 md:grid-cols-4 gap-2 xs:gap-3 md:gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-2 xs:p-3 md:p-4 md:pb-2">
              <CardTitle className="text-xs xs:text-sm font-medium">Productivity Score</CardTitle>
            </CardHeader>
            <CardContent className="p-2 xs:p-3 md:p-4 pt-0">
              <div className="text-base xs:text-xl md:text-2xl font-bold">{productivityScore}/100</div>
              <p className="text-[10px] xs:text-xs text-muted-foreground">
                Based on completion rate and focus time
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-2 xs:p-3 md:p-4 md:pb-2">
              <CardTitle className="text-xs xs:text-sm font-medium">Total Focus Time</CardTitle>
            </CardHeader>
            <CardContent className="p-2 xs:p-3 md:p-4 pt-0">
              <div className="text-base xs:text-xl md:text-2xl font-bold">{formatMinutes(totalFocusTimeMinutes)}</div>
              <p className="text-[10px] xs:text-xs text-muted-foreground">
                Across all tasks
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-2 xs:p-3 md:p-4 md:pb-2">
              <CardTitle className="text-xs xs:text-sm font-medium">Avg. Focus per Task</CardTitle>
            </CardHeader>
            <CardContent className="p-2 xs:p-3 md:p-4 pt-0">
              <div className="text-base xs:text-xl md:text-2xl font-bold">{formatMinutes(averageFocusTimePerTask)}</div>
              <p className="text-[10px] xs:text-xs text-muted-foreground">
                For tasks with focus sessions
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-2 xs:p-3 md:p-4 md:pb-2">
              <CardTitle className="text-xs xs:text-sm font-medium">Avg. Completion Time</CardTitle>
            </CardHeader>
            <CardContent className="p-2 xs:p-3 md:p-4 pt-0">
              <div className="text-base xs:text-xl md:text-2xl font-bold">{averageCompletionTime} hours</div>
              <p className="text-[10px] xs:text-xs text-muted-foreground">
                From creation to completion
              </p>
            </CardContent>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 xs:gap-4 md:gap-6 mt-3 xs:mt-4 md:mt-6">
          <Card className="col-span-1">
            <CardHeader className="p-3 xs:p-4 md:p-6 pb-1 xs:pb-2 md:pb-3">
              <CardTitle className="text-sm xs:text-base md:text-lg">Focus Time Trend</CardTitle>
              <CardDescription className="text-xs xs:text-sm">
                Daily minutes spent in focused work over the past week
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
              <div className="h-[250px] xs:h-[275px] md:h-[300px]">
                <ChartContainer
                  config={chartConfig}
                  className="h-full w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={focusTimeByDay}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{fontSize: 12}} />
                      <YAxis 
                        label={{ value: 'Minutes', angle: -90, position: 'insideLeft', style: {fontSize: 12} }}
                        tick={{fontSize: 12}}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="rounded-lg border bg-background p-2 shadow-md">
                                <div className="grid gap-2">
                                  <div className="font-medium">{payload[0].payload.name}</div>
                                  <div className="flex justify-between gap-2">
                                    <div className="flex items-center gap-1">
                                      <div
                                        className="h-2 w-2 rounded-full"
                                        style={{ backgroundColor: chartConfig.focus.color }}
                                      />
                                      <span>Focus Time</span>
                                    </div>
                                    <div className="font-mono">{formatMinutes(payload[0].value as number)}</div>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="minutes" 
                        stroke={chartConfig.focus.color} 
                        fill={chartConfig.focus.color} 
                        fillOpacity={0.2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>
          
          <Card className="col-span-1">
            <CardHeader className="p-3 xs:p-4 md:p-6 pb-1 xs:pb-2 md:pb-3">
              <CardTitle className="text-sm xs:text-base md:text-lg">Completion Trend</CardTitle>
              <CardDescription className="text-xs xs:text-sm">
                Daily completed tasks over the past week
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
              <div className="h-[250px] xs:h-[275px] md:h-[300px]">
                <ChartContainer
                  config={chartConfig}
                  className="h-full w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={tasksCompletedByDay}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{fontSize: 12}} />
                      <YAxis allowDecimals={false} tick={{fontSize: 12}} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="rounded-lg border bg-background p-2 shadow-md">
                                <div className="grid gap-2">
                                  <div className="font-medium">{payload[0].payload.name}</div>
                                  <div className="flex justify-between gap-2">
                                    <div className="flex items-center gap-1">
                                      <div
                                        className="h-2 w-2 rounded-full"
                                        style={{ backgroundColor: chartConfig.completed.color }}
                                      />
                                      <span>Completed</span>
                                    </div>
                                    <div className="font-mono">{payload[0].value}</div>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="completed" 
                        stroke={chartConfig.completed.color} 
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Task Analytics Section */}
      <div>
        <div className="flex items-center gap-2 mb-4 xs:mb-5 md:mb-6">
          <h2 className="text-lg xs:text-xl md:text-2xl font-bold">Task Analytics</h2>
          <div className="h-px flex-1 bg-border"></div>
        </div>
        
        <div className="grid grid-cols-2 xs:grid-cols-3 gap-2 xs:gap-3 md:gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-2 xs:p-3 md:p-4 md:pb-2">
              <CardTitle className="text-xs xs:text-sm font-medium">Total Tasks</CardTitle>
            </CardHeader>
            <CardContent className="p-2 xs:p-3 md:p-4 pt-0">
              <div className="text-base xs:text-xl md:text-2xl font-bold">{totalTasks}</div>
              <p className="text-[10px] xs:text-xs text-muted-foreground">
                All tasks in your workspace
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-2 xs:p-3 md:p-4 md:pb-2">
              <CardTitle className="text-xs xs:text-sm font-medium">Completion Rate</CardTitle>
            </CardHeader>
            <CardContent className="p-2 xs:p-3 md:p-4 pt-0">
              <div className="text-base xs:text-xl md:text-2xl font-bold">{completionRate}%</div>
              <p className="text-[10px] xs:text-xs text-muted-foreground">
                {completedTasks.length} out of {totalTasks} tasks completed
              </p>
            </CardContent>
          </Card>
          
          <Card className="col-span-2 xs:col-span-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-2 xs:p-3 md:p-4 md:pb-2">
              <CardTitle className="text-xs xs:text-sm font-medium">High Priority</CardTitle>
            </CardHeader>
            <CardContent className="p-2 xs:p-3 md:p-4 pt-0">
              <div className="text-base xs:text-xl md:text-2xl font-bold">{highPriorityTasks}</div>
              <p className="text-[10px] xs:text-xs text-muted-foreground">
                {totalTasks > 0 ? Math.round((highPriorityTasks / totalTasks) * 100) : 0}% of all tasks
              </p>
            </CardContent>
          </Card>
        </div>
      
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 xs:gap-4 md:gap-6 mt-3 xs:mt-4 md:mt-6">
          <Card className="col-span-1">
            <CardHeader className="p-3 xs:p-4 md:p-6 pb-1 xs:pb-2 md:pb-3">
              <CardTitle className="text-sm xs:text-base md:text-lg">Task Status</CardTitle>
              <CardDescription className="text-xs xs:text-sm">
                Distribution of tasks by current status
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
              <div className="h-[250px] xs:h-[275px] md:h-[300px]">
                {totalTasks > 0 ? (
                  <ChartContainer
                    config={chartConfig}
                    className="h-full w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={80}
                          paddingAngle={2}
                          dataKey="value"
                          labelLine={false}
                          label={renderCustomizedLabel}
                        >
                          {statusDistribution.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={entry.color}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border bg-background p-2 shadow-md">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="font-medium text-xs xs:text-sm">{payload[0].name}</div>
                                    <div className="text-right font-mono text-xs xs:text-sm">
                                      {payload[0].value} tasks
                                    </div>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend iconSize={8} fontSize={12} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-xs xs:text-sm text-muted-foreground">
                      No tasks available to display
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          
          <Card className="col-span-1">
            <CardHeader className="p-3 xs:p-4 md:p-6 pb-1 xs:pb-2 md:pb-3">
              <CardTitle className="text-sm xs:text-base md:text-lg">Task Priority</CardTitle>
              <CardDescription className="text-xs xs:text-sm">
                Distribution of tasks by priority level
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
              <div className="h-[250px] xs:h-[275px] md:h-[300px]">
                {totalTasks > 0 ? (
                  <ChartContainer
                    config={chartConfig}
                    className="h-full w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={priorityDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={80}
                          paddingAngle={2}
                          dataKey="value"
                          labelLine={false}
                          label={renderCustomizedLabel}
                        >
                          {priorityDistribution.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={entry.color}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border bg-background p-2 shadow-md">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="font-medium text-xs xs:text-sm">{payload[0].name}</div>
                                    <div className="text-right font-mono text-xs xs:text-sm">
                                      {payload[0].value} tasks
                                    </div>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend iconSize={8} fontSize={12} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-xs xs:text-sm text-muted-foreground">
                      No tasks available to display
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        
        <Card className="mt-3 xs:mt-4 md:mt-6">
          <CardHeader className="p-3 xs:p-4 md:p-6 pb-1 xs:pb-2 md:pb-3">
            <CardTitle className="text-sm xs:text-base md:text-lg">Weekly Activity</CardTitle>
            <CardDescription className="text-xs xs:text-sm">
              Tasks created and completed over the past week
            </CardDescription>
          </CardHeader>
          <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
            <div className="h-[250px] xs:h-[275px] md:h-[300px]">
              <ChartContainer
                config={chartConfig}
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{fontSize: 12}} />
                    <YAxis allowDecimals={false} tick={{fontSize: 12}} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="rounded-lg border bg-background p-2 shadow-md">
                              <div className="grid gap-2">
                                <div className="font-medium text-xs xs:text-sm">{payload[0].payload.name}</div>
                                {payload.map((entry) => (
                                  <div key={entry.name} className="flex justify-between gap-2">
                                    <div className="flex items-center gap-1">
                                      <div
                                        className="h-2 w-2 rounded-full"
                                        style={{ backgroundColor: entry.color }}
                                      />
                                      <span className="text-xs xs:text-sm">{entry.name}</span>
                                    </div>
                                    <div className="font-mono text-xs xs:text-sm">{entry.value}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend iconSize={8} fontSize={12} />
                    <Bar dataKey="created" fill={chartConfig.created.color} />
                    <Bar dataKey="completed" fill={chartConfig.completed.color} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Project Analytics Section */}
      <div>
        <div className="flex items-center gap-2 mb-4 xs:mb-5 md:mb-6">
          <h2 className="text-lg xs:text-xl md:text-2xl font-bold">Project Analytics</h2>
          <div className="h-px flex-1 bg-border"></div>
        </div>
        
        <div className="grid grid-cols-2 xs:grid-cols-3 gap-2 xs:gap-3 md:gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-2 xs:p-3 md:p-4 md:pb-2">
              <CardTitle className="text-xs xs:text-sm font-medium">Total Projects</CardTitle>
            </CardHeader>
            <CardContent className="p-2 xs:p-3 md:p-4 pt-0">
              <div className="text-base xs:text-xl md:text-2xl font-bold">{totalProjects}</div>
              <p className="text-[10px] xs:text-xs text-muted-foreground">
                All projects in your workspace
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-2 xs:p-3 md:p-4 md:pb-2">
              <CardTitle className="text-xs xs:text-sm font-medium">Project Completion</CardTitle>
            </CardHeader>
            <CardContent className="p-2 xs:p-3 md:p-4 pt-0">
              <div className="text-base xs:text-xl md:text-2xl font-bold">{projectCompletionRate}%</div>
              <p className="text-[10px] xs:text-xs text-muted-foreground">
                {completedProjects} out of {totalProjects} projects completed
              </p>
            </CardContent>
          </Card>
          
          <Card className="col-span-2 xs:col-span-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-2 xs:p-3 md:p-4 md:pb-2">
              <CardTitle className="text-xs xs:text-sm font-medium">In Progress</CardTitle>
            </CardHeader>
            <CardContent className="p-2 xs:p-3 md:p-4 pt-0">
              <div className="text-base xs:text-xl md:text-2xl font-bold">{projectStatusDistribution[0].value}</div>
              <p className="text-[10px] xs:text-xs text-muted-foreground">
                {totalProjects > 0 ? Math.round((projectStatusDistribution[0].value / totalProjects) * 100) : 0}% of all projects
              </p>
            </CardContent>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 xs:gap-4 md:gap-6 mt-3 xs:mt-4 md:mt-6">
          <Card className="col-span-1">
            <CardHeader className="p-3 xs:p-4 md:p-6 pb-1 xs:pb-2 md:pb-3">
              <CardTitle className="text-sm xs:text-base md:text-lg">Project Status</CardTitle>
              <CardDescription className="text-xs xs:text-sm">
                Distribution of projects by current status
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
              <div className="h-[250px] xs:h-[275px] md:h-[300px]">
                {totalProjects > 0 ? (
                  <ChartContainer
                    config={chartConfig}
                    className="h-full w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={projectStatusDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={80}
                          paddingAngle={2}
                          dataKey="value"
                          labelLine={false}
                          label={renderCustomizedLabel}
                        >
                          {projectStatusDistribution.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={entry.color}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border bg-background p-2 shadow-md">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="font-medium text-xs xs:text-sm">{payload[0].name}</div>
                                    <div className="text-right font-mono text-xs xs:text-sm">
                                      {payload[0].value} projects
                                    </div>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend iconSize={8} fontSize={12} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-xs xs:text-sm text-muted-foreground">
                      No projects available to display
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          
          <Card className="col-span-1">
            <CardHeader className="p-3 xs:p-4 md:p-6 pb-1 xs:pb-2 md:pb-3">
              <CardTitle className="text-sm xs:text-base md:text-lg">Project Completion Overview</CardTitle>
              <CardDescription className="text-xs xs:text-sm">
                Overall progress across all projects
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
              <div className="space-y-4 xs:space-y-6 md:space-y-8">
                <div className="flex flex-col items-center justify-center p-2 xs:p-3 md:p-4">
                  <div className="text-2xl xs:text-3xl md:text-4xl font-bold">{projectCompletionRate}%</div>
                  <div className="text-xs xs:text-sm text-muted-foreground mt-0.5 xs:mt-1">Overall Completion</div>
                </div>
                
                <div className="space-y-2 xs:space-y-3 md:space-y-4">
                  {projects.length > 0 ? (
                    <div>
                      {projects.map((project) => (
                        <div key={project.id} className="mb-2 xs:mb-3">
                          <div className="flex justify-between items-center mb-0.5 xs:mb-1">
                            <span className="text-xs xs:text-sm font-medium truncate max-w-[200px] xs:max-w-[250px] md:max-w-[300px]">
                              {project.name}
                            </span>
                            <span className="text-xs xs:text-sm font-mono">{project.completion}%</span>
                          </div>
                          <TaskProgress 
                            status={project.completion >= 100 ? 'completed' : project.completion > 0 ? 'in-progress' : 'todo'} 
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center py-4 xs:py-5 md:py-6">
                      <p className="text-xs xs:text-sm text-muted-foreground">
                        No projects available to display
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
