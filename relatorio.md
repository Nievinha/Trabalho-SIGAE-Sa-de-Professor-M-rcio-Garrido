# SIGAE Saúde — Relatório de decisões arquiteturais, complexidade e testes

## 1. Visão geral

O sistema registra pacientes com classificação de risco (1 = emergência … 5 = não urgente), mantém uma fila de espera e distribui as consultas entre médicos clínicos. Toda a lógica está em `sigae.js` (classe `Sigae`); a interface (`app.js`, `index.html`) apenas chama os métodos dessa classe.

Seis índices são mantidos ao mesmo tempo sobre os mesmos objetos (paciente e médico). Cada um responde bem a **uma** pergunta:

| Índice | Estrutura | Chave (comparada em ordem lexicográfica) | Pergunta que responde |
| --- | --- | --- | --- |
| `byId` | Tabela hash com encadeamento | `[id]` | "Quem é o paciente nº X?" |
| `byArr` | Árvore AVL | `[chegada, id]` | "Quem chegou em que ordem?" |
| `queue` | Heap binário indexado | `[risco, chegada, id]` | "Quem é o próximo a ser chamado?" |
| `docs` | Árvore rubro-negra | `[id]` | "Quem é o médico nº X? Lista de todos" |
| `avail` | Árvore rubro-negra | `[concluídas, última atribuição, id]` | "Qual médico livre deve receber o próximo paciente?" |
| `names` | Tabela hash de textos | nome sem acento, minúsculo | "Esse nome já está ativo?" |

Todas as chaves terminam no **ID**, que é único. Isso garante duas coisas: nunca há chaves duplicadas e o desempate final é sempre determinístico.

**Como ler o relatório:** a seção 2 justifica cada escolha (operações predominantes, custos, pior caso, manutenção, empates e alternativas descartadas); a 3 reúne a análise de complexidade; a 4 mostra como os índices se mantêm consistentes; a 5 lista os recursos da linguagem usados; a 6 traz as evidências de testes.

## 2. Decisões por necessidade

Cada subseção segue o mesmo roteiro. Nos custos, n é o número de pacientes e m o de médicos; "atualizar" é mudar um dado que faz parte da chave ou da ordem do item.

### 2.1 Busca por identificador: tabela hash (`byId`)

- **Operações predominantes:** buscar por ID (toda ação da tela começa assim). Inserir acontece uma vez por paciente.
- **Funcionamento:** função multiplicativa (`imul` com 2654435761), encadeamento nos baldes e dobra o número de baldes quando o fator de carga passa de 0,75.
- **Custos:** inserir O(1) amortizado; buscar O(1) médio; remover O(1) médio; atualizar O(1), porque a chave `[id]` nunca muda (só o objeto).
- **Pior caso:** O(n) se todas as chaves caírem no mesmo balde. O teste 11 provoca isso (2.000 chaves, cadeia de 2.000). Com chaves sequenciais o espalhamento é bom: maior cadeia 1 em 50.000 chaves.
- **Manutenção:** redimensionar custa O(n), mas fica diluído nas inserções (por isso "amortizado").
- **Empates:** não há, o ID é único.
- **Alternativas descartadas:**
  - *Lista ou vetor sem ordem:* busca O(n) em toda ação.
  - *AVL ou rubro-negra por ID:* O(log n) correta, mas paga rotações e mantém uma ordem que essa consulta não usa.
  - *Vetor indexado pelo ID:* depende de IDs densos e cresce sem limite (pacientes cancelados continuam ocupando posição).

### 2.2 Organização por chegada: árvore AVL (`byArr`)

- **Operações predominantes:** inserir (com horários fora de ordem) e percorrer em ordem (listas e histórico). Pacientes nunca saem deste índice.
- **Funcionamento:** o percurso em ordem devolve os pacientes já ordenados por chegada, sem ordenar a cada tela. Como o índice é muito mais lido do que alterado, vale a AVL, a mais rigidamente balanceada (altura ≤ 1,44·log₂(n+2)).
- **Custos:** inserir O(log n); buscar O(log n); listar em ordem O(n); remover O(log n), implementada e testada, mas o sistema não remove (o histórico fica); atualizar: nada a reposicionar, pois a chave `[chegada, id]` não muda.
- **Pior caso:** O(log n) garantido. Com 50.000 chaves em ordem crescente a altura foi 16.
- **Manutenção:** no máximo 1 rotação (simples ou dupla) por inserção.
- **Empates:** chave `[chegada, id]`; mesmo horário desempata pelo menor ID.
- **Alternativas descartadas:**
  - *Vetor ordenado:* busca O(log n), mas inserir no meio desloca elementos, O(n).
  - *Lista ligada ordenada:* inserir O(n).
  - *Árvore binária sem balanceamento:* degenera para O(n) com horários crescentes, o caso mais comum.
  - *Rubro-negra:* também serviria; a AVL ganha por ser mais compacta em altura (≤ 1,44·log₂ n contra ≤ 2·log₂ n) num índice mais lido do que alterado.

