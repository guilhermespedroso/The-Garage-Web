
import { auth, db } from "./firebase.js";

import {
  doc,
  getDoc,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  const carregandoInteresse = document.getElementById("carregandoInteresse");
  const veiculoInteresse = document.getElementById("veiculoInteresse");
  const erroVeiculoInteresse = document.getElementById("erroVeiculoInteresse");

  const nomeVeiculoInteresse = document.getElementById("nomeVeiculoInteresse");
  const anoVeiculoInteresse = document.getElementById("anoVeiculoInteresse");

  const formInteresse = document.getElementById("formInteresse");
  const nomeCompleto = document.getElementById("nomeCompleto");
  const email = document.getElementById("email");
  const telefone = document.getElementById("telefone");
  const cidade = document.getElementById("cidade");
  const estado = document.getElementById("estado");
  const mensagem = document.getElementById("mensagem");

  const botaoEnviar = document.getElementById("botaoEnviarInteresse");
  const mensagemFormulario = document.getElementById("mensagemFormulario");

  const parametros = new URLSearchParams(window.location.search);
  const veiculoId = parametros.get("veiculoId");

  let dadosVeiculo = null;

  function mostrarErroVeiculo() {
    carregandoInteresse.hidden = true;
    veiculoInteresse.hidden = true;
    formInteresse.hidden = true;
    erroVeiculoInteresse.hidden = false;
  }

  async function carregarVeiculo() {
    if (!veiculoId) {
      mostrarErroVeiculo();
      return;
    }

    try {
      const referencia = doc(db, "veiculos", veiculoId);
      const resultado = await getDoc(referencia);

      if (!resultado.exists()) {
        mostrarErroVeiculo();
        return;
      }

      const veiculo = resultado.data();

      if (veiculo.ativo === false) {
        mostrarErroVeiculo();
        return;
      }

      dadosVeiculo = {
        id: resultado.id,
        marca: veiculo.marca || "",
        modelo: veiculo.modelo || "",
        ano: veiculo.ano || "",
        preco: Number(veiculo.preco || 0)
      };

      nomeVeiculoInteresse.textContent =
        `${dadosVeiculo.marca} ${dadosVeiculo.modelo}`.trim();

      anoVeiculoInteresse.textContent = dadosVeiculo.ano
        ? `Ano: ${dadosVeiculo.ano}`
        : "";

      carregandoInteresse.hidden = true;
      veiculoInteresse.hidden = false;
      formInteresse.hidden = false;

    } catch (erro) {
      console.error("Erro ao carregar veículo:", erro);
      mostrarErroVeiculo();
    }
  }

  formInteresse.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const usuario = auth.currentUser;

    if (!usuario) {
      mensagemFormulario.textContent =
        "Faça login na sua conta de cliente antes de enviar uma solicitação.";
      return;
    }

    if (!dadosVeiculo) {
      mensagemFormulario.textContent =
        "Não foi possível identificar o veículo selecionado.";
      return;
    }

    const dadosSolicitacao = {
      nomeCompleto: nomeCompleto.value.trim(),
      email: email.value.trim(),
      telefone: telefone.value.trim(),
      cidade: cidade.value.trim(),
      estado: estado.value,
      mensagem: mensagem.value.trim(),

      clienteId: usuario.uid,

      veiculoId: dadosVeiculo.id,

      veiculo: {
        marca: dadosVeiculo.marca,
        modelo: dadosVeiculo.modelo,
        ano: dadosVeiculo.ano,
        preco: dadosVeiculo.preco
      },

      status: "Pendente",
      criadoEm: serverTimestamp()
    };

    if (
      !dadosSolicitacao.nomeCompleto ||
      !dadosSolicitacao.email ||
      !dadosSolicitacao.telefone ||
      !dadosSolicitacao.cidade ||
      !dadosSolicitacao.estado
    ) {
      mensagemFormulario.textContent =
        "Preencha todos os campos obrigatórios.";
      return;
    }

    botaoEnviar.disabled = true;
    botaoEnviar.textContent = "Enviando...";
    mensagemFormulario.textContent = "";

    try {
      await addDoc(
        collection(db, "solicitacoes_interesse"),
        dadosSolicitacao
      );

      formInteresse.reset();

      mensagemFormulario.textContent =
        "Sua solicitação foi enviada com sucesso! Em breve nossa equipe entrará em contato.";

      botaoEnviar.textContent = "Solicitação enviada";

    } catch (erro) {
      console.error("Erro ao enviar solicitação:", erro);

      mensagemFormulario.textContent =
        "Não foi possível enviar sua solicitação. Tente novamente.";

      botaoEnviar.disabled = false;
      botaoEnviar.textContent = "Enviar solicitação";
    }
  });

  carregarVeiculo();
});
