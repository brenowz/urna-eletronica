
// Catálogo de candidatos do simulador

const catalogo = document.getElementById("catalogo");
const abrirCatalogo = document.getElementById("abrir-catalogo");
const fecharCatalogo = document.getElementById("fechar-catalogo");
const listaCandidatos = document.getElementById("lista-candidatos");

const filtrosCatalogo = document.querySelectorAll(
    ".filtro-candidato"
);

let cargoSelecionado = "VEREADOR";

// Cria um elemento com texto
function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);

    elemento.className = classe;
    elemento.textContent = texto;

    return elemento;
}

// Exibe os candidatos do cargo selecionado
function mostrarCandidatos() {

    listaCandidatos.replaceChildren();

    const dados = window.CANDIDATOS_ATIVOS || {};

    const candidatos = Object.values(
        dados[cargoSelecionado] || {}
    );

    if (candidatos.length === 0) {

        listaCandidatos.appendChild(
            criarElemento(
                "p",
                "catalogo-aviso",
                "Aguardando os candidatos do servidor. Feche o catálogo e tente novamente."
            )
        );

        return;
    }

    for (const candidato of candidatos) {

        const card = document.createElement("article");
        card.className = "candidato-card";

        const identidade = document.createElement("div");
        identidade.className = "candidato-identidade";

        const foto = document.createElement("img");
        foto.className = "candidato-foto";
        foto.alt = candidato.nomeUrna || candidato.nome;

        if (candidato.foto) {

            const arquivo = String(candidato.foto)
                .replace(/\\/g, "/")
                .split("/")
                .pop();

            foto.src = "img/" + encodeURIComponent(arquivo);

            foto.addEventListener("error", () => {
                foto.hidden = true;
            });

        } else {
            foto.hidden = true;
        }

        const informacoes = document.createElement("div");

        informacoes.appendChild(
            criarElemento(
                "h3",
                "candidato-nome",
                candidato.nomeUrna || candidato.nome
            )
        );

        informacoes.appendChild(
            criarElemento(
                "p",
                "candidato-partido",
                candidato.partido || ""
            )
        );

        identidade.appendChild(foto);
        identidade.appendChild(informacoes);

        card.appendChild(identidade);

        card.appendChild(
            criarElemento(
                "div",
                "candidato-numero",
                String(candidato.numero)
            )
        );

        card.appendChild(
            criarElemento(
                "p",
                "candidato-perfil",
                candidato.perfil || ""
            )
        );

        listaCandidatos.appendChild(card);
    }
}

// Altera o cargo exibido
function selecionarCargo(cargo) {

    cargoSelecionado = cargo;

    filtrosCatalogo.forEach(botao => {

        const ativo = botao.dataset.cargo === cargo;

        botao.classList.toggle("ativo", ativo);
        botao.setAttribute("aria-pressed", String(ativo));
    });

    mostrarCandidatos();
}

// Abre o catálogo no cargo atual da votação
abrirCatalogo.addEventListener("click", () => {

    const cargoAtual = document
        .getElementById("visor-cargo")
        .textContent.trim().toUpperCase();

    selecionarCargo(
        cargoAtual === "PREFEITO" ? "PREFEITO" : "VEREADOR"
    );

    catalogo.showModal();
});

// Fecha o catálogo
fecharCatalogo.addEventListener("click", () => {
    catalogo.close();
});

// Filtros
filtrosCatalogo.forEach(botao => {

    botao.addEventListener("click", () => {
        selecionarCargo(botao.dataset.cargo);
    });
});

// Impede que o teclado físico acione a urna
// enquanto o catálogo estiver aberto
window.addEventListener("keydown", evento => {

    if (!catalogo.open) return;

    evento.stopImmediatePropagation();

    if (evento.key === "Escape") {
        evento.preventDefault();
        catalogo.close();
    }

}, true);
