import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { TeamMember, useMemberStore } from '@/store/memberStore';
import { Task, TaskStatus, useTaskStore } from '@/store/taskStore';
import {
  CheckCircle,
  Plus,
  Search,
  Star,
  Users
} from 'lucide-react';
import { useMemo, useState } from 'react';
import MemberDetails from './MemberDetails';
import MemberForm from './MemberForm';

// Extended TeamMember type that includes calculated properties
interface ExtendedTeamMember extends TeamMember {
  completionRate: number;
  taskCount: number;
  predominantStatus?: TaskStatus;
}

const TeamView = () => {
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isViewMemberOpen, setIsViewMemberOpen] = useState(false);
  const [isEditMemberOpen, setIsEditMemberOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<ExtendedTeamMember | null>(null);
  const [sortBy] = useState<'name' | 'tasks' | 'completion'>('name');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { tasks } = useTaskStore();
  const { members, addMember, updateMember } = useMemberStore();
  
  // Filter tasks that are assigned to team members
  const teamTasks = tasks.filter(task => task.assignedTo && members.some(member => member.email === task.assignedTo));
  const teamCompletedTasks = teamTasks.filter(task => task.status === 'completed').length;
  const completionRate = teamTasks.length > 0 ? Math.round((teamCompletedTasks / teamTasks.length) * 100) : 0;
  
  // Calculate real-time completion rates for members
  const membersWithRealStats = members.map(member => {
    // Find all tasks assigned to this member
    const memberTasks = tasks.filter(task => task.assignedTo === member.email);
    // Calculate real completion rate
    const memberCompletedTasks = memberTasks.filter(task => task.status === 'completed').length;
    const realCompletionRate = memberTasks.length > 0 
      ? Math.round((memberCompletedTasks / memberTasks.length) * 100)
      : 0;
    
    return {
      ...member,
      taskCount: memberTasks.length,
      completionRate: realCompletionRate,
      // Determine predominant status based on task distribution
      predominantStatus: getMemberPredominantStatus(memberTasks)
    };
  });

  // Helper function to determine member's predominant task status
  function getMemberPredominantStatus(memberTasks: Task[]): TaskStatus {
    if (memberTasks.length === 0) return 'todo';
    
    const completedCount = memberTasks.filter(t => t.status === 'completed').length;
    const inProgressCount = memberTasks.filter(t => t.status === 'in-progress').length;
    const todoCount = memberTasks.filter(t => t.status === 'todo').length;
    
    if (completedCount >= inProgressCount && completedCount >= todoCount) {
      return 'completed';
    } else if (inProgressCount >= completedCount && inProgressCount >= todoCount) {
      return 'in-progress';
    } else {
      return 'todo';
    }
  }
  
  const handleAddMember = (memberData: Omit<TeamMember, 'id' | 'createdAt' | 'taskCount' | 'completionRate'>) => {
    addMember(memberData);
    setIsAddMemberOpen(false);
  };
  
  const handleViewMember = (member: TeamMember) => {
    setSelectedMember(member as ExtendedTeamMember);
    setIsViewMemberOpen(true);
  };

  const handleEditMember = () => {
    setIsViewMemberOpen(false);
    setIsEditMemberOpen(true);
  };

  const handleUpdateMember = (memberData: Omit<TeamMember, 'id' | 'createdAt' | 'taskCount' | 'completionRate'>) => {
    if (selectedMember) {
      updateMember(selectedMember.id, memberData);
      setIsEditMemberOpen(false);
    }
  };

  // Sort and filter members
  const filteredAndSortedMembers = useMemo(() => {
    return [...membersWithRealStats]
      .filter(member => 
        searchQuery === '' || 
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (member.role && member.role.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      .sort((a, b) => {
        switch (sortBy) {
          case 'name':
            return a.name.localeCompare(b.name);
          case 'tasks':
            return b.taskCount - a.taskCount;
          case 'completion':
            return b.completionRate - a.completionRate;
          default:
            return 0;
        }
      });
  }, [membersWithRealStats, searchQuery, sortBy]);

  return (
    <div className="space-y-4 xs:space-y-5 md:space-y-6">
      {/* Top stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
        <Card className="overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-background to-muted/20 border border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 md:p-5">
            <CardTitle className="font-medium flex items-center gap-2 text-sm md:text-base">
              <Users className="h-4 w-4 md:h-5 md:w-5 text-primary" />
              Team Members
            </CardTitle>
            <div className="bg-primary/10 text-primary rounded-full h-8 w-8 flex items-center justify-center font-semibold text-sm">
              {membersWithRealStats.length}
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {membersWithRealStats.length === 0 
                  ? "No team members yet" 
                  : "Active collaborators"}
              </p>
              {membersWithRealStats.length > 0 && (
                <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                  {membersWithRealStats.sort((a, b) => b.taskCount - a.taskCount)[0]?.name || "None"}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-background to-muted/20 border border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 md:p-5">
            <CardTitle className="font-medium flex items-center gap-2 text-sm md:text-base">
              <CheckCircle className="h-4 w-4 md:h-5 md:w-5 text-primary" />
              Team Completion
            </CardTitle>
            <div className={`rounded-full h-8 w-8 flex items-center justify-center font-semibold text-sm
              ${completionRate >= 75 ? 'bg-green-500/20 text-green-600' : 
                completionRate >= 40 ? 'bg-amber-500/20 text-amber-600' : 
                'bg-blue-500/20 text-blue-600'}`
            }>
              {completionRate}%
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="flex items-center justify-between text-sm">
              <p className="text-muted-foreground">
                {teamTasks.length > 0 
                  ? `${teamCompletedTasks} of ${teamTasks.length} completed` 
                  : "No tasks assigned"}
              </p>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <span className="text-xs">{teamTasks.filter(t => t.status === 'todo').length}</span>
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                  <span className="text-xs">{teamTasks.filter(t => t.status === 'in-progress').length}</span>
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-xs">{teamTasks.filter(t => t.status === 'completed').length}</span>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-background to-muted/20 border border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 md:p-5">
            <CardTitle className="font-medium flex items-center gap-2 text-sm md:text-base py-1">
              <Star className="h-4 w-4 md:h-5 md:w-5" />
              Top Performer
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {membersWithRealStats.length > 0 ? (
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8 border-2 border-primary/20">
                  <AvatarImage 
                    src={membersWithRealStats.sort((a, b) => b.completionRate - a.completionRate)[0]?.avatar} 
                    alt={membersWithRealStats.sort((a, b) => b.completionRate - a.completionRate)[0]?.name} 
                  />
                  <AvatarFallback>{membersWithRealStats.sort((a, b) => b.completionRate - a.completionRate)[0]?.initials}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm">
                    {membersWithRealStats.sort((a, b) => b.completionRate - a.completionRate)[0]?.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {membersWithRealStats.sort((a, b) => b.completionRate - a.completionRate)[0]?.completionRate}% completion rate
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No team members yet</p>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Team members section header */}
      <div className="flex flex-row items-center justify-between gap-3 pb-1">
        <h2 className="text-xl font-semibold tracking-tight">Team Members</h2>
        <div className="flex items-center">
          {membersWithRealStats.length > 0 && (
            <div className="relative hidden md:block w-[220px] mr-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search members..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 text-sm bg-muted/40 focus-visible:ring-primary/50 border-muted"
              />
            </div>
          )}
          <Button 
            onClick={() => setIsAddMemberOpen(true)}
            className="h-10 rounded-md shadow-sm bg-primary hover:bg-primary/90 transition-colors"
            size="sm"
          >
            <Plus className="mr-2 h-4 w-4" />
            <span className="sm:inline">Add Member</span>
          </Button>
        </div>
      </div>
      
      {/* Mobile search */}
      {membersWithRealStats.length > 0 && (
        <div className="relative mb-3 md:hidden">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search members..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-3 text-sm rounded-md shadow-sm focus-visible:ring-primary/50 bg-muted/40 border-muted"
          />
        </div>
      )}
      
      {/* Team members grid */}
      {membersWithRealStats.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 md:gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredAndSortedMembers.length > 0 ? (
            filteredAndSortedMembers.map((member) => (
              <Card 
                key={member.id} 
                className="overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 bg-gradient-to-br from-background to-muted/10 border border-border/50 group cursor-pointer"
                onClick={() => handleViewMember(member)}
              >
                <CardContent className="p-0">
                  <div className="p-4 flex items-center gap-4 relative">
                    <div className="absolute -top-10 -left-10 w-20 h-20 rounded-full bg-primary/5 group-hover:bg-primary/10 transition-all duration-300"></div>
                    <Avatar className="h-14 w-14 md:h-16 md:w-16 border-2 border-primary/10 ring-2 ring-background shadow-md relative">
                      <AvatarImage src={member.avatar} alt={member.name} />
                      <AvatarFallback className="text-base">{member.initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-base md:text-lg truncate">{member.name}</h3>
                      </div>
                      <p className="text-xs text-muted-foreground">{member.role || 'Team Member'}</p>
                    </div>
                  </div>
                  
                  <div className="border-t border-border/50 p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-muted/20 rounded-md p-3 flex flex-col items-center justify-center group-hover:bg-muted/30 transition-colors">
                        <p className="text-sm font-medium">{member.taskCount}</p>
                        <p className="text-xs text-muted-foreground">Tasks</p>
                      </div>
                      <div className="bg-muted/20 rounded-md p-3 flex flex-col items-center justify-center group-hover:bg-muted/30 transition-colors">
                        <div className="flex items-center gap-1">
                          <p className="text-sm font-medium">{member.completionRate}%</p>
                        </div>
                        <p className="text-xs text-muted-foreground">Completion</p>
                      </div>
                    </div>
                    
                    <div className="bg-muted/10 p-2 rounded-md">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{member.completionRate}%</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-1">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 h-9 text-xs font-medium border-primary/20 hover:bg-primary/5 transition-colors"
                        onClick={() => handleViewMember(member)}
                      >
                        Details
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 h-9 text-xs font-medium border-primary/20 hover:bg-primary/5 transition-colors"
                        onClick={(e) => {
                          setSelectedMember(member);
                          setIsEditMemberOpen(true);
                          e.stopPropagation(); 
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-full p-5 md:p-6 bg-muted/5 border border-border/50">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="bg-muted/30 p-3 rounded-full mb-3">
                  <Search className="h-6 w-6 text-muted-foreground/70" />
                </div>
                <h3 className="text-lg font-medium mb-1">No Results Found</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  No team members match your search. Try adjusting your search criteria.
                </p>
              </div>
            </Card>
          )}
        </div>
      ) : (
        <Card className="p-6 md:p-8 border border-border/50 bg-muted/5">
          <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto">
            <div className="bg-primary/10 p-4 rounded-full mb-4">
              <Users className="h-8 w-8 text-primary/80" />
            </div>
            <h3 className="text-xl font-medium mb-2">No Team Members Yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Your team is empty. Add your first team member to start collaborating and assigning tasks.
            </p>
            <Button 
              onClick={() => setIsAddMemberOpen(true)}
              className="bg-primary hover:bg-primary/90 transition-colors shadow-sm"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Team Member
            </Button>
          </div>
        </Card>
      )}
      
      {/* Add Member Dialog */}
      <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
        <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
          <DialogHeader className="px-6 pt-6 pb-3 border-b">
            <DialogTitle className="text-lg">Add Team Member</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4 overflow-y-auto flex-1">
            <MemberForm 
              onComplete={handleAddMember} 
              onCancel={() => setIsAddMemberOpen(false)}
              hideButtons={true}
              formId="add-team-member-form"
            />
          </div>
          <div className="px-6 py-4 border-t mt-auto">
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddMemberOpen(false)}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="add-team-member-form"
                className="h-8 text-xs"
              >
                Add Member
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* View Member Dialog */}
      {selectedMember && (
        <MemberDetails 
          member={selectedMember}
          isOpen={isViewMemberOpen}
          onOpenChange={setIsViewMemberOpen}
          onEdit={handleEditMember}
        />
      )}

      {/* Edit Member Dialog */}
      {selectedMember && (
        <Dialog open={isEditMemberOpen} onOpenChange={setIsEditMemberOpen}>
          <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
            <DialogHeader className="px-6 pt-6 pb-3 border-b">
              <DialogTitle className="text-lg">Edit Team Member</DialogTitle>
            </DialogHeader>
            <div className="px-6 py-4 overflow-y-auto flex-1">
              <MemberForm 
                initialValues={selectedMember}
                onComplete={handleUpdateMember} 
                onCancel={() => setIsEditMemberOpen(false)}
                hideButtons={true}
                formId="edit-team-member-form"
              />
            </div>
            <div className="px-6 py-4 border-t mt-auto">
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditMemberOpen(false)}
                  className="h-8 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  form="edit-team-member-form"
                  className="h-8 text-xs"
                >
                  Update Member
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default TeamView;
