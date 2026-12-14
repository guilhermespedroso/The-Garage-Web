
import { auth, db } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  const formLogin = document.getElementById("formLogin");
  const email = document.getElementById("email");
  const senha = document.getElementById("senha");
  const mensagemLogin = document.getElementById("mensagemLogin");

  const UID_ADMIN = "LIBg2lJ55MYhrTQAdiQNwRucWgtI1";

  let verificandoAcesso = false;

  async function verificarCliente(usuario) {
    if (verificandoAcesso) return;

    verificandoAcesso = true;

    try {
      if (usuario.uid === UID_ADMIN) {
        await signOut(auth);

        mensagemLogin.textContent =
          "Esta conta possui acesso administrativo, não de cliente.";

        verificandoAcesso = false;
        return;
      }

      const referencia = doc(db, "clientes", usuario.uid);
      const resultado = await getDoc(referencia);

      if (resultado.exists()) {
        window.location.replace("minhas-solicitacoes.html");
      } else {
        await signOut(auth);

        mensagemLogin.textContent =
          "Esta conta não possui cadastro de cliente.";
      }
    } catch (erro) {
      console.error("Erro ao verificar cliente:", erro);

      mensagemLogin.textContent =
        "Não foi possível verificar sua conta. Tente novamente.";

      await signOut(auth);
    }

    verificandoAcesso = false;
  }

  onAuthStateChanged(auth, (usuario) => {
    if (usuario) {
      verificarCliente(usuario);
    }
  });

  formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const emailInformado = email.value.trim();
    const senhaInformada = senha.value;

    if (!emailInformado || !senhaInformada) {
      mensagemLogin.textContent =
        "Preencha o e-mail e a senha.";

      return;
    }

    try {
      mensagemLogin.textContent = "Verificando acesso...";

      await signInWithEmailAndPassword(
        auth,
        emailInformado,
        senhaInformada
      );

    } catch (erro) {
      console.error("Erro ao realizar login:", erro);

      if (
        erro.code === "auth/invalid-credential" ||
        erro.code === "auth/wrong-password" ||
        erro.code === "auth/user-not-found"
      ) {
        mensagemLogin.textContent =
          "E-mail ou senha incorretos.";
      } else {
        mensagemLogin.textContent =
          "Não foi possível entrar. Tente novamente.";
      }
    }
  });
});
