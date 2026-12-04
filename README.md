# Jardim de Memórias

Jogo web de visita individual a um jardim no céu, em homenagem aos cachorros do autor. Nome provisório.

## Comece aqui

- [SDD vivo](docs/SDD.md): experiência, requisitos, arquitetura e decisões.
- [Fases de desenvolvimento](docs/FASES.md): tarefas pequenas, status e critérios de aceite.
- [Guia de conteúdo e arte](docs/CONTEUDO-E-ARTE.md): como acrescentar cachorros, lembranças e desenhos.

## Estado atual

Documentação inicial e base TypeScript + Phaser + Vite. A cena inicial apenas desenha um terreno provisório; movimento, cachorros e lembranças serão implementados nas próximas fases. Nenhum conteúdo real foi inventado ou publicado.

Validação em 04/12/2026: os cinco arquivos JSON e os links locais dos quatro documentos foram conferidos. A instalação de dependências não terminou por falhas de download no ambiente; ainda não há lockfile e o build e a cena no navegador não foram verificados. A fase 0 permanece aberta.

## Desenvolvimento

Use Node.js 24 e pnpm 11.

Neste ambiente Windows, a instalação padrão encontrou uma restrição de symlinks. A alternativa usada foi `pnpm install --ignore-scripts --node-linker=hoisted --store-dir node_modules/.cache/pnpm --config.package-import-method=copy`; ela superou essa restrição, mas foi interrompida após falhas de rede. Em uma máquina sem essa limitação, use os comandos normais abaixo.

```sh
pnpm install
pnpm dev
```

```sh
pnpm check
pnpm build
pnpm preview
```

`dev` inicia o desenvolvimento local. `check` verifica os tipos. `build` verifica os tipos e gera `dist/`. `preview` serve a versão compilada localmente; não é um servidor de produção.

## Organização

```text
docs/                   Especificação, fases e orientações de conteúdo
src/main.ts             Inicialização do jogo
src/game/GardenScene.ts  Cena do jardim
src/content/            Configuração do mapa e cadastros (ainda vazios)
src/styles.css          Página que contém o jogo
public/                 Sprites e cenário exportados para a web
dist/                   Resultado do build, gerado e ignorado pelo Git
```

Criar os módulos de movimento, comportamento e lembranças quando suas fases começarem. Não manter arquivos vazios para funcionalidades futuras.

## Publicação futura

GitHub guarda o projeto. Cloudflare Pages executará o build e publicará `dist/`. Fotos e vídeos otimizados ficarão no R2; os originais terão backup independente. Nenhuma conta, bucket, domínio ou integração foi criada nesta etapa.

## Atualização contínua

Ao concluir uma tarefa, registrar a verificação em `docs/FASES.md`. Ao mudar um comportamento ou uma decisão técnica, atualizar também `docs/SDD.md`. Conteúdo pessoal será fornecido pelo autor conforme o projeto avançar.
