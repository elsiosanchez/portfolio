/* Landing — login behaviour */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();

  // If already logged in, go to app
  if (Auth.current()) {
    location.href = 'app.html';
    return;
  }

  const form = document.getElementById('login-form');
  const err  = document.getElementById('login-error');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const result = Auth.login(fd.get('usuario').trim(), fd.get('password'));

    if (!result.ok) {
      err.textContent = result.error;
      err.classList.remove('hidden');
      return;
    }
    err.classList.add('hidden');
    location.href = 'app.html';
  });

  document.querySelectorAll('.demo-account').forEach(btn => {
    btn.addEventListener('click', () => {
      form.usuario.value = btn.dataset.user;
      form.password.value = btn.dataset.pass;
      form.requestSubmit();
    });
  });
});
