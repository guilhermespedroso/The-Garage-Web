
import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  collection,
  addDoc,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

document.documentElement.style.visibility = "hidden";

document.addEventListener("DOMContentLoaded", () => {
  // Elementos do painel
  const formVeiculo = document.getElementById("formVeiculo");
  const veiculoId = document.getElementById("veiculoId");
  const marca = document.getElementById("marca");
  const modelo = document.getElementById("modelo");
  const ano = document.getElementById("ano");
  const preco = document.getElementById("preco");
  const imagem = document.getElementById("imagem");
  const descricao = document.getElementById("descricao");

  const botaoSalvar = document.getElementById("botaoSalvar");
  const botaoCancelar = document.getElementById("botaoCancelar");
  const botaoSair = document.getElementById("botaoSair");

  const mensagemPainel = document.getElementById("mensagemPainel");
  const listaVeiculos = document.getElementById("listaVeiculosAdmin");
  const listaSolicitacoes = document.getElementById("listaSolicitacoes");
  const mensagemSolicitacoes = document.getElementById("mensagemSolicitacoes");

  let pararVeiculos = null;
  let pararSolicitacoes = null;

  // Funções auxiliares
  function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);

    if (classe) elemento.classList.add(classe);
    if (texto !== undefined) elemento.textContent = texto;

    return elemento;
  }

  function formatarPreco(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function limparFormulario() {
    formVeiculo.reset();
    veiculoId.value = "";
    botaoSalvar.textContent = "Cadastrar veículo";
    botaoCancelar.hidden = true;
  }

  // Cria os cards dos veículos
  function criarCardVeiculo(veiculo) {
    const card = criarElemento("article", "veiculo-admin");
    const foto = criarElemento("img");

    foto.src = veiculo.imagem || "";
    foto.alt = `${veiculo.marca || ""} ${veiculo.modelo || ""}`;
    foto.loading = "lazy";

    foto.addEventListener("error", () => {
      foto.src = "https://placehold.co/600x400/1b1b1b/ffffff?text=The+Garage";
      foto.alt = "Imagem não disponível";
    });

    card.append(
      foto,
      criarElemento("h3", "", `${veiculo.marca || ""} ${veiculo.modelo || ""}`),
      criarElemento("p", "", `Ano: ${veiculo.ano || "Não informado"}`),
      criarElemento("p", "", formatarPreco(veiculo.preco))
    );

    const botoes = criarElemento("div", "veiculo-admin-botoes");

    const editar = criarElemento("button", "btn-editar", "Editar");
    editar.type = "button";

    editar.addEventListener("click", () => {
      veiculoId.value = veiculo.id;
      marca.value = veiculo.marca || "";
      modelo.value = veiculo.modelo || "";
      ano.value = veiculo.ano || "";
      preco.value = veiculo.preco || "";
      imagem.value = veiculo.imagem || "";
      descricao.value = veiculo.descricao || "";

      botaoSalvar.textContent = "Salvar alterações";
      botaoCancelar.hidden = false;
      mensagemPainel.textContent = "Editando veículo selecionado.";

      formVeiculo.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    const excluir = criarElemento("button", "btn-excluir", "Excluir");
    excluir.type = "button";

    excluir.addEventListener("click", async () => {
      if (!confirm(`Deseja realmente excluir ${veiculo.marca} ${veiculo.modelo}?`)) {
        return;
      }

      try {
        await deleteDoc(doc(db, "veiculos", veiculo.id));
        mensagemPainel.textContent = "Veículo excluído com sucesso.";

        if (veiculoId.value === veiculo.id) limparFormulario();
      } catch (erro) {
        console.error("Erro ao excluir veículo:", erro);
        mensagemPainel.textContent = "Não foi possível excluir o veículo.";
      }
    });

    botoes.append(editar, excluir);
    card.appendChild(botoes);

    return card;
  }

  // Busca os veículos cadastrados
  function carregarVeiculos() {
    pararVeiculos = onSnapshot(collection(db, "veiculos"), (snapshot) => {
      listaVeiculos.innerHTML = "";

      if (snapshot.empty) {
        listaVeiculos.appendChild(
          criarElemento("p", "", "Nenhum veículo cadastrado até o momento.")
        );
        return;
      }

      snapshot.forEach((documento) => {
        const veiculo = { id: documento.id, ...documento.data() };
        listaVeiculos.appendChild(criarCardVeiculo(veiculo));
      });
    }, (erro) => {
      console.error("Erro ao carregar veículos:", erro);
      mensagemPainel.textContent = "Não foi possível carregar a lista de veículos.";
    });
  }

  // Cria os cards das solicitações
  function criarCardSolicitacao(solicitacao) {
    const card = criarElemento("article", "solicitacao-card");
    const cabecalho = criarElemento("div", "solicitacao-cabecalho");
    const dados = criarElemento("div", "solicitacao-dados");
    const acoes = criarElemento("div", "solicitacao-acoes");
    const veiculo = solicitacao.veiculo || {};

    cabecalho.append(
      criarElemento("h3", "", solicitacao.nomeCompleto || "Cliente sem nome"),
      criarElemento("span", "solicitacao-status", solicitacao.status || "Pendente")
    );

    const informacoes = [
      `E-mail: ${solicitacao.email || "Não informado"}`,
      `Telefone: ${solicitacao.telefone || "Não informado"}`,
      `Localização: ${solicitacao.cidade || "Não informada"} - ${solicitacao.estado || ""}`,
      `Veículo: ${veiculo.marca || ""} ${veiculo.modelo || ""} ${veiculo.ano ? `(${veiculo.ano})` : ""}`,
      `Preço anunciado: ${formatarPreco(veiculo.preco)}`,
      `Mensagem: ${solicitacao.mensagem || "Nenhuma mensagem enviada."}`
    ];

    informacoes.forEach((texto, indice) => {
      const classe = indice === 5 ? "solicitacao-mensagem" : "";
      dados.appendChild(criarElemento("p", classe, texto));
    });

    const seletor = criarElemento("select", "seletor-status");
    seletor.setAttribute("aria-label", "Status da solicitação");

    ["Pendente", "Em atendimento", "Concluída"].forEach((opcao) => {
      const item = criarElemento("option", "", opcao);
      item.value = opcao;
      seletor.appendChild(item);
    });

    seletor.value = ["Pendente", "Em atendimento", "Concluída"].includes(solicitacao.status)
      ? solicitacao.status
      : "Pendente";

    const atualizar = criarElemento("button", "btn-atualizar", "Atualizar status");
    atualizar.type = "button";

    atualizar.addEventListener("click", async () => {
      atualizar.disabled = true;

      try {
        await updateDoc(doc(db, "solicitacoes_interesse", solicitacao.id), {
          status: seletor.value,
          atualizadoEm: serverTimestamp()
        });

        mensagemSolicitacoes.textContent = "Status atualizado com sucesso.";
      } catch (erro) {
        console.error("Erro ao atualizar solicitação:", erro);
        mensagemSolicitacoes.textContent = "Não foi possível atualizar o status.";
      }

      atualizar.disabled = false;
    });

    const excluir = criarElemento("button", "btn-excluir", "Excluir");
    excluir.type = "button";

    excluir.addEventListener("click", async () => {
      if (!confirm(`Deseja excluir a solicitação de ${solicitacao.nomeCompleto || "este cliente"}?`)) {
        return;
      }

      excluir.disabled = true;

      try {
        await deleteDoc(doc(db, "solicitacoes_interesse", solicitacao.id));
        mensagemSolicitacoes.textContent = "Solicitação excluída com sucesso.";
      } catch (erro) {
        console.error("Erro ao excluir solicitação:", erro);
        mensagemSolicitacoes.textContent = "Não foi possível excluir a solicitação.";
        excluir.disabled = false;
      }
    });

    acoes.append(seletor, atualizar, excluir);
    card.append(cabecalho, dados, acoes);

    return card;
  }

  // Busca as solicitações recebidas
  function carregarSolicitacoes() {
    pararSolicitacoes = onSnapshot(collection(db, "solicitacoes_interesse"), (snapshot) => {
      listaSolicitacoes.innerHTML = "";

      if (snapshot.empty) {
        listaSolicitacoes.appendChild(
          criarElemento("p", "painel-vazio", "Nenhuma solicitação recebida até o momento.")
        );
        return;
      }

      const solicitacoes = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data()
      }));

      solicitacoes.sort((a, b) => {
        return (b.criadoEm?.toMillis() || 0) - (a.criadoEm?.toMillis() || 0);
      });

      solicitacoes.forEach((solicitacao) => {
        listaSolicitacoes.appendChild(criarCardSolicitacao(solicitacao));
      });
    }, (erro) => {
      console.error("Erro ao carregar solicitações:", erro);
      mensagemSolicitacoes.textContent =
        "Não foi possível carregar as solicitações. Verifique as regras do Firestore.";
    });
  }

  // Cadastra ou edita um veículo
  formVeiculo.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const dados = {
      marca: marca.value.trim(),
      modelo: modelo.value.trim(),
      ano: Number(ano.value),
      preco: Number(preco.value),
      imagem: imagem.value.trim(),
      descricao: descricao.value.trim()
    };

    if (
      !dados.marca || !dados.modelo || !dados.imagem ||
      !Number.isInteger(dados.ano) || dados.ano < 1886 ||
      !Number.isFinite(dados.preco) || dados.preco <= 0
    ) {
      mensagemPainel.textContent = "Confira os dados preenchidos antes de continuar.";
      return;
    }

    try {
      const url = new URL(dados.imagem);

      if (!["http:", "https:"].includes(url.protocol)) {
        mensagemPainel.textContent = "Informe um endereço de imagem válido.";
        return;
      }
    } catch (erro) {
      mensagemPainel.textContent = "Informe um endereço de imagem válido.";
      return;
    }

    botaoSalvar.disabled = true;

    try {
      if (veiculoId.value) {
        await updateDoc(doc(db, "veiculos", veiculoId.value), dados);
        mensagemPainel.textContent = "Veículo atualizado com sucesso.";
      } else {
        await addDoc(collection(db, "veiculos"), {
          ...dados,
          ativo: true,
          criadoEm: serverTimestamp(),
          atualizadoEm: serverTimestamp()
        });

        mensagemPainel.textContent = "Veículo cadastrado com sucesso.";
      }

      limparFormulario();
    } catch (erro) {
      console.error("Erro ao salvar veículo:", erro);
      mensagemPainel.textContent = "Não foi possível salvar o veículo.";
    }

    botaoSalvar.disabled = false;
  });

  // Botões do painel
  botaoCancelar.addEventListener("click", () => {
    limparFormulario();
    mensagemPainel.textContent = "Edição cancelada.";
  });

  botaoSair.addEventListener("click", async () => {
    try {
      await signOut(auth);
      window.location.replace("login.html");
    } catch (erro) {
      console.error("Erro ao sair da conta:", erro);
      mensagemPainel.textContent = "Não foi possível encerrar a sessão.";
    }
  });

  // Verifica se o usuário está conectado
  onAuthStateChanged(auth, (usuario) => {
    if (!usuario) {
      if (pararVeiculos) pararVeiculos();
      if (pararSolicitacoes) pararSolicitacoes();

      window.location.replace("login.html");
      return;
    }

    document.documentElement.style.visibility = "visible";

    if (!pararVeiculos) carregarVeiculos();
    if (!pararSolicitacoes) carregarSolicitacoes();
  });
});
