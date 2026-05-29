export interface Project {
  id: string;
  name: string;
  status: string;
}

export const apiClient = {
  async getProjects(): Promise<Project[]> {
    const res = await fetch("/api/projects");
    return res.json();
  },
  async signIn(email: string, password: string) {
    return fetch("/api/auth/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },
};
