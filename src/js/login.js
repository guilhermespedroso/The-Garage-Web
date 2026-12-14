
import { auth } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {
  const formLogin = document.getElementById("formLogin");
  const email = document.getElementById("email");
  const senha = document.getElementById("senha");
  const mensagemLogin = document.getElementById("mensagemLogin");

  const UID_ADMIN = "LIBg2lJ55MYhrTQAdiQNwRucWgt1";

  function mostrarMensagem(mensagem) {
    mensagemLogin.textContent = mensagem;
  }

  onAuthStateChanged(auth, async (usuario) => {
    if (!usuario) return;

    if (usuario.uid === UID_ADMIN) {
      window.location.replace("painel.html");
      return;
    }

    await signOut(auth);
    mostrarMensagem("Esta conta não possui acesso administrativo.");
  });

  formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const emailInformado = email.value.trim();
    const senhaInformada = senha.value;

    if (!emailInformado || !senhaInformada) {
      mostrarMensagem("Preencha o e-mail e a senha.");
      return;
    }

    try {
      mostrarMensagem("Verificando acesso...");

      const resultado = await signInWithEmailAndPassword(
        auth,
        emailInformado,
        senhaInformada
      );

      if (resultado.user.uid !== UID_ADMIN) {
        await signOut(auth);
        mostrarMensagem("Esta conta não possui acesso administrativo.");
        return;
      }

      window.location.replace("painel.html");

    } catch (erro) {
      console.error("Erro ao realizar login:", erro);

      mostrarMensagem(
        "Não foi possível entrar. Verifique seu e-mail e sua senha."
      );
    }
  });
});
