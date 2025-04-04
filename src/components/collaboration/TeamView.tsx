import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TaskProgress } from '@/components/ui/task-progress';
import { TeamMember, useMemberStore } from '@/store/memberStore';
import { Task, TaskStatus, useTaskStore } from '@/store/taskStore';
import {
  CheckCircle,
  Plus,
  Users
} from 'lucide-react';
import { useState } from 'react';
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
  
  const { tasks } = useTaskStore();
  const { members, addMember, updateMember } = useMemberStore();
  
  // Filter tasks that are assigned to team members
  const teamTasks = tasks.filter(task => members.some(member => member.email === task.assignedTo));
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

  // Determine overall team status based on completion rate
  const getTeamStatus = (): TaskStatus => {
    if (completionRate >= 75) return 'completed';
    if (completionRate >= 25) return 'in-progress';
    return 'todo';
  };

  return (
    <div className="space-y-3 xs:space-y-4 md:space-y-6">
      <div className="grid grid-cols-2 gap-2 xs:gap-3 md:gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-3 xs:p-4 md:p-6 md:pb-2">
            <CardTitle className="text-xs xs:text-sm font-medium">Team Members</CardTitle>
            <Users className="h-3 w-3 xs:h-4 xs:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
            <div className="text-base xs:text-xl md:text-2xl font-bold">{membersWithRealStats.length}</div>
            <p className="text-[10px] xs:text-xs text-muted-foreground">
              {membersWithRealStats.length === 0 
                ? "No team members yet" 
                : "Active collaborators"}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-3 xs:p-4 md:p-6 md:pb-2">
            <CardTitle className="text-xs xs:text-sm font-medium">Team Completion</CardTitle>
            <CheckCircle className="h-3 w-3 xs:h-4 xs:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
            <div className="text-base xs:text-xl md:text-2xl font-bold">{completionRate}%</div>
            <TaskProgress status={getTeamStatus()} className="mt-1 xs:mt-2" />
            <p className="text-[10px] xs:text-xs text-muted-foreground mt-1 xs:mt-2">
              {tasks.length === 0 
                ? "No tasks assigned yet" 
                : `${teamCompletedTasks} of ${teamTasks.length} tasks completed`}
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="space-y-2 xs:space-y-3 md:space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base xs:text-lg md:text-xl font-medium">Team Members</h2>
          <Button 
            size="sm" 
            onClick={() => setIsAddMemberOpen(true)}
            className="h-7 xs:h-8 text-xs xs:text-sm"
          >
            <Plus className="mr-1 xs:mr-2 h-3 w-3 xs:h-4 xs:w-4" />
            Add Member
          </Button>
        </div>
        
        {membersWithRealStats.length > 0 ? (
          <div className="grid grid-cols-1 gap-2 xs:gap-3 md:gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {membersWithRealStats.map((member) => (
              <Card key={member.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="bg-muted/30 p-3 xs:p-4 md:p-6 flex flex-col items-center">
                    <Avatar className="h-12 w-12 xs:h-14 xs:w-14 md:h-16 md:w-16 mb-2 xs:mb-3 md:mb-4">
                      <AvatarImage src={member.avatar} alt={member.name} />
                      <AvatarFallback>{member.initials}</AvatarFallback>
                    </Avatar>
                    <h3 className="font-medium text-center text-sm xs:text-base">{member.name}</h3>
                    <p className="text-xs text-muted-foreground text-center">{member.role}</p>
                  </div>
                  <div className="p-3 xs:p-4 space-y-2 xs:space-y-3">
                    <div className="flex items-center justify-between text-xs xs:text-sm">
                      <span className="text-muted-foreground">Tasks</span>
                      <span className="font-medium">{member.taskCount}</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs xs:text-sm">
                        <span className="text-muted-foreground">Completion</span>
                        <span className="font-medium">{member.completionRate}%</span>
                      </div>
                      <TaskProgress 
                        status={member.completionRate >= 100 ? 'completed' : member.completionRate > 0 ? 'in-progress' : 'todo'} 
                      />
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full mt-1 xs:mt-2 h-7 xs:h-8 text-xs xs:text-sm"
                      onClick={() => handleViewMember(member)}
                    >
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-4 xs:p-5 md:p-6 flex flex-col items-center justify-center text-center h-40 xs:h-50 md:h-60">
            <Users className="h-8 w-8 xs:h-10 xs:w-10 md:h-12 md:w-12 text-muted-foreground/60 mb-2 xs:mb-3 md:mb-4" />
            <h3 className="text-base xs:text-lg font-medium mb-1 xs:mb-2">No Team Members Yet</h3>
            <p className="text-xs xs:text-sm text-muted-foreground mb-2 xs:mb-3 md:mb-4 max-w-md">
              Your team is empty. Add your first team member to start collaborating and assigning tasks.
            </p>
            <Button 
              onClick={() => setIsAddMemberOpen(true)}
              className="h-7 xs:h-8 text-xs xs:text-sm"
            >
              <Plus className="mr-1 xs:mr-2 h-3 w-3 xs:h-4 xs:w-4" />
              Add Your First Team Member
            </Button>
          </Card>
        )}
      </div>
      
      {/* Add Member Dialog */}
      <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
        <DialogContent className="sm:max-w-[550px] max-w-[95vw] p-3 xs:p-4 md:p-6">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base xs:text-lg">Add Team Member</DialogTitle>
          </DialogHeader>
          <MemberForm 
            onComplete={handleAddMember} 
            onCancel={() => setIsAddMemberOpen(false)} 
          />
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
          <DialogContent className="sm:max-w-[550px] max-w-[95vw] p-3 xs:p-4 md:p-6">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-base xs:text-lg">Edit Team Member</DialogTitle>
            </DialogHeader>
            <MemberForm 
              initialValues={selectedMember}
              onComplete={handleUpdateMember} 
              onCancel={() => setIsEditMemberOpen(false)} 
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default TeamView;
