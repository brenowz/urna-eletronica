
# 🗳️ Urna Cidadã: Simulação Educativa do Voto Eletrônico e Combate à Desinformação

> Projeto desenvolvido no âmbito da disciplina de Programação Orientada a Objetos (POO) e de Extensão Curricular da **Unijorge** (2026.2).

---

## 📌 Sobre o Projeto

O **Urna Cidadã** é uma plataforma web educativa desenvolvida com backend em **Java**, interface em **HTML, CSS e JavaScript** e um assistente virtual desenvolvido em **Python**, integrado à inteligência artificial Gemini.

Mais do que apenas simular o ato de votar, o projeto tem um forte pilar de extensão comunitária voltado para escolas de Ensino Médio. O sistema engloba:

* **Simulador de Votação:** Reproduz a votação sequencial para dois cargos (vereador e prefeito) com base na lógica da urna eletrônica brasileira, permitindo votos válidos, brancos e nulos.
* **Catálogo de Candidatos:** Apresenta candidatos fictícios, seus números, fotografias, partidos e perfis, auxiliando os usuários durante a simulação.
* **Módulo Informativo e Cidadão:** Informações e conteúdos didáticos sobre o funcionamento das eleições, as atribuições dos cargos políticos e a educação eleitoral.
* **Combate à Desinformação:** Seção dedicada a conscientizar os jovens contra *fake news* e conteúdos manipulados por Inteligência Artificial (*deepfakes*) em períodos eleitorais, incluindo um vídeo educativo produzido pela equipe.
* **Assistente Cidadão:** Chatbot integrado à inteligência artificial Gemini, destinado a esclarecer dúvidas sobre eleições, democracia, cidadania e desinformação.
* **Acesso Online:** Plataforma hospedada em nuvem, com interface responsiva e acesso pelo navegador, sem necessidade de instalação ou cadastro.

---

## 🚀 Tecnologias Utilizadas

* **Backend da Urna:** Java 17, utilizando conceitos de Programação Orientada a Objetos (POO).
* **Front-end:** HTML5, CSS3 e JavaScript.
* **Backend do Chatbot:** Python e Flask.
* **Inteligência Artificial:** Google Gemini API.
* **Comunicação:** APIs HTTP com troca de dados em formato JSON.
* **Organização do Projeto Java:** Maven.
* **Containerização:** Docker.
* **Hospedagem:** Render.
* **Controle de Versão:** Git & GitHub.

---

## 👥 Integrantes e Funções da Equipe