### 2.3 Prioridade dos pacientes: heap binário indexado (`queue`)

- **Operações predominantes:** inserir, ler o mínimo, remover o mínimo (chamada), remover de qualquer posição (cancelar) e reposicionar (reclassificar).
- **Funcionamento:** a fila precisa só do menor elemento, que no heap está sempre no topo. O problema do heap comum é remover alguém do meio; por isso cada paciente guarda sua posição no vetor (`hi`), e remover qualquer paciente custa O(log n) em vez de O(n). `Heap.list()` mostra a fila inteira extraindo o mínimo repetidas vezes de uma cópia, com código da equipe e sem `sort`.
- **Custos:** inserir O(log n); mínimo O(1); remover de qualquer posição O(log n); atualizar (reclassificar) = remover + inserir, O(log n); listar tudo O(n log n), ou O(n + k log n) para as k primeiras.
- **Pior caso:** O(log n) garantido, pois o heap é uma árvore completa. O teste 10 usa entradas em ordem decrescente e remoções de posições arbitrárias.
- **Manutenção:** toda troca de posição atualiza o `hi` do elemento.
- **Empates:** chave `[risco, chegada, id]`; o risco prevalece, depois o menor horário, depois o menor ID.
- **Alternativas descartadas:**
  - *Lista não ordenada:* inserir O(1), mas achar o mais urgente é O(n) a cada chamada.
  - *Vetor ou lista ordenada:* mínimo O(1), mas inserir O(n).
  - *Árvore balanceada:* O(log n) em tudo, porém com ponteiros e rotações para uma consulta que só pergunta pelo mínimo; o heap lê o topo em O(1).
  - *Heap sem índice de posição:* cancelar ou reclassificar exigiria achar o paciente no vetor, O(n).

### 2.4 Cadastro de médicos: árvore rubro-negra (`docs`)

- **Operações predominantes:** inserir, buscar por ID e listar em ordem. Médicos nunca são excluídos.
- **Custos:** inserir O(log m); buscar O(log m); listar em ordem O(m); remover O(log m), implementada mas não usada; atualizar: os dados mudam sem alterar a chave `[id]`.
- **Pior caso:** O(log m) garantido (altura ≤ 2·log₂(m+1)).
- **Manutenção:** no máximo 2 rotações por inserção.
- **Empates:** não há, o ID é único.
- **Alternativas descartadas:**
  - *Tabela hash:* busca O(1), mas a listagem da tela exigiria ordenar a cada exibição.
  - *Vetor ou lista:* busca por varredura, O(m).
  - *AVL:* equivalente neste uso; a rubro-negra foi escolhida para reaproveitar a mesma implementação de `avail`.

### 2.5 Distribuição de médicos: árvore rubro-negra (`avail`)

- **Operações predominantes:** a cada chamada, conclusão, cancelamento ou mudança de disponibilidade, o médico sai da árvore e volta com outra chave. A pergunta principal é "quem é o menor?", e o menor é sempre o médico elegível.
- **Custos:** inserir O(log m); mínimo O(log m); remover O(log m); atualizar = remover + reinserir com a chave nova, O(log m).
- **Pior caso:** O(log m) garantido.
- **Manutenção:** no máximo 2 rotações por inserção e 3 por remoção. Esse padrão de muitas atualizações favorece a rubro-negra.
- **Empates:** chave `[concluídas, última atribuição, id]`; menos consultas concluídas, depois quem está há mais tempo sem paciente, depois o menor ID.
- **Alternativas descartadas:**
  - *Varrer todos os médicos a cada chamada:* O(m) por chamada e desempates espalhados em `if`.
  - *Heap indexado:* também resolveria (mínimo O(1)); foi descartado por equilíbrio, não por necessidade: a rubro-negra reaproveita a implementação de `docs`, remove e reinsere em O(log m) com poucas rotações e permite percorrer os elegíveis em ordem.
  - *AVL:* pode precisar de mais rotações na remoção.

