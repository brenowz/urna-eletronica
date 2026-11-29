
// Controle do fluxo de votação

const CARGOS = [
    { nome: "VEREADOR", digitos: 5 },
    { nome: "PREFEITO", digitos: 2 }
];

const estado = {
    indiceCargo: 0,
    digitos: [],
    votoBranco: false,
    candidato: null,
    finalizada: false,
    processando: false,
    pronta: false
};

const visor = new Visor();

const teclado = new Teclado({
    digitar: digitar,
    branco: votarBranco,
    corrige: corrigir,
    confirma: confirmar
});

// Verifica se a urna pode receber comandos
function podeVotar() {
    if (estado.finalizada || estado.processando) {
        return false;
    }

    if (!estado.pronta || !Api.online) {
        visor.mostrarMensagem(
            "Servidor indisponível. Atualize a página.", true
        );
        return false;
    }

    return true;
}

// Recebe os números digitados
function digitar(valor) {
    if (!podeVotar()) return;

    const cargoAtual = CARGOS[estado.indiceCargo];

    if (estado.digitos.length >= cargoAtual.digitos || estado.votoBranco) {
        return;
    }

    estado.digitos.push(valor);
    estado.candidato = localizarCandidato();

    atualizarTela();
}

// Ativa o voto em branco
function votarBranco() {
    if (!podeVotar()) return;

    if (estado.digitos.length > 0) {
        visor.mostrarMensagem(
            "Para votar em BRANCO, pressione CORRIGE primeiro.", true
        );
        return;
    }

    estado.votoBranco = true;
    atualizarTela();
}

// Limpa o número digitado
function corrigir() {
    if (!podeVotar()) return;

    estado.digitos = [];
    estado.votoBranco = false;
    estado.candidato = null;

    atualizarTela();
}

// Confirma o voto somente após a resposta do Java
async function confirmar() {
    if (!podeVotar()) return;

    const cargoAtual = CARGOS[estado.indiceCargo];

    if (!estado.votoBranco && estado.digitos.length !== cargoAtual.digitos) {
        visor.mostrarMensagem(
            "Digite o número completo antes de confirmar.", true
        );
        return;
    }

    const numero = estado.votoBranco
        ? null
        : estado.digitos.join("");

    estado.processando = true;

    try {
        obterContextoAudio();

        const resultado = await Api.enviarVoto(cargoAtual.nome, numero);

        if (!resultado.enviado) {
            visor.mostrarStatusServidor(Api.online);

            if (!Api.online || resultado.status === 409) {
                estado.pronta = false;

                visor.mostrarMensagem(
                    "Não foi possível confirmar o voto. Atualize a página.", true
                );
            } else {
                visor.mostrarMensagem(
                    "Voto não aceito pelo servidor. Tente novamente.", true
                );
            }

            return;
        }

        avancarCargoOuFinalizar();
        emitirSomConfirmacao();

        console.log("Voto registrado pelo Java: " + cargoAtual.nome);

    } finally {
        estado.processando = false;
    }
}

// Busca o candidato na lista recebida do Java
function localizarCandidato() {
    const cargoAtual = CARGOS[estado.indiceCargo];

    if (estado.digitos.length < cargoAtual.digitos) {
        return null;
    }

    const numero = estado.digitos.join("");
    const candidatos = window.CANDIDATOS_ATIVOS[cargoAtual.nome] || {};

    return candidatos[numero] || null;
}

// Avança para o próximo cargo
function avancarCargoOuFinalizar() {
    estado.indiceCargo++;
    estado.digitos = [];
    estado.votoBranco = false;
    estado.candidato = null;

    if (estado.indiceCargo >= CARGOS.length) {
        finalizarSessao();
    } else {
        atualizarTela();
    }
}

// Exibe a tela final
function finalizarSessao() {
    estado.finalizada = true;
    document.getElementById("tela-fim").hidden = false;
}

// Reinicia a votação no Java e no navegador
async function reiniciarSessao() {
    if (estado.processando) return;

    estado.processando = true;

    try {
        const reiniciou = await Api.reiniciarVotacao();

        if (!reiniciou) {
            alert("Não foi possível reiniciar a votação.");
            return;
        }

        estado.pronta = await Api.carregarCandidatos();

        if (!estado.pronta) {
            alert("Não foi possível carregar os candidatos.");
            return;
        }

        estado.indiceCargo = 0;
        estado.digitos = [];
        estado.votoBranco = false;
        estado.candidato = null;
        estado.finalizada = false;

        document.getElementById("tela-fim").hidden = true;

        visor.mostrarStatusServidor(true);

        atualizarTela();

    } finally {
        estado.processando = false;
    }
}

// Atualiza as informações do visor
function atualizarTela() {
    if (estado.finalizada) return;

    const cargoAtual = CARGOS[estado.indiceCargo];

    visor.renderizar({
        cargoAtual: cargoAtual,
        digitos: estado.digitos,
        candidato: estado.candidato,
        votoBranco: estado.votoBranco,
        numeroInvalido:
            estado.digitos.length === cargoAtual.digitos &&
            estado.candidato === null
    });
}

// Som de confirmação da urna
function emitirSomConfirmacao() {
    const contexto = obterContextoAudio();

    if (!contexto) return;

    const agora = contexto.currentTime;

    tocarBipe(contexto, agora, 620, 0.12);
    tocarBipe(contexto, agora + 0.14, 940, 0.18);
}

function obterContextoAudio() {
    if (!window.AudioContext && !window.webkitAudioContext) {
        return null;
    }

    if (!window.__urnaAudioContext) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        window.__urnaAudioContext = new Ctx();
    }

    if (window.__urnaAudioContext.state === "suspended") {
        window.__urnaAudioContext.resume();
    }

    return window.__urnaAudioContext;
}

function tocarBipe(contexto, inicio, frequencia, duracao) {
    const oscilador = contexto.createOscillator();
    const ganho = contexto.createGain();

    oscilador.type = "square";
    oscilador.frequency.value = frequencia;

    ganho.gain.setValueAtTime(0.0001, inicio);
    ganho.gain.exponentialRampToValueAtTime(0.25, inicio + 0.01);
    ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);

    oscilador.connect(ganho).connect(contexto.destination);

    oscilador.start(inicio);
    oscilador.stop(inicio + duracao + 0.02);
}

// Inicialização da urna
async function iniciar() {
    atualizarTela();

    estado.processando = true;

    try {
        const online = await Api.carregarCandidatos();

        visor.mostrarStatusServidor(online);

        if (!online) {
            visor.mostrarMensagem(
                "Servidor Java indisponível.", true
            );
            return;
        }

        estado.pronta = await Api.reiniciarVotacao();

        if (!estado.pronta) {
            visor.mostrarMensagem(
                "Não foi possível iniciar a votação.", true
            );
            return;
        }

        atualizarTela();

    } finally {
        estado.processando = false;
    }
}

document.getElementById("botao-reiniciar")
    .addEventListener("click", reiniciarSessao);

document.getElementById("toggle-realista")
    .addEventListener("change", atualizarTela);

iniciar();
