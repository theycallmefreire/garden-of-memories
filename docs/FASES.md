# Fases de desenvolvimento

Atualizado em 04/12/2026. Uma fase só termina quando seus critérios forem verificados. Não há prazo estimado antes de observar o primeiro ciclo de trabalho.

Status: `[ ]` pendente; `[x]` concluído. Arte provisória é permitida e deve ser identificada. Conteúdo real pode chegar em qualquer fase sem obrigar a refazer as regras.

## Fase 0 — Documentação e base

- [x] Consolidar o SDD vivo e separar decisões de propostas.
- [x] Criar este plano e o guia de conteúdo/arte.
- [x] Criar projeto TypeScript + Phaser + Vite com uma cena provisória.
- [x] Criar cadastros vazios para cachorros e lembranças.
- [ ] Instalar dependências e registrar lockfile.
- [ ] Executar verificação de tipos e build.
- [ ] Abrir a base no navegador e verificar a inicialização.

Aceite: instruções reproduzíveis, build sem erro e cena inicial visível. A base ainda não deve ser chamada de jogo funcional.

## Fase 1 — Caminhar pelo terreno

Depende da fase 0. Não depende dos desenhos finais.

- [ ] 1.1 Desenhar grama, terra e limites provisórios.
- [ ] 1.2 Adicionar personagem provisório na posição inicial.
- [ ] 1.3 Implementar WASD com velocidade independente do FPS.
- [ ] 1.4 Normalizar diagonal para não andar mais rápido.
- [ ] 1.5 Impedir saída do terreno.
- [ ] 1.6 Parar movimento ao perder foco.

Aceite: caminhar com WASD, respeitar limites e recarregar no ponto inicial. Testar matemática de movimento/diagonal e fazer teste manual do foco.

## Fase 2 — Visita pelo celular

Depende da fase 1.

- [ ] 2.1 Adicionar controle no canto inferior com área de toque confortável.
- [ ] 2.2 Tratar soltar dedo, cancelar toque e perder foco.
- [ ] 2.3 Ajustar tela, áreas seguras e orientação.
- [ ] 2.4 Permitir toque de interação sem conflito com movimento.

Aceite: andar no celular sem rolagem acidental nem direção presa; registrar aparelho/navegador usados. Emulação não substitui a conferência em aparelho real.

## Fase 3 — Primeiro cachorro de teste

Depende da fase 1; validar toque após a fase 2.

- [ ] 3.1 Criar cachorro provisório claramente marcado como teste.
- [ ] 3.2 Usar posição inicial configurável e fixa por nova sessão.
- [ ] 3.3 Alternar passeio e pausa com durações variáveis.
- [ ] 3.4 Respeitar terreno e primeiro obstáculo.
- [ ] 3.5 Implementar aproximação/acompanhamento com distância mínima.
- [ ] 3.6 Retomar passeio e recuperar situações de bloqueio.

Aceite: observar vários ciclos sem atravessar obstáculos nem perseguir um ponto inalcançável indefinidamente. Testar transições com tempo/aleatoriedade controlados.

## Fase 4 — Uma interação completa

Depende da fase 3.

- [ ] 4.1 Detectar proximidade e mostrar brilho/contorno.
- [ ] 4.2 Abrir painel por clique/toque no cachorro próximo.
- [ ] 4.3 Adicionar alternativa de interação por teclado.
- [ ] 4.4 Exibir um texto de teste explicitamente identificado.
- [ ] 4.5 Pausar a visita enquanto o painel estiver aberto.
- [ ] 4.6 Fechar por botão/Escape e restaurar foco/estado.

Aceite: interação funciona em computador e celular; fora do raio não abre; cliques repetidos não criam painéis duplicados.

## Fase 5 — Foto, vídeo e sorteio

Depende da fase 4.

