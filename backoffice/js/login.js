document.getElementById("loginForm").addEventListener("submit", async function (event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const message = document.getElementById("formMessage");
  message.textContent = "";
  button.disabled = true;

  try {
    const data = await PortfolioAPI.login({
      email: form.elements.email.value.trim(),
      password: form.elements.password.value
    });

    if (!data || !data.token) {
      throw new Error("La respuesta de inicio de sesión no incluyó un token.");
    }

    const user = data.user || data.userPublicData;
    if (!user || typeof user !== "object") {
      throw new Error("La respuesta de inicio de sesión no incluyó los datos del usuario.");
    }

    localStorage.setItem(PortfolioAPI.TOKEN_KEY, data.token);
    localStorage.setItem(PortfolioAPI.USER_KEY, JSON.stringify(user));
    window.location.href = "home.html";
  } catch (error) {
    message.textContent = error.message || "No fue posible iniciar sesión.";
    message.classList.add("is-error");
  } finally {
    button.disabled = false;
  }
});
