(function () {
  const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
  const TOKEN_KEY = "authToken";
  const USER_KEY = "authUser";

  async function request(path, options) {
    const response = await fetch(`${API_BASE}${path}`, options);
    const text = await response.text();
    let data = null;

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!response.ok) {
      const error = new Error(data && data.message ? data.message : `Error de API (${response.status})`);
      error.status = response.status;
      throw error;
    }

    return data;
  }

  function jsonRequest(method, body, authenticated) {
    const headers = { "Content-Type": "application/json" };
    if (authenticated) {
      headers["auth-token"] = localStorage.getItem(TOKEN_KEY) || "";
    }

    return {
      method,
      headers,
      body: JSON.stringify(body)
    };
  }

  window.PortfolioAPI = {
    TOKEN_KEY,
    USER_KEY,
    register(user) {
      return request("/auth/register", jsonRequest("POST", user, false));
    },
    login(credentials) {
      return request("/auth/login", jsonRequest("POST", credentials, false));
    },
    getProjects() {
      return request("/projects", {
        headers: { "auth-token": localStorage.getItem(TOKEN_KEY) || "" }
      });
    },
    getProject(id) {
      return request(`/projects/${encodeURIComponent(id)}`, {
        headers: { "auth-token": localStorage.getItem(TOKEN_KEY) || "" }
      });
    },
    createProject(project) {
      return request("/projects", jsonRequest("POST", project, true));
    },
    updateProject(id, project) {
      return request(`/projects/${encodeURIComponent(id)}`, jsonRequest("PUT", project, true));
    },
    deleteProject(id) {
      return request(`/projects/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "auth-token": localStorage.getItem(TOKEN_KEY) || "" }
      });
    }
  };
})();
