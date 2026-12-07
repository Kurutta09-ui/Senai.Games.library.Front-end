const API_URL = "https://6b1635894dc1db2e1e172917.mockapi.io/api/v1/Jogos";
const lista = document.getElementById("lista-jogos");
const msgLista = document.getElementById("msg-lista");
const filtro = document.getElementById("filtro-plataforma");

function dinheiro(valor) {
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

async function carregarJogos() {
  let url = API_URL;
  if (filtro.value !== "") {
    url = url + "?plataforma=" + encodeURIComponent(filtro.value);
  }

  msgLista.textContent = "Carregando...";

  try {
    const resposta = await fetch(url);

    if (resposta.status === 404) {
      mostrarJogos([]);
      return;
    }
    if (!resposta.ok) {
      throw new Error("status " + resposta.status);
    }

    const jogos = await resposta.json();
    mostrarJogos(jogos);
  } catch (erro) {
    lista.innerHTML = "";
    msgLista.textContent = "Não deu para carregar os jogos. Confira a URL da API.";
    console.log(erro);
  }
}

function mostrarJogos(jogos) {
  lista.innerHTML = "";

  for (let i = 0; i < jogos.length; i++) {
    const jogo = jogos[i];

    const item = document.createElement("li");
    item.className = "jogo";

    const info = document.createElement("div");
    info.className = "jogo-info";

    const titulo = document.createElement("h3");
    titulo.textContent = jogo.nome;

    const detalhes = document.createElement("p");
    let texto = jogo.plataforma + " · " + jogo.anoLancamento + " · " + dinheiro(jogo.preco);
    if (jogo.nota !== null && jogo.nota !== undefined && jogo.nota !== "") {
      texto = texto + " · Nota " + jogo.nota;
    }
    detalhes.textContent = texto;

    const selo = document.createElement("span");
    selo.className = "selo";
    if (jogo.status === "Desejo") selo.className = "selo desejo";
    selo.textContent = jogo.status;

    info.append(titulo, detalhes, selo);

    const botoes = document.createElement("div");
    botoes.className = "jogo-acoes";

    if (jogo.status === "Desejo") {
      botoes.append(criarBotao("Comprar", "btn principal", jogo.id, comprarJogo));
    }
    botoes.append(criarBotao("Editar", "btn secundario", jogo.id, editarJogo));
    botoes.append(criarBotao("Excluir", "btn perigo", jogo.id, excluirJogo));

    item.append(info, botoes);
    lista.append(item);
  }

  if (jogos.length === 0) {
    msgLista.textContent = "Nenhum jogo por aqui ainda.";
  } else {
    msgLista.textContent = "";
  }

  calcularResumo(jogos);
}

function criarBotao(texto, classe, id, funcao) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = classe;
  botao.textContent = texto;
  botao.addEventListener("click", function () {
    funcao(id);
  });
  return botao;
}

function calcularResumo(jogos) {
  let gasto = 0;
  let desejo = 0;

  for (let i = 0; i < jogos.length; i++) {
    const preco = Number(jogos[i].preco) || 0;
    if (jogos[i].status === "Desejo") {
      desejo += preco;
    } else {
      gasto += preco;
    }
  }

  document.getElementById("res-total").textContent = jogos.length;
  document.getElementById("res-gasto").textContent = dinheiro(gasto);
  document.getElementById("res-desejo").textContent = dinheiro(desejo);
}

const form = document.getElementById("form-jogo");
const erroForm = document.getElementById("erro-form");
const btnSalvar = document.getElementById("btn-salvar");

let idEditando = null; // id do jogo que está sendo editado (null = cadastro novo)

function mostrarErro(texto) {
  erroForm.textContent = texto;
  erroForm.hidden = (texto === "");
}

function limparMarcas() {
  const marcados = document.querySelectorAll(".invalido");
  for (let i = 0; i < marcados.length; i++) {
    marcados[i].classList.remove("invalido");
  }
}

