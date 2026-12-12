import type { Term } from './types'

/** Glossário: termos ensinados nas lições, ordenados alfabeticamente. */
export const glossary: Term[] = [
  {
    term: '201 Created',
    category: 'Geral',
    definition: 'Status HTTP de sucesso para um pedido que criou um recurso, normalmente devolvendo o recurso criado (e um cabeçalho `Location`).',
    refs: [{ track: 'go', slug: 'fw-api-json' }, { track: 'rust', slug: 'fw-http-api' }, { track: 'go', slug: 'api-encomendas' }, { track: 'rust', slug: 'api-encomendas' }],
  },
  {
    term: '401 Unauthorized',
    category: 'Geral',
    definition: 'Status HTTP para pedidos sem autenticação válida (sem token, token errado ou revogado). Significa "não sei quem és", ao contrário do 403.',
    refs: [{ track: 'go', slug: 'fw-auth' }, { track: 'rust', slug: 'fw-auth' }, { track: 'go', slug: 'api-menu' }, { track: 'rust', slug: 'api-menu' }],
  },
  {
    term: '403 Forbidden',
    category: 'Geral',
    definition: 'Status HTTP para um utilizador autenticado que não tem permissão para a acção (recusa de uma policy). Quando não se quer revelar que o recurso existe, responde-se 404.',
    refs: [{ track: 'go', slug: 'fw-auth' }, { track: 'rust', slug: 'fw-auth' }, { track: 'go', slug: 'api-estados' }, { track: 'rust', slug: 'api-estados' }],
  },
  {
    term: '404 Not Found',
    category: 'Geral',
    definition: 'Status HTTP para um recurso que não existe — por exemplo, um modelo procurado com find-or-fail. Também usado para esconder recursos a quem não os pode ver.',
    refs: [{ track: 'go', slug: 'fw-api-json' }, { track: 'rust', slug: 'fw-http-api' }, { track: 'go', slug: 'fw-auth' }],
  },
  {
    term: '409 Conflict',
    category: 'Geral',
    definition: 'Status HTTP para um pedido válido que conflitua com o estado actual do recurso, como uma transição de estado não permitida ou um valor único já usado.',
    refs: [{ track: 'go', slug: 'fw-api-json' }, { track: 'go', slug: 'api-estados' }, { track: 'rust', slug: 'fw-http-api' }, { track: 'rust', slug: 'api-estados' }],
  },
  {
    term: '422 Unprocessable Content',
    category: 'Geral',
    definition: 'Status HTTP para um pedido bem formado mas com dados inválidos. Nos dois frameworks a validação falhada devolve 422 com `message` e um objecto `errors` por campo.',
    example: {
      lang: 'json',
      code: `{
  "message": "The title field is required.",
  "errors": { "title": ["The title field is required."] }
}`,
    },
    refs: [{ track: 'go', slug: 'validacao' }, { track: 'rust', slug: 'validacao' }, { track: 'go', slug: 'fw-api-json' }, { track: 'rust', slug: 'fw-http-api' }],
  },
  {
    term: 'ActingAs',
    category: 'Laravel',
    definition: 'Helper de teste que faz os pedidos seguintes como um utilizador autenticado, sem passar por login nem pelo guard: `client.ActingAs(&user)` em Go, `app.acting_as(&user)` em Rust.',
    refs: [{ track: 'go', slug: 'testes' }, { track: 'go', slug: 'api-testes' }, { track: 'rust', slug: 'api-testes' }, { track: 'rust', slug: 'fw-auth' }],
  },
  {
    term: 'after_commit',
    category: 'Laravel',
    definition: 'Regista trabalho em memória para correr só depois de a transacção actual fazer commit (e nunca se houver rollback): `db::after_commit` em Rust, `db.AfterCommit` em Go.',
    refs: [{ track: 'rust', slug: 'fw-transacoes' }, { track: 'go', slug: 'fw-transaccoes' }],
  },
  {
    term: 'any',
    category: 'Go',
    definition: 'Alias de `interface{}`: o tipo que aceita qualquer valor. Útil em fronteiras genéricas, mas obriga a type assertions para recuperar o tipo concreto; em código novo prefere genéricos com constraints.',
    refs: [{ track: 'go', slug: 'lang-genericos' }, { track: 'go', slug: 'lang-interfaces' }],
  },
  {
    term: 'APP_DEBUG',
    category: 'Laravel',
    definition: 'Variável de ambiente que liga a página de erro detalhada (mensagem, stack trace, pedido). Tem de estar a `false` em produção; nesse caso os erros 5xx respondem apenas "Server Error".',
    refs: [{ track: 'go', slug: 'fw-producao' }, { track: 'rust', slug: 'fw-producao' }, { track: 'rust', slug: 'fw-http-api' }],
  },
  {
    term: 'Arc',
    category: 'Rust',
    definition: '`Arc<T>` (atomic reference counting): como `Rc`, mas com contador atómico, por isso é `Send + Sync` e pode ser partilhado entre threads. Combina-se com `Mutex` para estado partilhado mutável.',
    example: {
      lang: 'rust',
      code: `let total = Arc::new(Mutex::new(0));
let t = Arc::clone(&total);
thread::spawn(move || *t.lock().unwrap() += 1);`,
    },
    refs: [{ track: 'rust', slug: 'lang-concorrencia' }, { track: 'rust', slug: 'lang-smart-pointers' }],
  },
  {
    term: 'Array dinâmico',
    category: 'Algoritmos',
    definition: 'Array que cresce automaticamente: guarda elementos contíguos com comprimento e capacidade e, quando enche, realoca com capacidade maior e copia. Acesso por índice O(1) e inserção no fim O(1) amortizado (`slice` em Go, `Vec` em Rust).',
    refs: [{ track: 'go', slug: 'dsa-arrays-dinamicos' }, { track: 'rust', slug: 'dsa-arrays-dinamicos' }],
  },
  {
    term: 'Árvore binária de pesquisa (BST)',
    category: 'Algoritmos',
    definition: 'Árvore em que cada nó tem chaves menores à esquerda e maiores à direita. Pesquisa, inserção e remoção custam O(altura): O(log n) se equilibrada, O(n) no pior caso (dados já ordenados).',
    refs: [{ track: 'go', slug: 'dsa-arvores-bst' }, { track: 'rust', slug: 'dsa-arvores-bst' }],
  },
  {
    term: 'AssertDatabaseHas',
    category: 'Laravel',
    definition: 'Asserção de teste que verifica que uma tabela contém uma linha com os valores dados: `client.AssertDatabaseHas("posts", db.Values{...})` em Go, `app.assert_database_has(...)` em Rust.',
    refs: [{ track: 'go', slug: 'testes' }, { track: 'rust', slug: 'testes' }, { track: 'go', slug: 'api-testes' }],
  },
  {
    term: 'async/await',
    category: 'Rust',
    definition: 'Uma `async fn` devolve um `Future` em vez de executar logo; `.await` suspende a tarefa até o future terminar, libertando a thread para outras tarefas. Os futures são preguiçosos: sem `.await` ou spawn não correm.',
    refs: [{ track: 'rust', slug: 'lang-async-tokio' }, { track: 'rust', slug: 'routing' }],
  },
  {
    term: 'Autenticação vs autorização',
    category: 'Geral',
    definition: '**Autenticação** responde "quem és?" (sessão, bearer token → 401 se falhar); **autorização** responde "podes fazer isto?" (policies → 403 se falhar).',
    refs: [{ track: 'go', slug: 'fw-auth' }, { track: 'rust', slug: 'fw-auth' }, { track: 'go', slug: 'api-estados' }, { track: 'rust', slug: 'api-estados' }],
  },
  {
    term: 'Authenticate (middleware)',
    category: 'Laravel',
    definition: 'Middleware que recusa pedidos sem utilizador autenticado (401 em API, redirect para login na web). Aplica-se a grupos de rotas e pode ser excluído numa rota com `Without`/`without_middleware`.',
    refs: [{ track: 'go', slug: 'parametros-grupos' }, { track: 'rust', slug: 'parametros-grupos' }, { track: 'go', slug: 'fw-auth' }, { track: 'rust', slug: 'fw-auth' }],
  },
  {
    term: 'Backtracking',
    category: 'Algoritmos',
    definition: 'Exploração recursiva de todas as escolhas possíveis, desfazendo cada escolha depois de a explorar. Resolve permutações, subconjuntos e N-rainhas; a poda corta ramos que não podem dar solução.',
    refs: [{ track: 'go', slug: 'dsa-backtracking' }, { track: 'rust', slug: 'dsa-backtracking' }],
  },
  {
    term: 'Bearer token',
    category: 'Geral',
    definition: 'Token enviado no cabeçalho `Authorization: Bearer <token>` para autenticar pedidos de API sem sessão. Guarda-se na base de dados apenas o hash (ex.: SHA-256), nunca o token em claro.',
    refs: [{ track: 'go', slug: 'fw-auth' }, { track: 'rust', slug: 'fw-auth' }, { track: 'go', slug: 'api-menu' }],
  },
  {
    term: 'Benchmark (Go)',
    category: 'Go',
    definition: 'Função `BenchmarkXxx(b *testing.B)` corrida com `go test -bench`. O ciclo `for b.Loop()` (ou `b.N`) repete o código e `-benchmem` mostra alocações por operação.',
    example: {
      lang: 'go',
      code: `func BenchmarkSum(b *testing.B) {
    for b.Loop() {
        Sum(data)
    }
}`,
    },
    refs: [{ track: 'go', slug: 'lang-testes' }, { track: 'go', slug: 'lang-performance' }, { track: 'go', slug: 'dsa-complexidade' }],
  },
  {
    term: 'BFS (pesquisa em largura)',
    category: 'Algoritmos',
    definition: 'Percorre um grafo por camadas usando uma fila: primeiro os vizinhos directos, depois os vizinhos destes. Em grafos sem pesos encontra o caminho mais curto em número de arestas. O(V + E).',
    refs: [{ track: 'go', slug: 'dsa-grafos-bfs-dfs' }, { track: 'rust', slug: 'dsa-grafos-bfs-dfs' }],
  },
  {
    term: 'Big-O',
    category: 'Algoritmos',
    definition: 'Notação que descreve como o custo (tempo ou memória) cresce com o tamanho da entrada, ignorando constantes: O(1), O(log n), O(n), O(n log n), O(n²). Normalmente refere o pior caso.',
    refs: [{ track: 'go', slug: 'dsa-complexidade' }, { track: 'rust', slug: 'dsa-complexidade' }],
  },
  {
    term: 'bootstrap/app.go',
    category: 'Laravel',
    definition: 'Ficheiro de arranque do Laravel Go: `Options()` devolve `laravel.Options` com as rotas web e API, a rota de saúde, middleware global, rate limiting e proxies.',
    refs: [{ track: 'go', slug: 'instalacao' }, { track: 'go', slug: 'fw-producao' }],
  },
  {
    term: 'Borrow checker',
    category: 'Rust',
    definition: 'Parte do compilador que verifica as regras de empréstimo: num dado momento há várias referências `&T` **ou** uma única `&mut T`, e nenhuma referência vive mais do que o valor. Elimina use-after-free e data races à compilação.',
    refs: [{ track: 'rust', slug: 'lang-ownership' }, { track: 'rust', slug: 'lang-lifetimes' }],
  },
  {
    term: 'Borrowing',
    category: 'Rust',
    definition: 'Emprestar acesso a um valor sem transferir ownership, através de referências: `&T` (partilhada, só leitura) ou `&mut T` (exclusiva, permite alterar).',
    example: {
      lang: 'rust',
      code: `fn len(s: &String) -> usize { s.len() }
fn push(s: &mut String) { s.push('!') }

let mut s = String::from("ola");
push(&mut s);
println!("{}", len(&s));`,
    },
    refs: [{ track: 'rust', slug: 'lang-ownership' }, { track: 'rust', slug: 'lang-funcoes-strings' }],
  },
  {
    term: 'Box',
    category: 'Rust',
    definition: '`Box<T>` guarda um valor no heap com um único dono. Usa-se para tipos recursivos (`Option<Box<Node>>`), valores grandes ou trait objects (`Box<dyn Trait>`).',
    refs: [{ track: 'rust', slug: 'lang-smart-pointers' }, { track: 'rust', slug: 'dsa-listas-ligadas' }, { track: 'rust', slug: 'dsa-arvores-bst' }],
  },
  {
    term: 'Bubble sort',
    category: 'Algoritmos',
    definition: 'Ordenação que troca pares adjacentes fora de ordem, fazendo "subir" o maior elemento em cada passagem. O(n²), estável; com paragem antecipada é O(n) em dados já ordenados.',
    refs: [{ track: 'go', slug: 'dsa-ordenacao-elementar' }, { track: 'rust', slug: 'dsa-ordenacao-elementar' }],
  },
  {
    term: 'Buffer circular',
    category: 'Algoritmos',
    definition: 'Array de tamanho fixo usado como fila em que os índices de início e fim dão a volta (módulo da capacidade). Enfileirar e desenfileirar são O(1) sem mover elementos.',
    refs: [{ track: 'go', slug: 'dsa-pilhas-filas' }, { track: 'rust', slug: 'dsa-pilhas-filas' }],
  },
  {
    term: 'Buffered channel',
    category: 'Go',
    definition: 'Channel criado com capacidade (`make(chan T, n)`): o envio só bloqueia quando o buffer está cheio e a recepção quando está vazio. Um channel sem buffer obriga emissor e receptor a encontrarem-se.',
    refs: [{ track: 'go', slug: 'lang-goroutines' }],
  },
  {
    term: 'Cache LRU',
    category: 'Algoritmos',
    definition: 'Cache de capacidade fixa que, quando cheia, descarta o elemento usado há mais tempo (Least Recently Used). Implementa-se com um hash map mais uma lista duplamente ligada para `get` e `put` em O(1).',
    refs: [{ track: 'go', slug: 'dsa-trie-lru' }, { track: 'rust', slug: 'dsa-trie-lru' }],
  },
  {
    term: 'Capacidade (cap)',
    category: 'Go',
    definition: '`cap(s)` é o número de elementos que o array subjacente de um slice comporta a partir do início do slice. Quando `len` atinge `cap`, o `append` aloca um array maior (tipicamente o dobro) e copia os elementos.',
    example: {
      lang: 'go',
      code: `s := make([]int, 0, 4)
s = append(s, 1, 2)
fmt.Println(len(s), cap(s)) // 2 4`,
    },
    refs: [{ track: 'go', slug: 'lang-colecoes' }, { track: 'go', slug: 'dsa-arrays-dinamicos' }],
  },
  {
    term: 'Cargo',
    category: 'Rust',
    definition: 'Gestor de projectos e pacotes do Rust: `cargo new`, `build`, `run`, `test`, `add`, `fmt`, `clippy`. Lê dependências e metadados do `Cargo.toml` e fixa versões no `Cargo.lock`.',
    refs: [{ track: 'rust', slug: 'lang-cargo' }, { track: 'rust', slug: 'lang-modulos-cargo' }],
  },
  {
    term: 'Channel',
    category: 'Go',
    definition: 'Canal tipado (`chan T`) para comunicar entre goroutines: `ch <- v` envia e `v := <-ch` recebe. Fechar com `close(ch)` sinaliza que não vêm mais valores e termina um `for range ch`.',
    example: {
      lang: 'go',
      code: `ch := make(chan int)
go func() { ch <- 42; close(ch) }()
for v := range ch {
    fmt.Println(v)
}`,
    },
    refs: [{ track: 'go', slug: 'lang-goroutines' }, { track: 'go', slug: 'lang-sync' }],
  },
  {
    term: 'Chave estrangeira',
    category: 'Geral',
    definition: 'Coluna que referencia a chave primária de outra tabela (`posts.user_id → users.id`); a base de dados garante que a referência existe e aplica a regra de remoção (`CASCADE`, `RESTRICT`, `SET NULL`).',
    refs: [{ track: 'go', slug: 'fw-migracoes' }, { track: 'rust', slug: 'fw-migracoes' }, { track: 'go', slug: 'api-migracoes' }, { track: 'rust', slug: 'api-migracoes' }],
  },
  {
    term: 'Clone',
    category: 'Rust',
    definition: 'Trait para duplicação explícita (`.clone()`), que pode ser cara (por exemplo, copia o buffer de um `String`). Em `Rc`/`Arc`, `clone` só incrementa o contador.',
    refs: [{ track: 'rust', slug: 'lang-ownership' }, { track: 'rust', slug: 'lang-smart-pointers' }],
  },
  {
    term: 'Closure (Rust)',
    category: 'Rust',
    definition: 'Função anónima `|args| expr` que captura variáveis do ambiente por referência, referência mutável ou por valor (`move`). O modo de captura decide qual dos traits `Fn`, `FnMut` ou `FnOnce` implementa.',
    refs: [{ track: 'rust', slug: 'lang-closures-iteradores' }, { track: 'rust', slug: 'lang-concorrencia' }],
  },
  {
    term: 'Colisão (hash)',
    category: 'Algoritmos',
    definition: 'Quando duas chaves diferentes caem no mesmo bucket de uma tabela de dispersão. Resolve-se por encadeamento (lista por bucket) ou endereçamento aberto.',
    refs: [{ track: 'go', slug: 'dsa-tabela-dispersao' }, { track: 'rust', slug: 'dsa-tabela-dispersao' }],
  },
  {
    term: 'collect',
    category: 'Rust',
    definition: 'Adaptador final que consome um iterador e constrói uma colecção (`Vec`, `HashMap`, `String`, ou até `Result<Vec<_>, E>`). O tipo de destino vem da anotação ou do turbofish.',
    example: {
      lang: 'rust',
      code: `let pares: Vec<i32> = (1..=10).filter(|n| n % 2 == 0).collect();
let r: Result<Vec<i32>, _> = ["1", "x"].iter().map(|s| s.parse::<i32>()).collect();`,
    },
    refs: [{ track: 'rust', slug: 'lang-colecoes-iteradores' }],
  },
  {
    term: 'Commit / rollback',
    category: 'Geral',
    definition: '**Commit** torna definitivas as escritas de uma transacção; **rollback** desfá-las todas. Os frameworks fazem commit quando a função da transacção tem sucesso e rollback quando devolve erro.',
    refs: [{ track: 'go', slug: 'fw-transaccoes' }, { track: 'rust', slug: 'fw-transacoes' }, { track: 'go', slug: 'lang-database-sql' }],
  },
  {
    term: 'comparable',
    category: 'Go',
    definition: 'Constraint pré-declarada que aceita os tipos que suportam `==` e `!=`. É obrigatória, por exemplo, para usar um parâmetro de tipo como chave de um map.',
    refs: [{ track: 'go', slug: 'lang-genericos' }, { track: 'go', slug: 'dsa-tabela-dispersao' }],
  },
  {
    term: 'Complexidade espacial',
    category: 'Algoritmos',
    definition: 'Memória extra que um algoritmo usa em função do tamanho da entrada, incluindo a stack da recursão. O merge sort usa O(n) extra; o quicksort in-place O(log n) de stack em média.',
    refs: [{ track: 'go', slug: 'dsa-complexidade' }, { track: 'rust', slug: 'dsa-complexidade' }],
  },
  {
    term: 'Concorrência vs paralelismo',
    category: 'Geral',
    definition: '**Concorrência** é estruturar o programa em tarefas que progridem de forma intercalada; **paralelismo** é executá-las literalmente ao mesmo tempo em vários núcleos. Goroutines e tarefas async são concorrentes e podem ou não correr em paralelo.',
    refs: [{ track: 'go', slug: 'lang-goroutines' }, { track: 'rust', slug: 'lang-concorrencia' }, { track: 'rust', slug: 'lang-async-tokio' }],
  },
  {
    term: 'Configuração tipada',
    category: 'Laravel',
    definition: 'A configuração vem de variáveis de ambiente (`.env` em desenvolvimento) e chega ao código como struct tipada: `config.Config` em Go, structs que derivam `Section` com `#[env(..)]` em Rust. Uma variável obrigatória em falta impede o arranque.',
    refs: [{ track: 'go', slug: 'fw-producao' }, { track: 'rust', slug: 'fw-producao' }],
  },
  {
    term: 'Connection pool',
    category: 'Geral',
    definition: 'Conjunto de ligações à base de dados abertas e reutilizadas entre pedidos, evitando o custo de abrir uma ligação por query. Em Go, `sql.DB` é um pool configurável com `SetMaxOpenConns` e afins.',
    refs: [{ track: 'go', slug: 'lang-database-sql' }, { track: 'go', slug: 'lang-performance' }],
  },
  {
    term: 'Constraint (Go)',
    category: 'Go',
    definition: 'Interface usada para restringir um parâmetro de tipo: diz que métodos ou que conjunto de tipos (`~int | ~float64`) são aceites. Exemplos: `any`, `comparable`, `cmp.Ordered`.',
    example: {
      lang: 'go',
      code: `type Number interface {
    ~int | ~int64 | ~float64
}

func Sum[T Number](xs []T) T { /* ... */ }`,
    },
    refs: [{ track: 'go', slug: 'lang-genericos' }],
  },
  {
    term: 'context.Context',
    category: 'Go',
    definition: 'Valor passado como primeiro argumento que transporta cancelamento, prazo (deadline) e valores do pedido através das chamadas. Criado com `context.WithCancel`/`WithTimeout`; quem o recebe deve parar quando `ctx.Done()` fecha.',
    example: {
      lang: 'go',
      code: `ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
defer cancel()
row := db.QueryRowContext(ctx, "SELECT 1")`,
    },
    refs: [{ track: 'go', slug: 'lang-context' }, { track: 'go', slug: 'lang-database-sql' }, { track: 'go', slug: 'fw-transaccoes' }],
  },
  {
    term: 'Copy',
    category: 'Rust',
    definition: 'Trait marcador de tipos que se copiam bit a bit em atribuições em vez de serem movidos: inteiros, `bool`, `char`, referências partilhadas e tuplos/structs só com campos `Copy`.',
    refs: [{ track: 'rust', slug: 'lang-ownership' }],
  },
  {
    term: 'Crate',
    category: 'Rust',
    definition: 'Unidade de compilação e distribuição do Rust: um binário (`src/main.rs`) ou uma biblioteca (`src/lib.rs`). As dependências externas são crates publicados em crates.io.',
    refs: [{ track: 'rust', slug: 'lang-modulos-cargo' }, { track: 'rust', slug: 'instalacao' }],
  },
  {
    term: 'create!',
    category: 'Laravel',
    definition: 'Macro do Laravel Rust que insere um modelo a partir de uma struct literal com os campos a preencher (`create!(Post { title, user: &user }).await?`), verificando os campos à compilação.',
    refs: [{ track: 'rust', slug: 'modelos' }, { track: 'rust', slug: 'validacao' }, { track: 'rust', slug: 'fw-transacoes' }, { track: 'rust', slug: 'api-modelos' }],
  },
  {
    term: 'Custo amortizado',
    category: 'Algoritmos',
    definition: 'Custo médio por operação numa sequência longa, mesmo que algumas operações sejam caras. O `append`/`push` de um array dinâmico é O(1) amortizado porque as realocações O(n) são raras (a capacidade duplica).',
    refs: [{ track: 'go', slug: 'dsa-arrays-dinamicos' }, { track: 'rust', slug: 'dsa-arrays-dinamicos' }, { track: 'go', slug: 'dsa-complexidade' }, { track: 'rust', slug: 'dsa-complexidade' }],
  },
  {
    term: 'Data race',
    category: 'Geral',
    definition: 'Dois ou mais acessos concorrentes à mesma memória, pelo menos um de escrita, sem sincronização. O resultado é imprevisível. Go detecta-as com `-race`; Rust impede-as à compilação com ownership e `Send`/`Sync`.',
    refs: [{ track: 'go', slug: 'lang-sync' }, { track: 'go', slug: 'lang-testes' }, { track: 'rust', slug: 'lang-concorrencia' }],
  },
  {
    term: 'database/sql',
    category: 'Go',
    definition: 'Pacote standard de acesso a bases SQL. `sql.DB` não é uma ligação mas um **pool** seguro para uso concorrente; `QueryContext`, `QueryRowContext` e `ExecContext` correm queries com placeholders.',
    refs: [{ track: 'go', slug: 'lang-database-sql' }],
  },
  {
    term: 'db.Transaction / db::transaction',
    category: 'Laravel',
    definition: 'Corre uma função (Go) ou closure async (Rust) numa transacção: commit se devolver sucesso, rollback se devolver erro (ou panic). Em Go só as queries feitas com o `ctx` recebido entram na transacção.',
    example: {
      lang: 'go',
      code: `err := db.Transaction(r, func(ctx context.Context) error {
    if err := model.Create(ctx, &order); err != nil {
        return err
    }
    return model.Create(ctx, &item)
})`,
    },
    refs: [{ track: 'go', slug: 'fw-transaccoes' }, { track: 'rust', slug: 'fw-transacoes' }, { track: 'go', slug: 'api-encomendas' }, { track: 'rust', slug: 'api-encomendas' }],
  },
  {
    term: 'Deadlock',
    category: 'Geral',
    definition: 'Bloqueio em que duas ou mais tarefas esperam umas pelas outras para sempre (ex.: cada uma tem um lock que a outra precisa). Em bases de dados, o motor aborta uma das transacções, que pode ser repetida.',
    refs: [{ track: 'go', slug: 'lang-goroutines' }, { track: 'rust', slug: 'lang-concorrencia' }, { track: 'go', slug: 'fw-transaccoes' }, { track: 'rust', slug: 'fw-transacoes' }],
  },
  {
    term: 'defer',
    category: 'Go',
    definition: 'Agenda uma chamada para quando a função envolvente terminar, mesmo em caso de panic. Os defers correm em ordem inversa (LIFO) e os argumentos são avaliados no momento do `defer`.',
    example: {
      lang: 'go',
      code: `f, err := os.Open(path)
if err != nil {
    return err
}
defer f.Close()`,
    },
    refs: [{ track: 'go', slug: 'lang-funcoes' }, { track: 'go', slug: 'lang-sync' }, { track: 'go', slug: 'lang-database-sql' }],
  },
  {
    term: 'derive',
    category: 'Rust',
    definition: 'Atributo `#[derive(...)]` que gera implementações de traits automaticamente: `Debug`, `Clone`, `PartialEq`, `Hash`, `Default`, `Serialize`/`Deserialize`… É uma macro procedimental.',
    refs: [{ track: 'rust', slug: 'lang-traits-genericos' }, { track: 'rust', slug: 'lang-serde' }, { track: 'rust', slug: 'lang-macros-unsafe' }],
  },
  {
    term: 'DFS (pesquisa em profundidade)',
    category: 'Algoritmos',
    definition: 'Percorre um grafo indo o mais fundo possível por cada ramo antes de recuar, com recursão ou pilha explícita. Base para detecção de ciclos, componentes e ordenação topológica. O(V + E).',
    refs: [{ track: 'go', slug: 'dsa-grafos-bfs-dfs' }, { track: 'rust', slug: 'dsa-grafos-bfs-dfs' }],
  },
  {
    term: 'Dijkstra',
    category: 'Algoritmos',
    definition: 'Algoritmo de caminho mais curto a partir de uma origem em grafos com pesos não negativos: extrai sempre o vértice com menor distância de uma fila de prioridade e relaxa as arestas. O((V + E) log V) com heap.',
    refs: [{ track: 'go', slug: 'dsa-dijkstra' }, { track: 'rust', slug: 'dsa-dijkstra' }],
  },
  {
    term: 'Dividir para conquistar',
    category: 'Algoritmos',
    definition: 'Estratégia que parte o problema em subproblemas independentes, resolve-os recursivamente e combina os resultados. Exemplos: merge sort, quicksort, pesquisa binária.',
    refs: [{ track: 'go', slug: 'dsa-recursao-merge-sort' }, { track: 'rust', slug: 'dsa-recursao-merge-sort' }, { track: 'go', slug: 'dsa-quicksort' }],
  },
  {
    term: 'Drop',
    category: 'Rust',
    definition: 'Trait cujo método `drop` corre automaticamente quando um valor sai de âmbito (RAII): liberta memória, fecha ficheiros, solta locks. Não se chama directamente; usa-se `drop(x)` para antecipar.',
    refs: [{ track: 'rust', slug: 'lang-ownership' }, { track: 'rust', slug: 'lang-smart-pointers' }, { track: 'rust', slug: 'dsa-listas-ligadas' }],
  },
  {
    term: 'dyn Trait (trait object)',
    category: 'Rust',
    definition: 'Valor de tipo desconhecido à compilação que implementa um trait, usado por trás de um ponteiro (`Box<dyn Trait>`, `&dyn Trait`). As chamadas são resolvidas em runtime por uma vtable (dynamic dispatch).',
    example: {
      lang: 'rust',
      code: `let formas: Vec<Box<dyn Shape>> = vec![
    Box::new(Circle { r: 1.0 }),
    Box::new(Square { s: 2.0 }),
];`,
    },
    refs: [{ track: 'rust', slug: 'lang-smart-pointers' }, { track: 'rust', slug: 'lang-traits-genericos' }],
  },
  {
    term: 'Eager loading',
    category: 'Laravel',
    definition: 'Carregar relações à partida com `With(...)`/`.with(...)`: uma query por relação, seja qual for o número de linhas. O Laravel Go e o Laravel Rust nunca carregam relações preguiçosamente, por isso o problema N+1 não aparece por acidente.',
    example: {
      lang: 'rust',
      code: `let post = Post::query()
    .with(Post::user)
    .with(Post::comments.with(Comment::user))
    .find_or_fail(id)
    .await?;`,
    },
    refs: [{ track: 'go', slug: 'fw-relacoes' }, { track: 'rust', slug: 'fw-relacoes' }, { track: 'go', slug: 'modelos' }, { track: 'rust', slug: 'modelos' }],
  },
  {
    term: 'Edição (edition)',
    category: 'Rust',
    definition: 'Versão da linguagem declarada no `Cargo.toml` (`edition = "2024"`). Permite mudanças incompatíveis de sintaxe sem partir crates antigos, que continuam a compilar com a sua edição.',
    refs: [{ track: 'rust', slug: 'lang-cargo' }, { track: 'rust', slug: 'lang-modulos-cargo' }],
  },
  {
    term: 'Embedding',
    category: 'Go',
    definition: 'Incluir um tipo dentro de uma struct sem nome de campo. Os campos e métodos do tipo embebido são promovidos para a struct exterior: é composição, não herança.',
    example: {
      lang: 'go',
      code: `type Animal struct{ Name string }
func (a Animal) Hello() string { return "hi " + a.Name }

type Dog struct {
    Animal // embebido: Dog ganha Hello()
}`,
    },
    refs: [{ track: 'go', slug: 'lang-structs' }],
  },
  {
    term: 'enum (Rust)',
    category: 'Rust',
    definition: 'Tipo soma: um valor é exactamente uma de várias variantes, cada uma podendo transportar dados. Combinado com `match`, o compilador obriga a tratar todas as variantes.',
    example: {
      lang: 'rust',
      code: `enum Shape {
    Circle { r: f64 },
    Rect(f64, f64),
}`,
    },
    refs: [{ track: 'rust', slug: 'lang-structs-enums' }, { track: 'rust', slug: 'api-desenho' }],
  },
  {
    term: 'errors.As',
    category: 'Go',
    definition: 'Procura na cadeia de erros embrulhados o primeiro erro de um dado tipo e atribui-o a um alvo. Usa-se para ler campos de um tipo de erro próprio.',
    example: {
      lang: 'go',
      code: `var nf *NotFoundError
if errors.As(err, &nf) {
    log.Println(nf.ID)
}`,
    },
    refs: [{ track: 'go', slug: 'lang-erros' }],
  },
  {
    term: 'errors.Is',
    category: 'Go',
    definition: 'Verifica se um erro, ou algum erro que ele embrulha (`%w`), é igual a um valor sentinela como `sql.ErrNoRows` ou `context.Canceled`. Substitui a comparação directa com `==`.',
    refs: [{ track: 'go', slug: 'lang-erros' }, { track: 'go', slug: 'lang-database-sql' }, { track: 'go', slug: 'lang-context' }],
  },
  {
    term: 'Escape analysis',
    category: 'Go',
    definition: 'Análise do compilador que decide se um valor pode viver na stack ou tem de "escapar" para o heap (por exemplo, quando se devolve um ponteiro para ele). Valores no heap custam alocação e trabalho ao GC; `go build -gcflags=-m` mostra as decisões.',
    refs: [{ track: 'go', slug: 'lang-performance' }, { track: 'go', slug: 'lang-ponteiros' }],
  },
  {
    term: 'Estabilidade (ordenação)',
    category: 'Algoritmos',
    definition: 'Uma ordenação é estável se elementos com chaves iguais mantêm a ordem relativa original. Merge sort e insertion sort são estáveis; quicksort, heapsort e selection sort não.',
    refs: [{ track: 'go', slug: 'dsa-ordenacao-elementar' }, { track: 'rust', slug: 'dsa-ordenacao-elementar' }, { track: 'go', slug: 'dsa-recursao-merge-sort' }],
  },
  {
    term: 'Evento',
    category: 'Laravel',
    definition: 'Struct simples despachada quando algo acontece no domínio (ex.: encomenda pronta). Desacopla quem faz a acção dos listeners que reagem; despachado dentro de uma transacção, espera pelo commit.',
    refs: [{ track: 'go', slug: 'fw-filas-eventos' }, { track: 'rust', slug: 'fw-filas-eventos' }, { track: 'go', slug: 'api-eventos-filas' }, { track: 'rust', slug: 'api-eventos-filas' }],
  },
  {
    term: 'Extractor',
    category: 'Laravel',
    definition: 'No Laravel Rust, tipo que o framework sabe construir a partir do pedido e que aparece como argumento do handler: `Params<T>`, `Valid<T>`, `Json<T>`, o utilizador autenticado ou um modelo (route model binding). Um tipo errado falha à compilação.',
    refs: [{ track: 'rust', slug: 'routing' }, { track: 'rust', slug: 'parametros-grupos' }, { track: 'rust', slug: 'validacao' }],
  },
  {
    term: 'Factor de carga',
    category: 'Algoritmos',
    definition: 'Número de elementos a dividir pelo número de buckets de uma tabela de dispersão. Quando passa um limite (por exemplo 0,75), a tabela cresce e redistribui tudo (rehash) para manter as operações O(1).',
    refs: [{ track: 'go', slug: 'dsa-tabela-dispersao' }, { track: 'rust', slug: 'dsa-tabela-dispersao' }],
  },
  {
    term: 'Factory',
    category: 'Laravel',
    definition: 'Definição de como criar registos de teste com valores plausíveis, para preparar dados num teste numa linha (`client.Create(factories.User)` em Go). Permite sobrepor só os campos relevantes ao caso.',
    refs: [{ track: 'go', slug: 'testes' }, { track: 'go', slug: 'api-testes' }, { track: 'rust', slug: 'api-testes' }, { track: 'rust', slug: 'api-modelos' }],
  },
  {
    term: 'Feature test',
    category: 'Geral',
    definition: 'Teste de funcionalidade que exercita a aplicação de ponta a ponta através de pedidos HTTP (rota, validação, base de dados, filas), verificando a resposta e o estado final.',
    refs: [{ track: 'go', slug: 'api-testes' }, { track: 'rust', slug: 'api-testes' }, { track: 'go', slug: 'testes' }, { track: 'rust', slug: 'testes' }],
  },
  {
    term: 'Fila de prioridade',
    category: 'Algoritmos',
    definition: 'Estrutura que entrega sempre o elemento de maior (ou menor) prioridade. Implementa-se com um heap binário: inserir e extrair em O(log n). Em Go via `container/heap`; em Rust `BinaryHeap`.',
    refs: [{ track: 'go', slug: 'dsa-heaps' }, { track: 'rust', slug: 'dsa-heaps' }, { track: 'go', slug: 'dsa-dijkstra' }, { track: 'rust', slug: 'dsa-dijkstra' }],
  },
  {
    term: 'Fila (queue)',
    category: 'Algoritmos',
    definition: 'Estrutura FIFO (first in, first out): insere-se atrás e retira-se à frente, ambas em O(1). Usada em BFS, buffers e processamento por ordem de chegada.',
    refs: [{ track: 'go', slug: 'dsa-pilhas-filas' }, { track: 'rust', slug: 'dsa-pilhas-filas' }],
  },
  {
    term: 'Fn / FnMut / FnOnce',
    category: 'Rust',
    definition: 'Traits das closures: `Fn` só lê o que captura (pode ser chamada muitas vezes, até em paralelo), `FnMut` altera o que captura e `FnOnce` consome-o (só pode ser chamada uma vez).',
    refs: [{ track: 'rust', slug: 'lang-closures-iteradores' }],
  },
  {
    term: 'From / Into',
    category: 'Rust',
    definition: 'Traits de conversão: implementar `From<A> for B` dá `B::from(a)` e, de graça, `a.into()`. O operador `?` usa `From` para converter o tipo de erro.',
    refs: [{ track: 'rust', slug: 'lang-traits-genericos' }, { track: 'rust', slug: 'lang-erros' }],
  },
  {
    term: 'Função de hash',
    category: 'Algoritmos',
    definition: 'Função que transforma uma chave num inteiro usado para escolher o bucket. Deve ser determinística e espalhar bem as chaves; chaves iguais têm de dar o mesmo hash.',
    refs: [{ track: 'go', slug: 'dsa-tabela-dispersao' }, { track: 'rust', slug: 'dsa-tabela-dispersao' }],
  },
  {
    term: 'Future',
    category: 'Rust',
    definition: 'Trait de um cálculo assíncrono que pode ainda não ter terminado. O runtime chama `poll` até devolver `Ready`; `async fn` e blocos `async` produzem futures.',
    refs: [{ track: 'rust', slug: 'lang-async-tokio' }],
  },
  {
    term: 'Fuzzing (Go)',
    category: 'Go',
    definition: 'Teste `FuzzXxx(f *testing.F)` que gera entradas aleatórias a partir de um corpus inicial (`f.Add`) para encontrar casos que partem invariantes. Corre com `go test -fuzz=FuzzXxx`.',
    refs: [{ track: 'go', slug: 'lang-testes' }],
  },
  {
    term: 'Generics (Go)',
    category: 'Go',
    definition: 'Funções e tipos com parâmetros de tipo entre parênteses rectos (`func Map[T, U any](...)`). O compilador infere os tipos na maioria das chamadas; cada parâmetro é limitado por uma constraint.',
    example: {
      lang: 'go',
      code: `func Map[T, U any](xs []T, f func(T) U) []U {
    out := make([]U, 0, len(xs))
    for _, x := range xs { out = append(out, f(x)) }
    return out
}`,
    },
    refs: [{ track: 'go', slug: 'lang-genericos' }, { track: 'go', slug: 'dsa-heaps' }],
  },
  {
    term: 'Generics (Rust)',
    category: 'Rust',
    definition: 'Funções, structs e traits parametrizados por tipos (`fn max<T: PartialOrd>(...)`). O compilador gera uma cópia especializada por tipo concreto (monomorfização), sem custo em runtime.',
    refs: [{ track: 'rust', slug: 'lang-traits-genericos' }, { track: 'rust', slug: 'dsa-heaps' }],
  },
  {
    term: 'go mod',
    category: 'Go',
    definition: 'Comando que gere módulos: `go mod init` cria o `go.mod` (caminho do módulo, versão de Go e dependências) e `go mod tidy` acrescenta o que falta e remove o que não é usado. O `go.sum` guarda os hashes das dependências.',
    refs: [{ track: 'go', slug: 'lang-toolchain' }, { track: 'go', slug: 'lang-pacotes' }],
  },
  {
    term: 'Goroutine',
    category: 'Go',
    definition: 'Função a correr concorrentemente, lançada com `go f()`. É muito mais leve do que uma thread do sistema (começa com poucos KB de stack) e o runtime distribui-as pelas threads.',
    example: {
      lang: 'go',
      code: `go func() {
    fmt.Println("em paralelo")
}()`,
    },
    refs: [{ track: 'go', slug: 'lang-goroutines' }, { track: 'go', slug: 'lang-sync' }],
  },
  {
    term: 'Goroutine leak',
    category: 'Go',
    definition: 'Goroutine que fica bloqueada para sempre (num envio ou recepção que nunca acontece) e nunca termina, retendo memória. Evita-se com channels com buffer, `close` ou cancelamento por `context`.',
    refs: [{ track: 'go', slug: 'lang-goroutines' }, { track: 'go', slug: 'lang-context' }],
  },
  {
    term: 'Grafo',
    category: 'Algoritmos',
    definition: 'Conjunto de vértices ligados por arestas, dirigidas ou não, com ou sem pesos. Representa-se normalmente por lista de adjacência (O(V + E) de memória) ou matriz de adjacência (O(V²)).',
    refs: [{ track: 'go', slug: 'dsa-grafos-bfs-dfs' }, { track: 'rust', slug: 'dsa-grafos-bfs-dfs' }],
  },
  {
    term: 'Grupo de rotas',
    category: 'Laravel',
    definition: 'Conjunto de rotas que partilham prefixo e middleware: `route.Prefix("/admin").Middleware(auth.Authenticate{})` em Go, `route.prefix("/admin").middleware(Authenticate).group(...)` em Rust.',
    refs: [{ track: 'go', slug: 'parametros-grupos' }, { track: 'rust', slug: 'parametros-grupos' }],
  },
  {
    term: 'Guard',
    category: 'Laravel',
    definition: 'Componente de autenticação que decide quem é o utilizador num pedido: o guard de sessão serve as rotas web; numa API usa-se um **request guard** que lê o bearer token e devolve o utilizador (ou nenhum).',
    refs: [{ track: 'go', slug: 'fw-auth' }, { track: 'rust', slug: 'fw-auth' }, { track: 'go', slug: 'api-menu' }],
  },
  {
    term: 'Handler',
    category: 'Laravel',
    definition: 'Função que trata um pedido numa rota (o equivalente a um método de controller). Em Laravel Go recebe `*web.Request` e devolve `*web.Response`; em Laravel Rust é uma `async fn` cujos argumentos são extractors.',
    example: {
      lang: 'go',
      code: `func Show(r *web.Request) *web.Response {
    return web.Text("Hello " + r.PathValue("user"))
}`,
    },
    refs: [{ track: 'go', slug: 'routing' }, { track: 'rust', slug: 'routing' }],
  },
  {
    term: 'Health check',
    category: 'Geral',
    definition: 'Endpoint (`/up` nos dois frameworks) que responde 200 quando a aplicação arrancou, para o load balancer ou orquestrador saber se pode enviar tráfego.',
    refs: [{ track: 'go', slug: 'instalacao' }, { track: 'rust', slug: 'instalacao' }, { track: 'go', slug: 'fw-producao' }],
  },
  {
    term: 'Heap binário',
    category: 'Algoritmos',
    definition: 'Árvore binária completa guardada num array em que cada pai é menor (min-heap) ou maior (max-heap) que os filhos. Os filhos do índice `i` estão em `2i+1` e `2i+2`; sift up/down mantêm a propriedade em O(log n).',
    refs: [{ track: 'go', slug: 'dsa-heaps' }, { track: 'rust', slug: 'dsa-heaps' }],
  },
  {
    term: 'Identificador exportado',
    category: 'Go',
    definition: 'Em Go a visibilidade decide-se pela primeira letra: nomes com maiúscula (`User`, `Save`) são exportados e visíveis fora do pacote; com minúscula ficam privados ao pacote.',
    refs: [{ track: 'go', slug: 'lang-pacotes' }, { track: 'go', slug: 'lang-structs' }],
  },
  {
    term: 'if let / let else',
    category: 'Rust',
    definition: 'Formas curtas de `match` para um só padrão: `if let Some(x) = opt { ... }` executa só se o padrão casar; `let Some(x) = opt else { return };` extrai o valor ou sai.',
    refs: [{ track: 'rust', slug: 'lang-structs-enums' }],
  },
  {
    term: 'impl Trait',
    category: 'Rust',
    definition: 'Em parâmetros, aceita qualquer tipo que implemente o trait (açúcar para um genérico); em retornos, esconde o tipo concreto (útil para closures e iteradores) mantendo dispatch estático.',
    example: {
      lang: 'rust',
      code: `fn pares(v: &[i32]) -> impl Iterator<Item = &i32> {
    v.iter().filter(|n| *n % 2 == 0)
}`,
    },
    refs: [{ track: 'rust', slug: 'lang-closures-iteradores' }, { track: 'rust', slug: 'lang-traits-genericos' }],
  },
  {
    term: 'Insertion sort',
    category: 'Algoritmos',
    definition: 'Ordenação que insere cada elemento na posição certa da parte já ordenada à esquerda. O(n²) no pior caso, mas O(n) em dados quase ordenados; estável e muito rápido para arrays pequenos.',
    refs: [{ track: 'go', slug: 'dsa-ordenacao-elementar' }, { track: 'rust', slug: 'dsa-ordenacao-elementar' }],
  },
  {
    term: 'Interface (Go)',
    category: 'Go',
    definition: 'Conjunto de métodos. Um tipo implementa uma interface **implicitamente**, só por ter esses métodos, sem declarar nada. Interfaces pequenas (`io.Reader`, `fmt.Stringer`) são a norma.',
    example: {
      lang: 'go',
      code: `type Shape interface {
    Area() float64
}

type Square struct{ S float64 }
func (q Square) Area() float64 { return q.S * q.S }`,
    },
    refs: [{ track: 'go', slug: 'lang-interfaces' }],
  },
  {
    term: 'Interface nil',
    category: 'Go',
    definition: 'Uma interface só é `nil` se o tipo e o valor forem ambos nulos. Guardar um ponteiro nulo concreto (`*MyErr(nil)`) numa interface `error` dá um valor **não** nulo — armadilha clássica ao devolver erros.',
    refs: [{ track: 'go', slug: 'lang-interfaces' }],
  },
  {
    term: 'iota',
    category: 'Go',
    definition: 'Contador implícito dentro de um bloco `const`, que começa em 0 e aumenta uma unidade por linha. Usa-se para enumerações.',
    example: {
      lang: 'go',
      code: `const (
    Pending Status = iota // 0
    Paid                  // 1
    Shipped               // 2
)`,
    },
    refs: [{ track: 'go', slug: 'lang-variaveis' }],
  },
  {
    term: 'Iterator',
    category: 'Rust',
    definition: 'Trait com um método `next()` que devolve `Option<Item>`. Os adaptadores (`map`, `filter`, `take`…) são preguiçosos: nada corre até um consumidor como `collect`, `sum` ou um `for`.',
    refs: [{ track: 'rust', slug: 'lang-colecoes-iteradores' }, { track: 'rust', slug: 'lang-closures-iteradores' }],
  },
  {
    term: 'Job',
    category: 'Laravel',
    definition: 'Unidade de trabalho lento (enviar email, chamar um serviço externo) posta numa fila para correr num worker fora do pedido HTTP. Em Go é uma struct com `Handle(ctx) error`; em Rust uma struct `Queueable` com `#[job]`.',
    refs: [{ track: 'go', slug: 'fw-filas-eventos' }, { track: 'rust', slug: 'fw-filas-eventos' }],
  },
  {
    term: 'laravel dev',
    category: 'Laravel',
    definition: 'Comando do CLI que arranca o ambiente de desenvolvimento: a aplicação, o Vite e um queue worker, tudo num só processo de terminal.',
    refs: [{ track: 'go', slug: 'instalacao' }, { track: 'rust', slug: 'instalacao' }, { track: 'rust', slug: 'fw-filas-eventos' }],
  },
  {
    term: 'laravel migrate',
    category: 'Laravel',
    definition: 'Comando que corre as migrações pendentes por ordem de nome (data UTC) e regista cada uma como executada. Na primeira vez cria também as tabelas de utilizadores, sessões e filas.',
    refs: [{ track: 'go', slug: 'instalacao' }, { track: 'go', slug: 'fw-migracoes' }, { track: 'rust', slug: 'fw-migracoes' }],
  },
  {
    term: '#[laravel::test]',
    category: 'Laravel',
    definition: 'Atributo de teste do Laravel Rust. Com um parâmetro `app: Application` arranca a aplicação (cliente HTTP, base de dados de teste, filas em `sync`); sem parâmetros é um teste unitário normal.',
    refs: [{ track: 'rust', slug: 'testes' }, { track: 'rust', slug: 'api-testes' }],
  },
  {
    term: 'Lifetime',
    category: 'Rust',
    definition: 'Nome (`\'a`) para a região de código durante a qual uma referência é válida. As anotações não alteram quanto tempo os valores vivem: descrevem relações entre referências para o borrow checker as verificar.',
    example: {
      lang: 'rust',
      code: `fn maior<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}`,
    },
    refs: [{ track: 'rust', slug: 'lang-lifetimes' }, { track: 'rust', slug: 'lang-ownership' }],
  },
  {
    term: 'Lista de adjacência',
    category: 'Algoritmos',
    definition: 'Representação de um grafo em que cada vértice guarda a lista dos seus vizinhos (`[][]int`, `Vec<Vec<usize>>`). Usa O(V + E) de memória e é a escolha habitual para grafos esparsos.',
    refs: [{ track: 'go', slug: 'dsa-grafos-bfs-dfs' }, { track: 'rust', slug: 'dsa-grafos-bfs-dfs' }],
  },
  {
    term: 'Lista ligada',
    category: 'Algoritmos',
    definition: 'Sequência de nós em que cada um aponta para o seguinte (e, na duplamente ligada, para o anterior). Inserir ou remover num nó conhecido é O(1), mas aceder ao i-ésimo elemento é O(n).',
    refs: [{ track: 'go', slug: 'dsa-listas-ligadas' }, { track: 'rust', slug: 'dsa-listas-ligadas' }],
  },
  {
    term: 'Listener',
    category: 'Laravel',
    definition: 'Função que reage a um evento. Em Go é `(ctx, evento) error` registada em `listeners.All` (com `laravel.ListenQueued` passa a correr num worker); em Rust é um `#[listener]`.',
    refs: [{ track: 'go', slug: 'fw-filas-eventos' }, { track: 'rust', slug: 'fw-filas-eventos' }, { track: 'go', slug: 'api-eventos-filas' }, { track: 'rust', slug: 'api-eventos-filas' }],
  },
  {
    term: 'Lock de linha (SELECT … FOR UPDATE)',
    category: 'Geral',
    definition: 'Bloqueio de linhas dentro de uma transacção para que outras transacções esperem antes de as alterar. Evita corridas do tipo ler-verificar-escrever (ex.: stock).',
    example: {
      lang: 'sql',
      code: `BEGIN;
SELECT stock FROM products WHERE id = 7 FOR UPDATE;
UPDATE products SET stock = stock - 1 WHERE id = 7;
COMMIT;`,
    },
    refs: [{ track: 'go', slug: 'fw-transaccoes' }, { track: 'rust', slug: 'fw-transacoes' }, { track: 'rust', slug: 'api-encomendas' }],
  },
  {
    term: 'Logs estruturados',
    category: 'Geral',
    definition: 'Registos em formato chave-valor (normalmente JSON) em vez de texto livre, fáceis de filtrar e agregar. Em Go usa-se `log/slog`; em Rust, `tracing`.',
    refs: [{ track: 'go', slug: 'fw-producao' }, { track: 'rust', slug: 'fw-producao' }],
  },
  {
    term: 'Lower bound',
    category: 'Algoritmos',
    definition: 'Variante da pesquisa binária que devolve o primeiro índice cujo elemento é maior ou igual ao alvo (ou seja, onde o inserir mantendo a ordem). Em Rust: `partition_point`; em Go: `sort.Search`/`slices.BinarySearch`.',
    refs: [{ track: 'go', slug: 'dsa-pesquisa-binaria' }, { track: 'rust', slug: 'dsa-pesquisa-binaria' }],
  },
  {
    term: 'Macro declarativa',
    category: 'Rust',
    definition: 'Macro definida com `macro_rules!` por correspondência de padrões sobre tokens, expandida à compilação. Reconhece-se pelo `!` na chamada (`vec!`, `println!`).',
    example: {
      lang: 'rust',
      code: `macro_rules! quadrado {
    ($x:expr) => { $x * $x };
}`,
    },
    refs: [{ track: 'rust', slug: 'lang-macros-unsafe' }],
  },
  {
    term: 'Macro procedimental',
    category: 'Rust',
    definition: 'Função Rust num crate próprio (`proc-macro`) que recebe e devolve tokens. Há três tipos: `#[derive(...)]`, atributos (`#[tokio::main]`, `#[laravel::test]`) e macros tipo função.',
    refs: [{ track: 'rust', slug: 'lang-macros-unsafe' }, { track: 'rust', slug: 'testes' }],
  },
  {
    term: 'Map (Go)',
    category: 'Go',
    definition: 'Tabela de dispersão embutida (`map[K]V`), criada com `make` ou literal. `v, ok := m[k]` distingue chave ausente de zero value; a ordem de iteração é aleatória e um map nil não aceita escritas.',
    example: {
      lang: 'go',
      code: `idade := map[string]int{"ana": 30}
if v, ok := idade["rui"]; !ok {
    fmt.Println("não existe", v)
}`,
    },
    refs: [{ track: 'go', slug: 'lang-colecoes' }, { track: 'go', slug: 'dsa-tabela-dispersao' }],
  },
  {
    term: 'Máquina de estados',
    category: 'Geral',
    definition: 'Modelo em que uma entidade tem um conjunto finito de estados e só certas transições são permitidas (ex.: encomenda pendente → em preparação → pronta). Transições inválidas são rejeitadas (422/409).',
    refs: [{ track: 'go', slug: 'api-desenho' }, { track: 'go', slug: 'api-estados' }, { track: 'rust', slug: 'api-desenho' }, { track: 'rust', slug: 'api-estados' }],
  },
  {
    term: 'match',
    category: 'Rust',
    definition: 'Expressão de correspondência de padrões que tem de ser exaustiva: o compilador recusa um `match` que não cubra todas as variantes. Suporta guardas (`if`), intervalos e desestruturação.',
    example: {
      lang: 'rust',
      code: `match cmd {
    Cmd::Push(v) => stack.push(v),
    Cmd::Pop => { stack.pop(); }
    _ => {}
}`,
    },
    refs: [{ track: 'rust', slug: 'lang-structs-enums' }, { track: 'rust', slug: 'dsa-arvores-bst' }],
  },
  {
    term: 'Memoização',
    category: 'Algoritmos',
    definition: 'Guardar o resultado de chamadas recursivas já calculadas (num map ou array) para não as repetir. É a versão top-down da programação dinâmica.',
    refs: [{ track: 'go', slug: 'dsa-programacao-dinamica' }, { track: 'rust', slug: 'dsa-programacao-dinamica' }],
  },
  {
    term: 'Merge sort',
    category: 'Algoritmos',
    definition: 'Ordenação por dividir para conquistar: parte o array ao meio, ordena cada metade recursivamente e funde as duas. O(n log n) sempre, estável, com O(n) de memória extra.',
    refs: [{ track: 'go', slug: 'dsa-recursao-merge-sort' }, { track: 'rust', slug: 'dsa-recursao-merge-sort' }],
  },
  {
    term: 'Method set',
    category: 'Go',
    definition: 'Conjunto de métodos de um tipo. Os métodos com receiver por ponteiro só pertencem ao method set de `*T`, por isso só `*T` (e não `T`) satisfaz uma interface que os exija.',
    refs: [{ track: 'go', slug: 'lang-ponteiros' }, { track: 'go', slug: 'lang-interfaces' }],
  },
  {
    term: 'Middleware',
    category: 'Geral',
    definition: 'Função que embrulha um handler e corre antes e/ou depois dele: autenticação, logs, rate limiting, recuperação de panics. Aplica-se globalmente, a grupos de rotas ou a rotas individuais.',
    refs: [{ track: 'go', slug: 'lang-http' }, { track: 'go', slug: 'parametros-grupos' }, { track: 'rust', slug: 'parametros-grupos' }, { track: 'go', slug: 'fw-auth' }],
  },
  {
    term: 'Migração',
    category: 'Laravel',
    definition: 'Alteração versionada do schema da base de dados num ficheiro com prefixo de data (função Go ou ficheiro Rust em `database/migrations`). Só andam para a frente: para desfazer escreve-se uma migração nova, e nunca se edita uma que já correu.',
    refs: [{ track: 'go', slug: 'fw-migracoes' }, { track: 'rust', slug: 'fw-migracoes' }, { track: 'go', slug: 'api-migracoes' }, { track: 'rust', slug: 'api-migracoes' }],
  },
  {
    term: 'Modelo',
    category: 'Laravel',
    definition: 'Struct que representa uma linha de uma tabela, com os campos das colunas e campos de relação. No Laravel Go consulta-se com `model.Query[T]()`/`model.Find`; no Laravel Rust é anotada com `#[model]` e consulta-se com `Post::query()`.',
    refs: [{ track: 'go', slug: 'modelos' }, { track: 'rust', slug: 'modelos' }, { track: 'go', slug: 'api-modelos' }, { track: 'rust', slug: 'api-modelos' }],
  },
  {
    term: 'Módulo (mod)',
    category: 'Rust',
    definition: 'Unidade de organização de código dentro de um crate, declarada com `mod nome;` (ficheiro `nome.rs` ou `nome/mod.rs`). Tudo é privado por omissão; `pub` e `pub(crate)` controlam a visibilidade.',
    refs: [{ track: 'rust', slug: 'lang-modulos-cargo' }],
  },
  {
    term: 'move',
    category: 'Rust',
    definition: 'Transferência de ownership: atribuir ou passar por valor um tipo que não é `Copy` move-o e a variável original deixa de poder ser usada. Numa closure, `move` força a captura por valor (necessário em `thread::spawn`).',
    example: {
      lang: 'rust',
      code: `let a = String::from("x");
let b = a;        // a foi movida
// println!("{a}"); // erro: borrow of moved value`,
    },
    refs: [{ track: 'rust', slug: 'lang-ownership' }, { track: 'rust', slug: 'lang-closures-iteradores' }, { track: 'rust', slug: 'lang-concorrencia' }],
  },
  {
    term: 'mpsc',
    category: 'Rust',
    definition: '"Multiple producer, single consumer": channel de `std::sync::mpsc` (ou `tokio::sync::mpsc`). Vários `Sender` clonados enviam para um único `Receiver`.',
    refs: [{ track: 'rust', slug: 'lang-concorrencia' }, { track: 'rust', slug: 'lang-async-tokio' }],
  },
  {
    term: 'Mutex (Rust)',
    category: 'Rust',
    definition: '`Mutex<T>` guarda os dados que protege: só se lhes acede via `lock()`, que devolve um guard; o lock é libertado quando o guard sai de âmbito. Para partilhar entre threads usa-se `Arc<Mutex<T>>`.',
    refs: [{ track: 'rust', slug: 'lang-concorrencia' }],
  },
  {
    term: 'net/http',
    category: 'Go',
    definition: 'Pacote standard para servidores e clientes HTTP. Um `http.Handler` tem `ServeHTTP(w, r)`; `http.ServeMux` encaminha por método e caminho (`"GET /users/{id}"`), e middleware é uma função que embrulha um handler.',
    refs: [{ track: 'go', slug: 'lang-http' }],
  },
  {
    term: 'Notificação',
    category: 'Laravel',
    definition: 'Mensagem para um utilizador entregue por um ou mais canais (email, base de dados…), normalmente em fila. Define uma mensagem por canal; não deve consultar a base de dados ao ser construída.',
    refs: [{ track: 'go', slug: 'fw-filas-eventos' }, { track: 'rust', slug: 'fw-filas-eventos' }, { track: 'go', slug: 'api-eventos-filas' }, { track: 'rust', slug: 'api-eventos-filas' }],
  },
  {
    term: 'Operador ?',
    category: 'Rust',
    definition: 'Aplicado a um `Result` ou `Option`, devolve o valor em caso de sucesso ou retorna imediatamente o erro/`None` da função, convertendo o erro com `From`.',
    example: {
      lang: 'rust',
      code: `fn ler(path: &str) -> Result<u32, Box<dyn Error>> {
    let txt = std::fs::read_to_string(path)?;
    Ok(txt.trim().parse()?)
}`,
    },
    refs: [{ track: 'rust', slug: 'lang-erros' }, { track: 'rust', slug: 'modelos' }],
  },
  {
    term: 'Option',
    category: 'Rust',
    definition: '`Option<T>` é `Some(T)` ou `None`: a forma de representar "pode não haver valor" sem null. O compilador obriga a tratar o caso `None`.',
    refs: [{ track: 'rust', slug: 'lang-erros' }, { track: 'rust', slug: 'lang-structs-enums' }, { track: 'rust', slug: 'dsa-listas-ligadas' }],
  },
  {
    term: 'Ordenação topológica',
    category: 'Algoritmos',
    definition: 'Ordem linear dos vértices de um DAG em que cada aresta `u → v` tem `u` antes de `v`. Obtém-se com o algoritmo de Kahn ou com DFS em pós-ordem; serve para ordenar dependências.',
    refs: [{ track: 'go', slug: 'dsa-topologica-union-find' }, { track: 'rust', slug: 'dsa-topologica-union-find' }],
  },
  {
    term: 'ORM',
    category: 'Geral',
    definition: 'Object-Relational Mapper: camada que mapeia tabelas em tipos da linguagem (modelos) e gera SQL a partir de chamadas de métodos. Os modelos do Laravel Go/Rust são um ORM leve, sem sessão nem lazy loading.',
    refs: [{ track: 'go', slug: 'modelos' }, { track: 'rust', slug: 'modelos' }],
  },
  {
    term: 'Ownership',
    category: 'Rust',
    definition: 'Regra central do Rust: cada valor tem um único dono e é libertado quando o dono sai de âmbito. A posse pode ser movida ou emprestada, o que dispensa garbage collector.',
    refs: [{ track: 'rust', slug: 'lang-ownership' }],
  },
  {
    term: 'Paginação',
    category: 'Geral',
    definition: 'Devolver uma listagem em páginas (`?page=2&per_page=20`) em vez de tudo de uma vez, com metadados para navegar. Protege a base de dados e o cliente de respostas enormes.',
    refs: [{ track: 'go', slug: 'fw-api-json' }, { track: 'rust', slug: 'fw-http-api' }, { track: 'go', slug: 'api-menu' }, { track: 'rust', slug: 'api-menu' }],
  },
  {
    term: 'Paginator',
    category: 'Laravel',
    definition: 'Resultado paginado de uma query: os itens da página mais metadados (página actual, por página, total, links). Serializado para JSON, dá ao cliente tudo o que precisa para navegar.',
    refs: [{ track: 'go', slug: 'fw-api-json' }, { track: 'rust', slug: 'fw-http-api' }, { track: 'go', slug: 'api-menu' }, { track: 'rust', slug: 'api-menu' }],
  },
  {
    term: 'panic',
    category: 'Go',
    definition: 'Interrompe o fluxo normal e desenrola a stack executando os `defer`; sem `recover`, termina o programa. Reserva-se para erros de programação, não para erros esperados.',
    refs: [{ track: 'go', slug: 'lang-erros' }, { track: 'go', slug: 'lang-funcoes' }],
  },
  {
    term: 'panic! (Rust)',
    category: 'Rust',
    definition: 'Erro irrecuperável: desenrola a stack da thread e termina-a. Acontece em `unwrap` de `None`/`Err`, índices fora dos limites ou overflow em debug; erros esperados usam `Result`.',
    refs: [{ track: 'rust', slug: 'lang-erros' }, { track: 'rust', slug: 'lang-testes' }],
  },
  {
    term: 'Params<T>',
    category: 'Laravel',
    definition: 'Extractor do Laravel Rust que converte os parâmetros de caminho para o tipo pedido: `Params<u64>`, um tuplo para vários, ou um enum que restringe os valores. Um valor inválido nunca chega ao handler.',
    example: {
      lang: 'rust',
      code: `pub async fn show(Params(id): Params<u64>) -> String {
    format!("User {id}")
}`,
    },
    refs: [{ track: 'rust', slug: 'parametros-grupos' }, { track: 'rust', slug: 'api-menu' }],
  },
  {
    term: 'Partição (Lomuto / Hoare)',
    category: 'Algoritmos',
    definition: 'Passo do quicksort que reorganiza o array à volta de um pivô: menores à esquerda, maiores à direita. Lomuto é mais simples; Hoare faz menos trocas e lida melhor com repetidos.',
    refs: [{ track: 'go', slug: 'dsa-quicksort' }, { track: 'rust', slug: 'dsa-quicksort' }],
  },
  {
    term: 'Percurso em ordem (in-order)',
    category: 'Algoritmos',
    definition: 'Visitar subárvore esquerda, nó, subárvore direita. Numa BST produz as chaves por ordem crescente; pré-ordem e pós-ordem mudam a posição do nó.',
    refs: [{ track: 'go', slug: 'dsa-arvores-bst' }, { track: 'rust', slug: 'dsa-arvores-bst' }],
  },
  {
    term: 'Pesquisa binária',
    category: 'Algoritmos',
    definition: 'Procura num array ordenado comparando com o elemento do meio e descartando metade do intervalo a cada passo: O(log n). Calcula-se o meio como `lo + (hi-lo)/2` para evitar overflow.',
    example: {
      lang: 'go',
      code: `lo, hi := 0, len(a)
for lo < hi {
    mid := lo + (hi-lo)/2
    if a[mid] < x { lo = mid + 1 } else { hi = mid }
}`,
    },
    refs: [{ track: 'go', slug: 'dsa-pesquisa-binaria' }, { track: 'rust', slug: 'dsa-pesquisa-binaria' }],
  },
  {
    term: 'Pilha (stack)',
    category: 'Algoritmos',
    definition: 'Estrutura LIFO (last in, first out): `push` e `pop` no topo em O(1). Usada para parênteses equilibrados, DFS iterativa, desfazer operações e na própria pilha de chamadas.',
    refs: [{ track: 'go', slug: 'dsa-pilhas-filas' }, { track: 'rust', slug: 'dsa-pilhas-filas' }],
  },
  {
    term: 'Poda (pruning)',
    category: 'Algoritmos',
    definition: 'Em backtracking, abandonar um ramo da exploração assim que se sabe que não pode levar a uma solução válida (ex.: rainha já atacada). Reduz drasticamente o número de estados visitados.',
    refs: [{ track: 'go', slug: 'dsa-backtracking' }, { track: 'rust', slug: 'dsa-backtracking' }],
  },
  {
    term: 'Policy',
    category: 'Laravel',
    definition: 'Regras de autorização que dependem do registo ("o autor pode editar o seu post"). Em Go são funções num pacote `policies` que devolvem `auth.Ability`; em Rust um `impl` com `#[policy]`. Uma recusa dá 403 (ou 404 com deny-as-not-found).',
    refs: [{ track: 'go', slug: 'fw-auth' }, { track: 'rust', slug: 'fw-auth' }, { track: 'go', slug: 'api-estados' }, { track: 'rust', slug: 'api-estados' }],
  },
  {
    term: 'Ponteiro (Go)',
    category: 'Go',
    definition: '`*T` guarda o endereço de um valor de tipo `T`; `&x` obtém o endereço e `*p` lê o valor. Permite partilhar e alterar um valor sem cópia; não há aritmética de ponteiros.',
    refs: [{ track: 'go', slug: 'lang-ponteiros' }, { track: 'go', slug: 'dsa-listas-ligadas' }],
  },
  {
    term: 'pprof',
    category: 'Go',
    definition: 'Ferramenta de profiling da toolchain (`go tool pprof`) que mostra onde se gasta CPU, memória ou tempo bloqueado. Os perfis obtêm-se com `go test -cpuprofile` ou com o endpoint `net/http/pprof`.',
    refs: [{ track: 'go', slug: 'lang-performance' }],
  },
  {
    term: 'Problema N+1',
    category: 'Geral',
    definition: 'Anti-padrão em que se faz uma query para obter N registos e depois mais uma query por registo para carregar uma relação, num total de N+1. Resolve-se com eager loading.',
    refs: [{ track: 'go', slug: 'fw-relacoes' }, { track: 'rust', slug: 'fw-relacoes' }],
  },
  {
    term: 'Programação dinâmica',
    category: 'Algoritmos',
    definition: 'Técnica para problemas com subproblemas sobrepostos e subestrutura óptima: resolve cada subproblema uma vez e reutiliza o resultado, por memoização (top-down) ou tabulação (bottom-up). Exemplos: mochila, LCS.',
    refs: [{ track: 'go', slug: 'dsa-programacao-dinamica' }, { track: 'rust', slug: 'dsa-programacao-dinamica' }],
  },
  {
    term: 'Quicksort',
    category: 'Algoritmos',
    definition: 'Ordenação que escolhe um pivô, particiona o array à volta dele e ordena recursivamente as duas partes. O(n log n) em média, O(n²) no pior caso, in-place e não estável.',
    refs: [{ track: 'go', slug: 'dsa-quicksort' }, { track: 'rust', slug: 'dsa-quicksort' }],
  },
  {
    term: 'Race condition',
    category: 'Geral',
    definition: 'Erro em que o resultado depende da ordem/temporização de operações concorrentes — por exemplo, dois pedidos lêem o mesmo stock e ambos vendem a última unidade. Previne-se com locks, transacções ou operações atómicas.',
    refs: [{ track: 'go', slug: 'lang-sync' }, { track: 'rust', slug: 'lang-concorrencia' }, { track: 'go', slug: 'fw-transaccoes' }, { track: 'rust', slug: 'fw-transacoes' }],
  },
  {
    term: 'Race detector',
    category: 'Go',
    definition: 'Instrumentação activada com `-race` (`go test -race`, `go run -race`) que detecta em tempo de execução acessos concorrentes à mesma memória sem sincronização, com stack traces de ambos.',
    refs: [{ track: 'go', slug: 'lang-sync' }, { track: 'go', slug: 'lang-testes' }],
  },
  {
    term: 'Rc',
    category: 'Rust',
    definition: '`Rc<T>` (reference counting) permite vários donos de um valor imutável numa só thread; o valor é libertado quando o último `Rc` desaparece. `Rc::clone` só incrementa o contador.',
    refs: [{ track: 'rust', slug: 'lang-smart-pointers' }, { track: 'rust', slug: 'dsa-grafos-bfs-dfs' }],
  },
  {
    term: 'Receiver',
    category: 'Go',
    definition: 'Parâmetro especial que liga uma função a um tipo, tornando-a método: `func (u User) Name()` (por valor, trabalha numa cópia) ou `func (u *User) Rename()` (por ponteiro, pode alterar o original).',
    example: {
      lang: 'go',
      code: `func (c *Counter) Inc() { c.n++ }   // altera
func (c Counter) Value() int { return c.n } // só lê`,
    },
    refs: [{ track: 'go', slug: 'lang-ponteiros' }, { track: 'go', slug: 'lang-structs' }],
  },
  {
    term: 'recover',
    category: 'Go',
    definition: 'Função que, chamada dentro de um `defer`, apanha um panic em curso e devolve o seu valor, deixando a função terminar normalmente. Usada em fronteiras como middleware HTTP.',
    example: {
      lang: 'go',
      code: `defer func() {
    if r := recover(); r != nil {
        log.Println("recuperado:", r)
    }
}()`,
    },
    refs: [{ track: 'go', slug: 'lang-erros' }],
  },
  {
    term: 'Recursão',
    category: 'Algoritmos',
    definition: 'Função que se chama a si própria sobre um subproblema mais pequeno até chegar a um caso base. Cada chamada ocupa um frame na pilha de chamadas, por isso a profundidade importa.',
    refs: [{ track: 'go', slug: 'dsa-recursao-merge-sort' }, { track: 'rust', slug: 'dsa-recursao-merge-sort' }],
  },
  {
    term: 'RefCell',
    category: 'Rust',
    definition: '`RefCell<T>` dá mutabilidade interior com verificação de empréstimos em runtime: `borrow()` e `borrow_mut()` fazem panic se as regras forem violadas. Combina-se com `Rc` para estruturas partilhadas mutáveis.',
    example: {
      lang: 'rust',
      code: `let v = Rc::new(RefCell::new(vec![1]));
v.borrow_mut().push(2);
println!("{:?}", v.borrow());`,
    },
    refs: [{ track: 'rust', slug: 'lang-smart-pointers' }, { track: 'rust', slug: 'dsa-trie-lru' }],
  },
  {
    term: 'RefreshDatabase',
    category: 'Laravel',
    definition: 'Opção de teste do Laravel Go que recria a base de dados (corre as migrações) para cada teste, garantindo que os testes não partilham dados.',
    refs: [{ track: 'go', slug: 'testes' }, { track: 'go', slug: 'api-testes' }],
  },
  {
    term: 'Relação (belongs_to / has_many)',
    category: 'Laravel',
    definition: 'Campo de um modelo que liga a outro modelo pela chave estrangeira por convenção (`user` lê `user_id`). Em Go declara-se com a tag `model:"belongs_to"`; em Rust com `#[belongs_to]` e o tipo `BelongsTo<User>`/`HasMany<Comment>`.',
    refs: [{ track: 'go', slug: 'fw-relacoes' }, { track: 'rust', slug: 'fw-relacoes' }, { track: 'go', slug: 'api-modelos' }, { track: 'rust', slug: 'api-modelos' }],
  },
  {
    term: 'Result',
    category: 'Rust',
    definition: '`Result<T, E>` é `Ok(T)` ou `Err(E)`: o tipo de retorno de operações que podem falhar. Trata-se com `match`, `?`, `map_err`, `unwrap_or`…',
    refs: [{ track: 'rust', slug: 'lang-erros' }, { track: 'rust', slug: 'fw-http-api' }],
  },
  {
    term: 'Rota nomeada',
    category: 'Laravel',
    definition: 'Rota com um nome (`.Name("users.show")`) que permite gerar URLs e redirects sem repetir o caminho: `web.RedirectRoute("users.show", "user", 7)`.',
    refs: [{ track: 'go', slug: 'parametros-grupos' }, { track: 'go', slug: 'validacao' }],
  },
  {
    term: 'Route model binding',
    category: 'Laravel',
    definition: 'No Laravel Rust, aceitar um modelo como argumento do handler faz o framework carregá-lo pelo parâmetro da rota e responder 404 se não existir.',
    refs: [{ track: 'rust', slug: 'parametros-grupos' }, { track: 'rust', slug: 'fw-relacoes' }, { track: 'rust', slug: 'api-menu' }],
  },
  {
    term: 'Rules()',
    category: 'Laravel',
    definition: 'Método de uma struct de input no Laravel Go que declara as regras de validação campo a campo com `validation.For(f, rule.Field(&f.Title, rule.Required, rule.Max(255)))`.',
    example: {
      lang: 'go',
      code: `func (f *StorePost) Rules() validation.Rules {
    return validation.For(f,
        rule.Field(&f.Title, rule.Required, rule.Max(255)),
    )
}`,
    },
    refs: [{ track: 'go', slug: 'validacao' }, { track: 'go', slug: 'api-encomendas' }, { track: 'go', slug: 'api-menu' }],
  },
  {
    term: 'rune',
    category: 'Go',
    definition: 'Alias de `int32` que representa um ponto de código Unicode. Fazer `range` sobre uma string percorre runes (descodificando UTF-8), enquanto `s[i]` devolve bytes.',
    refs: [{ track: 'go', slug: 'lang-variaveis' }, { track: 'go', slug: 'dsa-pilhas-filas' }],
  },
  {
    term: 'r.Validate',
    category: 'Laravel',
    definition: 'No Laravel Go, `r.Validate[T]()` lê o corpo do pedido para a struct `T`, aplica as regras do seu método `Rules()` e devolve o formulário validado ou um erro que `web.Fail` converte em 422 (API) ou redirect com erros (web).',
    refs: [{ track: 'go', slug: 'validacao' }, { track: 'go', slug: 'fw-api-json' }, { track: 'go', slug: 'api-encomendas' }],
  },
  {
    term: 'Savepoint',
    category: 'Geral',
    definition: 'Ponto intermédio dentro de uma transacção para onde se pode fazer rollback parcial. Uma transacção aninhada nos frameworks cria um savepoint: se falhar, só as suas escritas são desfeitas.',
    refs: [{ track: 'go', slug: 'fw-transaccoes' }, { track: 'rust', slug: 'fw-transacoes' }],
  },
  {
    term: 'Schema builder',
    category: 'Laravel',
    definition: 'API das migrações para criar e alterar tabelas em código (colunas, `foreign_id`/`ForeignID().Constrained()`, índices, `CascadeOnDelete`) em vez de SQL escrito à mão.',
    refs: [{ track: 'go', slug: 'fw-migracoes' }, { track: 'rust', slug: 'fw-migracoes' }, { track: 'go', slug: 'api-migracoes' }, { track: 'rust', slug: 'api-migracoes' }],
  },
  {
    term: 'select',
    category: 'Go',
    definition: 'Instrução que espera por várias operações de channel ao mesmo tempo e executa a primeira que ficar pronta. Com `default` não bloqueia; com `ctx.Done()` ou `time.After` implementa cancelamento e timeouts.',
    example: {
      lang: 'go',
      code: `select {
case v := <-results:
    fmt.Println(v)
case <-ctx.Done():
    return ctx.Err()
}`,
    },
    refs: [{ track: 'go', slug: 'lang-sync' }, { track: 'go', slug: 'lang-context' }],
  },
  {
    term: 'Selection sort',
    category: 'Algoritmos',
    definition: 'Ordenação que, em cada passagem, procura o menor elemento da parte não ordenada e troca-o para a posição seguinte. Sempre O(n²) comparações, mas apenas O(n) trocas; não estável.',
    refs: [{ track: 'go', slug: 'dsa-ordenacao-elementar' }, { track: 'rust', slug: 'dsa-ordenacao-elementar' }],
  },
  {
    term: 'Send / Sync',
    category: 'Rust',
    definition: 'Traits marcadores de segurança entre threads: `Send` permite mover um valor para outra thread; `Sync` permite partilhar `&T` entre threads. `Rc` e `RefCell` não são, `Arc` e `Mutex` são.',
    refs: [{ track: 'rust', slug: 'lang-concorrencia' }, { track: 'rust', slug: 'lang-async-tokio' }],
  },
  {
    term: 'Sentinel error',
    category: 'Go',
    definition: 'Valor de erro exportado e fixo (`var ErrNotFound = errors.New("not found")`) que quem chama compara com `errors.Is`. Exemplos da biblioteca standard: `io.EOF`, `sql.ErrNoRows`.',
    refs: [{ track: 'go', slug: 'lang-erros' }],
  },
  {
    term: 'serde',
    category: 'Rust',
    definition: 'Framework de serialização: `#[derive(Serialize, Deserialize)]` gera o código e crates como `serde_json` tratam do formato. Atributos como `rename_all`, `default` e `skip_serializing_if` ajustam o mapeamento.',
    example: {
      lang: 'rust',
      code: `#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct User { user_id: u64, nome: String }`,
    },
    refs: [{ track: 'rust', slug: 'lang-serde' }, { track: 'rust', slug: 'parametros-grupos' }, { track: 'rust', slug: 'fw-filas-eventos' }],
  },
  {
    term: 'Shadowing',
    category: 'Rust',
    definition: 'Declarar de novo uma variável com o mesmo nome (`let x = x.trim();`). Cria uma variável nova, possivelmente de outro tipo, em vez de alterar a anterior.',
    refs: [{ track: 'rust', slug: 'lang-variaveis-tipos' }],
  },
  {
    term: 'Slice',
    category: 'Go',
    definition: 'Vista sobre um array subjacente, com ponteiro, comprimento (`len`) e capacidade (`cap`). Fatiar (`s[1:3]`) partilha memória com o original; `append` pode realocar quando a capacidade se esgota.',
    example: {
      lang: 'go',
      code: `a := []int{1, 2, 3, 4}
b := a[1:3] // [2 3], partilha memória com a
b[0] = 99   // a passa a [1 99 3 4]`,
    },
    refs: [{ track: 'go', slug: 'lang-colecoes' }, { track: 'go', slug: 'dsa-arrays-dinamicos' }],
  },
  {
    term: 'Sliding window',
    category: 'Algoritmos',
    definition: 'Janela deslizante: mantém um intervalo contíguo `[l, r)` sobre um array ou string, alargando à direita e encolhendo à esquerda, para responder em O(n) a perguntas sobre subarrays (ex.: maior substring sem repetidos).',
    refs: [{ track: 'go', slug: 'dsa-two-pointers-sliding-window' }, { track: 'rust', slug: 'dsa-two-pointers-sliding-window' }],
  },
  {
    term: 'Smart pointer',
    category: 'Rust',
    definition: 'Tipo que se comporta como ponteiro (implementa `Deref`) mas com comportamento extra, normalmente gestão de memória: `Box`, `Rc`, `Arc`, `String`, `Vec`.',
    refs: [{ track: 'rust', slug: 'lang-smart-pointers' }],
  },
  {
    term: 'SQL injection',
    category: 'Geral',
    definition: 'Ataque em que input do utilizador é concatenado numa query e altera o SQL executado. Previne-se com queries parametrizadas (placeholders `$1`/`?`), nunca formatando strings.',
    refs: [{ track: 'go', slug: 'lang-database-sql' }],
  },
  {
    term: 'Stateless',
    category: 'Geral',
    definition: 'Sem estado de sessão no servidor entre pedidos: cada pedido traz tudo o que precisa (como o bearer token). As rotas de API nos dois frameworks são stateless.',
    refs: [{ track: 'go', slug: 'fw-api-json' }, { track: 'rust', slug: 'fw-http-api' }, { track: 'rust', slug: 'fw-auth' }],
  },
  {
    term: '&str',
    category: 'Rust',
    definition: 'Fatia de string: referência emprestada para texto UTF-8 que vive noutro sítio (um `String`, ou o binário no caso de literais `&\'static str`). Parâmetros que só lêem texto devem aceitar `&str`.',
    refs: [{ track: 'rust', slug: 'lang-funcoes-strings' }, { track: 'rust', slug: 'lang-lifetimes' }],
  },
  {
    term: 'String',
    category: 'Rust',
    definition: 'Texto UTF-8 com ownership, alocado no heap e que pode crescer. `&String` converte-se automaticamente para `&str` (deref coercion).',
    refs: [{ track: 'rust', slug: 'lang-funcoes-strings' }, { track: 'rust', slug: 'lang-ownership' }],
  },
  {
    term: 'Struct tag',
    category: 'Go',
    definition: 'Metadados em string a seguir a um campo de struct, lidos por reflexão. `json:"name,omitempty"` controla o JSON; o Laravel Go usa `db:"..."`, `model:"belongs_to"` e `queue:"model"`.',
    refs: [{ track: 'go', slug: 'lang-structs' }, { track: 'go', slug: 'modelos' }, { track: 'go', slug: 'fw-relacoes' }],
  },
  {
    term: 'sync.Mutex',
    category: 'Go',
    definition: 'Lock de exclusão mútua: `Lock()`/`Unlock()` garantem que só uma goroutine acede à secção crítica. `sync.RWMutex` permite vários leitores ou um escritor. Nunca se copia um mutex depois de usado.',
    example: {
      lang: 'go',
      code: `mu.Lock()
defer mu.Unlock()
contador++`,
    },
    refs: [{ track: 'go', slug: 'lang-sync' }, { track: 'go', slug: 'dsa-trie-lru' }],
  },
  {
    term: 'sync.Once',
    category: 'Go',
    definition: 'Garante que uma função corre exactamente uma vez, mesmo com várias goroutines a chamar `once.Do(f)` em simultâneo. Usado em inicialização preguiçosa.',
    refs: [{ track: 'go', slug: 'lang-sync' }],
  },
  {
    term: 'sync.WaitGroup',
    category: 'Go',
    definition: 'Contador que permite esperar que um grupo de goroutines termine: `Add`/`Go` regista trabalho, `Done` sinaliza o fim e `Wait` bloqueia até o contador chegar a zero.',
    example: {
      lang: 'go',
      code: `var wg sync.WaitGroup
for _, u := range urls {
    wg.Go(func() { fetch(u) })
}
wg.Wait()`,
    },
    refs: [{ track: 'go', slug: 'lang-sync' }],
  },
  {
    term: 'Tabela de dispersão (hash table)',
    category: 'Algoritmos',
    definition: 'Estrutura chave→valor que usa uma função de hash para escolher o bucket: inserir, procurar e remover em O(1) em média, O(n) no pior caso. É o `map` de Go e o `HashMap` de Rust.',
    refs: [{ track: 'go', slug: 'dsa-tabela-dispersao' }, { track: 'rust', slug: 'dsa-tabela-dispersao' }],
  },
  {
    term: 'Table-driven test',
    category: 'Go',
    definition: 'Padrão de teste em que os casos são um slice de structs (entrada e resultado esperado) percorrido num ciclo, normalmente com um `t.Run` por caso.',
    example: {
      lang: 'go',
      code: `tests := []struct{ in, want int }{{1, 2}, {2, 4}}
for _, tc := range tests {
    if got := Double(tc.in); got != tc.want {
        t.Errorf("Double(%d) = %d", tc.in, got)
    }
}`,
    },
    refs: [{ track: 'go', slug: 'lang-testes' }],
  },
  {
    term: 'tests.New',
    category: 'Laravel',
    definition: 'Helper de testes do Laravel Go que arranca a aplicação com configuração de teste (fila `sync`, sessão e cache em memória) e devolve um cliente HTTP em memória com asserções (`AssertOK`, `AssertRedirect`…).',
    refs: [{ track: 'go', slug: 'testes' }, { track: 'go', slug: 'api-testes' }],
  },
  {
    term: 'thread::spawn',
    category: 'Rust',
    definition: 'Lança uma thread do sistema que corre a closure dada e devolve um `JoinHandle`; `join()` espera pelo resultado. A closure tem de ser `\'static + Send`, daí o `move`.',
    refs: [{ track: 'rust', slug: 'lang-concorrencia' }],
  },
  {
    term: 'Throttle (rate limiting)',
    category: 'Laravel',
    definition: 'Middleware que limita o número de pedidos por janela de tempo, contando por utilizador autenticado ou por IP; acima do limite responde 429. Em produção os contadores devem ficar num store partilhado (database ou Redis).',
    refs: [{ track: 'go', slug: 'fw-producao' }, { track: 'rust', slug: 'fw-producao' }, { track: 'go', slug: 'fw-auth' }],
  },
  {
    term: 'Tokio',
    category: 'Rust',
    definition: 'Runtime assíncrono mais usado em Rust: executor multi-thread, I/O, timers, `tokio::spawn`, `join!`, `select!` e channels. `#[tokio::main]` arranca o runtime no `main`.',
    example: {
      lang: 'rust',
      code: `#[tokio::main]
async fn main() {
    let (a, b) = tokio::join!(buscar(1), buscar(2));
}`,
    },
    refs: [{ track: 'rust', slug: 'lang-async-tokio' }],
  },
  {
    term: 'Trait',
    category: 'Rust',
    definition: 'Conjunto de métodos que um tipo pode implementar (`impl Trait for Tipo`), com implementações por omissão opcionais. É a base do polimorfismo, tanto estático (genéricos) como dinâmico (`dyn`).',
    example: {
      lang: 'rust',
      code: `trait Area {
    fn area(&self) -> f64;
}
impl Area for Square {
    fn area(&self) -> f64 { self.s * self.s }
}`,
    },
    refs: [{ track: 'rust', slug: 'lang-traits-genericos' }],
  },
  {
    term: 'Trait bound',
    category: 'Rust',
    definition: 'Restrição num parâmetro genérico que exige um trait: `T: Display + Clone` ou numa cláusula `where`. Só os métodos dos traits exigidos podem ser usados sobre `T`.',
    refs: [{ track: 'rust', slug: 'lang-traits-genericos' }],
  },
  {
    term: 'Transacção',
    category: 'Geral',
    definition: 'Grupo de operações na base de dados que ou têm todas sucesso (commit) ou nenhuma fica gravada (rollback). Garante atomicidade e isolamento, por exemplo ao criar uma encomenda e as suas linhas.',
    refs: [{ track: 'go', slug: 'lang-database-sql' }, { track: 'go', slug: 'fw-transaccoes' }, { track: 'rust', slug: 'fw-transacoes' }, { track: 'go', slug: 'api-encomendas' }],
  },
  {
    term: 'Trie',
    category: 'Algoritmos',
    definition: 'Árvore de prefixos em que cada aresta é um carácter e cada caminho da raiz forma uma palavra. Inserir e procurar custam O(comprimento da palavra), independentemente de quantas palavras existam; ideal para autocompletar.',
    refs: [{ track: 'go', slug: 'dsa-trie-lru' }, { track: 'rust', slug: 'dsa-trie-lru' }],
  },
  {
    term: 'Turbofish (::<>)',
    category: 'Rust',
    definition: 'Sintaxe para indicar parâmetros de tipo explicitamente numa chamada, quando a inferência não chega: `"42".parse::<u32>()`, `iter.collect::<Vec<_>>()`.',
    refs: [{ track: 'rust', slug: 'lang-colecoes-iteradores' }, { track: 'rust', slug: 'lang-erros' }],
  },
  {
    term: 'Two pointers',
    category: 'Algoritmos',
    definition: 'Técnica com dois índices que percorrem um array (das pontas para o meio ou ambos para a frente) para resolver em O(n) problemas que à força bruta seriam O(n²), como pares com soma alvo num array ordenado.',
    refs: [{ track: 'go', slug: 'dsa-two-pointers-sliding-window' }, { track: 'rust', slug: 'dsa-two-pointers-sliding-window' }],
  },
  {
    term: 'Type assertion',
    category: 'Go',
    definition: 'Extrai o valor concreto de uma interface: `v, ok := x.(T)`. Sem o `ok`, uma asserção falhada faz panic.',
    refs: [{ track: 'go', slug: 'lang-interfaces' }, { track: 'go', slug: 'lang-genericos' }],
  },
  {
    term: 'Type switch',
    category: 'Go',
    definition: '`switch v := x.(type)` escolhe um ramo conforme o tipo dinâmico guardado numa interface; em cada `case`, `v` tem o tipo desse ramo.',
    example: {
      lang: 'go',
      code: `switch v := x.(type) {
case int:
    fmt.Println("int", v+1)
case string:
    fmt.Println("string", len(v))
}`,
    },
    refs: [{ track: 'go', slug: 'lang-interfaces' }],
  },
  {
    term: 'Union-find',
    category: 'Algoritmos',
    definition: 'Estrutura de conjuntos disjuntos com `find` (qual o representante) e `union` (juntar dois conjuntos). Com compressão de caminho e união por tamanho é quase O(1) amortizado; detecta ciclos e componentes ligadas.',
    refs: [{ track: 'go', slug: 'dsa-topologica-union-find' }, { track: 'rust', slug: 'dsa-topologica-union-find' }],
  },
  {
    term: 'unsafe',
    category: 'Rust',
    definition: 'Bloco ou função onde se permitem operações que o compilador não consegue verificar: desreferenciar ponteiros brutos, chamar FFI, aceder a `static mut`. O programador assume a responsabilidade pelas invariantes.',
    refs: [{ track: 'rust', slug: 'lang-macros-unsafe' }],
  },
  {
    term: 'unwrap / expect',
    category: 'Rust',
    definition: 'Extraem o valor de um `Option`/`Result` e fazem panic se for `None`/`Err`; `expect` aceita uma mensagem. Aceitáveis em testes e protótipos, a evitar em caminhos de erro esperados.',
    refs: [{ track: 'rust', slug: 'lang-erros' }, { track: 'rust', slug: 'lang-concorrencia' }],
  },
  {
    term: '#[validate]',
    category: 'Laravel',
    definition: 'Atributo do Laravel Rust que declara regras de validação nos campos de uma struct de input (`required`, `max_length(255)`, `email`, `unique(Post::title)`), processadas à compilação.',
    refs: [{ track: 'rust', slug: 'validacao' }, { track: 'rust', slug: 'api-menu' }, { track: 'rust', slug: 'api-encomendas' }],
  },
  {
    term: 'Valid<T>',
    category: 'Laravel',
    definition: 'Extractor do Laravel Rust que desserializa o corpo para `T` e aplica as regras `#[validate(...)]`; o handler só recebe dados válidos. Se a validação falhar, responde 422 com `errors` (API) ou redirect com erros (web).',
    example: {
      lang: 'rust',
      code: `pub async fn store(Valid(form): Valid<StorePost>) -> laravel::Result<Redirect> {
    let post = create!(Post { ..form }).await?;
    Ok(redirect!(show, post.id))
}`,
    },
    refs: [{ track: 'rust', slug: 'validacao' }, { track: 'rust', slug: 'fw-http-api' }, { track: 'rust', slug: 'api-encomendas' }],
  },
  {
    term: 'Variáveis de ambiente (.env)',
    category: 'Geral',
    definition: 'Configuração fornecida pelo ambiente do processo (base de dados, chaves, modo debug), em vez de estar no código. Em desenvolvimento lê-se de um ficheiro `.env`; em produção as variáveis do servidor têm precedência.',
    refs: [{ track: 'go', slug: 'fw-producao' }, { track: 'rust', slug: 'fw-producao' }, { track: 'go', slug: 'instalacao' }],
  },
  {
    term: 'Vec',
    category: 'Rust',
    definition: '`Vec<T>` é o array dinâmico do Rust: buffer contíguo no heap com comprimento e capacidade, que duplica ao crescer (custo amortizado O(1) em `push`).',
    refs: [{ track: 'rust', slug: 'lang-colecoes-iteradores' }, { track: 'rust', slug: 'dsa-arrays-dinamicos' }],
  },
  {
    term: 'Weak',
    category: 'Rust',
    definition: '`Weak<T>` é uma referência não proprietária para um valor gerido por `Rc`/`Arc`: não o mantém vivo e `upgrade()` devolve `Option`. Usa-se para quebrar ciclos (ex.: ponteiro para o pai numa árvore).',
    refs: [{ track: 'rust', slug: 'lang-smart-pointers' }],
  },
  {
    term: 'Worker (fila)',
    category: 'Laravel',
    definition: 'Processo que retira jobs da fila e os executa. Corre o código com que foi compilado, por isso tem de ser reiniciado a cada deploy; nos testes a ligação `sync` corre os jobs inline.',
    refs: [{ track: 'go', slug: 'fw-filas-eventos' }, { track: 'rust', slug: 'fw-filas-eventos' }, { track: 'go', slug: 'api-eventos-filas' }, { track: 'rust', slug: 'api-eventos-filas' }],
  },
  {
    term: 'Wrapping de erros (%w)',
    category: 'Go',
    definition: '`fmt.Errorf("a carregar %s: %w", id, err)` acrescenta contexto mantendo o erro original na cadeia, de modo que `errors.Is` e `errors.As` continuam a encontrá-lo.',
    refs: [{ track: 'go', slug: 'lang-erros' }, { track: 'go', slug: 'fw-api-json' }],
  },
  {
    term: 'Zero value',
    category: 'Go',
    definition: 'Valor que uma variável recebe quando é declarada sem inicialização: `0`, `""`, `false`, `nil` para ponteiros, slices, maps, channels e interfaces. Bons tipos Go são úteis no zero value (ex.: `sync.Mutex`).',
    refs: [{ track: 'go', slug: 'lang-variaveis' }, { track: 'go', slug: 'lang-structs' }],
  },
]
