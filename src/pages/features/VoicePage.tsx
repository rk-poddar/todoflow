import React from 'react';
import { Card } from '../../components/ui/card';
import { ScrollArea } from '../../components/ui/scroll-area';
import { TaskVoice } from '../../components/voice/TaskVoice';
import { useTaskStore } from '../../store/taskStore';

const VoicePage: React.FC = () => {
  const tasks = useTaskStore((state) => state.tasks);
  const today = new Date();
  const todaysTasks = tasks.filter(t => {
    const taskDate = new Date(t.dueDate);
    return taskDate.toDateString() === today.toDateString();
  });

  return (
    <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
      <div className="flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-bold mb-4">Voice Assistant</h2>
          <p className="text-muted-foreground mb-6">
            Listen to your tasks and get audio summaries of your daily schedule.
          </p>
          
          {/* Daily Summary Section */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Daily Summary</h3>
            <TaskVoice mode="summary" />
          </div>

          {/* Today's Tasks Section */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Today's Tasks</h3>
            <Card>
              <ScrollArea className="h-[400px] w-full rounded-md border p-4">
                <div className="space-y-4">
                  {todaysTasks.length > 0 ? (
                    todaysTasks.map((task) => (
                      <div key={task.id} className="space-y-2">
                        <TaskVoice taskId={task.id} />
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                      No tasks scheduled for today
                    </div>
                  )}
                </div>
              </ScrollArea>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoicePage; 