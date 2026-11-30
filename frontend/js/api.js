
// Comunicação com o servidor Java

const Api = (() => {

    const BASE = "https://urna-cidada-java.onrender.com";
    let online = false;

    window.CANDIDATOS_ATIVOS = {};

    function converterCandidatos(lista) {
        const mapa = {};

        for (const candidato of lista) {
            const cargo = candidato.cargo.toUpperCase();

            if (!mapa[cargo]) {
                mapa[cargo] = {};
            }

            mapa[cargo][candidato.numero] = candidato;
        }

        return mapa;
    }

    async function carregarCandidatos() {
        try {
            const resposta = await fetch(BASE + "/candidatos");

            if (!resposta.ok) {
                throw new Error("Erro ao carregar candidatos");
            }

            const candidatos = await resposta.json();

            window.CANDIDATOS_ATIVOS = converterCandidatos(candidatos);

            online = true;
            console.log("Candidatos carregados do Java!");

        } catch (erro) {
            window.CANDIDATOS_ATIVOS = {};
            online = false;
            console.log("Servidor Java offline.");
        }

        return online;
    }

    async function enviarVoto(cargo, numero) {
        if (!online) {
            return { enviado: false };
        }

        try {
            const corpo = numero === null
                ? { cargo, branco: true }
                : { cargo, numero };

            const resposta = await fetch(BASE + "/voto", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(corpo)
            });

            return {
                enviado: resposta.ok,
                status: resposta.status
            };

        } catch (erro) {
            online = false;
            return { enviado: false };
        }
    }

    async function reiniciarVotacao() {
        try {
            const resposta = await fetch(BASE + "/reiniciar", {
                method: "POST"
            });

            return resposta.ok;

        } catch (erro) {
            online = false;
            return false;
        }
    }

    return {
        carregarCandidatos,
        enviarVoto,
        reiniciarVotacao,
        get online() {
            return online;
        }
    };

})();

window.Api = Api;
