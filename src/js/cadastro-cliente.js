
import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  const formCadastro = document.getElementById("formCadastroCliente");

  const nomeCompleto = document.getElementById("nomeCompleto");
  const email = document.getElementById("email");
  const telefone = document.getElementById("telefone");
  const cidade = document.getElementById("cidade");
  const estado = document.getElementById("estado");
  const senha = document.getElementById("senha");
  const confirmarSenha = document.getElementById("confirmarSenha");

  const mensagemCadastro = document.getElementById("mensagemCadastro");
  const botaoCadastrar = document.getElementById("botaoCadastrar");

  formCadastro.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const dadosCliente = {
      nomeCompleto: nomeCompleto.value.trim(),
      email: email.value.trim(),
      telefone: telefone.value.trim(),
      cidade: cidade.value.trim(),
      estado: estado.value.trim()
    };

    if (senha.value !== confirmarSenha.value) {
      mensagemCadastro.textContent = "As senhas não são iguais.";
      return;
    }

    botaoCadastrar.disabled = true;
    botaoCadastrar.textContent = "Criando conta...";
    mensagemCadastro.textContent = "";

    let usuarioCriado = null;

    try {
      const resultado = await createUserWithEmailAndPassword(
        auth,
        dadosCliente.email,
        senha.value
      );

      usuarioCriado = resultado.user;

      await setDoc(doc(db, "clientes", usuarioCriado.uid), {
        ...dadosCliente,
        criadoEm: serverTimestamp()
      });

      mensagemCadastro.style.color = "#228b22";
      mensagemCadastro.textContent = "Conta criada com sucesso!";

      formCadastro.reset();

      setTimeout(() => {
        window.location.href = "login-cliente.html";
      }, 1500);

    } catch (erro) {
      console.error("Erro ao cadastrar cliente:", erro);

      if (usuarioCriado) {
        mensagemCadastro.textContent =
          "A conta foi criada, mas não foi possível salvar seus dados. Entre em contato com a equipe.";
      } else if (erro.code === "auth/email-already-in-use") {
        mensagemCadastro.textContent =
          "Este e-mail já está cadastrado.";
      } else if (erro.code === "auth/invalid-email") {
        mensagemCadastro.textContent =
          "Informe um e-mail válido.";
      } else if (erro.code === "auth/weak-password") {
        mensagemCadastro.textContent =
          "A senha precisa ter pelo menos 6 caracteres.";
      } else {
        mensagemCadastro.textContent =
          "Não foi possível criar sua conta. Tente novamente.";
      }

      botaoCadastrar.disabled = false;
      botaoCadastrar.textContent = "Criar minha conta";
    }
  });
});