### 2.6 Nome já ativo?: tabela hash de textos (`names`)

- **Operações predominantes:** consultar, registrar e liberar o nome a cada cadastro e a cada término de atendimento.
- **Funcionamento:** o nome é normalizado (sem acento, minúsculas, espaços únicos) antes de entrar. A classe `StrHash` é uma hash própria para textos.
- **Custos:** O(1) médio para inserir, buscar e remover. Pior caso O(n) se tudo colidir; no teste com 20.000 textos a maior cadeia foi 3.
- **Alternativas descartadas:** *`Map` ou `Set` da linguagem* (proibidos pela regra de não substituir estruturas por prontas; o índice usava `Map` e foi trocado pela `StrHash`) e *varrer todos os pacientes* (O(n) a cada cadastro).

### 2.7 Princípios comuns

- **Chaves compostas em vez de regras espalhadas.** As regras de prioridade viraram a própria chave. Assim, "quem vem primeiro" é só "quem é o menor", e não existe `if` de desempate escondido.
- **Um mesmo objeto em vários índices.** O paciente existe uma vez; os índices guardam referências. Mudar o risco, por exemplo, altera o objeto e reposiciona só no heap, porque `byId` e `byArr` não dependem do risco.

## 3. Análise de complexidade

Espaço total: O(n + m).

### Estruturas

| Estrutura | Inserir | Remover | Buscar | Mínimo | Listar |
| --- | --- | --- | --- | --- | --- |
| Hash (`byId`, `names`) | O(1) amortizado | O(1) médio | O(1) médio | — | O(n log n) (ordena; a tela não usa) |
| AVL (`byArr`) | O(log n) | O(log n) | O(log n) | O(log n) | O(n) em ordem |
| Rubro-negra (`docs`, `avail`) | O(log m) | O(log m) | O(log m) | O(log m) | O(m) em ordem |
| Heap indexado (`queue`) | O(log n) | O(log n), de qualquer posição | — | O(1) | O(n log n) (extração sobre uma cópia); O(n + k log n) para as k primeiras |

**Alturas garantidas:** AVL ≤ 1,44·log₂(n+2); rubro-negra ≤ 2·log₂(n+1). Os testes 7 e 8 verificam isso com 50.000 chaves em ordem crescente, o pior caso de uma árvore sem balanceamento. O pior caso da hash está na seção 2.1.

### Operações do sistema

| Operação | Custo | Por quê |
| --- | --- | --- |
| Cadastrar paciente | O(log n) | Insere na hash O(1), na AVL O(log n), no heap O(log n) e em `names` O(1) |
| Buscar por ID | O(1) médio | Hash |
| Reclassificar | O(log n) | Remove e reinsere no heap |
| Chamar próximo | O(log m + log n) | Lê o topo do heap O(1) e o mínimo de `avail` O(log m); remove de ambos |
| Concluir / cancelar / desfazer chamada | O(log n + log m) | Busca na hash, busca do médico na árvore, reinserção em `avail` |
| Cadastrar médico / mudar disponibilidade | O(log m) | Inserção ou remoção nas árvores |
| `stats()` e listas da tela | O(n + m) | Percorrem tudo; rodam a cada redesenho da interface, mas não fazem parte das operações de decisão |

## 4. Consistência entre índices e estados

Cada operação do sistema atualiza exatamente os índices que dependem do que mudou:

| Operação | Índices atualizados |
| --- | --- |
| Cadastrar paciente | `byId` + `byArr` + `queue` + `names` |
| Reclassificar | `queue` (remove e reinsere) |
| Chamar próximo | `queue` (remove paciente) + `avail` (remove médico) |
| Concluir | `names` (libera) + `avail` (médico volta com nova chave) |
| Cancelar (aguardando) | `queue` + `names` |
| Cancelar (em atendimento) | `names` + `avail` (médico volta) |
| Desfazer chamada | `avail` (médico volta com a chave anterior) + `queue` (paciente volta) |
| Cadastrar médico / mudar disponibilidade | `docs` + `avail` |

O método `check()` confere os invariantes e é usado nos testes:

- `byId` e `byArr` têm o mesmo número de pacientes e todo paciente de `byId` existe em `byArr`.
- Um paciente está no `queue` se e somente se está "Aguardando".
- Um médico está no `avail` se e somente se está "Disponível".
- Cada estrutura passa na própria validação (`validate()`): propriedades da rubro-negra e da AVL, ordem do heap, posição de cada elemento nos baldes da hash.

