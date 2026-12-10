
import { auth } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {
  const formLogin = document.getElementById("formLogin");
  const email = document.getElementById("email");
  const senha = document.getElementById("senha");
  const mensagemLogin = document.getElementById("mensagemLogin");

  function mostrarMensagem(mensagem) {
    mensagemLogin.textContent = mensagem;
  }

  onAuthStateChanged(auth, (usuario) => {
    if (usuario) {
      window.location.href = "painel.html";
    }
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

      await signInWithEmailAndPassword(
        auth,
        emailInformado,
        senhaInformada
      );

      window.location.href = "painel.html";
    } catch (erro) {
      console.error("Erro ao realizar login:", erro);

      mostrarMensagem(
        "Não foi possível entrar. Verifique seu e-mail e sua senha."
      );
    }
  });
});
