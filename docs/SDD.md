# SDD — Jardim de Memórias

Versão: 0.1.0  
Atualizado em: 04/12/2026  
Estado: especificação inicial; implementação incremental  
Nome do projeto: provisório

## 1. Propósito

Criar um lugar acessível pelo navegador para o autor e outras pessoas visitarem seus cachorros que faleceram. Caminhar pelo jardim, reconhecer os jeitos de cada cachorro e encontrar fotos, vídeos e textos pessoais constitui a experiência central.

O sucesso é uma visita acolhedora e simples de usar em computador e celular. Não haverá obrigação de completar tarefas, pontuação ou competição na primeira versão.

## 2. Decisões confirmadas pelo autor

| ID | Decisão |
| --- | --- |
| D01 | Cada pessoa terá sua própria visita. Não há multiplayer ou presença compartilhada. |
| D02 | Visual 2D visto de cima, com personagens desenhados. |
| D03 | Sprites serão baseados em desenhos do primo do autor, preservando a aparência de desenho de criança. |
| D04 | Terreno com grama, partes de terra, árvores e pequenos conjuntos de grama animados pela passagem do personagem. |
| D05 | Nuvens cercam o jardim, como se ele estivesse no céu. |
| D06 | Computador usa WASD; celular usa controle no canto inferior. |
| D07 | Cachorros passeiam livremente e sempre começam nas mesmas posições ao iniciar a sessão. |
| D08 | Ao se aproximar, o cachorro brilha; clique ou toque nele abre foto, vídeo ou texto associado. |
| D09 | Características dos cachorros e conteúdo pessoal serão fornecidos em arquivo separado. |
| D10 | Atualizações serão feitas pelo GitHub inicialmente. |

O pedido original de os cachorros acompanharem o visitante permanece previsto. A frequência e as condições serão ajustadas ao perfil de cada um.

## 3. Propostas de implementação

Estas decisões são defaults técnicos revisáveis, não características pessoais confirmadas dos cachorros:

- Pausar a simulação enquanto uma lembrança está aberta; continuar do mesmo ponto ao fechar.
- Parar a simulação quando a aba estiver oculta e limpar comandos de movimento ao perder foco.
- Uma lembrança por vez, sem menu obrigatório entre clicar no cachorro e abrir o conteúdo.
- Foto/texto aparecem ao abrir; vídeo mostra capa e controles e só baixa/reproduz depois de uma ação explícita.
- Preferir lembranças ainda não vistas; repetir apenas depois de percorrer o conjunto elegível, sem repetição imediata quando houver alternativas.
- Gravar preferências e histórico no navegador quando disponível, sem impedir a visita se o armazenamento falhar.
- Personagem inicial padrão; aparência e eventual variedade serão decididas depois.
- Nenhum som começa automaticamente; oferecer controle de volume quando áudio for adicionado.

## 4. Fluxo da visita

1. Abrir o link e carregar os recursos essenciais do jardim.
2. Receber um personagem e instruções curtas de controle.
3. Caminhar e observar os cachorros passeando.
4. Aproximar-se de um cachorro e perceber o brilho/indicação de interação.
5. Clicar ou tocar nele para abrir uma lembrança.
6. Fechar a lembrança e continuar a visita no mesmo lugar.
7. Ao recarregar a página, recomeçar nas posições iniciais.

Sessão significa uma execução da página. Esconder e reabrir a aba não reinicia a sessão. Posições não são persistidas; o histórico de lembranças poderá ser.

## 5. Requisitos funcionais

