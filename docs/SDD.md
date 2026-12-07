# SDD — Jardim de Memórias

Versão: 0.7.0  
Atualizado em: 07/12/2026  
Estado: fases 1 a 4 concluídas; fase 5 sem vídeo. Dois cachorros reais, Bibi e Sadan, cada um com comportamento, aparência provisória e lembranças próprias; o cachorro de teste continua no jardim  
Nome do projeto: provisório

## 1. Propósito

Criar um lugar acessível pelo navegador para o autor e outras pessoas visitarem seus cachorros que faleceram. Caminhar pelo jardim, reconhecer os jeitos de cada cachorro e encontrar fotos, vídeos e textos pessoais constitui a experiência central.

O sucesso é uma visita acolhedora e simples de usar em computador e celular. Não haverá obrigação de completar tarefas, pontuação ou competição na primeira versão.

## 2. Decisões confirmadas pelo autor

| ID | Data | Decisão |
| --- | --- | --- |
| D01 | 04/12/2026 | Cada pessoa terá sua própria visita. Não há multiplayer ou presença compartilhada. |
| D02 | 04/12/2026 | Visual 2D visto de cima, com personagens desenhados. |
| D03 | 04/12/2026 | Sprites serão baseados em desenhos do primo do autor, preservando a aparência de desenho de criança. |
| D04 | 04/12/2026 | Terreno com grama, partes de terra, árvores e pequenos conjuntos de grama animados pela passagem do personagem. |
| D05 | 04/12/2026 | Nuvens cercam o jardim, como se ele estivesse no céu. |
| D06 | 04/12/2026 | Computador usa WASD; celular usa controle no canto inferior. |
| D07 | 04/12/2026 | Cachorros passeiam livremente e sempre começam nas mesmas posições ao iniciar a sessão. |
| D08 | 04/12/2026 | Ao se aproximar, o cachorro brilha; clique ou toque nele abre foto, vídeo ou texto associado. |
| D09 | 04/12/2026 | Características dos cachorros e conteúdo pessoal serão fornecidos em arquivo separado. |
| D10 | 04/12/2026 | Atualizações serão feitas pelo GitHub inicialmente. |
| D11 | 06/12/2026 | O jardim é maior que a tela e a câmera acompanha o visitante. Ao se aproximar da borda, o visitante percebe que o jardim flutua no céu. Motivo: haverá pelo menos 10 cachorros e outros elementos. |
| D12 | 06/12/2026 | O jogo ocupa a tela inteira e se adapta ao formato dela (celular em pé ou deitado, computador). No celular o visitante precisa aparecer grande; no computador, um pouco maior que no esboço inicial. |
| D13 | 06/12/2026 | Visitante, árvores e cenário atuais são provisórios e simples. Serão substituídos pelos desenhos do primo; não investir em animações elaboradas da arte provisória. |
| D14 | 07/12/2026 | Comportamento, lembranças e aparência são particulares de cada cachorro. Até os desenhos chegarem, cada um tem uma aparência provisória própria (porte, cores, pose). |
| D15 | 07/12/2026 | O cachorro de teste continua no jardim junto dos cachorros reais. |
| D16 | 07/12/2026 | Primeiro cachorro real: Bibi, poodle cinza, pequena; as fotos enviadas pelo autor entram como lembranças. |
| D17 | 07/12/2026 | Uma lembrança pode ser compartilhada por mais de um cachorro (ex.: foto do Sadan com a Meg). |
| D18 | 07/12/2026 | Histórias contadas pelo autor podem ser reescritas em textos curtos, um detalhe da vida do cachorro por lembrança, mantendo os fatos e a voz dele. |

O pedido original de os cachorros acompanharem o visitante permanece previsto. A frequência e as condições serão ajustadas ao perfil de cada um.

## 3. Propostas de implementação

Estas decisões são defaults técnicos revisáveis, não características pessoais confirmadas dos cachorros:

