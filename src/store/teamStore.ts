import { create } from 'zustand'

export interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  status: string
}

interface TeamStore {
  members: TeamMember[]
  addMember: (member: TeamMember) => void
  updateMember: (member: TeamMember) => void
  deleteMember: (id: string) => void
}

export const useTeamStore = create<TeamStore>((set) => ({
  members: [],
  addMember: (member) =>
    set((state) => ({
      members: [...state.members, member],
    })),
  updateMember: (member) =>
    set((state) => ({
      members: state.members.map((m) =>
        m.id === member.id ? member : m
      ),
    })),
  deleteMember: (id) =>
    set((state) => ({
      members: state.members.filter((m) => m.id !== id),
    })),
})) 