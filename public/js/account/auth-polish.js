// Hanya tampilan: tidak menyentuh logika autentikasi.
const css = document.createElement('style');
css.textContent = `form:has(#auth-submit){width:min(92vw,380px);max-height:92dvh;overflow:auto;padding:24px;border-radius:18px;background:linear-gradient(160deg,#17233f,#0d1424);color:#eef3ff;border:1px solid #35508a;box-shadow:0 20px 60px #0009;display:flex;flex-direction:column;gap:10px}
form:has(#auth-submit) input:not([type=checkbox]){width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #3b4d75;background:#0a1020;color:#fff;font-size:16px}
#auth-submit{padding:13px;border:0;border-radius:10px;background:#3d7bff;color:#fff;font-weight:700}
#auth-submit:disabled{opacity:.6}
.pw-eye{align-self:flex-end;width:auto!important;background:none;border:0;color:#9fc0ff;padding:4px;cursor:pointer}`;
document.head.appendChild(css);
new MutationObserver(() => {
  for (const input of document.querySelectorAll('form:has(#auth-submit) input[type=password]:not([data-eye])')) {
    input.dataset.eye = '1';
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pw-eye'; b.textContent = '👁 Tampilkan sandi';
    b.onclick = () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      b.textContent = show ? '🙈 Sembunyikan sandi' : '👁 Tampilkan sandi';
    };
    input.after(b);
  }
}).observe(document.body, { childList: true, subtree: true });