- Pausar a simulação enquanto uma lembrança está aberta; continuar do mesmo ponto ao fechar. *(Implementado.)*
- Parar a simulação quando a aba estiver oculta e limpar comandos de movimento ao perder foco. *(Implementado: o Phaser pausa a aba oculta; os controles se limpam ao perder foco.)*
- Setas do teclado como alternativa ao WASD, por acessibilidade. *(Implementado.)*
- Uma lembrança por vez, sem menu obrigatório entre clicar no cachorro e abrir o conteúdo. *(Implementado.)*
- Interagir com o cachorro mais próximo pelas teclas **E** ou **Espaço**; alcance de 110 unidades, cobrindo o cachorro que está acompanhando. *(Implementado; valores em `garden.json` → `interaction`.)*
- Foto/texto aparecem ao abrir; vídeo mostra capa e controles e só baixa/reproduz depois de uma ação explícita.
- Preferir lembranças ainda não vistas; repetir apenas depois de percorrer o conjunto elegível, sem repetição imediata quando houver alternativas.
- Gravar preferências e histórico no navegador quando disponível, sem impedir a visita se o armazenamento falhar.
- Personagem inicial padrão; aparência e eventual variedade serão decididas depois.
- Nenhum som começa automaticamente; oferecer controle de volume quando áudio for adicionado.
- Enquadramento: o lado menor da tela mostra cerca de 460 unidades do mundo (zoom entre 0,6 e 1,3). Com isso o visitante tem cerca de 45 px de altura num celular de 390 px e cerca de 68 px num notebook. Os valores ficam em `garden.json` e serão ajustados com os sprites reais. *(Implementado.)*

## 4. Fluxo da visita

1. Abrir o link e carregar os recursos essenciais do jardim.
2. Receber um personagem e instruções curtas de controle (no computador, clicar no jardim para começar).
3. Caminhar e observar os cachorros passeando; a câmera acompanha o visitante.
4. Aproximar-se de um cachorro e perceber o brilho/indicação de interação.
5. Clicar ou tocar nele para abrir uma lembrança.
6. Fechar a lembrança e continuar a visita no mesmo lugar.
7. Ao recarregar a página, recomeçar nas posições iniciais.

Sessão significa uma execução da página. Esconder e reabrir a aba não reinicia a sessão. Posições não são persistidas; o histórico de lembranças poderá ser.

## 5. Requisitos funcionais

| ID | Requisito | Verificação esperada | Estado |
| --- | --- | --- | --- |
| RF01 | Carregar a visita sem cadastro | Abrir link sem autenticação e entrar no jardim | Implementado localmente |
| RF02 | Mover o personagem com WASD | Movimento consistente em velocidades de renderização diferentes | Implementado e testado |
| RF03 | Exibir controle móvel no canto inferior | Mover e tocar em um cachorro sem comandos presos ou rolagem acidental | Implementado e conferido pelo autor num celular real (manche na metade de baixo da tela, direção proporcional); tocar no cachorro chega na fase 4 |
| RF04 | Respeitar terreno e obstáculos | Não atravessar bordas, troncos ou obstáculos sólidos | Borda e troncos implementados; outros obstáculos chegam com o mapa |
| RF05 | Animar grama atravessada | Resposta curta e reutilizada; não criar animações ilimitadas sobrepostas | Pendente |
| RF06 | Instanciar cachorros em posições fixas | Duas novas sessões começam com as mesmas posições configuradas | Implementado e testado (cachorro de teste) |
| RF07 | Passear e pausar naturalmente | Cachorros alternam ações sem atravessar obstáculos | Implementado e testado (cachorro de teste) |
| RF08 | Acompanhar visitante conforme perfil | Manter distância e retomar passeio ao encerrar acompanhamento | Implementado e testado (cachorro de teste); perfis reais pendentes |
| RF09 | Indicar cachorro próximo | Brilho/contorno e indicação acessível dentro do raio de interação | Implementado (halo + aviso em texto com `aria-live`) |
| RF10 | Abrir lembrança por clique/toque | Fora do raio, não abrir; dentro, resolver apenas um alvo | Implementado e testado (também por E/Espaço) |
| RF11 | Exibir foto, vídeo e texto | Painel legível, fechável e sem executar HTML do conteúdo | Texto e foto implementados; vídeo pendente |
| RF12 | Selecionar conteúdo daquele cachorro | Nunca exibir conteúdo de outro cachorro por falta de opções | Implementado e testado: sorteio só do próprio cachorro, todas antes de repetir, nunca a mesma em seguida, histórico no navegador |
| RF13 | Associar lembranças a objetos/lugares | Interação contextual após o fluxo básico dos cachorros estar pronto | Pendente |
| RF14 | Atualizar conteúdo sem alterar regras do jogo | Novo cadastro válido acrescenta cachorro/lembrança | Implementado: a Bibi entrou só com cadastro, fotos e dados; o código novo (chamado, aparência) é genérico e serve para os próximos |
| RF15 | Câmera e enquadramento | Câmera segue o visitante; jogo ocupa a tela em qualquer formato; céu visível perto da borda | Implementado; falta conferir em aparelho real |