## 5. Recursos auxiliares da linguagem e seus limites

A regra proíbe substituir as estruturas por prontas equivalentes (`Map`, `heapq`, bibliotecas de árvores). O projeto usa apenas os recursos abaixo, e só nas funções indicadas:

| Recurso | Onde é usado | Função | Limite de uso |
| --- | --- | --- | --- |
| `Array` | Baldes da hash, vetor do heap, listas devolvidas | Armazenamento sequencial simples | Não é usado como índice de busca; nenhuma busca depende de `indexOf`/`find` do vetor, exceto dentro de um balde da hash |
| `Array.sort` | `Hash.list()` (a tela não a usa; fica só para inspeção) | Ordenar a listagem da hash, que não guarda ordem | A tela lista os pacientes pela AVL (`byArr`, percurso em ordem) e a fila pelo próprio heap (`Heap.list()`, sem `sort`). Nenhuma decisão do sistema depende de `sort` |
| `Math.imul`, `Math.log2`, `Math.floor` | Função de hash, altura do heap, limites dos testes | Aritmética | — |
| `Date.now()` | Horário de chegada e de início/fim | Relógio | Injetável (`clock`) para testes determinísticos |
| `localStorage`, `sessionStorage`, `crypto.subtle`, `BroadcastChannel` | `auth.js` e `monitor-bridge.js` | Login simulado e envio de uma cópia fictícia do estado para o monitor | O sistema nunca lê pacientes ou médicos de volta desses locais; a cópia serve só para exibição no `monitor.html` |
| `Set` | Somente em `monitor.html` e em um teste | Destacar o que é novo na animação do monitor; detectar duplicados no teste | Fora da lógica do sistema |

## 6. Testes e evidências

Os testes estão em `runTests()` (`sigae.js`). Para reproduzir, abra `testes.html` ou rode `console.table(runTests())` no console do navegador.

Resultado da execução de 29/11/2026 (Node.js, mesma lógica do navegador): **20 de 20 testes passaram**, em cerca de 1 s. Os 20 testes estão agrupados em 12 linhas:

| # | Testes | O que prova | Resultado |
| --- | --- | --- | --- |
| 1 | 2 | Ordem de chamada com chegadas fora de ordem, prioridades repetidas e empate total | Ordem obtida 4, 2, 3, 6, 1, 5 (esperada); a lista da fila extraída do heap é idêntica |
| 2 | 3 | Desempates entre médicos (menor ID; há mais tempo sem paciente; menos consultas concluídas) | Passou |
| 3 | 1 | Médico indisponível nunca recebe; carga equilibrada | M1 = 5, M2 = 5, indisponível = 0 |
| 4 | 1 | Sem médico livre: erro e paciente continua na fila | Passou |
| 5 | 2 | Cancelar não conta consulta; desfazer chamada restaura fila e médico | Passou |
| 6 | 1 | Mais de 300 operações (cadastro, reclassificação, cancelamento, chamadas) sem duplicados e com todos os invariantes | 300 pacientes, 224 na fila, `check()` verdadeiro |
| 7 | 2 | Rubro-negra: 50.000 chaves em ordem crescente e remoção de metade | Altura 29 ≤ 31,2; propriedades mantidas |
| 8 | 2 | AVL: 50.000 chaves em ordem crescente e remoção de metade | Altura 16 ≤ 1,45·log₂(n+2); balanceada |
| 9 | 1 | Hash: 50.000 chaves, redimensionamento e remoções | Maior cadeia 1; buscas corretas |
| 10 | 1 | Heap indexado: entradas em ordem decrescente, remoções de posições arbitrárias e saída em ordem | Passou |
| 11 | 1 | Hash: 2.000 chaves forçadas a colidir | Maior cadeia 2.000 (pior caso); buscas e remoções corretas |
| 12 | 3 | Índice de nomes: bloqueia repetido, libera ao concluir, 20.000 textos | Maior cadeia 3; passou |

## 7. Limitações

- Dados apenas em memória; recarregar a página apaga o ambiente.
- Autenticação simulada no navegador (sem servidor).
- A concorrência é a de uma única aba: "chamadas simultâneas" significam vários atendimentos em andamento ao mesmo tempo, não acesso paralelo de vários usuários.
