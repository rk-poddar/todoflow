
import React from 'react';
import PageTransition from '@/components/ui/PageTransition';
import TaskCalendar from '@/components/calendar/Calendar';

const Calendar = () => {
  return (
    <PageTransition>
      <div className="page-container py-6">
        <div className="flex flex-col gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
            <p className="text-muted-foreground">
              View and manage your tasks on a calendar.
            </p>
          </div>
          
          <TaskCalendar />
        </div>
      </div>
    </PageTransition>
  );
};

export default Calendar;
