# Jardim de Memórias

Jogo web de visita individual a um jardim no céu, em homenagem aos cachorros do autor. Nome provisório.

## Comece aqui

- [SDD vivo](docs/SDD.md): experiência, decisões, requisitos, arquitetura e estado de cada requisito.
- [Fases de desenvolvimento](docs/FASES.md): tarefas pequenas, status, critérios de aceite e registro de verificações.
- [Guia de conteúdo e arte](docs/CONTEUDO-E-ARTE.md): como acrescentar cachorros, lembranças e desenhos.

## Estado atual

Fase 1 concluída em 06/12/2026: dá para caminhar por uma ilha no céu maior que a tela, com a câmera acompanhando o visitante. O jogo ocupa a tela inteira no computador e no celular, a borda e os troncos são sólidos, e o visitante passa atrás das copas. Toda a arte é provisória e será trocada pelos desenhos do primo do autor.

Ainda não existem cachorros, lembranças nem controle por toque. No celular a tela aparece corretamente, mas só será possível andar depois da fase 2. Nenhum conteúdo real foi inventado ou publicado.

## Desenvolvimento

### Jeito mais fácil no Windows (sem instalar nada)

Dê dois cliques em `rodar-jogo.cmd`. Ele usa o Node.js que fica em `tools/node/node.exe` (assinado pela OpenJS Foundation, baixado em 06/12/2026 e ignorado pelo Git), inicia o Vite e abre o jogo no navegador em `http://127.0.0.1:5173/`. Para parar, feche a janela preta. As dependências em `node_modules/` precisam estar instaladas. O Go Live do VS Code não funciona: o jogo é TypeScript e precisa do Vite.

### Com Node.js e pnpm instalados

Use Node.js 24 e pnpm 11.

```sh
pnpm install
pnpm dev        # desenvolvimento local em http://127.0.0.1:5173
```

```sh
pnpm check      # verifica os tipos
pnpm test       # testes de movimento, colisão, câmera e cadastro do jardim
pnpm build      # verifica os tipos e gera dist/
pnpm preview    # serve dist/ localmente; não é servidor de produção
```

Controles no computador: clique no jardim e use **W A S D** ou as **setas**.

Se `pnpm install` falhar no Windows por restrição de symlinks, a alternativa usada em 04/12/2026 foi `pnpm install --node-linker=hoisted --config.package-import-method=copy` (copia os pacotes em vez de criar links).

## Organização

```text
docs/                    Especificação, fases e orientações de conteúdo
src/main.ts              Cria o jogo e ajusta o canvas à tela inteira
src/game/GardenScene.ts  Cena do jardim: nuvens, ilha, árvores, câmera e laço do jogo
src/game/terrain.ts      Formato da ilha e área caminhável (compartilhada com os cachorros)
src/game/movement.ts     Passo independente do FPS e deslize em obstáculos
src/game/controls.ts     Teclado (WASD e setas)
src/game/view.ts         Zoom pelo tamanho da tela e limite de resolução
src/game/visitor.ts      Visitante provisório; será trocado por sprite
src/content/             garden.json (mapa), dogs.json e memories.json (ainda vazios)
src/styles.css           Tela inteira e textos sobrepostos ao jogo
rodar-jogo.cmd           Atalho para rodar o jogo no Windows sem instalar o Node
tools/                   Node.js portátil usado pelo atalho (ignorado pelo Git)
tests/                   Testes automáticos (node --test)
public/                  Sprites e cenário exportados para a web
dist/                    Resultado do build, gerado e ignorado pelo Git
```

Para mudar o mapa (tamanho, contorno da ilha, árvores, terra, ponto inicial, enquadramento), edite `src/content/garden.json` e rode `pnpm test`: os testes conferem se o ponto inicial é caminhável e se as árvores estão dentro da ilha.

Criar os módulos de comportamento e lembranças quando suas fases começarem. Não manter arquivos vazios para funcionalidades futuras.

## Publicação futura

GitHub guarda o projeto. Cloudflare Pages executará o build e publicará `dist/`. Fotos e vídeos otimizados ficarão no R2; os originais terão backup independente. Nenhuma conta, bucket, domínio ou integração foi criada até agora.

## Atualização contínua

Ao concluir uma tarefa, registrar a verificação em `docs/FASES.md`. Ao mudar um comportamento ou uma decisão técnica, atualizar também `docs/SDD.md`. Conteúdo pessoal será fornecido pelo autor conforme o projeto avançar.
