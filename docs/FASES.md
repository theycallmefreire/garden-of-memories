# Fases de desenvolvimento

Atualizado em 06/12/2026. Uma fase só termina quando seus critérios forem verificados. Não há prazo estimado.

Status: `[ ]` pendente; `[x]` concluído; `[~]` feito, mas falta a conferência indicada. Arte provisória é permitida e deve ser identificada. Conteúdo real pode chegar em qualquer fase sem obrigar a refazer as regras.

## Como trabalhar uma tarefa

1. Ler a tarefa, o aceite da fase e as seções do [SDD](SDD.md) citadas.
2. Implementar o mínimo que cumpre o aceite; dados em `src/content/`, regras em `src/game/`.
3. Rodar `pnpm check`, `pnpm test` e `pnpm build`, e abrir com `pnpm dev`.
4. Marcar a tarefa e registrar a verificação no fim deste arquivo; atualizar o SDD se uma decisão ou comportamento mudou.

## Visão geral

| Fase | Objetivo | Estado |
| --- | --- | --- |
| 0 | Documentação e base | Concluída |
| 1 | Caminhar pelo jardim | Concluída |
| 2 | Visita pelo celular | Concluída |
| 3 | Primeiro cachorro de teste | Concluída |
| 4 | Uma interação completa | Concluída |
| 5 | Foto, vídeo e sorteio | Foto e sorteio prontos; falta vídeo |
| 6 | Muitos cachorros e conteúdo validado | — |
| 7 | Primeiro cachorro real e arte | Bibi aprovada; Sadan cadastrado (falta sua conferência); desenhos dependem do primo |
| 8 | Jardim com identidade | — |
| 9 | Publicar a primeira visita | — |
| 10 | Melhorias contínuas | — |

Primeira meta jogável: fases 1 a 4 — andar no computador e no celular até um cachorro de teste e abrir uma lembrança.

## Fase 0 — Documentação e base ✅

- [x] Consolidar o SDD vivo e separar decisões de propostas.
- [x] Criar este plano e o guia de conteúdo/arte.
- [x] Criar projeto TypeScript + Phaser + Vite com uma cena provisória.
- [x] Criar cadastros vazios para cachorros e lembranças.
- [x] Instalar dependências e registrar lockfile (`pnpm-lock.yaml`).
- [x] Executar verificação de tipos e build.
- [x] Abrir a base no navegador e verificar a inicialização.

Aceite: instruções reproduzíveis, build sem erro e cena inicial visível.

## Fase 1 — Caminhar pelo jardim ✅

Reformulada em 06/12/2026 (decisões D11–D13): a primeira versão funcionava, mas era um retângulo fixo do tamanho da tela, minúsculo no celular e sem espaço para 10+ cachorros.

- [x] 1.1 Ilha de formato orgânico num mundo maior que a tela, com barranco e nuvens em volta (provisórios).
- [x] 1.2 Câmera acompanha o visitante e para nos limites do mundo; perto da borda aparece o céu.
- [x] 1.3 Jogo ocupa a tela inteira, adapta-se a celular em pé/deitado e a computador; enquadramento pelo lado menor da tela; desenho em até 2× em telas densas.
- [x] 1.4 Visitante provisório no ponto inicial, virado para a direção do movimento, com balanço simples de passo.
- [x] 1.5 WASD (e setas como alternativa) com velocidade independente do FPS e diagonal normalizada.
- [x] 1.6 Área caminhável pelo formato da ilha, com margem da borda; troncos de árvores de teste sólidos; deslize em bordas e troncos.
- [x] 1.7 Profundidade pelos pés: visitante passa atrás das copas.
- [x] 1.8 Parar movimento ao perder foco, ocultar a aba ou sair do jardim; aviso “clique no jardim para começar” e dica de controles que some ao andar.
- [x] 1.9 Corrigir a suavização de tempo do Phaser que deixava o visitante lento a 30 FPS.
- [x] 1.10 Conferência do autor: abriu no próprio computador e caminhou até as bordas e árvores. Aprovado em 06/12/2026.

Aceite: caminhar com WASD/setas, respeitar bordas e troncos, câmera acompanhando, tela inteira em qualquer formato e recarregar no ponto inicial. Verificado por testes automáticos, em navegador e pelo autor no próprio computador.

## Fase 2 — Visita pelo celular

Depende da fase 1. Tela inteira, áreas seguras e orientação já foram resolvidas na fase 1.

