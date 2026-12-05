/*Selecionar os elementos */
const titulo = document.getElementById("titulo-principal");
const subtitulo = document.querySelector ("#subtitulo") ;
const campoBusca = document.querySelector ("#campo-busca") ;
const filtroArea = document.querySelector ("#filtro-area");
const mensagem = document.querySelector ("#mensagem") ;
const lista = document.querySelector ("#lista-cursos") ;
const formulario = document.querySelector ("#form-cadastro");
const btnTema = document.querySelector ("#btn-tema") ;
const btnLimpar = document.querySelector ("#btn-limpar");

/*DADOS */
const NOMES_AREA = {
    programacao: "Programação",
    infraestrutura: "Infraestrutura",
    design: "Design"
};
const CURSOS_INICIAIS = [
    { id: 1, nome: "JavaScript para Web", area: "programacao",
    descricao: "Fundamentos da programação para páginas web." },
    { id: 2, nome: "Montagem e Manutenção", area: "infraestrutura",
    descricao: "Componentes, diagnóstico e manutenção." },
    { id: 3, nome: "Design de Interfaces", area: "design",
    descricao: "Organização visual e prototipação." }
];

/* CRIAR CARD */
function criarCardCurso(curso) {
    const card = document.createElement("article");
    card.classList.add("card-curso");
    card.dataset.id = curso.id;
    card.dataset.area = curso.area;

    const tituloCard = document.createElement("h2");
    tituloCard.textContent = curso.nome;

    const descricao = document.createElement("p");
    descricao.classList.add("descricao");
    descricao.textContent = curso.descricao;

    const detalhes = document.createElement("p");
    detalhes.classList.add("detalhes", "oculto");
    detalhes.textContent = `Área: ${NOMES_AREA[curso.area]} · código ${curso.id}`;

    card.append(
        tituloCard,
        descricao,
        criarBotao("Ver detalhes", "detalhes", "botao--principal"),
        detalhes,
        criarBotao("Remover", "remover", "botao--perigo")
    );

    return card;
}

/* Desenhando a lista */
function renderizarCursos(cursos) {
    lista.replaceChildren();
    cursos.forEach((curso) => {
        lista.append(criarCardCurso(curso));
    });
    aplicarFiltros();
}

/*Mostrar mensagem*/
function mostrarMensagem(texto, tipo = "info") {
    mensagem.textContent = texto;
    mensagem.classList.remove("mensagem--sucesso");
    mensagem.classList.remove("mensagem--erro");

    if (tipo === "sucesso") {
        mensagem.classList.add("mensagem--sucesso");
    } else if (tipo === "erro") {
        mensagem.classList.add("mensagem--erro");
    }
}
/*Interface*/
function darBoasVindas() {
    const ultimaVisita = lerCookie("ultimaVisita");

    if (ultimaVisita) {
        const data = new Date(Number(ultimaVisita)).toLocaleDateString("pt-BR");
        mostrarMensagem(`Bem-vindo(a) de volta! Última visita: ${data}.`, "sucesso");
    } else {
        mostrarMensagem("Bem-vindo(a) ao Painel de Cursos!", "sucesso");
    }

    gravarCookie("ultimaVisita", Date.now(), 30);
}

/*Seção de armazenamento*/
function salvarCursos(cursos) {
    try {
        localStorage.setItem("cursos", JSON.stringify(cursos));
    } catch (erro) {
        mostrarMensagem("Não foi possível salvar os dados.", "erro");
    }
}

function carregarCursos() {
    try {
        const dados = localStorage.getItem("cursos");
        return dados ? JSON.parse(dados) : CURSOS_INICIAIS;
    } catch (erro) {
        return CURSOS_INICIAIS;
    }
}

