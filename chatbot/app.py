
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

app = Flask(__name__)
CORS(app)

chave = os.getenv("GEMINI_API_KEY")
modelo = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

cliente = genai.Client(api_key=chave)

INSTRUCOES = """
Você é o Assistente Cidadão, chatbot educativo do Urna Cidadã.

Seu objetivo é ensinar sobre democracia, cidadania,
eleições brasileiras e combate à desinformação.

Regras:
- Responda sempre em português brasileiro.
- Utilize uma linguagem simples, clara e acessível.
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


@app.route("/", methods=["GET"])
def inicio():
    return jsonify({
        "status": "online",
        "nome": "Assistente Cidadão"
    })


@app.route("/chat", methods=["POST"])
def conversar():

    dados = request.get_json(silent=True) or {}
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

        mensagem = str(erro)

        if chave:
            mensagem = mensagem.replace(chave, "[CHAVE PROTEGIDA]")

        print("\n========== ERRO NO GEMINI ==========")
        print("Modelo:", modelo)
        print("Tipo:", type(erro).__name__)
        print("Detalhes:", mensagem)
        print("====================================\n")

        return jsonify({
            "resposta": "Assistente temporariamente indisponível."
        }), 503


if __name__ == "__main__":
    porta = int(os.getenv("PORT", 5000))
    print("Modelo Gemini:", modelo)
    app.run(host="0.0.0.0", port=porta)