O ambiente terá uma lista explícita de elementos interativos. A expressão “interagir com tudo” não exige transformar cada detalhe decorativo em um sistema independente. Árvore, banco, brinquedo e cantinho poderão receber respostas próprias, definidas com o autor.

## 6. Comportamento dos cachorros

Estados previstos: descansar, passear, aproximar-se, acompanhar e interagir. O mesmo código atende perfis diferentes por meio de dados: velocidade, duração das pausas, raio de aproximação, distância de acompanhamento e lugares favoritos.

Usar decisões em intervalos e animação por quadro; não recalcular rotas de todos os cachorros a cada frame — com 10 ou mais cachorros isso importa. Começar com destinos transitáveis e rotas simples. Recalcular uma rota quando bloqueada; usar retorno seguro como último recurso, evitando teletransportes visíveis.

Cachorros usam a mesma área caminhável do visitante (`createWalkable` em `src/game/terrain.ts`): base circular dos pés, distância mínima da borda e troncos sólidos. Um cachorro só precisa decidir para onde ir; deslizar em obstáculos já está resolvido.

Implementado na fase 3 (`src/game/dog.ts`), com três estados: descansando, passeando e acompanhando. O estado “aproximar-se” ficou dentro de “acompanhar” (o cachorro vai até a distância de acompanhamento); “interagir” chega na fase 4. Parâmetros por cachorro, em `dogs.json` → `behavior`:

| Campo | Significado |
| --- | --- |
| `speed` | Velocidade passeando (o visitante anda a 160) |
| `followSpeed` | Velocidade acompanhando (um trote). Fica abaixo da do visitante (160) para que, andando sem parar, ele consiga despistar o cachorro aos poucos |
| `restMs`, `wanderMs` | Faixas `[mínimo, máximo]` em milissegundos; a duração é sorteada a cada vez |
| `wanderRadius` | Distância máxima de onde nasceu para escolher destinos de passeio |
| `approachRadius` | Se o visitante chega a essa distância, o cachorro passa a acompanhar |
| `followDistance` | Distância que mantém do visitante; nunca encosta |
| `loseInterestRadius` | Se o visitante passa dessa distância, o cachorro desiste e volta a descansar |
| `followMs` | Por quanto tempo acompanha antes de cansar e voltar a descansar (faixa sorteada) |
| `cooldownMs` | Depois de parar de acompanhar, por quanto tempo ignora o visitante, para não grudar de novo na hora (faixa sorteada) |
| `footRadius` | Base dos pés, para colisão |
| `treats` | Opcional. Lista de manias com lugar; cada uma tem seu relógio, uma por vez. A cada `everyMs` o cachorro larga tudo (até o visitante), vai a `speed` até `x, y` e fica `stayMs` ali fazendo `action` (`eat` comer, `rub` se esfregar, `sit` sentar); depois descansa. `name` escolhe o objeto (`melancia`, `rede`, `cadeira`); `show: always` deixa o objeto sempre no jardim, `during` só na hora. Se não conseguir chegar, desiste daquela vez |
| `rollChance`, `rollMs` | Opcional. Chance de, ao deitar, rolar de barriga pra cima primeiro, e por quanto tempo |

