import TaskCalendar from '@/components/calendar/Calendar';
import PageTransition from '@/components/ui/PageTransition';

const Calendar = () => {
  return (
    <PageTransition>
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-3 md:gap-6">
          <div className="space-y-1 md:space-y-2">
            <h1 className="text-lg xs:text-xl md:text-2xl font-bold tracking-tight">Calendar</h1>
            <p className="text-xs xs:text-sm text-muted-foreground">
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
