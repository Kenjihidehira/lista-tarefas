const CHAVE_ARMAZENAMENTO = "foco-tarefas";

const formulario = document.querySelector("#form-tarefa");
const campoTarefa = document.querySelector("#tarefa");
const lista = document.querySelector("#lista");
const modeloTarefa = document.querySelector("#modelo-tarefa");
const estadoVazio = document.querySelector("#estado-vazio");
const resumo = document.querySelector("#resumo");
const contadorPendentes = document.querySelector("#contador-pendentes");
const porcentagem = document.querySelector("#porcentagem");
const dataAtual = document.querySelector("#data-atual");
const botaoLimpar = document.querySelector("#limpar-concluidas");
const botoesFiltro = document.querySelectorAll(".filtro");

let tarefas = carregarTarefas();
let filtroAtual = "todas";

function carregarTarefas() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_ARMAZENAMENTO)) ?? [];
  } catch {
    return [];
  }
}

function salvarTarefas() {
  localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(tarefas));
}

function criarId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function adicionarTarefa(texto) {
  tarefas.unshift({
    id: criarId(),
    texto,
    concluida: false,
  });

  salvarTarefas();
  renderizar();
}

function alternarTarefa(id) {
  tarefas = tarefas.map((tarefa) =>
    tarefa.id === id ? { ...tarefa, concluida: !tarefa.concluida } : tarefa,
  );

  salvarTarefas();
  renderizar();
}

function excluirTarefa(id) {
  tarefas = tarefas.filter((tarefa) => tarefa.id !== id);
  salvarTarefas();
  renderizar();
}

function tarefasFiltradas() {
  if (filtroAtual === "pendentes") {
    return tarefas.filter((tarefa) => !tarefa.concluida);
  }

  if (filtroAtual === "concluidas") {
    return tarefas.filter((tarefa) => tarefa.concluida);
  }

  return tarefas;
}

function atualizarResumo() {
  const total = tarefas.length;
  const concluidas = tarefas.filter((tarefa) => tarefa.concluida).length;
  const pendentes = total - concluidas;
  const progresso = total === 0 ? 0 : Math.round((concluidas / total) * 100);

  resumo.textContent =
    total === 0
      ? "Nenhuma tarefa por enquanto"
      : `${concluidas} de ${total} ${total === 1 ? "tarefa concluída" : "tarefas concluídas"}`;

  contadorPendentes.textContent = `${pendentes} ${
    pendentes === 1 ? "tarefa pendente" : "tarefas pendentes"
  }`;

  porcentagem.textContent = `${progresso}%`;
  botaoLimpar.disabled = concluidas === 0;
}

function renderizar() {
  lista.replaceChildren();
  const visiveis = tarefasFiltradas();

  visiveis.forEach((tarefa) => {
    const fragmento = modeloTarefa.content.cloneNode(true);
    const item = fragmento.querySelector(".item-tarefa");
    const texto = fragmento.querySelector(".texto-tarefa");
    const botaoMarcar = fragmento.querySelector(".marcar");
    const botaoExcluir = fragmento.querySelector(".excluir");

    item.dataset.id = tarefa.id;
    texto.textContent = tarefa.texto;
    item.classList.toggle("concluida", tarefa.concluida);
    botaoMarcar.setAttribute(
      "aria-label",
      tarefa.concluida ? "Marcar como pendente" : "Marcar como concluída",
    );

    botaoMarcar.addEventListener("click", () => alternarTarefa(tarefa.id));
    botaoExcluir.addEventListener("click", () => excluirTarefa(tarefa.id));

    lista.appendChild(fragmento);
  });

  estadoVazio.classList.toggle("oculto", visiveis.length > 0);

  const tituloVazio = estadoVazio.querySelector("h3");
  const textoVazio = estadoVazio.querySelector("p");

  if (tarefas.length > 0 && visiveis.length === 0) {
    tituloVazio.textContent = "Nada neste filtro";
    textoVazio.textContent = "Experimente selecionar outra opção.";
  } else {
    tituloVazio.textContent = "Tudo tranquilo por aqui";
    textoVazio.textContent = "Adicione uma tarefa e dê o primeiro passo.";
  }

  atualizarResumo();
}

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const texto = campoTarefa.value.trim();

  if (!texto) {
    campoTarefa.focus();
    return;
  }

  adicionarTarefa(texto);
  formulario.reset();
  campoTarefa.focus();
});

botoesFiltro.forEach((botao) => {
  botao.addEventListener("click", () => {
    filtroAtual = botao.dataset.filtro;
    botoesFiltro.forEach((item) => item.classList.remove("ativo"));
    botao.classList.add("ativo");
    renderizar();
  });
});

botaoLimpar.addEventListener("click", () => {
  tarefas = tarefas.filter((tarefa) => !tarefa.concluida);
  salvarTarefas();
  renderizar();
});

dataAtual.textContent = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());

renderizar();
