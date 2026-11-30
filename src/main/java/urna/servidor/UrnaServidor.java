
package urna.servidor;

import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import urna.controladores.UrnaControlador;
import urna.modelos.Candidato;

public class UrnaServidor {

    private UrnaControlador urna = new UrnaControlador();

    public void iniciar() throws IOException {

        int porta = 8080;

        if (System.getenv("PORT") != null) {
            porta = Integer.parseInt(System.getenv("PORT"));
        }

        HttpServer servidor = HttpServer.create(
            new InetSocketAddress("0.0.0.0", porta), 0
        );

        // Disponibiliza os candidatos
        servidor.createContext("/candidatos", requisicao -> {

            requisicao.getResponseHeaders().set(
                "Access-Control-Allow-Origin", "*"
            );

            String resposta = "[";

            for (Candidato candidato : urna.getCandidatos()) {

                resposta += "{";
                resposta += "\"nome\":\"" + candidato.getNome() + "\",";
                resposta += "\"nomeUrna\":\"" + candidato.getNomeUrna() + "\",";
                resposta += "\"cargo\":\"" + candidato.getCargo() + "\",";
                resposta += "\"partido\":\"" + candidato.getPartido() + "\",";
                resposta += "\"foto\":\"" + candidato.getFoto() + "\",";
                resposta += "\"perfil\":\"" + candidato.getPerfil() + "\",";
                resposta += "\"numero\":" + candidato.getNumero();
                resposta += "},";
            }

            if (resposta.endsWith(",")) {
                resposta = resposta.substring(0, resposta.length() - 1);
            }

            resposta += "]";

            byte[] dados = resposta.getBytes(StandardCharsets.UTF_8);

            requisicao.getResponseHeaders().set(
                "Content-Type", "application/json; charset=UTF-8"
            );

            requisicao.sendResponseHeaders(200, dados.length);
            requisicao.getResponseBody().write(dados);
            requisicao.close();
        });

        // Recebe e registra os votos
        servidor.createContext("/voto", requisicao -> {

            requisicao.getResponseHeaders().set(
                "Access-Control-Allow-Origin", "*"
            );

            requisicao.getResponseHeaders().set(
                "Access-Control-Allow-Methods", "POST, OPTIONS"
            );

            requisicao.getResponseHeaders().set(
                "Access-Control-Allow-Headers", "Content-Type"
            );

            if (requisicao.getRequestMethod().equals("OPTIONS")) {
                requisicao.sendResponseHeaders(204, -1);
                requisicao.close();
                return;
            }

            if (!requisicao.getRequestMethod().equals("POST")) {
                requisicao.sendResponseHeaders(405, -1);
                requisicao.close();
                return;
            }

            String corpo = new String(
                requisicao.getRequestBody().readAllBytes(),
                StandardCharsets.UTF_8
            );

            corpo = corpo.replaceAll("\\s+", "");

            String cargo = urna.getCargoAtual().toUpperCase();

            if (urna.isVotacaoFinalizada() ||
                !corpo.contains("\"cargo\":\"" + cargo + "\"")) {

                requisicao.sendResponseHeaders(409, -1);
                requisicao.close();
                return;
            }

            try {

                if (corpo.contains("\"branco\":true")) {

                    urna.votarBranco();

                } else {

                    if (!corpo.contains("\"numero\":")) {
                        throw new NumberFormatException();
                    }

                    String numero = corpo.split("\"numero\":", 2)[1];

                    numero = numero.split("[,}]", 2)[0];
                    numero = numero.replace("\"", "");

                    if (!numero.matches("[0-9]+")) {
                        throw new NumberFormatException();
                    }

                    int numeroDigitado = Integer.parseInt(numero);

                    urna.confirmarVoto(numeroDigitado);
                }

            } catch (NumberFormatException erro) {

                requisicao.sendResponseHeaders(400, -1);
                requisicao.close();
                return;
            }

            System.out.println("Voto registrado para " + cargo);
            System.out.println("Total de votos: "
                + urna.getVotosRegistrados().size());

            String resposta = "{\"sucesso\":true}";

            byte[] dados = resposta.getBytes(StandardCharsets.UTF_8);

            requisicao.getResponseHeaders().set(
                "Content-Type", "application/json; charset=UTF-8"
            );

            requisicao.sendResponseHeaders(200, dados.length);
            requisicao.getResponseBody().write(dados);
            requisicao.close();
        });

        // Reinicia a sessão de votação
        servidor.createContext("/reiniciar", requisicao -> {

            requisicao.getResponseHeaders().set(
                "Access-Control-Allow-Origin", "*"
            );

            requisicao.getResponseHeaders().set(
                "Access-Control-Allow-Methods", "POST, OPTIONS"
            );

            requisicao.getResponseHeaders().set(
                "Access-Control-Allow-Headers", "Content-Type"
            );

            if (requisicao.getRequestMethod().equals("OPTIONS")) {
                requisicao.sendResponseHeaders(204, -1);
                requisicao.close();
                return;
            }

            if (!requisicao.getRequestMethod().equals("POST")) {
                requisicao.sendResponseHeaders(405, -1);
                requisicao.close();
                return;
            }

            urna.reiniciarVotacao();

            System.out.println("Nova sessão de votação iniciada.");

            requisicao.sendResponseHeaders(204, -1);
            requisicao.close();
        });

        // Verifica se o servidor está online
        servidor.createContext("/", requisicao -> {

            String resposta = "Servidor Java do Urna Cidada online!";

            byte[] dados = resposta.getBytes(StandardCharsets.UTF_8);

            requisicao.getResponseHeaders().set(
                "Content-Type", "text/plain; charset=UTF-8"
            );

            requisicao.sendResponseHeaders(200, dados.length);
            requisicao.getResponseBody().write(dados);
            requisicao.close();
        });

        servidor.start();

        System.out.println("Servidor iniciado na porta " + porta);
    }
}