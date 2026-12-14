
import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  doc,
  getDoc,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", async () => {
  const carregandoVeiculo = document.getElementById("carregandoVeiculo");
  const veiculoAgendamento = document.getElementById("veiculoAgendamento");
  const veiculoNaoEncontrado = document.getElementById("veiculoNaoEncontrado");

  const nomeVeiculoAgendamento = document.getElementById("nomeVeiculoAgendamento");
  const anoVeiculoAgendamento = document.getElementById("anoVeiculoAgendamento");

  const formAgendamento = document.getElementById("formAgendamento");
  const dataAgendamento = document.getElementById("dataAgendamento");
  const horarioAgendamento = document.getElementById("horarioAgendamento");
  const observacaoAgendamento = document.getElementById("observacaoAgendamento");

  const botaoConfirmarAgendamento = document.getElementById("botaoConfirmarAgendamento");
  const mensagemAgendamento = document.getElementById("mensagemAgendamento");

  const parametros = new URLSearchParams(window.location.search);
  const veiculoId = parametros.get("veiculoId");

  let dadosVeiculo = null;
  let usuarioAtual = null;

  function mostrarErroVeiculo() {
    carregandoVeiculo.hidden = true;
    veiculoAgendamento.hidden = true;
    formAgendamento.hidden = true;
    veiculoNaoEncontrado.hidden = false;
  }

  function obterDataAtual() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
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

      nomeVeiculoAgendamento.textContent =
        `${dadosVeiculo.marca} ${dadosVeiculo.modelo}`.trim();

      anoVeiculoAgendamento.textContent = dadosVeiculo.ano
        ? `Ano: ${dadosVeiculo.ano}`
        : "";

      carregandoVeiculo.hidden = true;
      veiculoAgendamento.hidden = false;

    } catch (erro) {
      console.error("Erro ao carregar veículo:", erro);
      mostrarErroVeiculo();
    }
  }

  const usuario = await new Promise((resolve) => {
    const cancelarObservacao = onAuthStateChanged(auth, (usuario) => {
      cancelarObservacao();
      resolve(usuario);
    });
  });

  if (!usuario) {
    carregandoVeiculo.hidden = true;
    mensagemAgendamento.textContent =
      "Faça login na sua conta de cliente para agendar uma visita.";

    const linkLogin = document.createElement("a");
    linkLogin.href = "login-cliente.html";
    linkLogin.textContent = " Fazer login";

    mensagemAgendamento.appendChild(linkLogin);
    return;
  }

  try {
    const referenciaCliente = doc(db, "clientes", usuario.uid);
    const resultadoCliente = await getDoc(referenciaCliente);

    if (!resultadoCliente.exists()) {
      mensagemAgendamento.textContent =
        "Não foi possível identificar seu cadastro de cliente. Entre na sua conta de cliente.";

      return;
    }

    usuarioAtual = usuario;

  } catch (erro) {
    console.error("Erro ao verificar cliente:", erro);

    mensagemAgendamento.textContent =
      "Não foi possível verificar sua conta. Tente novamente.";

    return;
  }

  await carregarVeiculo();

  if (!dadosVeiculo) {
    return;
  }

  dataAgendamento.min = obterDataAtual();

  formAgendamento.hidden = false;

  formAgendamento.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const dataEscolhida = dataAgendamento.value;
    const horarioEscolhido = horarioAgendamento.value;
    const observacao = observacaoAgendamento.value.trim();

    if (!dataEscolhida || !horarioEscolhido) {
      mensagemAgendamento.textContent =
        "Selecione a data e o horário da visita.";

      return;
    }

    if (dataEscolhida < obterDataAtual()) {
      mensagemAgendamento.textContent =
        "Escolha uma data igual ou posterior ao dia de hoje.";

      return;
    }

    const dadosAgendamento = {
      clienteId: usuarioAtual.uid,

      veiculoId: dadosVeiculo.id,

      veiculo: {
        marca: dadosVeiculo.marca,
        modelo: dadosVeiculo.modelo,
        ano: dadosVeiculo.ano,
        preco: dadosVeiculo.preco
      },

      data: dataEscolhida,
      horario: horarioEscolhido,
      observacao: observacao,

      status: "Pendente",
      criadoEm: serverTimestamp()
    };

    botaoConfirmarAgendamento.disabled = true;
    botaoConfirmarAgendamento.textContent = "Enviando...";
    mensagemAgendamento.textContent = "";

    try {
      await addDoc(
        collection(db, "agendamentos"),
        dadosAgendamento
      );

      formAgendamento.reset();
      dataAgendamento.min = obterDataAtual();

      mensagemAgendamento.textContent =
        "Agendamento solicitado com sucesso! Aguarde a confirmação da nossa equipe.";

      botaoConfirmarAgendamento.textContent =
        "Agendamento enviado";

    } catch (erro) {
      console.error("Erro ao criar agendamento:", erro);

      mensagemAgendamento.textContent =
        "Não foi possível realizar o agendamento. Tente novamente.";

      botaoConfirmarAgendamento.disabled = false;
      botaoConfirmarAgendamento.textContent =
        "Confirmar agendamento";
    }
  });
});
