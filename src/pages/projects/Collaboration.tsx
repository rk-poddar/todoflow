import TeamView from '@/components/collaboration/TeamView';
import PageTransition from '@/components/ui/PageTransition';

const Collaboration = () => {
  return (
    <PageTransition>
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-3 md:gap-6">
          <div className="space-y-1 md:space-y-2">
            <h1 className="text-lg xs:text-xl md:text-2xl font-bold tracking-tight">Team Members</h1>
            <p className="text-xs xs:text-sm text-muted-foreground">
              Manage your team members and track their performance.
            </p>
          </div>
          
          <TeamView />
        </div>
      </div>
    </PageTransition>
  );
};

export default Collaboration;
