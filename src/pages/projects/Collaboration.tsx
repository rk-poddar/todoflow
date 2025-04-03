import TeamView from '@/components/collaboration/TeamView';
import PageTransition from '@/components/ui/PageTransition';

const Collaboration = () => {
  return (
    <PageTransition>
      <div className="page-container py-6">
        <div className="flex flex-col gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Team Members</h1>
            <p className="text-muted-foreground">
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
