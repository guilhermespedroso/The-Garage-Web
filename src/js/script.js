
import { db } from "./firebase.js";

import {
  collection,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  const listaVeiculos = document.getElementById("listaVeiculos");
  const buscarVeiculo = document.getElementById("buscarVeiculo");
  const filtroMarca = document.getElementById("filtroMarca");
  const ordenarVeiculos = document.getElementById("ordenarVeiculos");
  const catalogoVazio = document.getElementById("catalogoVazio");

  let veiculos = [];

  function formatarPreco(preco) {
    return Number(preco).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function atualizarMarcas() {
    const marcaSelecionada = filtroMarca.value;

    const marcas = [...new Set(
      veiculos.map((veiculo) => veiculo.marca)
    )].sort();

    filtroMarca.innerHTML = '<option value="">Todas as marcas</option>';

    marcas.forEach((marca) => {
      const opcao = document.createElement("option");

      opcao.value = marca;
      opcao.textContent = marca;

      filtroMarca.appendChild(opcao);
    });

    if (marcas.includes(marcaSelecionada)) {
      filtroMarca.value = marcaSelecionada;
    }
  }

  function criarCard(veiculo) {
    const card = document.createElement("article");
    card.classList.add("card-veiculo");

    const imagem = document.createElement("img");
    imagem.src = veiculo.imagem;
    imagem.alt = `${veiculo.marca} ${veiculo.modelo}`;
    imagem.loading = "lazy";

    imagem.onerror = () => {
      imagem.src = "https://placehold.co/600x400/1b1b1b/ffffff?text=The+Garage";
    };

    const conteudo = document.createElement("div");
    conteudo.classList.add("card-veiculo-conteudo");

    const ano = document.createElement("span");
    ano.classList.add("ano-veiculo");
    ano.textContent = veiculo.ano;

    const nome = document.createElement("h3");
    nome.textContent = `${veiculo.marca} ${veiculo.modelo}`;

    const preco = document.createElement("p");
    preco.classList.add("preco");
    preco.textContent = formatarPreco(veiculo.preco);

    const link = document.createElement("a");
    link.classList.add("btn-detalhes");
    link.href = `detalhes.html?id=${encodeURIComponent(veiculo.id)}`;
    link.textContent = "Ver detalhes";

    conteudo.append(ano, nome, preco, link);
    card.append(imagem, conteudo);

    return card;
  }

  function renderizarVeiculos() {
    const pesquisa = buscarVeiculo.value.trim().toLowerCase();
    const marcaSelecionada = filtroMarca.value;
    const ordenacao = ordenarVeiculos.value;

    let resultado = veiculos.filter((veiculo) => {
      const nomeCompleto =
        `${veiculo.marca} ${veiculo.modelo}`.toLowerCase();

      const correspondePesquisa = nomeCompleto.includes(pesquisa);

      const correspondeMarca =
        !marcaSelecionada || veiculo.marca === marcaSelecionada;

      return correspondePesquisa && correspondeMarca;
    });

    if (ordenacao === "menor-preco") {
      resultado.sort((a, b) => a.preco - b.preco);
    } else if (ordenacao === "maior-preco") {
      resultado.sort((a, b) => b.preco - a.preco);
    } else if (ordenacao === "mais-novo") {
      resultado.sort((a, b) => b.ano - a.ano);
    } else if (ordenacao === "mais-antigo") {
      resultado.sort((a, b) => a.ano - b.ano);
    }

    listaVeiculos.innerHTML = "";

    if (resultado.length === 0) {
      catalogoVazio.style.display = "block";

      const titulo = catalogoVazio.querySelector("h3");
      const mensagem = catalogoVazio.querySelector("p");

      if (veiculos.length === 0) {
        titulo.textContent = "Nenhum veículo disponível";
        mensagem.textContent =
          "Nossa coleção está sendo preparada. Em breve teremos novidades!";
      } else {
        titulo.textContent = "Nenhum veículo encontrado";
        mensagem.textContent =
          "Tente alterar os filtros ou buscar outro modelo.";
      }

      return;
    }

    catalogoVazio.style.display = "none";

    resultado.forEach((veiculo) => {
      listaVeiculos.appendChild(criarCard(veiculo));
    });
  }

  buscarVeiculo.addEventListener("input", renderizarVeiculos);
  filtroMarca.addEventListener("change", renderizarVeiculos);
  ordenarVeiculos.addEventListener("change", renderizarVeiculos);

  const consultaVeiculos = collection(db, "veiculos");

  onSnapshot(
    consultaVeiculos,
    (snapshot) => {
      veiculos = snapshot.docs
        .map((documento) => {
          const dados = documento.data();

          return {
            id: documento.id,
            marca: dados.marca || "",
            modelo: dados.modelo || "",
            ano: Number(dados.ano) || 0,
            preco: Number(dados.preco) || 0,
            imagem: dados.imagem || "",
            descricao: dados.descricao || "",
            ativo: dados.ativo !== false
          };
        })
        .filter((veiculo) => veiculo.ativo);

      atualizarMarcas();
      renderizarVeiculos();
    },
    (erro) => {
      console.error("Erro ao carregar os veículos:", erro);

      catalogoVazio.style.display = "block";
      catalogoVazio.querySelector("h3").textContent =
        "Não foi possível carregar os veículos";

      catalogoVazio.querySelector("p").textContent =
        "Tente novamente mais tarde.";
    }
  );
});