Se o cachorro fica 1,2 s sem avançar rumo ao destino (um obstáculo no caminho), escolhe outro destino. O sorteio de cada cachorro é semeado pelo id, então o jeito de passear se repete entre sessões. Quando houver perfis reais, “acompanha sempre”, “só às vezes” ou “nunca” podem virar mais um campo; hoje todo cachorro acompanha quem chega perto. Estados: descansando (às vezes rolando), passeando, acompanhando, indo para uma mania e fazendo a mania.

Aparência provisória (`appearance`): `style` (`basic`, `poodle` ou `hound`), `size` (1 = médio; 0,8 = pequeno; 1,55 = o Sadan), cores `coat`, `ears`, `muzzle`, `patches` opcional (manchas), `mark` opcional (`fingerprint`: a digital na testa do Sadan) e `restPose` opcional (`pawInMouth`: deitada com a patinha na boca; `sleep`: deitado dormindo). O estilo `hound` também tem poses de barriga pra cima, sentado (na cadeira) e se esfregando. O porte aumenta a área de clique. Serve só até os sprites; ao trocar, manter o ponto de referência nos pés. `pronoun` (`ele`/`ela`) acerta o aviso “clique nele/nela”.

Cada cachorro terá identificador estável e posição inicial própria. Desconexão não afeta a simulação já carregada, mas novas mídias podem não estar disponíveis. Ausência de um perfil real não autoriza inventar personalidade: apenas personagens de teste explicitamente identificados poderão ser usados no protótipo.

## 7. Conteúdo e dados

Separar conteúdo da lógica. Cadastros em JSON:

| Arquivo | Conteúdo |
| --- | --- |
| garden.json | Tamanho do mundo, enquadramento da câmera, visitante (ponto inicial, velocidade, base dos pés), contorno da ilha, manchas de terra, árvores e quantidade de decoração |
| dogs.json | Lista de cachorros: identificador, nome, apresentação, marca de teste (`test`), posição inicial (`spawn`), referência de sprite e perfil de comportamento (`behavior`) |
| memories.json | Lista de lembranças: identificador, cachorro (`dogId`), tipo, marca de teste (`test`), título, texto/arquivo, descrição acessível e contexto opcional |

Coordenadas ficam em unidades do mundo (o mundo atual tem 3600 × 2800; a ilha ocupa aproximadamente x 590–3080 e y 430–2310). A ilha é um contorno de pontos de controle suavizado no código; o mesmo contorno serve para desenhar e para colidir. Testes automáticos conferem que o ponto inicial é caminhável, que as árvores estão dentro da ilha e que há céu em volta.

Campos mínimos para cachorros na fase de cadastro: `id`, `name`, `description`, `spawn`, `sprite`, `behavior`. Campos mínimos para lembranças: `id`, `dogId` (ou `dogIds`, para lembrança compartilhada), `type` e conteúdo apropriado ao tipo. Uma compartilhada pode citar um cachorro que ainda vai ser cadastrado; vista com um, conta como vista para todos. Lembranças de texto e foto já são consumidas: `title` opcional e `text` com parágrafos separados por linha em branco, sempre exibido como texto puro. Foto: `src` (caminho relativo, hoje em `public/lembrancas/<cachorro>/`), `alt` obrigatório, `width` e `height` (reservam o espaço). Fotos publicadas são cópias sem metadados. Os testes conferem ids únicos, cachorro existente, tipo conhecido, texto presente e que o cachorro de teste só tenha lembranças marcadas como teste.

Fotos precisam de texto alternativo. Vídeos precisam de capa e descrição, com legenda/transcrição quando houver fala relevante. Textos usam conteúdo literal. IDs não mudam ao renomear um cachorro ou substituir uma imagem.