- [x] 2.1 Controle analógico no canto inferior (aparece onde o polegar toca, dentro da metade inferior), com área de toque confortável e direção proporcional.
- [x] 2.2 Tratar soltar o dedo, cancelar o toque, segundo dedo, perder foco e girar a tela sem direção presa.
- [x] 2.3 Trocar o aviso “controle por toque chega na próxima etapa” por uma dica curta de como andar.
- [x] 2.4 Garantir que tocar fora do controle fique livre para interagir (preparação da fase 4). O manche só aparece se o toque começar na metade de baixo da tela; a de cima fica livre.
- [x] 2.5 Conferência em celular real: o autor testou em 07/12/2026 e funcionou normalmente. Modelo do aparelho, FPS e tempo de entrada ainda não foram registrados (pendente para a fase 6, junto com o teste de carga).

Aceite: andar no celular sem rolagem, zoom acidental nem direção presa; registrar aparelho/navegador usados. Emulação não substitui a conferência em aparelho real.

Implementação: `src/game/touch.ts` (`TouchControls`) cria um manche virtual (dois `div`s posicionados onde o dedo toca) e expõe a mesma interface `direction()` do teclado (`src/game/controls.ts`). As direções do teclado e do toque são somadas em `GardenScene.update`; `stepFor` (`src/game/movement.ts`) agora trata a magnitude da direção como intensidade (de 0 a 1) em vez de sempre normalizar para velocidade máxima — por isso o teclado continua em velocidade cheia (vetores unitários ou diagonal normalizada) e o manche anda mais devagar quanto mais perto o dedo estiver do centro, até o raio máximo de 56px. Testado com 22 testes automáticos (`tests/touch.test.mjs` cobre metade de cima ignorada, proporcionalidade, soltar o dedo, segundo dedo, mouse/caneta, perda de foco/aba/orientação e `destroy()`) e em navegador com toques reais emulados (Chrome, viewport de celular): manche aparece no ponto certo, visitante anda na direção e velocidade esperadas, para ao soltar. Conferido pelo autor num celular real.

## Fase 3 — Primeiro cachorro de teste

Depende da fase 1; validar toque após a fase 2.

- [x] 3.1 Criar cachorro provisório claramente marcado como teste, cadastrado em `dogs.json` (`cachorro-teste-01`, "Rascunho", `"test": true`).
- [x] 3.2 Usar posição inicial configurável e fixa por nova sessão.
- [x] 3.3 Alternar passeio e pausa com durações variáveis, decididas em intervalos (não a cada quadro).
- [x] 3.4 Escolher destinos caminháveis e mover com a mesma área caminhável do visitante (`createWalkable`).
- [x] 3.5 Implementar aproximação/acompanhamento com distância mínima.
- [x] 3.6 Retomar passeio e recuperar situações de bloqueio sem teletransporte visível.
- [x] 3.7 Profundidade pelos pés também para o cachorro (passa atrás de copas e do visitante).
- [x] 3.8 Conferência do autor: observou o cachorro passeando e acompanhando. Pediu um ajuste (o cachorro nunca desistia de seguir, ver registro) e aprovou depois da correção, em 07/12/2026.

Implementação: `src/game/dog.ts` (`Dog`) guarda só o comportamento — estados `resting` (descansando), `wandering` (passeando) e `following` (acompanhando) — e reutiliza `moveVisitor` e a área caminhável, então desliza em troncos e bordas como o visitante. `src/game/dogVisual.ts` (`ProvisionalDog`) é só a aparência provisória. O perfil fica em `dogs.json` → `behavior`: `speed` (passeio), `followSpeed` (trote ao acompanhar, abaixo da velocidade do visitante), `restMs`/`wanderMs` (faixas sorteadas), `wanderRadius` (distância máxima de onde nasceu), `approachRadius` (começa a acompanhar), `followDistance` (distância que mantém), `loseInterestRadius` (desiste por distância), `followMs` (cansa depois desse tempo) e `cooldownMs` (ignora o visitante por um tempo depois de desistir). Ao chegar no destino ou ao lado do visitante, o último passo desacelera, para não tremer. Se ficar 1,2 s sem avançar rumo ao destino, escolhe outro. O sorteio de cada cachorro é semeado pelo id.

