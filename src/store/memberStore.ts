import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface TeamMember {
  id: string;
  email: string;
  name: string;
  status: 'active' | 'inactive';
  lastActive: string;
  createdAt: string;
  role?: string;
  avatar?: string;
  initials?: string;
}

interface MemberStore {
  members: TeamMember[];
  addMember: (member: Omit<TeamMember, 'id' | 'createdAt' | 'status' | 'lastActive'>) => void;
  updateMember: (id: string, updates: Partial<TeamMember>) => void;
  deleteMember: (id: string) => void;
  getMemberByEmail: (email: string) => TeamMember | undefined;
  setMembers: (members: TeamMember[]) => void;
}

export const useMemberStore = create<MemberStore>()(
  persist(
    (set, get) => ({
      members: [],
      addMember: (member) => {
        const newMember: TeamMember = {
          id: crypto.randomUUID(),
          email: member.email,
          name: member.name,
          status: 'active',
          lastActive: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          role: member.role,
          avatar: member.avatar,
          initials: member.initials,
        };
        set((state) => ({
          members: [...state.members, newMember],
        }));
      },
      updateMember: (id, updates) => {
        set((state) => ({
          members: state.members.map((member) =>
            member.id === id
              ? {
                  ...member,
                  ...updates,
                  lastActive: new Date().toISOString(),
                }
              : member
          ),
        }));
      },
      deleteMember: (id) => {
        set((state) => ({
          members: state.members.filter((member) => member.id !== id),
        }));
      },
      getMemberByEmail: (email) => {
        return get().members.find((member) => member.email === email);
      },
      setMembers: (members) => {
        set({ members });
      },
    }),
    {
      name: 'member-store',
    }
  )
); 