Seleção: filtrar pelo cachorro e contexto; usar conteúdo geral do mesmo cachorro quando não houver correspondência contextual; priorizar não vistos; sortear; registrar exibição. Se o conjunto estiver vazio, mostrar mensagem discreta e permitir continuar a visita. Histórico local não é conta nem sincroniza dispositivos.

## 8. Arquitetura

Aplicação estática executada no navegador com TypeScript, Phaser e Vite. Phaser cuida de cena, sprites, animações e entrada. HTML/CSS cuida dos textos sobrepostos, do painel de lembranças e dos controles acessíveis.

```text
GitHub → build do projeto → Cloudflare Pages → navegador
R2 com mídias otimizadas → domínio de mídia/cache → painel de lembranças
Navegador → armazenamento local opcional (preferências e histórico)
```

Módulos atuais:

| Arquivo | Responsabilidade |
| --- | --- |
| `src/main.ts` | Cria o jogo, ajusta o canvas à tela inteira e desenha em até 2× a densidade de pixels |
| `src/game/GardenScene.ts` | Monta o jardim (nuvens, ilha, árvores), câmera e laço de atualização |
| `src/game/terrain.ts` | Geometria da ilha e área caminhável (`canStand`, `pushOut`) — compartilhada com os cachorros |
| `src/game/movement.ts` | Passo independente do FPS e movimento com deslize |
| `src/game/controls.ts` | Teclado (WASD e setas) com limpeza ao perder foco |
| `src/game/touch.ts` | Manche virtual de toque: aparece onde o dedo encosta na metade de baixo da tela, direção proporcional à distância |
| `src/game/dog.ts` | Comportamento do cachorro (descansar, passear, acompanhar, recuperar de bloqueio); sem Phaser, testável |
| `src/game/dogVisual.ts` | Cachorro provisório desenhado com formas, com o brilho de interação; será trocado por sprite |
| `src/game/interaction.ts` | Quem está ao alcance do visitante e quem foi clicado/tocado; sem Phaser, testável |
| `src/game/memories.ts` | Sorteio e histórico de lembranças (`MemoryHistory`) e divisão do texto em parágrafos |
| `src/ui/memoryPanel.ts` | Painel de lembrança (`<dialog>` modal): foco preso, Esc, toque fora, conteúdo só como texto |
| `src/game/view.ts` | Zoom pelo tamanho da tela e limite de resolução |
| `src/game/visitor.ts` | Visitante provisório (direção e balanço de passo); será trocado por sprite |

Detalhes técnicos decididos nas fases 1 e 2:

- O canvas é dimensionado pelo próprio projeto (`Scale.NONE` com zoom 1/densidade) e acompanha o elemento `#garden` com `ResizeObserver`.
- A suavização de tempo do Phaser (`fps.smoothStep`) está desligada: ela prendia o passo em 1/60 s nos primeiros quadros e ao voltar para a aba, fazendo o visitante andar mais devagar em aparelhos a 30 FPS. O movimento usa o tempo real, limitado a 50 ms por quadro.
- Colisão empurra o visitante para fora de troncos e da borda pela direção mais curta, sem ganhar velocidade. Isso faz deslizar em curvas; andando exatamente de frente, ele para.
- Profundidade pela posição dos pés: árvores e visitante usam a coordenada y da base.
- Teclado e toque são combinados por soma de vetores antes de mover; `stepFor` trata o comprimento da direção como intensidade (0 a 1), e nunca acelera além da velocidade configurada, usando os dois controles ao mesmo tempo ou não.
- O manche de toque só aparece se o toque começar na metade de baixo da tela; a metade de cima fica livre para a interação com cachorros (fase 4). Ignora um segundo dedo enquanto o primeiro está ativo e some ao perder foco, ocultar a aba ou girar a tela.

Não há backend próprio, banco de dados ou chamada de IA para movimentar cachorros nesta versão. Evitar criar camadas antes de existir uma necessidade concreta.