Aceite: observar vários ciclos sem atravessar obstáculos nem perseguir um ponto inalcançável indefinidamente. Testar transições com tempo/aleatoriedade controlados. Verificado por 9 testes automáticos com sorteio determinístico (`tests/dog.test.mjs`) e no navegador; conferido pelo autor.

## Fase 4 — Uma interação completa

Depende da fase 3.

- [x] 4.1 Detectar proximidade e mostrar brilho/contorno (halo amarelo que pulsa devagar) e um aviso em texto ("Rascunho está aqui…").
- [x] 4.2 Abrir painel por clique/toque no cachorro próximo. O toque num cachorro não vira manche, mesmo na metade de baixo da tela.
- [x] 4.3 Adicionar alternativa de interação por teclado: **E** ou **Espaço** abrem a lembrança do cachorro mais próximo.
- [x] 4.4 Exibir um texto de teste explicitamente identificado (`lembranca-teste-01`, com a etiqueta "Conteúdo de teste, provisório").
- [x] 4.5 Pausar a visita enquanto o painel estiver aberto (cachorros, nuvens e visitante param; teclas e manche são soltos).
- [x] 4.6 Fechar por botão, Esc ou toque fora do cartão, e devolver o foco ao jardim no mesmo ponto.
- [x] 4.7 Conferência do autor no computador e no celular: aprovada em 07/12/2026.

Aceite: interação funciona em computador e celular; fora do raio não abre; cliques repetidos não criam painéis duplicados.

Implementação: `src/game/interaction.ts` decide quem está ao alcance (`nearestWithin`) e quem foi clicado (`hitTest`), sem Phaser. O alcance fica em `garden.json` → `interaction`: `radius` 110 (cobre o cachorro que está te acompanhando a 70), `hitRadius` 40 em volta do corpo e `bodyOffsetY` 14 (o corpo fica acima dos pés). `src/game/memories.ts` escolhe a lembrança (por enquanto a primeira do cachorro; o sorteio é da fase 5) e divide o texto em parágrafos. `src/ui/memoryPanel.ts` usa o `<dialog>` modal do navegador, que prende o foco e fecha com Esc, e escreve o conteúdo sempre como texto, nunca como HTML. A cena registra o clique/toque antes dos controles; se acertou um cachorro, o mesmo toque não liga o manche. Também ficou mais robusto o manche: se o navegador recusar "capturar" o dedo, ele funciona mesmo assim, em vez de travar.

## Fase 5 — Foto, vídeo e sorteio

Depende da fase 4.

- [x] 5.1 Validar cadastro de lembranças e vínculo com cachorro (nos testes: cachorro existente, tipo, texto, arquivo da foto existindo em `public/`, descrição e tamanho).
- [x] 5.2 Exibir foto com descrição acessível (`alt`).
- [ ] 5.3 Exibir capa de vídeo e carregar vídeo somente após ação explícita.
- [ ] 5.4 Interromper/liberar vídeo ao fechar.
- [x] 5.5 Sortear dentro do cachorro, mostrando todas antes de repetir e nunca a mesma em seguida. (Contexto — objeto ou lugar — fica para quando existirem objetos especiais, fase 8.)
- [x] 5.6 Tratar conjunto vazio, uma única lembrança e foto indisponível ("Não foi possível carregar esta foto." + "Tentar de novo"). Vídeo indisponível entra com 5.3.
- [x] 5.7 Persistir histórico local com fallback se o armazenamento falhar (`localStorage`; bloqueado ou corrompido, segue só durante a visita).

Implementação: `MemoryHistory` em `src/game/memories.ts` (sorteio + histórico) e `src/ui/memoryPanel.ts` (foto com `alt`, largura/altura reservadas para não pular, erro com "tentar de novo"). Fotos ficam em `public/lembrancas/<cachorro>/`, copiadas **sem metadados** (as originais tinham dados do celular).

Aceite: foto, vídeo e texto funcionam; aba de rede confirma ausência de download de vídeos na entrada. Testar seleção, isolamento por cachorro, esgotamento e fallback de contexto.

## Fase 6 — Muitos cachorros e conteúdo validado

Nova em 06/12/2026: o jardim terá pelo menos 10 cachorros. Depende das fases 3 e 5.

