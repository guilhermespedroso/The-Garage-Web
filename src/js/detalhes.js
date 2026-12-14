
import { db } from "./firebase.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", async () => {
  const carregandoVeiculo = document.getElementById("carregandoVeiculo");
  const detalhesVeiculo = document.getElementById("detalhesVeiculo");
  const veiculoNaoEncontrado = document.getElementById("veiculoNaoEncontrado");

  const detalhesImagem = document.getElementById("detalhesImagem");
  const detalhesAno = document.getElementById("detalhesAno");
  const detalhesNome = document.getElementById("detalhesNome");
  const detalhesPreco = document.getElementById("detalhesPreco");
  const detalhesDescricao = document.getElementById("detalhesDescricao");
  const botaoInteresse = document.getElementById("botaoInteresse");
  const botaoAgendamento = document.getElementById("botaoAgendamento");

  const parametros = new URLSearchParams(window.location.search);
  const veiculoId = parametros.get("id");

  function mostrarErro() {
    carregandoVeiculo.hidden = true;
    detalhesVeiculo.hidden = true;
    veiculoNaoEncontrado.hidden = false;
  }

  function formatarPreco(preco) {
    return Number(preco || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  if (!veiculoId) {
    mostrarErro();
    return;
  }

  try {
    const referenciaVeiculo = doc(db, "veiculos", veiculoId);
    const resultado = await getDoc(referenciaVeiculo);

    if (!resultado.exists()) {
      mostrarErro();
      return;
    }

    const veiculo = resultado.data();

    if (veiculo.ativo === false) {
      mostrarErro();
      return;
    }

    detalhesImagem.src = veiculo.imagem || "";
    detalhesImagem.alt = `${veiculo.marca || ""} ${veiculo.modelo || ""}`;

    detalhesImagem.onerror = () => {
      detalhesImagem.src =
        "https://placehold.co/900x650/1b1b1b/ffffff?text=The+Garage";
    };

    detalhesAno.textContent = veiculo.ano || "";

    detalhesNome.textContent =
      `${veiculo.marca || ""} ${veiculo.modelo || ""}`.trim();

    detalhesPreco.textContent = formatarPreco(veiculo.preco);

    detalhesDescricao.textContent =
      veiculo.descricao ||
      "Entre em contato para saber mais sobre este veículo.";

    botaoInteresse.href = `interesse.html?veiculoId=${encodeURIComponent(veiculoId)}`;

    if (botaoAgendamento) {
      botaoAgendamento.href = `agendamento.html?veiculoId=${encodeURIComponent(veiculoId)}`;
    }

    carregandoVeiculo.hidden = true;
    detalhesVeiculo.hidden = false;

  } catch (erro) {
    console.error("Erro ao carregar os detalhes do veículo:", erro);
    mostrarErro();
  }
});
