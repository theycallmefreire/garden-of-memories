# Conteúdo e arte

Não é necessário reunir tudo antes de começar. Entregar um cachorro e algumas lembranças permite completar o primeiro ciclo.

## Ficha para cada cachorro

Copie e preencha em seu arquivo separado; campos desconhecidos podem ficar pendentes.

```text
Nome:
Como você gostaria de apresentá-lo:
Aparência e detalhes que não podem faltar:
Como andava:
Energia e frequência de descanso:
Como se aproximava das pessoas:
Gostava de acompanhar você? De que jeito?
Manias e brincadeiras:
Lugar inicial desejado no jardim (perto de quê, ou de quem):
Lugares/objetos especiais:
Fotos de referência para o desenho:
Fotos e vídeos para publicar:
Textos/recados:
Algum material que deve continuar privado:
```

## Cada lembrança

Registrar cachorro, tipo (foto/vídeo/texto), arquivo ou texto, descrição acessível e contexto opcional (brinquedo, árvore, cantinho etc.). Os originais permanecem em backup; publicar somente cópias selecionadas e otimizadas. Remover localização e metadados desnecessários das cópias públicas.

IDs serão estáveis, como `cachorro-01` e `lembranca-001`; não usar nome do arquivo como única identidade. Só cadastrar dados reais quando forem enviados. O cachorro e a lembrança de teste, marcados com `"test": true`, continuam no jardim junto dos reais (decisão do autor). Os cachorros reais, por ordem de chegada: Bibi e Sadan.

Uma foto ou história com mais de um cachorro vira uma **lembrança compartilhada**: aparece para cada um deles (a foto do Sadan com a Meg já espera a Meg). Histórias longas podem ser contadas de uma vez; elas são divididas em lembranças curtas, um detalhe da vida por vez, mantendo os fatos e o jeito de contar do autor.

Fotos: pode mandar do jeito que estiverem (pela conversa ou numa pasta). Elas são copiadas para `public/lembrancas/<cachorro>/` **sem metadados** (data, aparelho, localização) e recebem uma descrição curta para quem não enxerga a imagem. Lembrete: quando o site for publicado, ele é público; fotos com pessoas aparecem para quem visitar.

Para textos: pode escrever à vontade, como uma carta ou um recado. Uma linha em branco separa parágrafos. Um título curto é opcional (por exemplo, "O dia em que ela fugiu para a praia"). O texto aparece exatamente como foi escrito.

## Aparência provisória

Manias com lugar viram objetos no jardim: a melancia da Bibi aparece só na hora; a rede e a cadeira do Sadan ficam sempre lá. Um mesmo cachorro pode ter várias.

Até os desenhos chegarem, cada cachorro ganha um desenho simples com o porte, as cores e o jeito de descansar dele, só para reconhecer quem é quem. Basta contar como ele era ("pequena, cinza, vivia deitada com a patinha na boca").

## Posições no jardim

O jardim é uma ilha no céu maior que a tela; a câmera acompanha o visitante. Posições são guardadas em unidades do mundo (hoje 3600 × 2800, com a ilha mais ou menos entre x 590–3080 e y 430–2310). Não é preciso saber números: basta descrever o lugar (“perto da árvore grande”, “na beira, olhando as nuvens”) e a posição é ajustada no cadastro. Com pelo menos 10 cachorros, vale pensar em cantinhos diferentes para cada um.

## Primeiro pacote de desenhos

1. Um cachorro em uma pose parada.
2. Uma árvore completa, com tronco/base identificáveis.
3. Um personagem visitante em uma pose (de frente; depois costas e lado).
4. Um pequeno conjunto de grama.

Testar escala e perspectiva antes de pedir todos os quadros. Depois acrescentar frente/costas/esquerda/direita e 2–4 quadros de caminhada por direção, ajustando conforme o desenho funcionar. Não espelhar automaticamente marcas assimétricas do cachorro.

Os pés (ou a base) de cada desenho são o ponto de referência: é por eles que o jogo decide quem fica na frente de quem e onde o corpo colide. A arte atual do jogo (visitante, árvores, nuvens, barranco) é provisória e serve só para testar tamanho e câmera.

Desenhos digitalizados ou feitos digitalmente são aceitos. Guardar original em boa resolução e exportar PNG/WebP com transparência para teste. Manter quadro consistente e patas alinhadas. Preservar traços, cores e irregularidades do desenho infantil. Não há tamanho definitivo obrigatório de sprite nesta etapa.

## Quando um material chegar

- Identificar o cachorro e a autorização de publicação.
- Guardar o original fora da pasta pública e do histórico Git de arquivos grandes.
- Criar cópia otimizada e conferir visualmente.
- Atualizar cadastro e referências.
- Conferir a visita e marcar a tarefa correspondente em FASES.md.
- Atualizar o SDD somente se o material mudar uma regra/decisão do jogo.
