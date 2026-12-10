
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
  // Elementos do formulário de veículos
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
  const listaVeiculosAdmin = document.getElementById("listaVeiculosAdmin");

  // Elementos das solicitações
  const listaSolicitacoes = document.getElementById("listaSolicitacoes");
  const mensagemSolicitacoes = document.getElementById("mensagemSolicitacoes");

  let pararDeObservarVeiculos = null;
  let pararDeObservarSolicitacoes = null;

  function mostrarMensagem(mensagem) {
    mensagemPainel.textContent = mensagem;
  }

  function mostrarMensagemSolicitacoes(mensagem) {
    mensagemSolicitacoes.textContent = mensagem;
  }

  function limparFormulario() {
    formVeiculo.reset();
    veiculoId.value = "";
    botaoSalvar.textContent = "Cadastrar veículo";
    botaoCancelar.hidden = true;
  }

  function formatarPreco(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function criarCardAdmin(veiculo) {
    const card = document.createElement("article");
    card.classList.add("veiculo-admin");

    const foto = document.createElement("img");
    foto.src = veiculo.imagem || "";
    foto.alt = `${veiculo.marca || ""} ${veiculo.modelo || ""}`;
    foto.loading = "lazy";

    foto.addEventListener("error", () => {
      foto.src = "https://placehold.co/600x400/1b1b1b/ffffff?text=The+Garage";
      foto.alt = "Imagem não disponível";
    });

    const nome = document.createElement("h3");
    nome.textContent = `${veiculo.marca || ""} ${veiculo.modelo || ""}`;

    const anoVeiculo = document.createElement("p");
    anoVeiculo.textContent = `Ano: ${veiculo.ano || "Não informado"}`;

    const precoVeiculo = document.createElement("p");
    precoVeiculo.textContent = formatarPreco(veiculo.preco);

    const botoes = document.createElement("div");
    botoes.classList.add("veiculo-admin-botoes");

    const botaoEditar = document.createElement("button");
    botaoEditar.type = "button";
    botaoEditar.classList.add("btn-editar");
    botaoEditar.textContent = "Editar";

    botaoEditar.addEventListener("click", () => {
      veiculoId.value = veiculo.id;
      marca.value = veiculo.marca || "";
      modelo.value = veiculo.modelo || "";
      ano.value = veiculo.ano || "";
      preco.value = veiculo.preco || "";
      imagem.value = veiculo.imagem || "";
      descricao.value = veiculo.descricao || "";

      botaoSalvar.textContent = "Salvar alterações";
      botaoCancelar.hidden = false;

      mostrarMensagem("Editando veículo selecionado.");

      formVeiculo.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });

    const botaoExcluir = document.createElement("button");
    botaoExcluir.type = "button";
    botaoExcluir.classList.add("btn-excluir");
    botaoExcluir.textContent = "Excluir";

    botaoExcluir.addEventListener("click", async () => {
      const confirmar = window.confirm(
        `Deseja realmente excluir ${veiculo.marca} ${veiculo.modelo}?`
      );

      if (!confirmar) return;

      try {
        await deleteDoc(doc(db, "veiculos", veiculo.id));
        mostrarMensagem("Veículo excluído com sucesso.");

        if (veiculoId.value === veiculo.id) {
          limparFormulario();
        }
      } catch (erro) {
        console.error("Erro ao excluir veículo:", erro);
        mostrarMensagem("Não foi possível excluir o veículo.");
      }
    });

    botoes.append(botaoEditar, botaoExcluir);
    card.append(foto, nome, anoVeiculo, precoVeiculo, botoes);

    return card;
  }

  function carregarVeiculos() {
    const consulta = collection(db, "veiculos");

    pararDeObservarVeiculos = onSnapshot(
      consulta,
      (snapshot) => {
        listaVeiculosAdmin.innerHTML = "";

        if (snapshot.empty) {
          const mensagem = document.createElement("p");
          mensagem.textContent = "Nenhum veículo cadastrado até o momento.";
          listaVeiculosAdmin.appendChild(mensagem);
          return;
        }

        snapshot.forEach((documento) => {
          const veiculo = {
            id: documento.id,
            ...documento.data()
          };

          listaVeiculosAdmin.appendChild(criarCardAdmin(veiculo));
        });
      },
      (erro) => {
        console.error("Erro ao carregar veículos:", erro);
        mostrarMensagem("Não foi possível carregar a lista de veículos.");
      }
    );
  }

  function criarCardSolicitacao(solicitacao) {
    const card = document.createElement("article");
    card.classList.add("solicitacao-card");

    const cabecalho = document.createElement("div");
    cabecalho.classList.add("solicitacao-cabecalho");

    const cliente = document.createElement("h3");
    cliente.textContent = solicitacao.nomeCompleto || "Cliente sem nome";

    const status = document.createElement("span");
    status.classList.add("solicitacao-status");
    status.textContent = solicitacao.status || "Pendente";

    cabecalho.append(cliente, status);

    const dados = document.createElement("div");
    dados.classList.add("solicitacao-dados");

    const emailCliente = document.createElement("p");
    emailCliente.textContent = `E-mail: ${solicitacao.email || "Não informado"}`;

    const telefoneCliente = document.createElement("p");
    telefoneCliente.textContent = `Telefone: ${solicitacao.telefone || "Não informado"}`;

    const localizacao = document.createElement("p");
    localizacao.textContent =
      `Localização: ${solicitacao.cidade || "Não informada"} - ${solicitacao.estado || ""}`;

    const veiculo = solicitacao.veiculo || {};

    const nomeVeiculo = document.createElement("p");
    nomeVeiculo.textContent =
      `Veículo: ${veiculo.marca || ""} ${veiculo.modelo || ""} ${veiculo.ano ? `(${veiculo.ano})` : ""}`.trim();

    const precoVeiculo = document.createElement("p");
    precoVeiculo.textContent = `Preço anunciado: ${formatarPreco(veiculo.preco)}`;

    const mensagemCliente = document.createElement("p");
    mensagemCliente.classList.add("solicitacao-mensagem");
    mensagemCliente.textContent =
      `Mensagem: ${solicitacao.mensagem || "Nenhuma mensagem enviada."}`;

    dados.append(
      emailCliente,
      telefoneCliente,
      localizacao,
      nomeVeiculo,
      precoVeiculo,
      mensagemCliente
    );

    const acoes = document.createElement("div");
    acoes.classList.add("solicitacao-acoes");

    const seletorStatus = document.createElement("select");
    seletorStatus.classList.add("seletor-status");
    seletorStatus.setAttribute("aria-label", "Status da solicitação");

    const opcoesStatus = [
      "Pendente",
      "Em atendimento",
      "Concluída"
    ];

    opcoesStatus.forEach((opcao) => {
      const item = document.createElement("option");
      item.value = opcao;
      item.textContent = opcao;
      seletorStatus.appendChild(item);
    });

    seletorStatus.value = opcoesStatus.includes(solicitacao.status)
      ? solicitacao.status
      : "Pendente";

    const botaoAtualizar = document.createElement("button");
    botaoAtualizar.type = "button";
    botaoAtualizar.classList.add("btn-atualizar");
    botaoAtualizar.textContent = "Atualizar status";

    botaoAtualizar.addEventListener("click", async () => {
      botaoAtualizar.disabled = true;

      try {
        await updateDoc(
          doc(db, "solicitacoes_interesse", solicitacao.id),
          {
            status: seletorStatus.value,
            atualizadoEm: serverTimestamp()
          }
        );

        mostrarMensagemSolicitacoes("Status atualizado com sucesso.");
      } catch (erro) {
        console.error("Erro ao atualizar solicitação:", erro);
        mostrarMensagemSolicitacoes("Não foi possível atualizar o status.");
      } finally {
        botaoAtualizar.disabled = false;
      }
    });

    const botaoExcluir = document.createElement("button");
    botaoExcluir.type = "button";
    botaoExcluir.classList.add("btn-excluir");
    botaoExcluir.textContent = "Excluir";

    botaoExcluir.addEventListener("click", async () => {
      const confirmar = window.confirm(
        `Deseja excluir a solicitação de ${solicitacao.nomeCompleto || "este cliente"}?`
      );

      if (!confirmar) return;

      botaoExcluir.disabled = true;

      try {
        await deleteDoc(
          doc(db, "solicitacoes_interesse", solicitacao.id)
        );

        mostrarMensagemSolicitacoes("Solicitação excluída com sucesso.");
      } catch (erro) {
        console.error("Erro ao excluir solicitação:", erro);
        mostrarMensagemSolicitacoes("Não foi possível excluir a solicitação.");
        botaoExcluir.disabled = false;
      }
    });

    acoes.append(seletorStatus, botaoAtualizar, botaoExcluir);

    card.append(cabecalho, dados, acoes);

    return card;
  }

  function carregarSolicitacoes() {
    const consulta = collection(db, "solicitacoes_interesse");

    pararDeObservarSolicitacoes = onSnapshot(
      consulta,
      (snapshot) => {
        listaSolicitacoes.innerHTML = "";

        if (snapshot.empty) {
          const mensagem = document.createElement("p");
          mensagem.classList.add("painel-vazio");
          mensagem.textContent = "Nenhuma solicitação recebida até o momento.";

          listaSolicitacoes.appendChild(mensagem);
          return;
        }

        const solicitacoes = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data()
        }));

        solicitacoes.sort((a, b) => {
          const dataA = a.criadoEm?.toMillis?.() || 0;
          const dataB = b.criadoEm?.toMillis?.() || 0;

          return dataB - dataA;
        });

        solicitacoes.forEach((solicitacao) => {
          listaSolicitacoes.appendChild(
            criarCardSolicitacao(solicitacao)
          );
        });
      },
      (erro) => {
        console.error("Erro ao carregar solicitações:", erro);
        mostrarMensagemSolicitacoes(
          "Não foi possível carregar as solicitações. Verifique as regras do Firestore."
        );
      }
    );
  }

  // Cadastro e edição de veículos
  formVeiculo.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const dadosVeiculo = {
      marca: marca.value.trim(),
      modelo: modelo.value.trim(),
      ano: Number(ano.value),
      preco: Number(preco.value),
      imagem: imagem.value.trim(),
      descricao: descricao.value.trim()
    };

    if (
      !dadosVeiculo.marca ||
      !dadosVeiculo.modelo ||
      !dadosVeiculo.imagem ||
      !Number.isInteger(dadosVeiculo.ano) ||
      dadosVeiculo.ano < 1886 ||
      !Number.isFinite(dadosVeiculo.preco) ||
      dadosVeiculo.preco <= 0
    ) {
      mostrarMensagem("Confira os dados preenchidos antes de continuar.");
      return;
    }

    try {
      const urlImagem = new URL(dadosVeiculo.imagem);

      if (!["http:", "https:"].includes(urlImagem.protocol)) {
        mostrarMensagem("Informe um endereço de imagem válido.");
        return;
      }
    } catch {
      mostrarMensagem("Informe um endereço de imagem válido.");
      return;
    }

    botaoSalvar.disabled = true;

    try {
      if (veiculoId.value) {
        await updateDoc(
          doc(db, "veiculos", veiculoId.value),
          dadosVeiculo
        );

        mostrarMensagem("Veículo atualizado com sucesso.");
      } else {
        await addDoc(collection(db, "veiculos"), {
          ...dadosVeiculo,
          ativo: true,
          criadoEm: serverTimestamp(),
          atualizadoEm: serverTimestamp()
        });

        mostrarMensagem("Veículo cadastrado com sucesso.");
      }

      limparFormulario();

    } catch (erro) {
      console.error("Erro ao salvar veículo:", erro);
      mostrarMensagem("Não foi possível salvar o veículo.");
    } finally {
      botaoSalvar.disabled = false;
    }
  });

  botaoCancelar.addEventListener("click", () => {
    limparFormulario();
    mostrarMensagem("Edição cancelada.");
  });

  botaoSair.addEventListener("click", async () => {
    try {
      await signOut(auth);
      window.location.replace("login.html");
    } catch (erro) {
      console.error("Erro ao sair da conta:", erro);
      mostrarMensagem("Não foi possível encerrar a sessão.");
    }
  });

  onAuthStateChanged(auth, (usuario) => {
    if (!usuario) {
      if (pararDeObservarVeiculos) {
        pararDeObservarVeiculos();
      }

      if (pararDeObservarSolicitacoes) {
        pararDeObservarSolicitacoes();
      }

      window.location.replace("login.html");
      return;
    }

    document.documentElement.style.visibility = "visible";

    if (!pararDeObservarVeiculos) {
      carregarVeiculos();
    }

    if (!pararDeObservarSolicitacoes) {
      carregarSolicitacoes();
    }
  });
});
