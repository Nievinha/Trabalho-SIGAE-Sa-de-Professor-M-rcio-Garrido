# SIGAE Saúde — Gestão de Atendimento

Sistema web de triagem, fila de espera e distribuição de consultas entre médicos clínicos.
Roda inteiro no navegador (HTML + CSS + JavaScript puro), sem servidor, sem instalação e sem bibliotecas externas.

> **Somente dados fictícios.** Nomes de pacientes, médicos e registros (`CRM-FIC-...`) são inventados.
> A conta de acesso é simulada e fica apenas no navegador; use um e-mail de mentira ao criar a conta.

## Como executar

Requisito: um navegador atual (Chrome, Edge, Firefox ou Safari). Nada para instalar.

**Opção A — direto no navegador**
1. Baixe/clone a pasta do projeto.
2. Dê dois cliques em `index.html`.

**Opção B — servidor local (recomendada: evita restrições de alguns navegadores com arquivos abertos do disco)**
1. Abra um terminal dentro da pasta do projeto.
2. Rode `python3 -m http.server 8000` (ou `npx serve`).
3. Acesse `http://localhost:8000/index.html`.

**Primeiro acesso:** clique em "Criar conta", informe nome, e-mail fictício e uma senha de 8+ caracteres.
Na aba **Visão geral**, o botão **Restaurar demonstração** cria 3 médicos e 5 pacientes aleatórios.

> O fonte "Public Sans" vem do Google Fonts; sem internet o site usa a fonte padrão do sistema e continua funcionando.

## Telas do sistema

| Aba | O que faz |
| --- | --- |
| Visão geral | Totais por situação (aguardando, em atendimento, concluídos, cancelados), médicos disponíveis e ocupados, pacientes em espera e próximo paciente |
| Novo cadastro | Cadastra paciente (nome, risco 1–5, horário de chegada opcional) ou gera 5 aleatórios |
| Triagem | Reclassifica ou cancela pacientes em espera |
| Médicos clínicos | Cadastra médicos, consulta por ID, nome ou registro, altera disponibilidade, mostra carga de consultas |
| Atendimentos | Chama o próximo paciente, conclui, cancela ou desfaz chamada |
| Histórico | Busca por ID, lista por ordem de chegada com início e término do atendimento, concluídos e consultas por médico |

## Ferramentas de apoio

- **`monitor.html`** — abra em outra aba/janela com o sistema aberto. Mostra ao vivo a tabela hash, as árvores AVL e rubro-negras e o heap, com o registro de operações e rotações.
- **`testes.html`** — executa os testes automatizados no navegador e mostra o resultado (também dá para rodar `console.table(runTests())` no console do `index.html`).

## Regras de negócio

- **Ordem de chamada:** menor número de risco primeiro (1 = emergência); empate → quem chegou antes; empate total → menor número de atendimento.
- **Escolha do médico** (entre os disponíveis): menos consultas concluídas; empate → chamado há mais tempo; empate → menor ID.
- Cancelar não conta como consulta concluída. "Desfazer chamada" devolve o paciente à fila e restaura o médico.
- Não pode haver dois pacientes ativos (aguardando ou em atendimento) com o mesmo nome.
- Ações críticas (cancelar, concluir, desfazer chamada, marcar médico como indisponível, restaurar demonstração) pedem confirmação. Erros de validação mostram um aviso e mantêm o que foi digitado.

## Estruturas de dados (implementadas pela equipe)

| Índice | Estrutura | Chave | Para que serve |
| --- | --- | --- | --- |
| `byId` | Tabela hash (encadeamento) | `[id]` | Achar paciente por ID |
| `byArr` | Árvore AVL | `[chegada, id]` | Listar por ordem de chegada |
| `queue` | Heap binário indexado | `[risco, chegada, id]` | Próximo paciente a chamar |
| `docs` | Árvore rubro-negra | `[id]` | Cadastro dos médicos |
| `avail` | Árvore rubro-negra | `[concluídas, última atribuição, id]` | Médico elegível (o menor) |
| `names` | Tabela hash de textos | nome normalizado | Bloquear nome repetido |

Nenhum `Map`, `Set`, heap pronto ou biblioteca de árvores é usado na lógica. Detalhes, justificativas e análise de complexidade estão em [`relatorio.md`](relatorio.md).

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| `index.html`, `style.css` | Página principal e estilo |
| `app.js` | Interface (telas, botões, tabelas) |
| `sigae.js` | **Lógica:** estruturas de dados, regras de negócio e testes (`runTests`) |
| `auth.js` | Login simulado (somente no navegador) |
| `monitor.html`, `monitor-bridge.js` | Monitor das estruturas em tempo real |
| `testes.html` | Executa os testes automatizados |
| `relatorio.md` | Decisões arquiteturais, complexidade e evidências de testes |

## Limitações conhecidas

- Os dados ficam apenas em memória: recarregar a página do sistema apaga pacientes e médicos (use "Restaurar demonstração").
- A autenticação é uma simulação para demonstrar o fluxo; em produção ela iria para um servidor.

## Integrantes

Allan De Souza Sá
João Gabriel Feitosa Nieva
Leonardo Silva Amorim
Breno Agra Jordão
