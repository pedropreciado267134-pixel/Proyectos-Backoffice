(function () {
  const topbar = document.getElementById("topbar");
  const dashboard = document.getElementById("dashboard");
  const accessError = document.getElementById("accessError");
  const accessErrorMessage = document.getElementById("accessErrorMessage");
  const projectsList = document.getElementById("projectsList");
  const dashboardMessage = document.getElementById("dashboardMessage");
  const portfolioLink = document.getElementById("portfolioLink");
  const projectFormPanel = document.getElementById("projectFormPanel");
  const projectForm = document.getElementById("projectForm");
  const saveButton = document.getElementById("saveProjectButton");
  const showFormButton = document.getElementById("showFormButton");
  const cancelFormButton = document.getElementById("cancelFormButton");
  const formTitle = document.getElementById("projectFormTitle");
  const fields = {
    title: document.getElementById("projectTitle"),
    description: document.getElementById("projectDescription"),
    technologies: document.getElementById("projectTechnologies"),
    repository: document.getElementById("projectRepository"),
    images: document.getElementById("projectImages")
  };

  let projects = [];
  let editingId = null;
  let currentUser = null;

  function showMessage(text, isError) {
    dashboardMessage.textContent = text;
    dashboardMessage.classList.toggle("is-error", Boolean(isError));
  }

  function clearSession() {
    localStorage.removeItem(PortfolioAPI.TOKEN_KEY);
    localStorage.removeItem(PortfolioAPI.USER_KEY);
    window.location.replace("login.html");
  }

  function projectId(project) {
    return project._id || project.id;
  }

  function normalizeList(value) {
    if (Array.isArray(value)) return value;
    if (value && Array.isArray(value.projects)) return value.projects;
    if (value && Array.isArray(value.data)) return value.data;
    throw new Error("La respuesta de proyectos tiene un formato inesperado.");
  }

  function makeProjectCard(project) {
    const article = document.createElement("article");
    article.className = "project-card";

    const title = document.createElement("h2");
    title.textContent = project.title || "Proyecto sin título";
    article.appendChild(title);

    const description = document.createElement("p");
    description.className = "project-card__description";
    description.textContent = project.description || "";
    article.appendChild(description);

    if (Array.isArray(project.images)) {
      project.images.forEach(function (imageUrl) {
        if (!/^https?:\/\//i.test(imageUrl)) return;
        const image = document.createElement("img");
        image.className = "project-card__image";
        image.src = imageUrl;
        image.alt = `Imagen de ${project.title || "proyecto"}`;
        image.loading = "lazy";
        article.appendChild(image);
      });
    }

    if (Array.isArray(project.technologies) && project.technologies.length) {
      const technologies = document.createElement("ul");
      technologies.className = "tag-list";
      project.technologies.forEach(function (technology) {
        const tag = document.createElement("li");
        tag.textContent = technology;
        technologies.appendChild(tag);
      });
      article.appendChild(technologies);
    }

    if (project.repository && /^https?:\/\//i.test(project.repository)) {
      const repository = document.createElement("a");
      repository.href = project.repository;
      repository.target = "_blank";
      repository.rel = "noopener noreferrer";
      repository.textContent = "Ver repositorio";
      article.appendChild(repository);
    }

    const actions = document.createElement("div");
    actions.className = "project-card__actions";
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn btn--secondary btn--compact";
    editButton.textContent = "Actualizar";
    editButton.addEventListener("click", async function () {
      editButton.disabled = true;
      try {
        await beginEdit(project);
      } finally {
        editButton.disabled = false;
      }
    });
    actions.appendChild(editButton);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn--danger btn--compact";
    deleteButton.textContent = "Eliminar";
    deleteButton.addEventListener("click", function () {
      removeProject(project);
    });
    actions.appendChild(deleteButton);
    article.appendChild(actions);

    return article;
  }

  function renderProjects() {
    projectsList.replaceChildren();
    if (!projects.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Aún no tienes proyectos. Agrega el primero para comenzar.";
      projectsList.appendChild(empty);
      return;
    }

    projects.forEach(function (project) {
      projectsList.appendChild(makeProjectCard(project));
    });
  }

  function parseList(value) {
    return value.split(",").map(function (item) {
      return item.trim();
    }).filter(Boolean);
  }

  function readForm() {
    const project = {
      title: fields.title.value.trim(),
      description: fields.description.value.trim(),
      technologies: parseList(fields.technologies.value),
      images: parseList(fields.images.value)
    };
    const repository = fields.repository.value.trim();
    if (repository) project.repository = repository;
    return project;
  }

  function openForm(project) {
    projectForm.reset();
    editingId = project ? projectId(project) : null;
    formTitle.textContent = project ? "Actualizar proyecto" : "Nuevo proyecto";
    saveButton.textContent = project ? "Guardar cambios" : "Guardar proyecto";

    if (project) {
      fields.title.value = project.title || "";
      fields.description.value = project.description || "";
      fields.technologies.value = Array.isArray(project.technologies) ? project.technologies.join(", ") : "";
      fields.repository.value = project.repository || "";
      fields.images.value = Array.isArray(project.images) ? project.images.join(", ") : "";
    }

    projectFormPanel.hidden = false;
    projectFormPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    fields.title.focus();
  }

  function closeForm() {
    projectFormPanel.hidden = true;
    projectForm.reset();
    editingId = null;
  }

  async function beginEdit(project) {
    const id = projectId(project);
    if (!id) {
      showMessage("No se pudo identificar el proyecto para actualizarlo.", true);
      return;
    }

    showMessage("");
    try {
      const result = await PortfolioAPI.getProject(id);
      const details = result && (result.project || result.data) || result;
      if (!details || typeof details !== "object") {
        throw new Error("La respuesta del proyecto tiene un formato inesperado.");
      }
      openForm(details);
    } catch (error) {
      handleProjectError(error);
    }
  }

  async function loadProjects() {
    const result = await PortfolioAPI.getProjects();
    projects = normalizeList(result);
    renderProjects();
  }

  async function removeProject(project) {
    const id = projectId(project);
    if (!id) {
      showMessage("No se pudo identificar el proyecto para eliminarlo.", true);
      return;
    }
    if (!window.confirm(`¿Eliminar "${project.title || "este proyecto"}"?`)) return;

    try {
      await PortfolioAPI.deleteProject(id);
      projects = projects.filter(function (item) {
        return projectId(item) !== id;
      });
      renderProjects();
      showMessage("Proyecto eliminado.");
    } catch (error) {
      handleProjectError(error);
    }
  }

  function handleProjectError(error) {
    if (error.status === 401 || error.status === 403) {
      clearSession();
      return;
    }
    showMessage(error.message || "Ocurrió un error al procesar el proyecto.", true);
  }

  showFormButton.addEventListener("click", function () {
    showMessage("");
    openForm(null);
  });
  cancelFormButton.addEventListener("click", closeForm);
  document.getElementById("logoutButton").addEventListener("click", clearSession);

  projectForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    saveButton.disabled = true;
    showMessage("");

    try {
      const wasEditing = Boolean(editingId);
      const project = readForm();

      if (editingId) {
        await PortfolioAPI.updateProject(editingId, project);
      } else {
        await PortfolioAPI.createProject(project);
      }
      await loadProjects();
      closeForm();
      showMessage(wasEditing ? "Proyecto actualizado." : "Proyecto creado.");
    } catch (error) {
      handleProjectError(error);
    } finally {
      saveButton.disabled = false;
    }
  });

  async function initialize() {
    if (!localStorage.getItem(PortfolioAPI.TOKEN_KEY)) {
      window.location.replace("login.html");
      return;
    }

    try {
      const storedUser = localStorage.getItem(PortfolioAPI.USER_KEY);
      try {
        currentUser = storedUser ? JSON.parse(storedUser) : null;
      } catch {
        currentUser = null;
      }
      if (currentUser && /^\d{6}$/.test(currentUser.itsonId || "")) {
        const portfolioUrl = new URL("../portafolio/index.html", window.location.href);
        portfolioUrl.searchParams.set("itsonId", currentUser.itsonId);
        portfolioLink.href = portfolioUrl.href;
        portfolioLink.hidden = false;
      }
      await loadProjects();
      topbar.hidden = false;
      dashboard.hidden = false;
      document.getElementById("userGreeting").textContent = currentUser && currentUser.name
        ? `Hola, ${currentUser.name}`
        : "";
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        clearSession();
        return;
      }
      accessErrorMessage.textContent = error.message || "No fue posible validar tu sesión.";
      accessError.hidden = false;
    }
  }

  initialize();
})();
