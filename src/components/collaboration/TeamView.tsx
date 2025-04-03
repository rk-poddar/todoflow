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

const TeamView = () => {
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isViewMemberOpen, setIsViewMemberOpen] = useState(false);
  const [isEditMemberOpen, setIsEditMemberOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  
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
    setSelectedMember(member);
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
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{membersWithRealStats.length}</div>
            <p className="text-xs text-muted-foreground">
              {membersWithRealStats.length === 0 
                ? "No team members yet" 
                : "Active collaborators"}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Completion</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate}%</div>
            <TaskProgress status={getTeamStatus()} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {tasks.length === 0 
                ? "No tasks assigned yet" 
                : `${teamCompletedTasks} of ${teamTasks.length} tasks completed`}
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-medium">Team Members</h2>
          <Button size="sm" onClick={() => setIsAddMemberOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Member
          </Button>
        </div>
        
        {membersWithRealStats.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {membersWithRealStats.map((member) => (
              <Card key={member.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="bg-muted/30 p-6 flex flex-col items-center">
                    <Avatar className="h-16 w-16 mb-4">
                      <AvatarImage src={member.avatar} alt={member.name} />
                      <AvatarFallback>{member.initials}</AvatarFallback>
                    </Avatar>
                    <h3 className="font-medium text-center">{member.name}</h3>
                    <p className="text-sm text-muted-foreground text-center">{member.role}</p>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Tasks</span>
                      <span className="font-medium">{member.taskCount}</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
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
                      className="w-full mt-2"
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
          <Card className="p-6 flex flex-col items-center justify-center text-center h-60">
            <Users className="h-12 w-12 text-muted-foreground/60 mb-4" />
            <h3 className="text-lg font-medium mb-2">No Team Members Yet</h3>
            <p className="text-muted-foreground mb-4 max-w-md">
              Your team is empty. Add your first team member to start collaborating and assigning tasks.
            </p>
            <Button onClick={() => setIsAddMemberOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Team Member
            </Button>
          </Card>
        )}
      </div>
      
      {/* Add Member Dialog */}
      <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>Add Team Member</DialogTitle>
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
          <DialogContent className="sm:max-w-[550px]">
            <DialogHeader>
              <DialogTitle>Edit Team Member</DialogTitle>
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
