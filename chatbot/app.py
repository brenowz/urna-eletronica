
import os
import time
from datetime import date
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 8192

# Endereços autorizados
CORS(app, resources={
    r"/chat": {
        "origins": [
            os.getenv(
                "FRONTEND_ORIGIN",
                "https://urna-cidada.onrender.com"
            ),
            "http://127.0.0.1:5500",
            "http://localhost:5500"
        ]
    }
})

chave = os.getenv("GEMINI_API_KEY")
modelo = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

cliente = genai.Client(api_key=chave)

# Proteção da cota gratuita
LIMITE_MINUTO = 3
LIMITE_DIARIO = 50

requisicoes = {}
total_diario = 0
dia_atual = date.today()

INSTRUCOES = """
Você é o Assistente Cidadão, chatbot educativo do Urna Cidadã.

Seu objetivo é ensinar sobre democracia, cidadania,
eleições brasileiras e combate à desinformação.

Regras:
- Responda sempre em português brasileiro.
- Utilize linguagem simples, clara e acessível.
- Seja neutro e apartidário.
- Não recomende candidatos ou partidos.
- Explique as atribuições dos cargos políticos.
- Ensine como identificar notícias falsas e deepfakes.
- Explique o funcionamento das eleições e da urna eletrônica.
- Não invente informações, fontes ou dados.
- Quando não souber uma resposta, reconheça isso.
- Recomende fontes oficiais, como o TSE.
- Não afirme verificar notícias em tempo real.
- Não solicite dados pessoais.
- Responda apenas assuntos relacionados ao projeto.
- Seja objetivo e evite respostas muito longas.
- Utilize texto simples, sem formatação Markdown.
"""


def verificar_limite():

    global total_diario, dia_atual

    hoje = date.today()

    if hoje != dia_atual:
        dia_atual = hoje
        total_diario = 0
        requisicoes.clear()

    if total_diario >= LIMITE_DIARIO:
        return "O assistente atingiu seu limite diário. Volte amanhã."

    ip = request.remote_addr

    if os.getenv("RENDER") == "true":
        ip = request.headers.get("CF-Connecting-IP", ip)

    agora = time.time()

    # Remove registros com mais de um minuto
    for endereco in list(requisicoes):
        requisicoes[endereco] = [
            horario for horario in requisicoes[endereco]
            if agora - horario < 60
        ]

        if not requisicoes[endereco]:
            del requisicoes[endereco]

    historico = requisicoes.setdefault(ip, [])

    if len(historico) >= LIMITE_MINUTO:
        return "Você enviou muitas perguntas. Aguarde um minuto."

    historico.append(agora)
    total_diario += 1

    return None


@app.route("/", methods=["GET"])
def inicio():
    return jsonify({
        "status": "online",
        "nome": "Assistente Cidadão"
    })


@app.route("/chat", methods=["POST"])
def conversar():

    dados = request.get_json(silent=True)

    if not isinstance(dados, dict):
        return jsonify({
            "resposta": "Requisição inválida."
        }), 400

    pergunta = dados.get("pergunta", "")

    if not isinstance(pergunta, str):
        return jsonify({
            "resposta": "Pergunta inválida."
        }), 400

    pergunta = pergunta.strip()

    if not pergunta:
        return jsonify({
            "resposta": "Digite uma pergunta."
        }), 400

    if len(pergunta) > 500:
        return jsonify({
            "resposta": "Digite uma pergunta de até 500 caracteres."
        }), 400

    aviso = verificar_limite()

    if aviso:
        return jsonify({
            "resposta": aviso
        }), 429

    try:
        resposta = cliente.models.generate_content(
            model=modelo,
            contents=pergunta,
            config=types.GenerateContentConfig(
                system_instruction=INSTRUCOES,
                max_output_tokens=800
            )
        )

        return jsonify({
            "resposta": resposta.text or
            "Não consegui responder. Tente outra pergunta."
        })

    except Exception as erro:

        print("Erro no Gemini:", type(erro).__name__)

        if getattr(erro, "code", None) == 429:
            return jsonify({
                "resposta": "O limite de utilização da inteligência artificial foi atingido. Tente novamente mais tarde."
            }), 429

        return jsonify({
            "resposta": "Assistente temporariamente indisponível."
        }), 503


if __name__ == "__main__":
    porta = int(os.getenv("PORT", 5000))
    app.run(host="0.0.0.0", port=porta)
