
import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  const nomeCliente = document.getElementById("nomeCliente");
  const carregandoSolicitacoes = document.getElementById("carregandoSolicitacoes");
  const listaSolicitacoes = document.getElementById("listaSolicitacoes");
  const mensagemSolicitacoes = document.getElementById("mensagemSolicitacoes");
  const botaoSair = document.getElementById("botaoSair");

  let pararSolicitacoes = null;

  function formatarData(data) {
    if (!data || typeof data.toDate !== "function") {
      return "Não informada";
    }

    return data.toDate().toLocaleDateString("pt-BR");
  }

  function formatarPreco(preco) {
    return Number(preco || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function criarCard(solicitacao) {
    const card = document.createElement("article");
    card.classList.add("card-solicitacao");

    const titulo = document.createElement("h3");
    titulo.textContent =
      `${solicitacao.veiculo?.marca || ""} ${solicitacao.veiculo?.modelo || ""}`.trim() ||
      "Veículo não identificado";

    const ano = document.createElement("p");
    ano.textContent = `Ano: ${solicitacao.veiculo?.ano || "Não informado"}`;

    const preco = document.createElement("p");
    preco.textContent =
      `Valor: ${formatarPreco(solicitacao.veiculo?.preco)}`;

    const data = document.createElement("p");
    data.textContent =
      `Solicitação realizada em: ${formatarData(solicitacao.criadoEm)}`;

    const status = document.createElement("span");
    const statusAtual = solicitacao.status || "Pendente";

    status.classList.add("status-solicitacao");

    if (statusAtual === "Pendente") {
      status.classList.add("status-pendente");
    } else if (statusAtual === "Em atendimento") {
      status.classList.add("status-em-atendimento");
    } else if (statusAtual === "Concluída") {
      status.classList.add("status-concluida");
    } else if (statusAtual === "Cancelada") {
      status.classList.add("status-cancelada");
    }

    status.textContent = `Status: ${statusAtual}`;

    card.append(titulo, ano, preco, data, status);

    return card;
  }

  function carregarSolicitacoes(usuario) {
    if (pararSolicitacoes) {
      pararSolicitacoes();
    }

    const consulta = query(
      collection(db, "solicitacoes_interesse"),
      where("clienteId", "==", usuario.uid)
    );

    pararSolicitacoes = onSnapshot(consulta, (snapshot) => {
      listaSolicitacoes.innerHTML = "";

      carregandoSolicitacoes.hidden = true;

      if (snapshot.empty) {
        mensagemSolicitacoes.hidden = false;
        return;
      }

      mensagemSolicitacoes.hidden = true;

      const solicitacoes = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data()
      }));

      solicitacoes.sort((a, b) => {
        const dataA = a.criadoEm?.toMillis() || 0;
        const dataB = b.criadoEm?.toMillis() || 0;

        return dataB - dataA;
      });

      solicitacoes.forEach((solicitacao) => {
        listaSolicitacoes.appendChild(criarCard(solicitacao));
      });

    }, (erro) => {
      console.error("Erro ao carregar solicitações:", erro);

      carregandoSolicitacoes.hidden = true;
      listaSolicitacoes.textContent =
        "Não foi possível carregar suas solicitações.";
    });
  }

  onAuthStateChanged(auth, async (usuario) => {
    if (!usuario) {
      window.location.replace("login-cliente.html");
      return;
    }

    try {
      const referencia = doc(db, "clientes", usuario.uid);
      const resultado = await getDoc(referencia);

      if (!resultado.exists()) {
        await signOut(auth);
        window.location.replace("login-cliente.html");
        return;
      }

      nomeCliente.textContent =
        `Olá, ${resultado.data().nomeCompleto}!`;

      carregarSolicitacoes(usuario);

    } catch (erro) {
      console.error("Erro ao verificar cliente:", erro);

      carregandoSolicitacoes.hidden = true;
      listaSolicitacoes.textContent =
        "Não foi possível verificar sua conta.";
    }
  });

  botaoSair.addEventListener("click", async () => {
    botaoSair.disabled = true;

    try {
      if (pararSolicitacoes) {
        pararSolicitacoes();
      }

      await signOut(auth);
      window.location.replace("login-cliente.html");

    } catch (erro) {
      console.error("Erro ao sair da conta:", erro);

      botaoSair.disabled = false;
      mensagemSolicitacoes.hidden = false;
      mensagemSolicitacoes.textContent =
        "Não foi possível encerrar sua sessão.";
    }
  });
});
