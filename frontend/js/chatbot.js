
// Urninho - Assistente Cidadão
// Comunicação com o chatbot Python

const API_CHATBOT = "https://urna-cidada-chatbot.onrender.com/chat";

const campoPergunta = document.getElementById("pergunta");
const botaoEnviar = document.getElementById("enviar");
const mensagens = document.getElementById("chat-mensagens");
const perguntasRapidas = document.querySelectorAll(".perguntas-rapidas button");

let processando = false;

// Adiciona uma mensagem na conversa
function adicionarMensagem(texto, tipo) {
    const mensagem = document.createElement("div");

    mensagem.classList.add("mensagem", tipo);
    mensagem.textContent = texto;

    mensagens.appendChild(mensagem);
    mensagens.scrollTop = mensagens.scrollHeight;

    return mensagem;
}

// Bloqueia os controles durante o processamento
function bloquearControles(bloquear) {
    processando = bloquear;

    campoPergunta.disabled = bloquear;
    botaoEnviar.disabled = bloquear;

    perguntasRapidas.forEach(botao => {
        botao.disabled = bloquear;
    });
}

// Envia a pergunta para o Python
async function enviarPergunta(texto) {

    const pergunta = texto.trim();

    if (!pergunta || processando) return;

    if (pergunta.length > 500) {
        alert("Digite uma pergunta de até 500 caracteres.");
        return;
    }

    adicionarMensagem(pergunta, "usuario");

    campoPergunta.value = "";

    bloquearControles(true);

    const carregando = adicionarMensagem(
        "Urninho está pensando...", "assistente"
    );

    try {

        const resposta = await fetch(API_CHATBOT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ pergunta })
        });

        const dados = await resposta.json();

        carregando.textContent = dados.resposta ||
            "Não consegui responder. Tente novamente.";

    } catch (erro) {

        carregando.textContent =
            "Não consegui me conectar agora. Tente novamente em instantes.";

    } finally {

        bloquearControles(false);

        mensagens.scrollTop = mensagens.scrollHeight;

        campoPergunta.focus();
    }
}

// Envio pelo botão
botaoEnviar.addEventListener("click", () => {
    enviarPergunta(campoPergunta.value);
});

// Envio pela tecla Enter
campoPergunta.addEventListener("keydown", evento => {
    if (evento.key === "Enter") {
        enviarPergunta(campoPergunta.value);
    }
});

// Perguntas rápidas
perguntasRapidas.forEach(botao => {
    botao.addEventListener("click", () => {
        enviarPergunta(botao.textContent);
    });
});

// Inicialização do Urninho
mensagens.innerHTML = "";

adicionarMensagem(
    "Olá! Eu sou o Urninho, seu Assistente Cidadão! 🤖\n\nEstou aqui para ajudar você a entender eleições, cargos políticos, democracia e desinformação.\n\nVamos aprender juntos? Envie sua pergunta ou escolha uma das sugestões abaixo.",
    "assistente"
);

campoPergunta.placeholder = "Converse com o Urninho...";
campoPergunta.maxLength = 500;

bloquearControles(false);