R2 e Pages são escolhas planejadas; nenhum serviço foi configurado. Código/sprites/configurações ficam no GitHub. Originais e vídeos grandes não ficam no histórico Git. Publicar mídia antes de publicar o cadastro que a referencia; manter nomes versionados para permitir cache e rollback sem quebrar lembranças.

## 9. Arte e renderização

Preservar traços e texturas do primo do autor. Exportar sprites com transparência, escala coerente e alinhamento estável entre quadros. Testar um cachorro e uma árvore antes de produzir todos os quadros.

Profundidade por posição dos pés: o personagem pode passar atrás da copa, mas colide com o tronco (implementado com árvores provisórias). Arte não define automaticamente colisão: o raio do tronco fica no cadastro. Grama reage à passagem com uma animação curta. Brilho pode começar como contorno simples, evitando efeitos caros.

A borda da ilha mostra um barranco de terra e nuvens em volta, para o visitante perceber que o jardim flutua no céu. Nuvens se movem devagar e ficam paradas com “reduzir movimento” ativado no sistema.

Sprites provisórios são substituíveis por identificadores de recursos. Ao trocar o visitante, manter o ponto de referência nos pés. Não transformar dimensões provisórias em exigência definitiva para o artista.

## 10. Desempenho e acessibilidade

Metas propostas:

- Até 3 MB transferidos/comprimidos para começar a visita, sem lembranças. *Medido em 06/12/2026: cerca de 362 KB comprimidos (quase todo o Phaser), sem arte final.*
- Até 5 segundos para conseguir andar em teste com conexão de 10 Mbps e aparelho/latência registrados. *Não medido.*
- Pelo menos 30 FPS estáveis no celular de referência e 60 FPS quando possível. *Não medido em aparelho real; o navegador de teste sem placa de vídeo não serve de referência.*
- Nenhum vídeo baixado na entrada; capa e mídia carregadas sob demanda.
- Um único player ativo; interromper e liberar recursos ao fechar.
- Limitar resolução de renderização em telas com alta densidade. *Implementado: no máximo 2×.*
- Testar redimensionamento, mudança de orientação e pausa ao ocultar a aba. *Redimensionamento e orientação testados em navegador emulado.*
- Painel navegável por teclado, fechamento por Escape, foco restaurado e botões com nomes acessíveis. *(Implementado com `<dialog>` modal.)*
- Prever alternativa por teclado para interagir com o cachorro próximo; WASD continua sendo o controle de movimento confirmado, e as setas funcionam como alternativa. *(Implementado: E ou Espaço.)*
- Respeitar redução de movimento para efeitos decorativos e não depender apenas do brilho para indicar interação.

Nenhuma meta deve ser declarada atingida antes de medir em uma versão jogável no aparelho de referência.

## 11. Falhas e segurança

Mídia indisponível: explicar que não carregou, oferecer nova tentativa e permitir fechar. Cliques repetidos: não abrir painéis duplicados. Sprite ausente: validação deve apontar arquivo/cachorro antes de publicar. Cadastro inválido: impedir build com mensagem útil na fase de validação de conteúdo.

Site e acervo publicado são públicos para leitura. Link desconhecido não é controle de acesso. Quem visualiza mídia pode copiá-la. Se acesso privado se tornar requisito, revisar a proteção do site e dos arquivos juntos.

Sem chaves administrativas no navegador ou Git. Usar HTTPS, autenticação em dois fatores nas contas, permissões mínimas de publicação e política de conteúdo ajustada aos domínios reais antes de publicar. CORS não substitui autenticação. Backup dos originais deve ser independente do bucket de distribuição.

## 12. Escopo incremental e pendências

O plano executável está em [FASES.md](FASES.md). Primeira meta jogável: caminhar até um cachorro de teste e abrir uma lembrança. Arte final e conteúdo pessoal entram gradualmente.

Pendências do autor, sem bloquear o desenvolvimento: nome final do jardim; nomes e quantidade exata dos cachorros (pelo menos 10); características individuais; desenhos; posições desejadas; mídias e recados; lista de objetos especiais; domínio; aparelho móvel de referência.

