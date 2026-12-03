document.getElementById("registerForm").addEventListener("submit", async function (event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const message = document.getElementById("formMessage");
  message.textContent = "";
  message.classList.remove("is-error", "is-success");
  button.disabled = true;

  try {
    await PortfolioAPI.register({
      name: form.elements.name.value.trim(),
      itsonId: form.elements.itsonId.value.trim(),
      email: form.elements.email.value.trim(),
      password: form.elements.password.value
    });
    message.textContent = "Cuenta creada. Ya puedes iniciar sesión.";
    message.classList.add("is-success");
    form.reset();
  } catch (error) {
    message.textContent = error.message || "No fue posible crear la cuenta.";
    message.classList.add("is-error");
  } finally {
    button.disabled = false;
  }
});
