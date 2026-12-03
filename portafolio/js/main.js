(() => {
  "use strict";

  const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
  const config = window.portfolioConfig;
  const projectGrid = document.querySelector("#projectGrid");
  const projectStatus = document.querySelector("#projectStatus");
  const projectCount = document.querySelector("#projectCount");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CART_COLORS = ["#d9473a", "#3a6ea5", "#4fbf6b", "#ffcf4a", "#b8579e", "#e8833a"];

  function setUpProfile() {
    const name = (config.name || "").trim() || "Tu nombre";
    const values = { name, role: (config.role || "").trim(), location: (config.location || "").trim() };
    document.querySelectorAll("[data-bind]").forEach((el) => {
      if (values[el.dataset.bind]) el.textContent = values[el.dataset.bind];
    });
    document.querySelector("#currentYear").textContent = String(new Date().getFullYear());
    document.title = `${name} | Portafolio`;

    const email = (config.email || "").trim();
    if (email) {
      const link = document.querySelector("#contactLink");
      link.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.hidden = false;
    }
    if (config.phone) {
      const digits = String(config.phone).replace(/\D/g, "");
      if (digits) {
        const link = document.querySelector("#phoneLink");
        link.href = `https://wa.me/52${digits}`;
        link.hidden = false;
      }
    }
    if (config.instagram) {
      const username = String(config.instagram).replace(/^@/, "").trim();
      if (username) {
        const link = document.querySelector("#instagramLink");
        link.href = `https://instagram.com/${encodeURIComponent(username)}`;
        link.hidden = false;
      }
    }
    [["#githubLink", config.github], ["#linkedinLink", config.linkedin]].forEach(([selector, value]) => {
      const href = safeHttpUrl(value);
      if (!href) return;
      const link = document.querySelector(selector);
      link.href = href;
      link.hidden = false;
    });
    if (email || config.phone || config.instagram || safeHttpUrl(config.github) || safeHttpUrl(config.linkedin)) {
      document.querySelector("#contactHint").hidden = true;
    }
  }

  function safeHttpUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function setUpAbout() {
    const text = (config.about || "").trim();
    const target = document.querySelector("#aboutText");
    if (!reducedMotion && "IntersectionObserver" in window && text) {
      let started = false;
      new IntersectionObserver((entries, observer) => {
        if (started || !entries[0].isIntersecting) return;
        started = true;
        observer.disconnect();
        let i = 0;
        const timer = setInterval(() => {
          target.textContent = text.slice(0, ++i);
          if (i >= text.length) clearInterval(timer);
        }, 22);
      }, { threshold: 0.6 }).observe(target);
    } else {
      target.textContent = text;
    }

    const list = document.querySelector("#skillList");
    (config.skills || []).forEach((skill) => {
      const level = Math.max(0, Math.min(5, Number(skill.level) || 0));
      const item = createElement("li");
      item.append(createElement("span", "", skill.name));
      const meter = createElement("span", "meter");
      meter.setAttribute("role", "img");
      meter.setAttribute("aria-label", `Nivel ${level} de 5`);
      for (let i = 0; i < 5; i++) meter.append(createElement("i", i < level ? "on" : ""));
      item.append(meter);
      list.append(item);
    });
  }

  function getTechnologies(project) {
    if (Array.isArray(project.technologies)) {
      return project.technologies.filter((t) => typeof t === "string" && t.trim());
    }
    if (typeof project.technologies === "string") {
      return project.technologies.split(",").map((t) => t.trim()).filter(Boolean);
    }
    return [];
  }

  function createProjectCard(project, index) {
    const article = createElement("article", "project-card");
    const imageWrap = createElement("div", "project-card__image-wrap");
    const imageUrl = Array.isArray(project.images)
      ? project.images.map(safeHttpUrl).find(Boolean)
      : safeHttpUrl(project.images);
    const addPlaceholder = () => {
      const holder = createElement("span", "project-card__placeholder");
      holder.append(window.Pixel.sprite("cartridge", { a: CART_COLORS[index % CART_COLORS.length] }));
      imageWrap.append(holder);
    };

    if (imageUrl) {
      const image = createElement("img", "project-card__image");
      image.src = imageUrl;
      image.alt = `Imagen del proyecto ${project.title}`;
      image.loading = "lazy";
      image.decoding = "async";
      image.addEventListener("error", () => { image.remove(); addPlaceholder(); }, { once: true });
      imageWrap.append(image);
    } else {
      addPlaceholder();
    }
    article.append(imageWrap);

    const body = createElement("div", "project-card__body");
    body.append(createElement("h3", "project-card__title", project.title));
    body.append(createElement("p", "project-card__description", project.description));

    const technologies = getTechnologies(project);
    if (technologies.length) {
      const tags = createElement("div", "project-card__tags");
      tags.setAttribute("aria-label", "Tecnologías utilizadas");
      technologies.forEach((t) => tags.append(createElement("span", "project-card__tag", t)));
      body.append(tags);
    }

    const links = createElement("div", "project-card__links");
    const repository = safeHttpUrl(project.repository);
    if (repository) {
      const link = createElement("a", "project-card__link", "▶ Ver proyecto");
      link.href = repository;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", `Ver el repositorio de ${project.title} en una nueva pestaña`);
      links.append(link);
    }

    const downloadPath = config.projectDownloads && config.projectDownloads[project.title];
    if (typeof downloadPath === "string" && downloadPath.trim()) {
      const link = createElement("a", "project-card__link", "▶ Descargar código fuente (.zip)");
      link.href = downloadPath;
      link.download = downloadPath.split("/").pop();
      link.setAttribute("aria-label", `Descargar el código fuente de ${project.title}`);
      links.append(link);
    }
    if (links.childElementCount) body.append(links);
    article.append(body);
    return article;
  }

  async function loadProjects() {
    const queryId = new URLSearchParams(window.location.search).get("itsonId");
    const itsonId = queryId === null ? config.itsonId : queryId;
    if (!/^\d{6}$/.test(itsonId)) {
      projectStatus.classList.add("project-status--error");
      projectStatus.textContent = "Se necesita un ID ITSON de 6 dígitos para mostrar tus proyectos. Configúralo en js/config.js o entra desde tu backoffice.";
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/publicProjects/${encodeURIComponent(itsonId)}`);
      let payload;
      try {
        payload = await response.json();
      } catch {
        if (!response.ok) throw new Error(`La API respondió con el estado ${response.status}.`);
        throw new Error("La respuesta de la API no es un JSON válido.");
      }
      if (!response.ok) {
        throw new Error(payload.message || payload.error || `La API respondió con el estado ${response.status}.`);
      }

      const projects = payload;
      if (!Array.isArray(projects)) throw new Error("La respuesta de la API no tiene el formato esperado.");

      projectGrid.querySelectorAll(".project-card--preview").forEach((preview) => preview.remove());
      projectStatus.textContent = "";
      projectStatus.className = "project-status";
      projectCount.textContent = `${projects.length} ${projects.length === 1 ? "proyecto" : "proyectos"}`;

      if (projects.length === 0) {
        projectStatus.textContent = "Aún no hay proyectos públicos para mostrar.";
        return;
      }
      projects.forEach((project, index) => {
        if (typeof project.title !== "string" || typeof project.description !== "string") {
          throw new Error("Uno de los proyectos recibidos no incluye título o descripción.");
        }
        projectGrid.append(createProjectCard(project, index));
      });
    } catch (error) {
      console.error("No se pudieron cargar los proyectos públicos:", error);
      projectStatus.classList.add("project-status--error");
      projectStatus.textContent = `No se pudieron cargar los proyectos. ${error.message}`;
    }
  }

  function setUpNavigation() {
    const menuToggle = document.querySelector("#menuToggle");
    const siteNav = document.querySelector("#siteNav");
    const setOpen = (open) => {
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      siteNav.classList.toggle("is-open", open);
    };
    menuToggle.addEventListener("click", () => setOpen(menuToggle.getAttribute("aria-expanded") !== "true"));
    siteNav.addEventListener("click", (event) => { if (event.target.closest("a")) setOpen(false); });

    // Cursor ▶ en la sección visible + barra de progreso del scroll
    const links = [...document.querySelectorAll("[data-nav]")];
    const zone = document.querySelector("#zoneName");
    const xp = document.querySelector("#xpFill");
    const update = () => {
      const marker = window.innerHeight * 0.35;
      let current = links[0];
      links.forEach((link) => {
        const section = document.getElementById(link.dataset.nav);
        if (section && section.getBoundingClientRect().top <= marker) current = link;
      });
      links.forEach((link) => link.classList.toggle("is-active", link === current));
      zone.textContent = current.textContent;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      xp.style.width = `${max > 0 ? Math.round((window.scrollY / max) * 100) : 0}%`;
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  setUpProfile();
  window.Pixel.scene(document.querySelector("#scene"));
  window.Pixel.hydrate();
  setUpAbout();
  setUpNavigation();
  loadProjects();
})();