| ID | Requisito | Verificação esperada |
| --- | --- | --- |
| RF01 | Carregar a visita sem cadastro | Abrir link sem autenticação e entrar no jardim |
| RF02 | Mover o personagem com WASD | Movimento consistente em velocidades de renderização diferentes |
| RF03 | Exibir controle móvel no canto inferior | Mover e tocar em um cachorro sem comandos presos ou rolagem acidental |
| RF04 | Respeitar terreno e obstáculos | Não atravessar bordas, troncos ou obstáculos sólidos |
| RF05 | Animar grama atravessada | Resposta curta e reutilizada; não criar animações ilimitadas sobrepostas |
| RF06 | Instanciar cachorros em posições fixas | Duas novas sessões começam com as mesmas posições configuradas |
| RF07 | Passear e pausar naturalmente | Cachorros alternam ações sem atravessar obstáculos |
| RF08 | Acompanhar visitante conforme perfil | Manter distância e retomar passeio ao encerrar acompanhamento |
| RF09 | Indicar cachorro próximo | Brilho/contorno e indicação acessível dentro do raio de interação |
| RF10 | Abrir lembrança por clique/toque | Fora do raio, não abrir; dentro, resolver apenas um alvo |
| RF11 | Exibir foto, vídeo e texto | Painel legível, fechável e sem executar HTML do conteúdo |
| RF12 | Selecionar conteúdo daquele cachorro | Nunca exibir conteúdo de outro cachorro por falta de opções |
| RF13 | Associar lembranças a objetos/lugares | Interação contextual após o fluxo básico dos cachorros estar pronto |
| RF14 | Atualizar conteúdo sem alterar regras do jogo | Novo cadastro válido acrescenta cachorro/lembrança |

O ambiente terá uma lista explícita de elementos interativos. A expressão “interagir com tudo” não exige transformar cada detalhe decorativo em um sistema independente. Árvore, banco, brinquedo e cantinho poderão receber respostas próprias, definidas com o autor.

## 6. Comportamento dos cachorros

Estados previstos: descansar, passear, aproximar-se, acompanhar e interagir. O mesmo código atende perfis diferentes por meio de dados: velocidade, duração das pausas, raio de aproximação, distância de acompanhamento e lugares favoritos.

Usar decisões em intervalos e animação por quadro; não recalcular rotas de todos os cachorros a cada frame. Começar em mapa pequeno, com destinos transitáveis e rotas simples. Recalcular uma rota quando bloqueada; usar retorno seguro como último recurso, evitando teletransportes visíveis.

Cada cachorro terá identificador estável e posição inicial própria. Desconexão não afeta a simulação já carregada, mas novas mídias podem não estar disponíveis. Ausência de um perfil real não autoriza inventar personalidade: apenas personagens de teste explicitamente identificados poderão ser usados no protótipo.

## 7. Conteúdo e dados

Separar conteúdo da lógica. Cadastros iniciais em JSON:

| Arquivo | Conteúdo |
| --- | --- |
| garden.json | Dimensões, ponto inicial, obstáculos e regiões do mapa |
| dogs.json | Identificador, nome, apresentação, posição, perfil e referência de sprite |
| memories.json | Identificador, cachorro, tipo, texto/arquivo, descrição acessível e contexto opcional |

Campos mínimos para cachorros na fase de cadastro: `id`, `name`, `description`, `spawn`, `sprite`, `behavior`. Campos mínimos para lembranças: `id`, `dogId`, `type` e conteúdo apropriado ao tipo. O esquema executável será implementado quando esses registros começarem a ser consumidos.

Fotos precisam de texto alternativo. Vídeos precisam de capa e descrição, com legenda/transcrição quando houver fala relevante. Textos usam conteúdo literal. IDs não mudam ao renomear um cachorro ou substituir uma imagem.

Seleção: filtrar pelo cachorro e contexto; usar conteúdo geral do mesmo cachorro quando não houver correspondência contextual; priorizar não vistos; sortear; registrar exibição. Se o conjunto estiver vazio, mostrar mensagem discreta e permitir continuar a visita. Histórico local não é conta nem sincroniza dispositivos.

## 8. Arquitetura

Aplicação estática executada no navegador com TypeScript, Phaser e Vite. Phaser cuida de cena, sprites, animações e entrada. HTML/CSS cuida do painel de lembranças e controles acessíveis.

```text
GitHub → build do projeto → Cloudflare Pages → navegador
R2 com mídias otimizadas → domínio de mídia/cache → painel de lembranças
Navegador → armazenamento local opcional (preferências e histórico)
```

