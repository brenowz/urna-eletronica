
// Comunicação com o servidor Java

const Api = (() => {

    const BASE = "http://127.0.0.1:8080";
    let online = false;

    window.CANDIDATOS_ATIVOS = window.CANDIDATOS_MOCK;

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

            window.CANDIDATOS_ATIVOS = window.CANDIDATOS_MOCK;

            online = false;

            console.log("Servidor Java offline.");
        }

        return online;
    }

    async function enviarVoto(cargo, numero) {

        if (!online) {
            return { enviado: false, motivo: "offline" };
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
            return {
                enviado: false,
                motivo: "erro de rede"
            };
        }
    }

    return {
        carregarCandidatos,
        enviarVoto,
        get online() {
            return online;
        }
    };

})();

window.Api = Api;