- [ ] 6.1 Validar `garden.json`, `dogs.json` e `memories.json` nos testes: campos obrigatórios, IDs únicos, posições caminháveis, lembranças apontando para cachorros existentes. Cadastro inválido faz `pnpm test` falhar com mensagem clara.
- [ ] 6.2 Teste de carga com 12 cachorros de teste passeando ao mesmo tempo; medir FPS no aparelho de referência.
- [ ] 6.3 Planejar o mapa com o autor: regiões, lugares favoritos e posições iniciais; ajustar o tamanho da ilha se faltar espaço.
- [ ] 6.4 Cachorros não se sobrepõem nem se aglomeram no mesmo ponto.

Aceite: 12 cachorros sem queda abaixo de 30 FPS no aparelho de referência; um cadastro errado é barrado antes de publicar.

## Fase 7 — Primeiro cachorro real e arte

Depende do fluxo básico e do primeiro material do autor/primo.

- [x] 7.1 Cadastrar nome, apresentação, posição e perfil reais: **Bibi** (07/12/2026), clonada do cachorro de teste, que continua no jardim a pedido do autor.
- [ ] 7.2 Importar um sprite de teste baseado no desenho autorizado.
- [ ] 7.3 Ajustar escala, alinhamento pelos pés, colisão e profundidade.
- [ ] 7.4 Trocar o visitante provisório (`src/game/visitor.ts`) pelo sprite do visitante.
- [ ] 7.5 Acrescentar animações gradualmente.
- [x] 7.6 Associar primeiras lembranças reais: 3 textos com as palavras do autor e 4 fotos da Bibi.
- [x] 7.7 Conferir com o autor se o jeito do cachorro faz sentido: Bibi aprovada em 07/12/2026 ("ficou perfeito"). Revisar o enquadramento da câmera quando chegarem os sprites reais.

Enquanto os desenhos não chegam, cada cachorro tem uma **aparência provisória própria** (`appearance` em `dogs.json`: estilo, porte, cores e pose de descanso). A Bibi é uma poodle pequena (80% do tamanho), cacheada, cinza-clara com orelhas escuras, que descansa deitada com a patinha na boca.

Como o jeito da Bibi virou comportamento:

| O que o autor contou | No jogo |
| --- | --- |
| Pequena e fofinha, cinza | Poodle provisória com 80% do porte, pelo de cachos, orelhas cinza-escuras |
| Costumava não andar muito | Passeia devagar (55), perto de casa (110), e descansa de 7 a 15 s entre passeios curtos |
| Vivia deitada com a patinha na boca | Pose de descanso: deitada, olhos fechados, patinha encostada na boca |
| Muito doce | Vem até o visitante quando ele chega perto e acompanha um pouquinho (4 a 8 s), depois volta a deitar |
| Saía correndo louca quando ouvia o carro da melancia | A cada 45–90 s o "carro passa": aparece um "!" sobre ela, ela larga tudo (até o visitante) e corre (230, mais rápido que o visitante) até a fatia de melancia, come de 6 a 10 s e depois deita |

Aceite: primeiro cachorro reconhecível e conteúdo correto, sem depender de editar a lógica compartilhada. Repetir este ciclo para cada cachorro novo.

### Sadan (segundo cachorro real, 07/12/2026)

- [x] Cadastro, aparência provisória, comportamento e lembranças.
- [~] Conferência do autor.

Ele trouxe três recursos novos, que servem para os próximos: **várias manias por cachorro** (`treats`, cada uma com seu relógio), **objetos fixos no jardim** (a rede e a cadeira ficam sempre lá; a melancia só aparece na hora) e **lembranças compartilhadas** (`dogIds`: a foto do Sadan com a Meg já aparece para os dois quando a Meg for cadastrada).

| O que o autor contou | No jogo |
| --- | --- |
| O maior que ele já teve, ~100 kg, raça desconhecida | Desenho provisório "grandão" com 155% do porte médio — o maior do jardim (há um teste garantindo) |
| Branco com manchas amarelas e uma digital no meio da testa | Corpo branco com manchas amarelas, orelhas amarelas caídas, focinho escuro e a marca em forma de digital na testa |
| Bem calmo, dormia bastante | Passeia devagar (60) e dorme de 12 a 25 s entre passeios curtos, deitado de olho fechado |
| Adorava que coçassem as costas; ia se esfregar embaixo da rede | A cada 40–80 s vai até a rede listrada e fica se esfregando embaixo dela |
| Se coçava se esfregando no chão e ficava fofinho | Em ~30% dos descansos, primeiro rola de barriga pra cima, balançando, por 3–6 s |
| Gostava de sentar nas cadeiras (e a vó não deixava muito) | A cada 50–100 s vai até a cadeira azul, senta e fica um pouco |
| Praticamente nem ligava para as pessoas | Só percebe o visitante bem de perto e acompanha pouco (2,5–5 s), depois demora a dar atenção de novo |