Propostas a validar durante o protótipo (pausa ao abrir lembrança e raio de interação já implementados, aguardando sua impressão): forma de iniciar/encerrar acompanhamento; tamanho e orientação dos sprites; duração de animações; layout final do controle móvel; enquadramento final (460 unidades no lado menor) depois dos sprites reais; tamanho final da ilha quando os 10+ cachorros e lugares estiverem posicionados.

## 13. Como manter este documento

1. Registrar novas decisões com data e motivo.
2. Distinguir decisão confirmada, proposta e recurso implementado.
3. Atualizar requisitos afetados antes de marcar a tarefa como pronta.
4. Registrar evidências de teste no plano de fases.
5. Manter os dados pessoais nos cadastros/arquivos de conteúdo, referenciando-os aqui sem duplicá-los.

### Histórico

| Data | Versão | Mudança |
| --- | --- | --- |
| 04/12/2026 | 0.1.0 | Consolidação das decisões da conversa, arquitetura, requisitos e plano incremental. |
| 06/12/2026 | 0.2.0 | Decisões D11–D13 (jardim maior que a tela com câmera, tela inteira adaptável, arte provisória simples). Fase 1 reformulada e concluída: ilha em formato orgânico, área caminhável compartilhável, troncos sólidos, profundidade, enquadramento por tamanho de tela, setas. Estado dos requisitos e módulos documentados. |
| 06/12/2026 | 0.3.0 | Fase 1 aprovada pelo autor. Fase 2 concluída: manche de toque proporcional (`src/game/touch.ts`), combinado com o teclado; `stepFor` passa a tratar a direção como intensidade de 0 a 1 em vez de sempre normalizar para velocidade máxima. Falta medir num aparelho de celular real (RF03, item 2.5 do FASES). |
| 07/12/2026 | 0.7.0 | Decisões D17–D18. Bibi aprovada. Sadan: várias manias por cachorro (`treats`, com ação e objeto fixo ou temporário), rolar no chão, estilo `hound` com manchas e marca na testa, área de clique pelo porte, lembranças compartilhadas (`dogIds`). |
| 07/12/2026 | 0.6.0 | Decisões D14–D16. Bibi, primeiro cachorro real: chamado genérico (`treat`), aparência provisória por cachorro, pronome. Fase 5 sem vídeo: foto com `alt`, sorteio sem repetição, histórico no navegador, foto indisponível com nova tentativa. RF11 (foto), RF12 e RF14 atualizados. |
| 07/12/2026 | 0.5.0 | Fase 3 aprovada. Fase 4 concluída: brilho e aviso em texto ao chegar perto, painel de lembrança por clique, toque, E ou Espaço, pausa do jardim, fechar por botão/Esc/toque fora, primeira lembrança de teste. RF09, RF10 e RF12 implementados; RF11 só texto. |
| 07/12/2026 | 0.4.1 | Correção relatada pelo autor: com o trote quase igual à velocidade do visitante, o cachorro nunca desistia de acompanhar. Agora ele cansa depois de `followMs`, ignora o visitante por `cooldownMs`, e o trote caiu de 150 para 135. |
| 07/12/2026 | 0.4.0 | Fase 2 conferida pelo autor num celular real. Fase 3 concluída: primeiro cachorro de teste com descanso, passeio, acompanhamento e recuperação de bloqueio; perfil de comportamento documentado; RF06–RF08 implementados. |

## Referências técnicas

- [Phaser](https://www.phaser.io/oss/docs)
- [Vite: publicação estática](https://vite.dev/guide/static-deploy)
- [Pages: integração Git](https://developers.cloudflare.com/pages/configuration/git-integration/)
- [R2: cache com domínio próprio](https://developers.cloudflare.com/cache/interaction-cloudflare-products/r2/)
- [R2: preços e franquias](https://developers.cloudflare.com/r2/pricing/)