- [ ] 5.1 Validar cadastro de lembranças e vínculo com cachorro.
- [ ] 5.2 Exibir foto com descrição acessível.
- [ ] 5.3 Exibir capa de vídeo e carregar vídeo somente após ação explícita.
- [ ] 5.4 Interromper/liberar vídeo ao fechar.
- [ ] 5.5 Sortear dentro do cachorro/contexto, evitando repetição imediata.
- [ ] 5.6 Tratar conjunto vazio, uma única lembrança e arquivo indisponível.
- [ ] 5.7 Persistir histórico local com fallback se o armazenamento falhar.

Aceite: foto, vídeo e texto funcionam; aba de rede confirma ausência de download de vídeos na entrada. Testar seleção, isolamento por cachorro, esgotamento e fallback de contexto.

## Fase 6 — Primeiro cachorro real e arte

Depende do fluxo básico e do primeiro material do autor/primo.

- [ ] 6.1 Cadastrar nome, apresentação, posição e perfil reais.
- [ ] 6.2 Importar um sprite de teste baseado no desenho autorizado.
- [ ] 6.3 Ajustar escala, alinhamento, colisão e profundidade.
- [ ] 6.4 Acrescentar animações gradualmente.
- [ ] 6.5 Associar primeiras lembranças reais.
- [ ] 6.6 Conferir com o autor se o jeito do cachorro faz sentido.

Aceite: primeiro cachorro reconhecível e conteúdo correto, sem depender de editar a lógica compartilhada. Repetir este ciclo para cada cachorro novo.

## Fase 7 — Jardim com identidade

Depende do movimento e do padrão visual testado.

- [ ] 7.1 Substituir grama, terra, árvores e nuvens por arte do projeto.
- [ ] 7.2 Ordenar desenho pela posição dos pés/base.
- [ ] 7.3 Animar conjuntos de grama atravessados sem acumular efeitos.
- [ ] 7.4 Acrescentar primeiro objeto ou lugar com lembrança contextual.
- [ ] 7.5 Acrescentar efeitos sonoros opcionais, se aprovados pelo autor.

Aceite: caminhar atrás de copas e respeitar troncos; objetos especiais têm resposta clara; efeitos não atrapalham toque, leitura ou redução de movimento.

## Fase 8 — Publicar a primeira visita

Depende de um ciclo completo jogável. Não exige todos os cachorros/artes prontos.

- [ ] 8.1 Criar/conectar repositório GitHub exclusivo do projeto.
- [ ] 8.2 Configurar preview e produção na Pages.
- [ ] 8.3 Preparar R2, domínio de mídia e cache para as cópias publicáveis.
- [ ] 8.4 Publicar mídias antes de referenciá-las nos cadastros.
- [ ] 8.5 Configurar HTTPS, headers e permissões de publicação.
- [ ] 8.6 Verificar referências, erros de carregamento e backup dos originais.
- [ ] 8.7 Medir download inicial, tempo de entrada e FPS em aparelho registrado.
- [ ] 8.8 Testar rollback sem quebrar mídia existente.

Aceite: link público abre visita funcional; não há segredo no build; falha de uma mídia permite continuar; medições registradas e comparadas com as metas do SDD.

## Fase 9 — Melhorias contínuas

- [ ] Acrescentar cachorros um por vez, seguindo o ciclo da fase 6.
- [ ] Acrescentar/otimizar lembranças e conferir vínculos.
- [ ] Ajustar personalidades a partir das observações do autor.
- [ ] Revisar dependências, uso de armazenamento e backup periodicamente.

Aceite por atualização: conteúdo validado, fluxo principal preservado, registro do que mudou. Nenhum prazo ou automação recorrente foi configurado.

## Registro de execução

| Data | Entrega | Verificação | Limitações |
| --- | --- | --- | --- |
| 04/12/2026 | Documentação inicial e arquivos da base | Cinco JSON válidos e links locais dos quatro documentos conferidos com Node.js | Instalação interrompida após falhas de download; sem lockfile; tipos/build/browser não verificados |

Próxima tarefa imediata: concluir instalação e verificações da fase 0. Depois: **1.1 — desenhar grama, terra e limites provisórios**. A cena atual contém somente formas de referência e não conclui essa tarefa.