Fugir atrás do tio, as brigas na rua e o cheiro de carniça ficaram como histórias, não como comportamento. São 10 textos reescritos a partir das palavras do autor, um detalhe da vida dele por vez, e 4 fotos (uma com a Meg).

## Fase 8 — Jardim com identidade

Depende do movimento e do padrão visual testado.

- [ ] 8.1 Substituir grama, terra, árvores, barranco e nuvens por arte do projeto.
- [ ] 8.2 Animar conjuntos de grama atravessados sem acumular efeitos.
- [ ] 8.3 Acrescentar primeiro objeto ou lugar com lembrança contextual.
- [ ] 8.4 Acrescentar efeitos sonoros opcionais, se aprovados pelo autor.

Aceite: caminhar atrás de copas e respeitar troncos com a arte final; objetos especiais têm resposta clara; efeitos não atrapalham toque, leitura ou redução de movimento.

## Fase 9 — Publicar a primeira visita

Depende de um ciclo completo jogável. Não exige todos os cachorros/artes prontos.

- [ ] 9.1 Criar/conectar repositório GitHub exclusivo do projeto.
- [ ] 9.2 Configurar preview e produção na Pages.
- [ ] 9.3 Preparar R2, domínio de mídia e cache para as cópias publicáveis.
- [ ] 9.4 Publicar mídias antes de referenciá-las nos cadastros.
- [ ] 9.5 Configurar HTTPS, headers e permissões de publicação.
- [ ] 9.6 Verificar referências, erros de carregamento e backup dos originais.
- [ ] 9.7 Medir download inicial, tempo de entrada e FPS em aparelho registrado.
- [ ] 9.8 Testar rollback sem quebrar mídia existente.

Aceite: link público abre visita funcional; não há segredo no build; falha de uma mídia permite continuar; medições registradas e comparadas com as metas do SDD.

## Fase 10 — Melhorias contínuas

- [ ] Acrescentar cachorros um por vez, seguindo o ciclo da fase 7.
- [ ] Acrescentar/otimizar lembranças e conferir vínculos.
- [ ] Ajustar personalidades a partir das observações do autor.
- [ ] Revisar dependências, uso de armazenamento e backup periodicamente.

Aceite por atualização: conteúdo validado, fluxo principal preservado, registro do que mudou.

## Registro de execução