function lerCookie(nome) {
    const par = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${nome}=`));
    return par ? par.split("=")[1] : null;
}
function gravarCookie(nome, valor, dias) {
    const segundos = dias * 24 * 60 * 60;
    document.cookie = `${nome}=${valor}; max-age=${segundos}; path=/`;
}


let cursos = carregarCursos();

if (localStorage.getItem("tema") === "alternativo") {
    document.body.classList.add("tema-alternativo");
}
campoBusca.value = sessionStorage.getItem("termoBusca") || "";
filtroArea.value = sessionStorage.getItem("filtroAtual") || "todos";

titulo.textContent = "Cursos de Tecnologia";
renderizarCursos(cursos);
darBoasVindas();

btnTema.addEventListener("click", () => {
    document.body.classList.toggle("tema-alternativo");
    const ativo = document.body.classList.contains("tema-alternativo");
    localStorage.setItem("tema", ativo ? "alternativo" : "padrao");
    mostrarMensagem(ativo ? "Destaque ativado." : "Destaque desativado.");
});

lista.addEventListener("click", (event) => {
    const botao = event.target.closest("button");
    if (!botao || !lista.contains(botao)) {
        return;
    }

    const card = botao.closest(".card-curso");

    if (botao.dataset.acao === "detalhes") {
        const detalhes = card.querySelector(".detalhes");
        detalhes.classList.toggle("oculto");
        card.classList.toggle("expandido");
        botao.textContent = detalhes.classList.contains("oculto")
            ? "Ver detalhes"
            : "Ocultar detalhes";
    }

    if (botao.dataset.acao === "remover") {
        const id = Number(card.dataset.id);
        const nome = card.querySelector("h2").textContent;

        cursos = cursos.filter((curso) => curso.id !== id);
        salvarCursos(cursos);
        renderizarCursos(cursos);
        mostrarMensagem(`Curso "${nome}" removido.`, "sucesso");
    }
});

/*Filtro por busca e área*/
function aplicarFiltros() {
    const termo = campoBusca.value.trim().toLowerCase();
    const area = filtroArea.value;

    const cards = document.querySelectorAll(".card-curso");
    let visiveis = 0;

    cards.forEach((card) => {
        const nome = card.querySelector("h2").textContent.toLowerCase();
        const combinaNome = nome.includes(termo);
        const combinaArea = area === "todos" || card.dataset.area === area;
        const mostrar = combinaNome && combinaArea;

        card.classList.toggle("oculto", !mostrar);
        if (mostrar) {
            visiveis++;
        }
    });

    const texto = visiveis === 1 ? "curso encontrado" : "cursos encontrados";
    mostrarMensagem(`${visiveis} ${texto}.`);
}

campoBusca.addEventListener("input", () => {
    sessionStorage.setItem("termoBusca", campoBusca.value);
    aplicarFiltros();
});

filtroArea.addEventListener("change", () => {
    sessionStorage.setItem("filtroAtual", filtroArea.value);
    aplicarFiltros();
});

btnLimpar.addEventListener("click", () => {
    campoBusca.value = "";
    filtroArea.value = "todos";
    sessionStorage.removeItem("termoBusca");
    sessionStorage.removeItem("filtroAtual");
    aplicarFiltros();
    campoBusca.focus();
});

function criarBotao(texto, acao, variante) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.classList.add("botao", variante);
    botao.dataset.acao = acao;
    botao.textContent = texto;
    return botao;
}

formulario.addEventListener("submit", (event) => {
    event.preventDefault();

    const campoNome = document.querySelector("#nome-curso");
    const nome = campoNome.value.trim();
    const area = document.querySelector("#area-curso").value;

    if (nome === "") {
        mostrarMensagem("Informe o nome do curso.", "erro");
        return;
    }

    const novoCurso = {
        id: Date.now(),
        nome: nome,
        area: area,
        descricao: `Curso de ${NOMES_AREA[area]} cadastrado pelo formulário.`
    };

    cursos.push(novoCurso);
    salvarCursos(cursos);
    renderizarCursos(cursos);

    campoNome.value = "";
    mostrarMensagem(`Curso "${nome}" cadastrado!`, "sucesso");
});
