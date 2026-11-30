FROM eclipse-temurin:17-jdk

WORKDIR /app

COPY src ./src

RUN mkdir -p target/classes

RUN javac -encoding UTF-8 -d target/classes \
    src/main/java/urna/modelos/*.java \
    src/main/java/urna/controladores/*.java \
    src/main/java/urna/servidor/*.java \
    src/main/java/urna/Main.java

EXPOSE 10000

CMD ["java", "-Dfile.encoding=UTF-8", "-cp", "target/classes", "urna.Main"]