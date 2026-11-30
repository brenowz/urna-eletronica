
// Comunicação com o chatbot Python

const API_CHATBOT = "https://urna-cidada-chatbot.onrender.com/chat";

const campoPergunta = document.getElementById("pergunta");
const botaoEnviar = document.getElementById("enviar");
const mensagens = document.getElementById("chat-mensagens");
const perguntasRapidas = document.querySelectorAll(".perguntas-rapidas button");

let processando = false;

function adicionarMensagem(texto, tipo) {
    const mensagem = document.createElement("div");

    mensagem.classList.add("mensagem", tipo);
    mensagem.textContent = texto;

    mensagens.appendChild(mensagem);
    mensagens.scrollTop = mensagens.scrollHeight;

    return mensagem;
}

function bloquearControles(bloquear) {
    processando = bloquear;

    campoPergunta.disabled = bloquear;
    botaoEnviar.disabled = bloquear;

    perguntasRapidas.forEach(botao => {
        botao.disabled = bloquear;
    });
}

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
        "Pensando... O primeiro acesso pode demorar um pouco.",
        "assistente"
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
            "Não foi possível conectar ao assistente. Tente novamente.";

    } finally {

        bloquearControles(false);

        mensagens.scrollTop = mensagens.scrollHeight;

        campoPergunta.focus();
    }
}

botaoEnviar.addEventListener("click", () => {
    enviarPergunta(campoPergunta.value);
});

campoPergunta.addEventListener("keydown", evento => {
    if (evento.key === "Enter") {
        enviarPergunta(campoPergunta.value);
    }
});

perguntasRapidas.forEach(botao => {
    botao.addEventListener("click", () => {
        enviarPergunta(botao.textContent);
    });
});

mensagens.innerHTML = "";

adicionarMensagem(
    "Olá! Sou o Assistente Cidadão. Posso ajudar você a entender eleições, cargos políticos, democracia e desinformação. O que gostaria de aprender?",
    "assistente"
);

campoPergunta.placeholder = "Digite sua pergunta...";
campoPergunta.maxLength = 500;

bloquearControles(false);
