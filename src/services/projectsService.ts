import type { ArchivedProject, 
  Project, 
  ProjectDetails,
  ProjectMember,
 } from "@/types/project";
import { dataSource } from "./config";
import { httpProjectsService } from "./http/projects";
import { mockProjectsService } from "./mock/projects";


export type ProjectsService = {
  list(): Promise<Project[]>;
  getById(id: string): Promise<ProjectDetails>;
  listArchived(userId: string): Promise<ArchivedProject[]>;
  create(name: string): Promise<void>;
  rename(id: string, name: string): Promise<void>;
  archive(id: string): Promise<void>;
  restore(id: string): Promise<void>;
  remove(id: string): Promise<void>;
  listMember(projectId: string):Promise<ProjectMember[]>;
};

export const projectsService: ProjectsService =
  dataSource.projects === "http" ? httpProjectsService : mockProjectsService;