| Função / Papel | Responsáveis | GitHub |
| :--- | :--- | :--- |
| **Pesquisa & Documentação** | Breno Barros | [@brenowz](https://github.com/brenowz) |
| **Front-end** | Breno Barros, Felipe Alexandrino e Ian Maciel | [@brenowz](https://github.com/brenowz) / [@felipealexandrino-prog](https://github.com/felipealexandrino-prog) / [@ianmaciel0612](https://github.com/ianmaciel0612) |
| **Back-end** | Breno Barros e Guilherme Franklin | [@brenowz](https://github.com/brenowz) / [@guizaofran](https://github.com/guizaofran) |
| **Tester (QA)** | Breno Barros, Felipe Alexandrino, Guilherme Franklin, Ian Maciel e Tarcísio de Oliveira | [@brenowz](https://github.com/brenowz) / [@felipealexandrino-prog](https://github.com/felipealexandrino-prog) / [@guizaofran](https://github.com/guizaofran) / [@ianmaciel0612](https://github.com/ianmaciel0612) / Tarcísio |
| **Produção (Conteúdo Educativo / Vídeo)** | Ian Maciel e Tarcísio de Oliveira | [@ianmaciel0612](https://github.com/ianmaciel0612) / Tarcísio |

---

## 🏗️ Arquitetura e Cenário Fictício

Para manter o caráter estritamente apartidário e educacional, o projeto utiliza exclusivamente partidos e candidatos fictícios:

* **Cargo Proporcional (Vereador):** Quatro candidatos fictícios cadastrados.
* **Cargo Majoritário (Prefeito):** Quatro candidatos fictícios cadastrados.

A aplicação é dividida em três componentes:

* **Front-end:** Responsável pela interface do simulador, catálogo de candidatos, guia de cargos políticos e conteúdo educativo.
* **Backend Java:** Responsável pelo gerenciamento dos candidatos, validação dos votos e controle da sessão de votação.
* **Backend Python:** Responsável pelo funcionamento do chatbot, comunicação com a API Gemini e limitação de requisições para evitar o uso excessivo do serviço.

Os votos são armazenados temporariamente na memória do servidor, sem utilização de um banco de dados externo.

---

## 🌱 Objetivos de Desenvolvimento Sustentável (ODS)

O projeto está alinhado à Agenda 2030 da Organização das Nações Unidas (ONU), especialmente aos seguintes objetivos:

* **ODS 4 — Educação de Qualidade (Meta 4.7):** Promoção da educação para a cidadania e da participação consciente na sociedade.
* **ODS 16 — Paz, Justiça e Instituições Eficazes (Meta 16.7):** Incentivo à participação democrática e à tomada de decisões inclusiva e representativa.

---

## 🌐 Acesso à Plataforma

O Urna Cidadã está hospedado no Render e pode ser acessado diretamente pelo navegador:

**[Acessar o Urna Cidadã](https://urna-cidada.onrender.com)**

Por utilizar serviços gratuitos de hospedagem, os servidores podem apresentar uma demora inicial após períodos de inatividade.

---

## ⚙️ Como Executar o Projeto do Zero

### 1. Pré-requisitos

* Java Development Kit (JDK 17).
* Python 3.
* Git.
* Visual Studio Code ou outra IDE compatível.
* Extensão Live Server, caso seja utilizado o Visual Studio Code.
* Chave da API Gemini para execução local do chatbot.

### 2. Clonar o Repositório

```bash
git clone https://github.com/brenowz/urna-eletronica.git
cd urna-eletronica
```

### 3. Executar o Backend Java

Na raiz do projeto, compile os arquivos Java:

```bash
javac -encoding UTF-8 -d target/classes src/main/java/urna/modelos/*.java src/main/java/urna/controladores/*.java src/main/java/urna/servidor/*.java src/main/java/urna/Main.java
```

Em seguida, execute o servidor:

```bash
java "-Dfile.encoding=UTF-8" -cp target/classes urna.Main
```

O servidor estará disponível em:

http://localhost:8080

### 4. Executar o Backend Python

Acesse a pasta do chatbot:

```bash
cd chatbot
```

Crie um ambiente virtual:

```bash
python -m venv .venv
```

Instale as dependências no Windows:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Crie um arquivo `.env` dentro da pasta `chatbot` com as seguintes variáveis:

```env
GEMINI_API_KEY=SUA_CHAVE_API
GEMINI_MODEL=gemini-3.5-flash-lite
```

Execute o servidor:

```powershell
.\.venv\Scripts\python.exe app.py
```

O servidor estará disponível em:

http://localhost:5000

Por questões de segurança, o arquivo `.env` não deve ser enviado ao GitHub.

### 5. Executar o Front-end

Abra o arquivo `frontend/index.html` utilizando o Live Server.

Por padrão, o front-end utiliza os servidores hospedados no Render.

Para utilizar os servidores locais, configure os respectivos endereços nos arquivos:

* `frontend/js/api.js`
* `frontend/js/chatbot.js`

---

## ⚠️ Considerações

* O projeto possui finalidade exclusivamente acadêmica e educativa.
* Todos os candidatos e partidos apresentados são fictícios.
* O sistema não possui vínculo com a Justiça Eleitoral.
* Os votos são armazenados temporariamente e o simulador utiliza uma sessão compartilhada.
* O chatbot pode apresentar imprecisões, sendo recomendada a consulta a fontes oficiais.
* A apuração dos resultados e o armazenamento permanente dos votos não fazem parte da versão atual.

---

**Urna Cidadã — Unijorge | Engenharia de Software | 2026.2**
