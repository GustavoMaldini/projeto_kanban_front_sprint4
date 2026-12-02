import type { ArchivedProject, Project, ProjectMember } from "@/types/project";
import { getSessionUser } from "../session";
import type { ProjectsService } from "../projectsService";
import { delay } from "./delay";

// Projetos falsos salvos no localStorage.
const KEY = "ifp:mock:projects";

type MockProject = Project & { archivedAt: string | null };

function getProjects(): MockProject[] {
  return JSON.parse(localStorage.getItem(KEY) ?? "[]");
}

function saveProjects(projects: MockProject[]) {
  localStorage.setItem(KEY, JSON.stringify(projects));
}

export const mockProjectsService: ProjectsService = {
  async list() {
    await delay();
    const userId = getSessionUser()?.id;
    return getProjects().filter((p) => p.ownerId === userId && p.archivedAt === null);
  },

  async getById(id) {
    await delay();
    const project = getProjects().find((p) => p.id === id);
    if (!project) throw { status: 404, message: "Projeto não encontrado" };
    // No mock só existe o dono, então o papel é sempre OWNER.
    return { ...project, role: "OWNER" };
  },

  async listArchived(userId) {
    await delay();
    return getProjects()
      .filter((p) => p.ownerId === userId && p.archivedAt !== null)
      .map((p): ArchivedProject => ({ id: p.id, name: p.name, archivedAt: p.archivedAt ?? "" }));
  },

  async create(name) {
    await delay();
    const project: MockProject = {
      id: crypto.randomUUID(),
      name,
      ownerId: getSessionUser()?.id ?? "",
      createdAt: new Date().toISOString(),
      archivedAt: null,
    };
    saveProjects([...getProjects(), project]);
  },

  async rename(id, name) {
    await delay();
    saveProjects(getProjects().map((p) => (p.id === id ? { ...p, name } : p)));
  },

  async archive(id) {
    await delay();
    const now = new Date().toISOString();
    saveProjects(getProjects().map((p) => (p.id === id ? { ...p, archivedAt: now } : p)));
  },

  async restore(id) {
    await delay();
    saveProjects(getProjects().map((p) => (p.id === id ? { ...p, archivedAt: null } : p)));
  },

  async remove(id) {
    await delay();
    saveProjects(getProjects().filter((p) => p.id !== id));
  },

async listMember(): Promise<ProjectMember[]> {
  await delay();
  const user = getSessionUser();

  if (!user) return [];

  return [{
    userId: user.id,
    username: user.username,
    email: user.email,
    role: "OWNER",
    joinedAt: new Date().toISOString(),
  }];
},
};