Não há backend próprio, banco de dados ou chamada de IA para movimentar cachorros nesta versão. A separação de módulos acompanha o plano de fases; evitar criar camadas antes de existir uma necessidade concreta.

R2 e Pages são escolhas planejadas; nenhum serviço foi configurado. Código/sprites/configurações ficam no GitHub. Originais e vídeos grandes não ficam no histórico Git. Publicar mídia antes de publicar o cadastro que a referencia; manter nomes versionados para permitir cache e rollback sem quebrar lembranças.

## 9. Arte e renderização

Preservar traços e texturas do primo do autor. Exportar sprites com transparência, escala coerente e alinhamento estável entre quadros. Testar um cachorro e uma árvore antes de produzir todos os quadros.

Profundidade por posição dos pés: o personagem pode passar atrás da copa, mas colide com o tronco. Arte não define automaticamente colisão. Grama reage à passagem com uma animação curta. Brilho pode começar como contorno simples, evitando efeitos caros.

Sprites provisórios são substituíveis por identificadores de recursos. Não transformar dimensões provisórias em exigência definitiva para o artista.

## 10. Desempenho e acessibilidade

Metas propostas, ainda não medidas:

- Até 3 MB transferidos/comprimidos para começar a visita, sem lembranças.
- Até 5 segundos para conseguir andar em teste com conexão de 10 Mbps e aparelho/latência registrados.
- Pelo menos 30 FPS estáveis no celular de referência e 60 FPS quando possível.
- Nenhum vídeo baixado na entrada; capa e mídia carregadas sob demanda.
- Um único player ativo; interromper e liberar recursos ao fechar.
- Limitar resolução de renderização em telas com alta densidade.
- Testar redimensionamento, mudança de orientação e pausa ao ocultar a aba.
- Painel navegável por teclado, fechamento por Escape, foco restaurado e botões com nomes acessíveis.
- Prever alternativa por teclado para interagir com o cachorro próximo; WASD continua sendo o controle de movimento confirmado.
- Respeitar redução de movimento para efeitos decorativos e não depender apenas do brilho para indicar interação.

Nenhuma dessas metas deve ser declarada atingida antes de medir em uma versão jogável.

## 11. Falhas e segurança

Mídia indisponível: explicar que não carregou, oferecer nova tentativa e permitir fechar. Cliques repetidos: não abrir painéis duplicados. Sprite ausente: validação deve apontar arquivo/cachorro antes de publicar. Cadastro inválido: impedir build com mensagem útil na fase de validação de conteúdo.

Site e acervo publicado são públicos para leitura. Link desconhecido não é controle de acesso. Quem visualiza mídia pode copiá-la. Se acesso privado se tornar requisito, revisar a proteção do site e dos arquivos juntos.

Sem chaves administrativas no navegador ou Git. Usar HTTPS, autenticação em dois fatores nas contas, permissões mínimas de publicação e política de conteúdo ajustada aos domínios reais antes de publicar. CORS não substitui autenticação. Backup dos originais deve ser independente do bucket de distribuição.

## 12. Escopo incremental e pendências

O plano executável está em [FASES.md](FASES.md). Primeira meta jogável: caminhar até um cachorro de teste e abrir uma lembrança. Arte final e conteúdo pessoal entram gradualmente.

Pendências do autor, sem bloquear a base: nome final do jardim; nomes/quantidade dos cachorros; características individuais; desenhos; posições desejadas; mídias e recados; lista de objetos especiais; domínio; aparelho móvel de referência.

Propostas a validar durante o protótipo: pausa ao abrir lembrança; raio de interação; forma de iniciar/encerrar acompanhamento; tamanho e orientação dos sprites; duração de animações; layout final do controle móvel.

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

## Referências técnicas

- [Phaser](https://www.phaser.io/oss/docs)
- [Vite: publicação estática](https://vite.dev/guide/static-deploy)
- [Pages: integração Git](https://developers.cloudflare.com/pages/configuration/git-integration/)
- [R2: cache com domínio próprio](https://developers.cloudflare.com/cache/interaction-cloudflare-products/r2/)
- [R2: preços e franquias](https://developers.cloudflare.com/r2/pricing/)
