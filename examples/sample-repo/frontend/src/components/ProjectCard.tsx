import type { Project } from "../lib/api";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="project-card">
      <h3>{project.name}</h3>
      <p>{project.status}</p>
    </div>
  );
}
