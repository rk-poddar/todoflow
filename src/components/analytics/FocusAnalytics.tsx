import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { FocusStats, useTaskStore } from "@/store/taskStore";
import { format } from "date-fns";
import { Brain, Clock, Focus, Sparkles, Timer } from "lucide-react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    TooltipProps,
    XAxis,
    YAxis
} from "recharts";

export function FocusAnalytics() {
  const { getFocusStats, getFocusTimeByDay, getMostProductiveTimes } = useTaskStore();
  
  // Get focus statistics
  const stats: FocusStats = getFocusStats();
  const focusTimeByDay = getFocusTimeByDay(7);
  const hourlyProductivity = getMostProductiveTimes();
  
  // Format functions
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  // Format hours for display (convert 24h to 12h format)
  const formatHour = (hour: number) => {
    if (hour === 0) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return '12 PM';
    return `${hour - 12} PM`;
  };
  
  // Prepare data for hourly chart
  const hourlyData = hourlyProductivity.map(item => ({
    hour: formatHour(item.hour),
    rawHour: item.hour,
    productivity: Math.round(item.productivity / 60) // Convert to minutes
  }));
  
  // Prepare data for daily chart
  const dailyData = focusTimeByDay.map(item => ({
    date: format(new Date(item.date), 'EEE'),
    fullDate: item.date,
    minutes: Math.round(item.duration / 60)
  }));
  
  // Custom tooltip
  const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-2 bg-background border rounded shadow-sm">
          <p className="font-medium">
            {data.hour ? data.hour : format(new Date(data.fullDate), 'EEEE, MMM d')}
          </p>
          <p className="text-sm text-muted-foreground">
            {`${payload[0].value} min`}
          </p>
        </div>
      );
    }
    return null;
  };
  
  // Helper function to determine the ideal productivity time period
  const getIdealTimePeriod = () => {
    const mostProductiveHour = stats.mostProductiveHour;
    
    // Early morning (5-8)
    if (mostProductiveHour >= 5 && mostProductiveHour <= 8) {
      return "early morning";
    }
    // Morning (9-11)
    else if (mostProductiveHour >= 9 && mostProductiveHour <= 11) {
      return "morning";
    }
    // Afternoon (12-16)
    else if (mostProductiveHour >= 12 && mostProductiveHour <= 16) {
      return "afternoon";
    }
    // Evening (17-20)
    else if (mostProductiveHour >= 17 && mostProductiveHour <= 20) {
      return "evening";
    }
    // Night (21-23, 0-4)
    else {
      return "night";
    }
  };
  
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row">
        <Card className="flex-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Timer className="h-5 w-5 text-primary" />
              <span>Focus Overview</span>
            </CardTitle>
            <CardDescription>Your focus time statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-sm font-medium">Total Focus Time</div>
                <div className="text-2xl font-bold">
                  {formatDuration(stats.totalFocusTime)}
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-sm font-medium">Focus Sessions</div>
                <div className="text-2xl font-bold flex items-baseline gap-2">
                  {stats.totalSessions}
                  <span className="text-sm text-muted-foreground">
                    ({stats.completedSessions} completed)
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-sm font-medium">Avg. Session Length</div>
                <div className="text-2xl font-bold">
                  {formatDuration(stats.averageSessionLength)}
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-sm font-medium">Longest Session</div>
                <div className="text-2xl font-bold">
                  {formatDuration(stats.longestSession)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="flex-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Focus className="h-5 w-5 text-primary" />
              <span>Focus Insights</span>
            </CardTitle>
            <CardDescription>Patterns and recommendations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium">Flow State Score</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-2xl font-bold">
                    {Math.round(stats.averageFlowScore)}
                  </span>
                  <div 
                    className={cn(
                      "flex-1 h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden",
                    )}
                  >
                    <div 
                      className={cn(
                        "h-full rounded-full transition-all",
                        stats.averageFlowScore > 70 ? "bg-emerald-500" :
                        stats.averageFlowScore > 40 ? "bg-amber-500" :
                        "bg-red-500"
                      )}
                      style={{ width: `${stats.averageFlowScore}%` }}
                    />
                  </div>
                  <Badge 
                    className={cn(
                      stats.averageFlowScore > 70 ? "bg-emerald-500 hover:bg-emerald-600" :
                      stats.averageFlowScore > 40 ? "bg-amber-500 hover:bg-amber-600" :
                      "bg-red-500 hover:bg-red-600"
                    )}
                  >
                    {stats.averageFlowScore > 70 ? "High" :
                     stats.averageFlowScore > 40 ? "Medium" : "Low"}
                  </Badge>
                </div>
              </div>
              
              <div className="pt-2">
                <div className="text-sm font-medium">Optimal Focus Time</div>
                <div className="flex items-center gap-2 mt-1">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <span className="font-medium">{formatHour(stats.mostProductiveHour)}</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      You're most productive in the {getIdealTimePeriod()}
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <div className="text-sm font-medium">Most Productive Day</div>
                <div className="flex items-center gap-2 mt-1">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  <div>
                    <span className="font-medium">{stats.mostProductiveDay}</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      Plan important tasks for this day
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="pt-2">
                <div className="text-sm font-medium">Recommendation</div>
                <div className="text-sm mt-1">
                  <span className="text-primary">
                    {stats.averageSessionLength < 15 * 60 ? 
                      "Try longer focus sessions (25+ minutes) to achieve deeper flow states." :
                      stats.averageFlowScore < 40 ?
                      "Try reducing distractions during focus sessions to improve your flow state." :
                      "Your focus habits are excellent. Consider sharing your approach with teammates."
                    }
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              <span>Focus Time by Day</span>
            </CardTitle>
            <CardDescription>Minutes spent focusing each day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dailyData}
                  margin={{ top: 10, right: 10, left: 10, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis 
                    dataKey="date" 
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    tickLine={false}
                    axisLine={false}
                    width={30}
                    label={{ 
                      value: 'Minutes', 
                      angle: -90, 
                      position: 'insideLeft', 
                      style: { textAnchor: 'middle' } 
                    }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar 
                    dataKey="minutes" 
                    fill="var(--primary)" 
                    radius={[4, 4, 0, 0]}
                    name="Focus Time (min)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <span>Productivity by Hour</span>
            </CardTitle>
            <CardDescription>Your most productive hours of the day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={hourlyData}
                  margin={{ top: 10, right: 10, left: 10, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis 
                    dataKey="hour" 
                    tickLine={false}
                    axisLine={false}
                    interval={3}
                  />
                  <YAxis 
                    tickLine={false}
                    axisLine={false}
                    width={30}
                    label={{ 
                      value: 'Minutes', 
                      angle: -90, 
                      position: 'insideLeft', 
                      style: { textAnchor: 'middle' } 
                    }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line 
                    type="monotone" 
                    dataKey="productivity" 
                    stroke="var(--primary)" 
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                    name="Focus Time (min)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 