| Data | Entrega | Verificação | Limitações |
| --- | --- | --- | --- |
| 04/12/2026 | Documentação inicial e arquivos da base | Cinco JSON válidos e links locais dos quatro documentos conferidos com Node.js | Instalação interrompida após falhas de download; sem lockfile; tipos/build/browser não verificados |
| 05/12/2026 | Instalação concluída e primeira versão da fase 1 (retângulo fixo, WASD, limites) | Com Node 24 e pnpm 11 a partir do lockfile: `check` sem erros, 5 testes passando, build igual ao `dist/` existente; cena aberta em Chrome sem erros | Mundo do tamanho da tela; no celular o jogo ficava com 358 px de largura |
| 06/12/2026 | Fase 1 reformulada (ilha, câmera, tela inteira, colisão, profundidade, setas) | `pnpm check` sem erros; 14 testes passando; build de ~362 KB comprimidos; Chrome em 1280×800 e celular emulado 390×844 e 844×390 (3×): sem erros, câmera seguindo, barranco e céu na borda, tronco sólido, visitante atrás da copa, dica de controles aparece ao focar e some ao andar | Chrome sem placa de vídeo (FPS não representativo); sem aparelho real; faltava a conferência 1.10 do autor |
| 06/12/2026 | Fase 1 aprovada pelo autor no próprio computador (`rodar-jogo.cmd`, Node portátil incluído) | Conferência direta do autor: "testei e está perfeito por enquanto" | — |
| 06/12/2026 | Fase 2: controle analógico de toque (`src/game/touch.ts`), `stepFor` com intensidade proporcional, dica de toque atualizada | `pnpm check` sem erros; 22 testes passando (8 novos de toque); build de ~361 KB comprimidos; navegador com toques reais emulados (viewport de celular): manche aparece só na metade de baixo, segue o dedo, anda proporcional à distância, para ao soltar | Chrome sem placa de vídeo; sem aparelho real; falta 2.5 — medir num celular de verdade |
| 07/12/2026 | Fase 2 conferida pelo autor num celular real | Conferência direta do autor: "testei e funcionou normalmente" | Modelo/FPS do aparelho não registrados |
| 07/12/2026 | Fase 3: cachorro de teste (`src/game/dog.ts`, `src/game/dogVisual.ts`, `dogs.json`) | `pnpm check` sem erros; 31 testes passando (9 novos do cachorro: cadastro, nascimento fixo, ciclo descanso/passeio, 5 min sem sair da ilha nem teletransportar, acompanhamento parado e andando, desistência, parede no caminho, sem tremor); no navegador: descansa ~2 s, passeia, acompanha a 70 de distância e desiste quando o visitante se afasta | Chrome sem placa de vídeo; falta conferência 3.8 do autor |
| 07/12/2026 | Correção relatada pelo autor: cachorro nunca desistia de acompanhar (trote 150 ≈ visitante 160) | Tempo de acompanhamento (`followMs` 8–15 s), intervalo ignorando o visitante (`cooldownMs` 6–12 s), trote 135; 32 testes passando (2 novos: despistar andando sem parar; cansar e voltar a seguir depois do intervalo). Em 20 simulações andando sem parar, o cachorro desistiu entre 8 e 15 s | — |
| 07/12/2026 | Fase 3 aprovada pelo autor depois do ajuste do acompanhamento | Conferência direta do autor | — |
| 07/12/2026 | Fase 4: brilho e aviso ao chegar perto, painel de lembrança (clique, toque, E/Espaço), pausa, fechar por botão/Esc/fora, lembrança de teste | `pnpm check` sem erros; 39 testes passando (7 novos: alcance, clique no corpo, cadastro de lembranças, lembrança só do próprio cachorro, parágrafos, manche sem captura); no navegador (computador e celular emulado): brilho e aviso aparecem ao chegar perto, E/Espaço/clique/toque abrem um único painel, jardim pausa e WASD não move com o painel aberto, Esc/botão fecham e devolvem o foco, toque no cachorro na metade de baixo não liga o manche, toque no chão ainda liga | Chrome sem placa de vídeo; falta conferência 4.7 do autor |
| 07/12/2026 | Fase 4 aprovada pelo autor | Conferência direta do autor | — |
| 07/12/2026 | Bibi, o primeiro cachorro real: cadastro, aparência provisória (poodle, patinha na boca), chamado do carro da melancia, 3 textos e 4 fotos; fase 5 sem vídeo (foto, sorteio sem repetição, histórico local, foto indisponível) | `pnpm check` sem erros; 44 testes passando (5 novos: aparência e chamado válidos, corrida até a melancia sem teletransporte, chamado vence o acompanhamento, sorteio sem repetir, histórico persistente e com navegador bloqueado); no navegador: 7 aberturas mostraram as 7 lembranças sem repetir, melancia aparece com o "!" e ela corre até lá, pose deitada, foto com falha simulada mostra aviso e carrega no "tentar de novo" | Chrome sem placa de vídeo; falta conferência 7.7 do autor; sem vídeos ainda |
| 07/12/2026 | Bibi aprovada pelo autor | Conferência direta do autor | — |
| 07/12/2026 | Sadan: cadastro, desenho grandão com a digital na testa (em pé, dormindo, de barriga pra cima, sentado na cadeira, embaixo da rede), várias manias com objetos fixos (rede, cadeira), rolar no chão, 10 textos e 4 fotos, lembrança compartilhada com a Meg; área de clique proporcional ao porte | `pnpm check` sem erros; 49 testes passando (5 novos: Sadan maior de todos e pouco ligado ao visitante, rede e cadeira uma por vez sem teletransporte, rolar só no começo do descanso, clique em cachorro grande, lembrança compartilhada vista por um conta para o outro); no navegador: todas as poses, rede e cadeira no cantinho dele, clique alto no corpo abre, foto em pé com a Meg inteira no celular | Chrome sem placa de vídeo; falta sua conferência; a Meg ainda não está cadastrada |

Próxima tarefa: **sua conferência do Sadan**, depois o próximo cachorro (a Meg já tem uma lembrança esperando) ou **5.3/5.4 — vídeos**, quando houver um vídeo.