// devolve o objeto do jogo ou null se tiver erro
function pegarDadosDoForm() {
  limparMarcas();
  const erros = [];

  const nome = form.nome.value.trim();
  const plataforma = form.plataforma.value;
  const status = form.status.value;
  const preco = parseFloat(form.preco.value);
  const ano = parseInt(form.anoLancamento.value, 10);
  const notaTexto = form.nota.value;
  let nota = null;

  if (nome === "") {
    erros.push("Digite o nome do jogo.");
    form.nome.classList.add("invalido");
  }
  if (plataforma === "") {
    erros.push("Escolha a plataforma.");
    form.plataforma.classList.add("invalido");
  }
  if (status === "") {
    erros.push("Escolha o status.");
    form.status.classList.add("invalido");
  }
  if (isNaN(preco) || preco < 0) {
    erros.push("Preço inválido.");
    form.preco.classList.add("invalido");
  }
  if (isNaN(ano) || ano < 1970 || ano > 2100) {
    erros.push("O ano precisa estar entre 1970 e 2100.");
    form.anoLancamento.classList.add("invalido");
  }
  if (notaTexto !== "") {
    nota = parseFloat(notaTexto);
    if (isNaN(nota) || nota < 0 || nota > 10) {
      erros.push("A nota vai de 0 a 10.");
      form.nota.classList.add("invalido");
    }
  }

  if (erros.length > 0) {
    mostrarErro(erros.join(" "));
    return null;
  }

  mostrarErro("");
  return { nome: nome, plataforma: plataforma, status: status, preco: preco, anoLancamento: ano, nota: nota };
}

form.addEventListener("submit", async function (evento) {
  evento.preventDefault();

  const jogo = pegarDadosDoForm();
  if (jogo === null) return;

  btnSalvar.disabled = true;

  try {
    let resposta;
    if (idEditando === null) {
      resposta = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jogo)
      });
    } else {
      resposta = await fetch(API_URL + "/" + idEditando, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jogo)
      });
    }

    if (!resposta.ok) throw new Error("status " + resposta.status);

    voltarParaCadastro();
    carregarJogos();
  } catch (erro) {
    mostrarErro("Não consegui salvar o jogo, tente de novo.");
    console.log(erro);
  }

  btnSalvar.disabled = false;
});

const btnCancelar = document.getElementById("btn-cancelar");
const tituloForm = document.getElementById("titulo-form");

async function editarJogo(id) {
  try {
    const resposta = await fetch(API_URL + "/" + id);
    if (!resposta.ok) throw new Error("status " + resposta.status);
    const jogo = await resposta.json();

    form.nome.value = jogo.nome;
    form.plataforma.value = jogo.plataforma;
    form.status.value = jogo.status;
    form.preco.value = jogo.preco;
    form.anoLancamento.value = jogo.anoLancamento;
    form.nota.value = (jogo.nota === null || jogo.nota === undefined) ? "" : jogo.nota;

    idEditando = id;
    tituloForm.textContent = "Editar jogo";
    btnSalvar.textContent = "Salvar alterações";
    btnCancelar.hidden = false;
    mostrarErro("");
    form.nome.focus();
  } catch (erro) {
    msgLista.textContent = "Não consegui abrir o jogo para editar.";
    console.log(erro);
  }
}

function voltarParaCadastro() {
  idEditando = null;
  form.reset();
  limparMarcas();
  tituloForm.textContent = "Novo jogo";
  btnSalvar.textContent = "Cadastrar jogo";
  btnCancelar.hidden = true;
  mostrarErro("");
}

btnCancelar.addEventListener("click", voltarParaCadastro);

async function comprarJogo(id) {
  try {
    const resposta = await fetch(API_URL + "/" + id);
    if (!resposta.ok) throw new Error("status " + resposta.status);
    const jogo = await resposta.json();

    jogo.status = "Comprado";

    const atualizado = await fetch(API_URL + "/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(jogo)
    });
    if (!atualizado.ok) throw new Error("status " + atualizado.status);

    carregarJogos();
  } catch (erro) {
    msgLista.textContent = "Não consegui comprar o jogo.";
    console.log(erro);
  }
}

async function excluirJogo(id) {
  if (!confirm("Quer mesmo excluir esse jogo?")) return;

  try {
    const resposta = await fetch(API_URL + "/" + id, { method: "DELETE" });
    if (!resposta.ok) throw new Error("status " + resposta.status);

    if (idEditando === id) voltarParaCadastro();
    carregarJogos();
  } catch (erro) {
    msgLista.textContent = "Não consegui excluir o jogo.";
    console.log(erro);
  }
}

document.getElementById("btn-filtrar").addEventListener("click", carregarJogos);

carregarJogos();
