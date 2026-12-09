// Authentication UI only for now.
// No real authentication/backend is connected yet.
document.addEventListener("DOMContentLoaded", () => {
  const login = document.getElementById("loginForm");
  const register = document.getElementById("registerForm");

  if (login) {
    login.addEventListener("submit", (e) => {
      e.preventDefault();
      window.location.href = "predict.html";
    });
  }

  if (register) {
    register.addEventListener("submit", (e) => {
      e.preventDefault();
      window.location.href = "predict.html";
    });
  }
});
