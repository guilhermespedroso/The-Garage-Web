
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
  const botaoSair = document.getElementById("botaoSair");

  const nomeCliente = document.getElementById("nomeCliente");
  const carregandoVisitas = document.getElementById("carregandoVisitas");
  const listaVisitas = document.getElementById("listaVisitas");
  const mensagemVisitas = document.getElementById("mensagemVisitas");

  let pararObservacao = null;

  function formatarData(data) {
    if (!data) {
      return "Data não informada";
    }

    const partes = data.split("-");

    if (partes.length !== 3) {
      return data;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  function criarCardVisita(agendamento) {
    const card = document.createElement("article");
    card.className = "visita-card";

    const veiculo = document.createElement("h3");
    veiculo.textContent =
      `${agendamento.veiculo?.marca || ""} ${agendamento.veiculo?.modelo || ""}`.trim();

    const ano = document.createElement("p");
    ano.textContent = agendamento.veiculo?.ano
      ? `Ano: ${agendamento.veiculo.ano}`
      : "";

    const data = document.createElement("p");
    data.textContent = `Data: ${formatarData(agendamento.data)}`;

    const horario = document.createElement("p");
    horario.textContent = `Horário: ${agendamento.horario || "Não informado"}`;

    const status = document.createElement("p");
    status.className = "visita-status";
    status.textContent = `Status: ${agendamento.status || "Pendente"}`;

    card.appendChild(veiculo);
    card.appendChild(ano);
    card.appendChild(data);
    card.appendChild(horario);
    card.appendChild(status);

    if (agendamento.observacao) {
      const observacao = document.createElement("p");
      observacao.textContent = `Observação: ${agendamento.observacao}`;

      card.appendChild(observacao);
    }

    return card;
  }

  function carregarVisitas(usuario) {
    const referencia = collection(db, "agendamentos");

    const consulta = query(
      referencia,
      where("clienteId", "==", usuario.uid)
    );

    pararObservacao = onSnapshot(
      consulta,
      (resultado) => {
        listaVisitas.innerHTML = "";

        carregandoVisitas.hidden = true;

        if (resultado.empty) {
          mensagemVisitas.hidden = false;
          return;
        }

        mensagemVisitas.hidden = true;

        const agendamentos = resultado.docs.map((documento) => ({
          id: documento.id,
          ...documento.data()
        }));

        agendamentos.sort((a, b) => {
          const dataA = `${a.data || ""} ${a.horario || ""}`;
          const dataB = `${b.data || ""} ${b.horario || ""}`;

          return dataA.localeCompare(dataB);
        });

        agendamentos.forEach((agendamento) => {
          const card = criarCardVisita(agendamento);
          listaVisitas.appendChild(card);
        });
      },
      (erro) => {
        console.error("Erro ao carregar visitas:", erro);

        carregandoVisitas.hidden = true;
        listaVisitas.textContent =
          "Não foi possível carregar seus agendamentos.";
      }
    );
  }

  onAuthStateChanged(auth, async (usuario) => {
    if (!usuario) {
      window.location.href = "login-cliente.html";
      return;
    }

    try {
      const referenciaCliente = doc(db, "clientes", usuario.uid);
      const resultadoCliente = await getDoc(referenciaCliente);

      if (!resultadoCliente.exists()) {
        await signOut(auth);
        window.location.href = "login-cliente.html";
        return;
      }

      const dadosCliente = resultadoCliente.data();

      nomeCliente.textContent = `Olá, ${dadosCliente.nomeCompleto}!`;

      carregarVisitas(usuario);

    } catch (erro) {
      console.error("Erro ao verificar cliente:", erro);

      carregandoVisitas.textContent =
        "Não foi possível verificar sua conta.";
    }
  });

  botaoSair.addEventListener("click", async () => {
    try {
      if (pararObservacao) {
        pararObservacao();
      }

      await signOut(auth);

      window.location.href = "login-cliente.html";

    } catch (erro) {
      console.error("Erro ao sair da conta:", erro);
    }
  });
});
