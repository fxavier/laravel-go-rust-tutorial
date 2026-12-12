import type { Lesson } from './types'

const DOCS = 'https://laravel.com/go/docs'
const PART = 'Laravel Go · Avançado'

/** Lições avançadas do framework (a parte 'Laravel Go · Avançado'). */
export const goLaravelExtra: Lesson[] = [
  {
    slug: 'fw-migracoes',
    part: PART,
    title: 'Migrações e schema builder',
    summary: 'Migrações como funções Go, o registo em All, colunas, defaults, chaves estrangeiras e check constraints.',
    source: { label: 'Database: Migrations', url: `${DOCS}/migrations` },
    blocks: [
      {
        type: 'p',
        text: 'Uma migração é uma **função Go** em `database/migrations` que recebe um `context.Context` e devolve um `error`. As migrações são compiladas para dentro do binário, por isso um servidor em produção corre-as sem precisar do código-fonte. O Laravel regista cada migração executada na tabela `migrations` e o comando `migrate` só corre as que a base de dados ainda não viu.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Comandos do dia-a-dia',
        code: `laravel make:migration create_comments_table   # cria a tabela "comments" com id e timestamps
laravel make:migration add_slug_to_posts_table  # começa com um schema.Alter de "posts"
laravel migrate                                 # corre as migrações pendentes
laravel migrate:status                          # o que já correu e o que falta
laravel migrate:fresh --seed                    # só em local: apaga tudo e recria`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'database/migrations/2026_11_10_120000_create_posts_table.go',
        code: `package migrations

import (
    "context"

    "go.laravel.com/schema"
)

func createPostsTable(ctx context.Context) error {
    return schema.Create(ctx, "posts", func(table *schema.Blueprint) {
        table.ID()
        table.ForeignID("user_id").Constrained().CascadeOnDelete()
        table.String("title")
        table.String("status").Default("draft")
        table.Integer("votes").Default(0)
        table.Timestamp("published_at").Nullable()
        table.Timestamps()

        table.Index("user_id", "published_at")
        table.Check("posts_votes_check", "votes >= 0")
    })
}`,
      },
      {
        type: 'p',
        text: 'As colunas são `not null` salvo indicação em contrário (`.Nullable()`). `ForeignID("user_id").Constrained()` deduz a tabela referenciada pelo nome da coluna (`users`), e `CascadeOnDelete`, `RestrictOnDelete` ou `NullOnDelete` dizem à base de dados o que fazer quando a linha referenciada desaparece. Um `Check` é uma regra que a base de dados aplica a qualquer escrita, venha ela de que código vier.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'database/migrations/migrations.go',
        code: `package migrations

import (
    "go.laravel.com/cache"
    "go.laravel.com/db"
    "go.laravel.com/queue"
)

// O Go não descobre funções num directório em tempo de execução: a lista é explícita.
var All = []db.Migration{
    {Name: "0001_01_01_000001_create_cache_table", Run: cache.CreateTables},
    {Name: "0001_01_01_000002_create_jobs_table", Run: queue.CreateTables},
    {Name: "2026_11_10_120000_create_posts_table", Run: createPostsTable},
}`,
      },
      {
        type: 'note',
        text: 'Não há `down` nem comando de rollback: as migrações só andam para a frente. Para desfazer algo em produção escreve uma nova migração (por exemplo, com `schema.Alter` e `DropColumn`). Nunca edites nem renomeies uma migração que já correu num ambiente partilhado: editada não volta a correr, renomeada corre segunda vez.',
      },
      {
        type: 'note',
        text: 'Cada migração corre numa transacção (o `ctx` transporta-a). Em PostgreSQL e SQLite uma falha não deixa alterações a meio; em MySQL/MariaDB cada `CREATE TABLE` faz commit implícito, por isso mantém uma alteração de tabela por migração. Lembra-te também: uma coluna com `Default` precisa da tag `db:",default"` no modelo, senão o `model.Create` escreve o valor zero do Go por cima do default.',
      },
    ],
    exercise: {
      prompt:
        'Escreve `createCommentsTable`: tabela `comments` com `ID()`, chave estrangeira `post_id` com cascata ao apagar, `Text("body")`, `Boolean("approved")` com default `false` e `Timestamps()`.',
      starter: `func createCommentsTable(ctx context.Context) error {
    // TODO: schema.Create(ctx, "comments", ...)
    return nil
}`,
      checks: [
        { pattern: 'schema\\.Create\\(\\s*ctx\\s*,\\s*"comments"\\s*,\\s*func\\s*\\(\\s*table\\s+\\*schema\\.Blueprint\\s*\\)', hint: 'Usa `schema.Create(ctx, "comments", func(table *schema.Blueprint) { ... })`.' },
        { pattern: 'table\\.ForeignID\\(\\s*"post_id"\\s*\\)\\s*\\.Constrained\\(\\)\\s*\\.CascadeOnDelete\\(\\)', hint: 'Falta `table.ForeignID("post_id").Constrained().CascadeOnDelete()`.' },
        { pattern: 'table\\.Text\\(\\s*"body"\\s*\\)', hint: 'Falta `table.Text("body")`.' },
        { pattern: 'table\\.Boolean\\(\\s*"approved"\\s*\\)\\s*\\.Default\\(\\s*false\\s*\\)', hint: 'Falta `table.Boolean("approved").Default(false)`.' },
        { pattern: 'table\\.Timestamps\\(\\)', hint: 'Falta `table.Timestamps()`.' },
      ],
      solution: `func createCommentsTable(ctx context.Context) error {
    return schema.Create(ctx, "comments", func(table *schema.Blueprint) {
        table.ID()
        table.ForeignID("post_id").Constrained().CascadeOnDelete()
        table.Text("body")
        table.Boolean("approved").Default(false)
        table.Timestamps()
    })
}`,
    },
    quiz: [
      {
        q: 'Como desfazes, em produção, uma coluna adicionada por uma migração que já correu?',
        options: [
          'Com `laravel migrate:rollback`',
          'Implementando a função `down` da migração',
          'Escrevendo uma nova migração que faz `DropColumn`',
          'Editando a migração original e correndo `migrate` outra vez',
        ],
        answer: 2,
        why: 'As migrações do Laravel Go só andam para a frente: não existe `down` nem rollback. Uma migração editada não volta a correr.',
      },
      {
        q: 'Porque é que é preciso listar cada migração em `All`?',
        options: [
          'Porque o Go não consegue descobrir funções num directório em tempo de execução',
          'Para definir a ordem de execução',
          'Porque `migrate` só lê ficheiros SQL',
          'Não é preciso; é opcional',
        ],
        answer: 0,
        why: 'A documentação explica que o Go não descobre funções em tempo de execução; `make:migration` acrescenta a entrada a `All`. A ordem de execução é a do nome, não a da lista.',
      },
      {
        q: 'Qual é a referência deduzida por `table.ForeignID("user_id").Constrained()`?',
        options: ['`user.id`', '`users.id`', '`user_ids.id`', 'Nenhuma; é preciso chamar `References`'],
        answer: 1,
        why: '`Constrained` deduz a tabela a partir do nome da coluna: `user_id` referencia `id` em `users`. `References` só é preciso quando o nome não segue a convenção.',
      },
    ],
  },
  {
    slug: 'fw-relacoes',
    part: PART,
    title: 'Relações e eager loading',
    summary: 'has_many, belongs_to, With, carregamento aninhado e criação de modelos relacionados.',
    source: { label: 'Models: Relationships', url: `${DOCS}/model-relationships` },
    blocks: [
      {
        type: 'p',
        text: 'Uma relação é um campo do modelo com a tag `model` que indica o tipo de relação. Um só modelo é um ponteiro (`*User`), vários são um slice (`[]Comment`). O nome da relação é o nome do campo em snake case (`Comments` passa a `comments`) e é esse nome que passas a `With`, `Has` e companhia.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'models/post.go e models/comment.go',
        code: `type Post struct {
    ID        int64     \`json:"id"\`
    UserID    int64     \`json:"user_id"\`
    Title     string    \`json:"title"\`
    CreatedAt time.Time \`json:"created_at"\`
    UpdatedAt time.Time \`json:"updated_at"\`

    User     *User     \`json:"user,omitzero" model:"belongs_to"\`
    Comments []Comment \`json:"comments,omitzero" model:"has_many"\`
}

type Comment struct {
    ID     int64  \`json:"id"\`
    PostID int64  \`json:"post_id"\`
    UserID int64  \`json:"user_id"\`
    Body   string \`json:"body"\`

    User *User \`json:"user,omitzero" model:"belongs_to"\`
}`,
      },
      {
        type: 'p',
        text: '**Ler um campo de relação nunca faz uma query escondida.** Carregas o que precisas à partida com `With` (uma query por relação, seja qual for o número de linhas) ou consultas directamente com `model.Related`. Assim o problema N+1 não aparece em silêncio e vês sempre onde o código fala com a base de dados.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Eager loading, filtros e relações de um modelo que já tens',
        code: `// 3 queries: posts, autores, comentários (e mais uma para os autores dos comentários)
posts, err := model.Query[models.Post]().With("user", "comments.user").Latest("created_at").Get(r)

// Restringir o que se carrega (o Limit aplica-se a cada utilizador)
users, err := model.Query[models.User]().
    WithQuery("posts", func(q *model.Builder[models.Post]) *model.Builder[models.Post] {
        return q.WhereNotNull("published_at").Latest("published_at").Limit(3)
    }).
    Get(r)

// Query sobre os relacionados de um modelo
drafts, err := model.Related[models.Post](user, "posts").WhereNull("published_at").Get(r)

// Carregar relações num modelo que já existe
err = model.Load(r, &post, "comments.user")`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Criar através da relação',
        code: `// has_many: o Laravel preenche post_id antes do INSERT
comment := models.Comment{UserID: r.User[models.User]().ID, Body: form.Body}
if err := model.CreateRelated(r, &post, "comments", &comment); err != nil {
    return web.Fail(err)
}

// Vários de uma vez, numa só transacção
err = model.CreateManyRelated(r, &post, "comments", comments)

// belongs_to: a chave estrangeira está no modelo que estás a escrever
draft := models.Post{Title: "Release notes"}
model.Associate(&draft, "user", r.User[models.User]())
err = model.Create(r, &draft)`,
      },
      {
        type: 'note',
        text: 'Armadilha: ler `post.User.Name` sem `With("user")` dá **panic** por ponteiro nulo. Pior, percorrer `post.Comments` sem `With("comments")` não falha: simplesmente não encontra nada, e a página mostra zero comentários. Usa `omitzero` na tag `json` para que relações não carregadas não apareçam no JSON.',
      },
      {
        type: 'note',
        text: 'Um nome de relação mal escrito (`With("coments")`) causa panic com a lista das relações que o modelo tem. As convenções de chaves podem ser ajustadas na tag, por exemplo `model:"belongs_to,foreign_key=author_id"`.',
      },
    ],
    exercise: {
      prompt:
        'Acrescenta ao `Post` a relação `Comments` (has_many, JSON `comments` com `omitzero`) e escreve a query que devolve os posts com o autor e os comentários com os respectivos autores.',
      starter: `type Post struct {
    ID     int64  \`json:"id"\`
    UserID int64  \`json:"user_id"\`
    Title  string \`json:"title"\`

    User *User \`json:"user,omitzero" model:"belongs_to"\`
    // TODO: Comments
}

posts, err := // TODO`,
      checks: [
        { pattern: 'Comments\\s+\\[\\]Comment\\s+`json:"comments,omitzero"\\s+model:"has_many"`', hint: 'Declara `Comments []Comment` com a tag `json:"comments,omitzero" model:"has_many"`.' },
        { pattern: 'model\\.Query\\[models\\.Post\\]\\(\\)', hint: 'Começa a query com `model.Query[models.Post]()`.' },
        { pattern: '\\.With\\(\\s*"user"\\s*,\\s*"comments\\.user"\\s*\\)', hint: 'Carrega as relações com `.With("user", "comments.user")`.' },
        { pattern: '\\.Get\\(\\s*r\\s*\\)', hint: 'Termina com `.Get(r)`.' },
      ],
      solution: `type Post struct {
    ID     int64  \`json:"id"\`
    UserID int64  \`json:"user_id"\`
    Title  string \`json:"title"\`

    User     *User     \`json:"user,omitzero" model:"belongs_to"\`
    Comments []Comment \`json:"comments,omitzero" model:"has_many"\`
}

posts, err := model.Query[models.Post]().With("user", "comments.user").Get(r)`,
    },
    quiz: [
      {
        q: 'Quantas queries corre `With("user", "comments.user")` sobre 25 posts?',
        options: ['26', '51', '4', '1'],
        answer: 2,
        why: 'Uma por nível: posts, autores, comentários e autores dos comentários. O número de posts não interessa.',
      },
      {
        q: 'O que acontece ao ler `post.User.Name` sem ter carregado a relação?',
        options: ['Faz uma query automática', 'Devolve string vazia', 'Panic por ponteiro nulo', 'Erro de compilação'],
        answer: 2,
        why: 'O Laravel Go nunca carrega relações às escondidas. Uma relação belongs_to não carregada é `nil`.',
      },
      {
        q: 'Que função cria um comentário preenchendo automaticamente o `post_id`?',
        options: ['`model.Associate`', '`model.CreateRelated`', '`model.Attach`', '`model.Load`'],
        answer: 1,
        why: '`model.CreateRelated(r, &post, "comments", &comment)` preenche a chave estrangeira. `Associate` é para o lado belongs_to.',
      },
    ],
  },
  {
    slug: 'fw-api-json',
    part: PART,
    title: 'Pedidos, respostas JSON, erros e paginação',
    summary: 'Rotas de API, query string tipada, web.JSON/Created/NoContent, erros com status e paginação.',
    source: { label: 'Responses', url: `${DOCS}/responses` },
    blocks: [
      {
        type: 'p',
        text: 'As rotas em `routes/api.go` são stateless e o Laravel prefixa-as com `/api`. Um pedido no grupo `api` (ou que peça JSON) recebe erros em JSON: validação falhada dá `422` com `message` e `errors`, um modelo inexistente dá `404`, uma recusa de autorização dá `403`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Filtros da query string e paginação',
        code: `type PostFilters struct {
    Status string \`json:"status"\`
}

func (f *PostFilters) Rules() validation.Rules {
    return validation.For(f, rule.Field(&f.Status, rule.In("draft", "published")))
}

func Index(r *web.Request) *web.Response {
    filters, err := r.Query[PostFilters]()
    if err != nil {
        return web.Fail(err)
    }

    query := model.Query[models.Post]().Latest("created_at")
    if filters.Status != "" {
        query = query.WhereEq("status", filters.Status)
    }

    posts, err := query.Paginate(r, r.Page(15))
    if err != nil {
        return web.Fail(err)
    }

    return web.JSON(posts)
}`,
      },
      {
        type: 'code',
        lang: 'json',
        title: 'Formato JSON de um Paginator (resumido)',
        code: `{
    "current_page": 2,
    "data": [{ "id": 16, "title": "Hello" }],
    "from": 16,
    "last_page": 3,
    "next_page_url": "https://example.com/api/posts?page=3",
    "per_page": 15,
    "prev_page_url": "https://example.com/api/posts?page=1",
    "to": 16,
    "total": 45
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: '201, 204 e outros status',
        code: `func Store(r *web.Request) *web.Response {
    form, err := r.Validate[StorePost]()
    if err != nil {
        return web.Fail(err) // 422 em JSON
    }

    post := models.Post{UserID: r.User[models.User]().ID, Title: form.Title}
    if err := model.Create(r, &post); err != nil {
        return web.Fail(err)
    }

    return web.Created(post) // 201 com o JSON do post
}

func Destroy(r *web.Request) *web.Response {
    post, err := model.FromRoute[models.Post](r, "post") // 404 se não existir
    if err != nil {
        return web.Fail(err)
    }

    if err := model.Delete(r, &post); err != nil {
        return web.Fail(err)
    }

    return web.NoContent() // 204
}

// Outro status qualquer
return web.JSON(report).WithStatus(http.StatusAccepted)`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Erros: no handler devolves resposta, abaixo dele devolves error',
        code: `// No handler (devolvem *web.Response)
return web.Abort(http.StatusForbidden)
return web.Abortf(http.StatusConflict, "The name %q is taken.", name)
return web.Invalid("email", "That email is already invited.") // 422 como validação

// Abaixo do handler (devolvem error, o handler passa-o a web.Fail)
return web.Errorf(http.StatusConflict, "Ticket #%d is already resolved.", ticket.ID)

// Um erro teu com status próprio
type DeclinedError struct{ Reason string }

func (e *DeclinedError) Error() string   { return "The card was declined: " + e.Reason }
func (e *DeclinedError) StatusCode() int { return http.StatusPaymentRequired }`,
      },
      {
        type: 'note',
        text: '`r.Query` é tolerante: um parâmetro opcional inválido (`?page=abc`) é descartado em vez de falhar. Se um parâmetro for obrigatório (`rule.Required`), a falha é `400`, não `422`. Para o corpo, `r.Validate` e `r.Bind` só lêem campos com nome; um JSON cujo topo é um array exige `r.JSON[T]()`.',
      },
      {
        type: 'note',
        text: 'Quando embrulhas um erro com contexto (`fmt.Errorf("loading post %s: %w", id, err)`), o status original mantém-se: um `404` com contexto continua `404`. O contexto vai para os logs; a resposta mostra só a mensagem do erro que escolheu o status.',
      },
    ],
    exercise: {
      prompt:
        'Completa os dois handlers: `Store` responde `201` com o post criado e `Destroy` responde `204` depois de apagar o post da rota `{post}`.',
      starter: `func Store(r *web.Request) *web.Response {
    form, err := r.Validate[StorePost]()
    if err != nil {
        return web.Fail(err)
    }

    post := models.Post{UserID: r.User[models.User]().ID, Title: form.Title}
    // TODO: criar e responder 201
}

func Destroy(r *web.Request) *web.Response {
    // TODO: carregar da rota, apagar e responder 204
}`,
      checks: [
        { pattern: 'model\\.Create\\(\\s*r\\s*,\\s*&post\\s*\\)', hint: 'Cria o post com `model.Create(r, &post)`.' },
        { pattern: 'return\\s+web\\.Created\\(\\s*post\\s*\\)', hint: '`Store` deve terminar com `return web.Created(post)`.' },
        { pattern: 'model\\.FromRoute\\[models\\.Post\\]\\(\\s*r\\s*,\\s*"post"\\s*\\)', hint: 'Em `Destroy`, carrega com `model.FromRoute[models.Post](r, "post")`.' },
        { pattern: 'model\\.Delete\\(\\s*r\\s*,\\s*&post\\s*\\)', hint: 'Apaga com `model.Delete(r, &post)`.' },
        { pattern: 'return\\s+web\\.NoContent\\(\\)', hint: '`Destroy` deve terminar com `return web.NoContent()`.' },
      ],
      solution: `func Store(r *web.Request) *web.Response {
    form, err := r.Validate[StorePost]()
    if err != nil {
        return web.Fail(err)
    }

    post := models.Post{UserID: r.User[models.User]().ID, Title: form.Title}
    if err := model.Create(r, &post); err != nil {
        return web.Fail(err)
    }

    return web.Created(post)
}

func Destroy(r *web.Request) *web.Response {
    post, err := model.FromRoute[models.Post](r, "post")
    if err != nil {
        return web.Fail(err)
    }

    if err := model.Delete(r, &post); err != nil {
        return web.Fail(err)
    }

    return web.NoContent()
}`,
    },
    quiz: [
      {
        q: 'Que prefixo recebem as rotas definidas em `routes/api.go`?',
        options: ['Nenhum', '`/api`', '`/v1`', 'O que estiver em `APP_URL`'],
        answer: 1,
        why: 'A documentação de estrutura indica que as rotas de `api.go` são stateless e prefixadas com `/api`.',
      },
      {
        q: 'Numa função chamada pelo handler (não no handler), como devolves um `409` com mensagem?',
        options: ['`web.Abortf(409, ...)`', '`web.Errorf(http.StatusConflict, ...)`', '`panic(409)`', '`web.Invalid("409", ...)`'],
        answer: 1,
        why: '`web.Abort` e `web.Abortf` devolvem uma resposta e só servem em handlers/middleware. Abaixo deles devolves um `error` com `web.Errorf`.',
      },
      {
        q: 'O que devolve `web.JSON(paginator)`?',
        options: [
          'Só o array de itens',
          'Os itens em `data` mais metadados (`current_page`, `total`, URLs...)',
          'Um erro, porque o paginator não é serializável',
          'Os itens em `items` e o total em `count`',
        ],
        answer: 1,
        why: 'Os paginators implementam `json.Marshaler` e colocam os itens em `data` ao lado dos metadados de paginação.',
      },
    ],
  },
  {
    slug: 'fw-auth',
    part: PART,
    title: 'Autenticação de API e autorização',
    summary: 'Request guards com bearer token, auth.Via, policies, auth.Authorize e middleware com parâmetros.',
    source: { label: 'Authorization', url: `${DOCS}/authorization` },
    blocks: [
      {
        type: 'p',
        text: 'Nas rotas `web` o utilizador vem da sessão. Numa API não há sessão: cada pedido traz um **bearer token**. O Laravel Go resolve isto com um **request guard**, uma função que olha para o pedido e devolve o utilizador correspondente ou `nil`. Guarda na base de dados apenas o hash SHA-256 do token, para que uma fuga da base de dados não exponha tokens válidos.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'handlers/apitokens/apitokens.go',
        code: `package apitokens

import (
    "crypto/sha256"
    "encoding/hex"

    "go.laravel.com/auth"
    "go.laravel.com/model"
    "go.laravel.com/web"

    "app/models"
)

func User(r *web.Request) (*models.User, error) {
    token := r.BearerToken()
    if token == "" {
        return nil, nil
    }
    sum := sha256.Sum256([]byte(token))

    user, err := model.Query[models.User]().Where("api_token", "=", hex.EncodeToString(sum[:])).First(r)

    return auth.Found(&user, err)
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'routes/api.go',
        code: `func API(route *routing.Router, cfg *config.Config) {
    // auth.Via corre o guard; sem utilizador, o pedido recebe 401.
    // O throttle vem depois para contar por utilizador e não por IP.
    route.Middleware(auth.Via(apitokens.User), middleware.ThrottlePerMinute(60)).Group(func(route *routing.Router) {
        route.Get("/me", users.Me)
        route.Put("/posts/{post}", posts.Update)
    })
}`,
      },
      {
        type: 'p',
        text: 'A autorização vive em **policies**: funções num pacote `policies` que devolvem um `auth.Ability`. Como chamas a função directamente, um nome mal escrito ou um tipo errado é apanhado pelo compilador. Não há nada para registar.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'policies/post.go e uso no handler',
        code: `func UpdatePost(post *models.Post) auth.Ability[models.User] {
    return orAdmin(func(_ context.Context, user *models.User) error {
        if user.ID != post.UserID {
            return auth.Deny("You do not own this post.")
        }

        return nil
    })
}

func orAdmin(ability auth.Ability[models.User]) auth.Ability[models.User] {
    return func(ctx context.Context, user *models.User) error {
        if user.IsAdmin {
            return nil
        }

        return ability(ctx, user)
    }
}

// No handler: 403 com a mensagem da policy se for recusado
if err := auth.Authorize(r, policies.UpdatePost(&post)); err != nil {
    return web.Fail(err)
}

// Ou um bool, para decidir tu
canEdit, err := auth.Can(r, policies.UpdatePost(&post))`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Middleware com parâmetros (padrão da documentação)',
        code: `// Plan recusa utilizadores cujo plano não é Name.
type Plan struct {
    Name string
}

func (m Plan) Handle(r *web.Request, next web.Next) *web.Response {
    user := r.User[models.User]()
    if user == nil || user.Plan != m.Name {
        return web.Abort(http.StatusForbidden)
    }

    return next(r)
}

team.Get("/team/audit-log", auditlog.Index).Middleware(billing.Plan{Name: "enterprise"})`,
      },
      {
        type: 'note',
        text: 'Limites da documentação: o Laravel Go **não traz** emissão de tokens de API (nada equivalente ao Sanctum), nem papéis/permissões prontos. A documentação mostra o guard que lê e compara o hash; gerar o token (por exemplo com `crypto/rand`), guardar o hash e revogá-lo fica a teu cargo, tal como o campo de papel no utilizador.',
      },
      {
        type: 'note',
        text: '`auth.DenyAsNotFound()` responde `404` em vez de `403`, útil para esconder que um registo existe. Nos testes, `ActingAs` também funciona em rotas protegidas por um request guard, sem correr o guard.',
      },
    ],
    exercise: {
      prompt:
        'Escreve a policy `DeletePost(post *models.Post)` que só deixa o autor apagar e, caso contrário, recusa com a mensagem "You do not own this post.".',
      starter: `package policies

func DeletePost(post *models.Post) auth.Ability[models.User] {
    // TODO
}`,
      checks: [
        { pattern: 'func\\s+DeletePost\\(\\s*post\\s+\\*models\\.Post\\s*\\)\\s+auth\\.Ability\\[models\\.User\\]', hint: 'Mantém a assinatura `func DeletePost(post *models.Post) auth.Ability[models.User]`.' },
        { pattern: 'return\\s+func\\s*\\(\\s*_?\\w*\\s*context\\.Context\\s*,\\s*user\\s+\\*models\\.User\\s*\\)\\s+error', hint: 'Devolve `func(_ context.Context, user *models.User) error { ... }`.' },
        { pattern: 'user\\.ID\\s*!=\\s*post\\.UserID', hint: 'Compara `user.ID != post.UserID`.' },
        { pattern: 'auth\\.Deny\\(\\s*"You do not own this post\\."\\s*\\)', hint: 'Recusa com `auth.Deny("You do not own this post.")`.' },
      ],
      solution: `package policies

func DeletePost(post *models.Post) auth.Ability[models.User] {
    return func(_ context.Context, user *models.User) error {
        if user.ID != post.UserID {
            return auth.Deny("You do not own this post.")
        }

        return nil
    }
}`,
    },
    quiz: [
      {
        q: 'O que faz `auth.Via(apitokens.User)` quando o guard devolve `nil`?',
        options: ['Deixa passar como convidado', 'Responde 401 numa rota de API', 'Redirecciona para /login', 'Responde 403'],
        answer: 1,
        why: 'A documentação diz que, se o guard devolver nil, o pedido recebe o mesmo que `Authenticate` dá a um convidado: `401` numa rota de API.',
      },
      {
        q: 'Porque se guarda o hash SHA-256 do token e não o token?',
        options: [
          'Porque o SHA-256 é mais rápido a comparar',
          'Para que uma fuga da base de dados não exponha tokens que funcionem',
          'Porque o Laravel exige bcrypt',
          'Para poder usar índices de texto completo',
        ],
        answer: 1,
        why: 'É a recomendação da documentação. Ao contrário do bcrypt, o SHA-256 é determinístico, por isso a base de dados consegue procurar a linha pelo hash.',
      },
      {
        q: 'Como recusas um pedido escondendo que o registo existe?',
        options: ['`auth.Deny("404")`', '`auth.DenyAsNotFound()`', '`web.Abort(403)`', '`auth.Allow(false)`'],
        answer: 1,
        why: '`auth.DenyAsNotFound()` responde `404` em vez de `403`.',
      },
    ],
  },
  {
    slug: 'fw-transaccoes',
    part: PART,
    title: 'Transacções na base de dados',
    summary: 'db.Transaction, TransactionValue, savepoints, AfterCommit, locks e classificação de erros.',
    source: { label: 'Database: Getting Started', url: `${DOCS}/database` },
    blocks: [
      {
        type: 'p',
        text: 'Quando várias escritas têm de ter sucesso ou falhar em conjunto, usa `db.Transaction`. O Laravel faz commit se a função devolver `nil` e rollback se devolver um erro ou fizer panic. O ponto essencial: a função recebe um `ctx` que **está dentro da transacção**, e só as queries feitas com esse `ctx` entram nela.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Modelos dentro de uma transacção',
        code: `func Vote(r *web.Request) *web.Response {
    post, err := model.FromRoute[models.Post](r, "post")
    if err != nil {
        return web.Fail(err)
    }

    err = db.Transaction(r, func(ctx context.Context) error {
        vote := models.Vote{PostID: post.ID}
        if err := model.Create(ctx, &vote); err != nil {
            return err // rollback
        }

        return model.Increment(ctx, &post, "votes", 1)
    })
    if err != nil {
        return web.Fail(err)
    }

    return web.JSON(post)
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Devolver um valor da transacção',
        code: `order, err := db.TransactionValue(r, func(ctx context.Context) (models.Order, error) {
    return createOrder(ctx, form)
})
if err != nil {
    return web.Fail(err) // um *db.NotFoundError lá dentro continua a dar 404
}

return web.Created(order)`,
      },
      {
        type: 'p',
        text: 'Uma transacção dentro de outra cria um **savepoint**: se a interior falhar, só as suas escritas são desfeitas. Eventos e jobs despachados com o `ctx` da transacção esperam pelo commit e são descartados se houver rollback. Para trabalho em memória que só deve correr depois do commit, há `db.AfterCommit`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Locks, deadlocks e erros da base de dados',
        code: `// Bloqueio pessimista (no query builder)
err := db.Transaction(ctx, func(ctx context.Context) error {
    balance, err := db.Table("accounts").WhereEq("id", id).LockForUpdate().Value[int64](ctx, "balance")
    if err != nil {
        return err
    }
    if balance < amount {
        return ErrInsufficientFunds
    }

    _, err = db.Table("accounts").WhereEq("id", id).Decrement(ctx, "balance", amount)

    return err
})

// Repetir em caso de deadlock ou lock timeout
err = db.TransactionWithAttempts(ctx, 3, func(ctx context.Context) error { /* ... */ return nil })

// Classificar falhas
if db.IsUniqueViolation(err) {
    return web.Invalid("email", "That email address is already subscribed.")
}
if db.FailureOf(err) == db.ForeignKeyViolation {
    return web.Abortf(http.StatusConflict, "This record is still in use.")
}`,
      },
      {
        type: 'note',
        text: 'Armadilha clássica: usar `r` em vez de `ctx` dentro da função. Uma chamada como `model.Create(r, &vote)` corre **fora** da transacção e não é desfeita se algo falhar a seguir. O mesmo vale para `event.Dispatch(r, ...)`: os listeners correm logo, antes do commit.',
      },
      {
        type: 'note',
        text: 'Não comeces goroutines que consultem a base de dados depois de a transacção terminar (`db.ErrTransactionEnded`). Para algo que deve sobreviver a um rollback (por exemplo, registar uma tentativa de pagamento falhada) usa `db.Outside(ctx)`. Em MySQL/MariaDB, alterações de schema fazem commit implícito: mantém-nas fora de transacções.',
      },
    ],
    exercise: {
      prompt:
        'Envolve as duas escritas numa transacção: cria o `vote` e incrementa `votes` do post, ambos com o `ctx` da transacção.',
      starter: `err = /* TODO: transacção */ func() error {
    vote := models.Vote{PostID: post.ID}
    if err := model.Create(r, &vote); err != nil {
        return err
    }

    return model.Increment(r, &post, "votes", 1)
}()`,
      checks: [
        { pattern: 'db\\.Transaction\\(\\s*r\\s*,\\s*func\\s*\\(\\s*ctx\\s+context\\.Context\\s*\\)\\s+error', hint: 'Usa `db.Transaction(r, func(ctx context.Context) error { ... })`.' },
        { pattern: 'model\\.Create\\(\\s*ctx\\s*,\\s*&vote\\s*\\)', hint: 'Dentro da transacção, cria com `model.Create(ctx, &vote)` (e não com `r`).' },
        { pattern: 'model\\.Increment\\(\\s*ctx\\s*,\\s*&post\\s*,\\s*"votes"\\s*,\\s*1\\s*\\)', hint: 'Incrementa com `model.Increment(ctx, &post, "votes", 1)`.' },
      ],
      solution: `err = db.Transaction(r, func(ctx context.Context) error {
    vote := models.Vote{PostID: post.ID}
    if err := model.Create(ctx, &vote); err != nil {
        return err
    }

    return model.Increment(ctx, &post, "votes", 1)
})`,
    },
    quiz: [
      {
        q: 'Quando é que `db.Transaction` faz rollback?',
        options: [
          'Só quando a base de dados rejeita o commit',
          'Quando a função devolve um erro ou faz panic',
          'Nunca; é preciso chamar `Rollback` à mão',
          'Quando a função demora mais de 30 segundos',
        ],
        answer: 1,
        why: 'A documentação: commit quando a função devolve `nil`, rollback quando devolve erro ou faz panic.',
      },
      {
        q: 'O que acontece a `model.Create(r, &x)` dentro da função da transacção?',
        options: [
          'Entra na transacção automaticamente',
          'Corre fora da transacção e não é desfeito num rollback',
          'Falha com erro de compilação',
          'Fica pendente até ao commit',
        ],
        answer: 1,
        why: 'Só as chamadas com o `ctx` da função entram na transacção. O `r` não está nela.',
      },
      {
        q: 'Que acontece a um job despachado com o `ctx` da transacção se houver rollback?',
        options: ['Corre na mesma', 'É descartado', 'Corre duas vezes', 'Vai para failed_jobs'],
        answer: 1,
        why: 'Jobs e eventos despachados dentro de uma transacção esperam pelo commit e são descartados num rollback.',
      },
    ],
  },
  {
    slug: 'fw-filas-eventos',
    part: PART,
    title: 'Filas, eventos e notificações',
    summary: 'Jobs com Handle, queue.Dispatch, eventos e listeners, listeners em fila e notificações por email.',
    source: { label: 'Queues', url: `${DOCS}/queues` },
    blocks: [
      {
        type: 'p',
        text: 'Trabalho lento (enviar emails, chamar serviços externos) não deve atrasar a resposta HTTP. Um **job** é uma struct com um método `Handle(ctx context.Context) error`; a fila guarda os campos exportados em JSON até um worker o executar. Por omissão a ligação é `database` (tabela `jobs`), e nos testes é `sync`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'jobs/send_welcome_email.go e despacho',
        code: `type SendWelcomeEmail struct {
    User models.User \`queue:"model"\` // só guarda o ID; o worker relê a linha
}

func (j SendWelcomeEmail) Handle(ctx context.Context) error {
    return mail.To(mail.Addr(j.User.Email)).Send(ctx, mail.Message{
        Subject: "Welcome!",
        Text:    "Thanks for signing up.",
    })
}

func (SendWelcomeEmail) JobOptions() queue.Options {
    return queue.Options{Queue: "emails", Tries: 3, Backoff: []time.Duration{time.Minute}}
}

// jobs/jobs.go: o worker precisa de conhecer o tipo
var All = []any{
    SendWelcomeEmail{},
}

// No handler
if _, err := queue.Dispatch(r, jobs.SendWelcomeEmail{User: user}); err != nil {
    return web.Fail(err)
}`,
      },
      {
        type: 'p',
        text: 'Os **eventos** desacoplam: o código que faz a acção despacha um evento (uma struct simples) e listeners independentes reagem. Um listener é uma função `(ctx, evento) error`, registada em `listeners.All`. Com `laravel.ListenQueued` o listener passa a ser um job que corre num worker.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Eventos e listeners',
        code: `// events/order_placed.go
type OrderPlaced struct {
    OrderID int64
    Email   string
}

// listeners/send_receipt.go
func SendReceipt(ctx context.Context, e events.OrderPlaced) error {
    return mail.To(mail.Addr(e.Email)).Send(ctx, mails.OrderReceipt{OrderID: e.OrderID})
}

// listeners/listeners.go
var All = []laravel.Listener{
    laravel.Listen(SendReceipt),
}

// Despachar (dentro de uma transacção, espera pelo commit)
err := event.Dispatch(ctx, events.OrderPlaced{OrderID: order.ID, Email: customer.Email})`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Notificações: uma mensagem por canal',
        code: `type InvoicePaid struct {
    InvoiceID int64
}

func (n InvoicePaid) Messages(user *models.User) (notification.Messages, error) {
    return notification.Messages{
        Mail: mail.Message{
            Subject: fmt.Sprintf("Invoice #%d is paid", n.InvoiceID),
            Text:    "Thanks for your payment.",
        },
    }, nil
}

// O notifiable diz para onde vai o email
func (u User) MailAddress() mail.Address {
    return mail.Address{Name: u.Name, Email: u.Email}
}

// Queue: um job por notifiable e canal, enviado por um worker
err := notification.Queue(r, notifications.InvoicePaid{InvoiceID: invoice.ID}, &customer)`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Workers',
        code: `laravel queue:work --queue=emails,default
laravel queue:failed          # jobs que falharam de vez
laravel queue:retry           # voltar a tentar
laravel queue:restart         # depois de cada deploy`,
      },
      {
        type: 'note',
        text: 'Num job não há pedido nem utilizador autenticado: `auth.User` faz panic. Passa o utilizador num campo `queue:"model"` (ou usa `auth.WithUser`). E `Messages` de uma notificação não recebe `ctx`, por isso não pode consultar a base de dados: carrega o que precisas antes e põe-no em campos da notificação.',
      },
    ],
    exercise: {
      prompt:
        'Completa o job `SendWelcomeEmail`: o campo `User` deve ser guardado como modelo (`queue:"model"`), o método `Handle` recebe `ctx` e devolve `error`, e o handler despacha-o com `queue.Dispatch`.',
      starter: `type SendWelcomeEmail struct {
    User models.User // TODO: tag
}

// TODO: Handle

// no handler
// TODO: despachar o job para o user`,
      checks: [
        { pattern: 'User\\s+models\\.User\\s+`queue:"model"`', hint: 'Marca o campo com `queue:"model"`.' },
        { pattern: 'func\\s*\\(\\s*j\\s+SendWelcomeEmail\\s*\\)\\s*Handle\\(\\s*ctx\\s+context\\.Context\\s*\\)\\s+error', hint: 'Define `func (j SendWelcomeEmail) Handle(ctx context.Context) error`.' },
        { pattern: 'queue\\.Dispatch\\(\\s*r\\s*,\\s*jobs\\.SendWelcomeEmail\\{\\s*User:\\s*user\\s*\\}\\s*\\)', hint: 'Despacha com `queue.Dispatch(r, jobs.SendWelcomeEmail{User: user})`.' },
      ],
      solution: `type SendWelcomeEmail struct {
    User models.User \`queue:"model"\`
}

func (j SendWelcomeEmail) Handle(ctx context.Context) error {
    return mail.To(mail.Addr(j.User.Email)).Send(ctx, mail.Message{
        Subject: "Welcome!",
        Text:    "Thanks for signing up.",
    })
}

// no handler
if _, err := queue.Dispatch(r, jobs.SendWelcomeEmail{User: user}); err != nil {
    return web.Fail(err)
}`,
    },
    quiz: [
      {
        q: 'O que guarda a fila para um campo com `queue:"model"`?',
        options: ['O modelo inteiro em JSON', 'Só o ID; o worker relê a linha antes de `Handle`', 'Nada', 'Um ponteiro para a memória do processo'],
        answer: 1,
        why: 'A fila guarda apenas o ID e o worker lê a linha de novo. Se a linha já não existir, o job é apagado sem correr (salvo `FailWhenMissingModels`).',
      },
      {
        q: 'Como registas um listener cujo trabalho deve correr num worker?',
        options: ['`laravel.Listen`', '`laravel.ListenQueued`', '`laravel.ListenAtDispatch`', '`event.Queue`'],
        answer: 1,
        why: '`laravel.ListenQueued` recebe uma função que constrói o job a partir do evento. `ListenAtDispatch` faz o contrário: corre dentro da transacção.',
      },
      {
        q: 'Porque se usa `notification.Queue` em vez de `notification.Send` dentro de uma transacção?',
        options: [
          '`Send` não suporta email',
          '`Queue` espera pelo commit e descarta num rollback; `Send` envia logo',
          '`Queue` é mais rápido a renderizar',
          'Não há diferença',
        ],
        answer: 1,
        why: 'A documentação avisa que `Send` não espera pelo commit; por isso as notificações enviadas dentro de uma transacção devem ir para a fila.',
      },
    ],
  },
  {
    slug: 'fw-producao',
    part: PART,
    title: 'Configuração, logs, rate limiting e deploy',
    summary: '.env e config.Config, slog com contexto, Throttle e o binário em produção.',
    source: { label: 'Deployment', url: `${DOCS}/deployment` },
    blocks: [
      {
        type: 'p',
        text: 'A configuração vem de variáveis de ambiente (ficheiro `.env` em local, variáveis do servidor em produção, que têm precedência). O Laravel entrega-a ao teu código como uma struct tipada `config.Config`, por isso uma definição mal escrita falha na compilação em vez de devolver uma string vazia.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Ler e ajustar a configuração',
        code: `// Em qualquer sítio com contexto
if config.From(r).App.Env == config.Local {
    // ...
}

// bootstrap/app.go: o que precisa de código vai para Configure
func configure(cfg *config.Config, env *config.Env) {
    cfg.Database.Connections = map[string]config.Connection{
        "reporting": {URL: env.String("REPORTING_DATABASE_URL", "")},
    }
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Logs estruturados com slog',
        code: `// Passa sempre o contexto (r ou ctx): a linha leva o ID do pedido/job
slog.InfoContext(r, "Order placed.", "order", order.ID, "total", order.Total)

// Um valor em todas as linhas seguintes do pedido
func IdentifyTenant(r *web.Request, next web.Next) *web.Response {
    tenant, _, _ := strings.Cut(r.Hostname(), ".")

    return next(r.WithContext(log.With(r, "tenant", tenant)))
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'bootstrap/app.go: rate limiting e proxies',
        code: `Middleware: func(m *laravel.Middleware, cfg *config.Config) {
    m.Proxies = []string{"10.0.0.0/8"}           // load balancer de confiança
    m.API.Append(middleware.ThrottlePerMinute(60)) // 429 acima de 60 pedidos/minuto
},`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Build e deploy',
        code: `npm run build
GOOS=linux GOARCH=amd64 go build -o app .

# .env de produção (mínimo)
# APP_ENV=production  APP_DEBUG=false  APP_KEY=base64:...  APP_URL=https://example.com
# DATABASE_URL=postgres://app:secret@db.internal/app  LOG_FORMAT=json  CACHE_STORE=database

./app migrate --force   # antes de a nova versão servir pedidos
./app                   # servidor (SERVER_HOST=0.0.0.0 num container)
./app queue:work        # worker, sob um process manager
./app queue:restart     # depois de substituir o binário`,
      },
      {
        type: 'note',
        text: 'Em produção, `APP_DEBUG=false` sempre: com debug ligado, a página de erro mostra mensagens e stack traces a qualquer visitante. O rate limiting conta tentativas no cache por omissão; a store `memory` é local a cada processo, por isso com vários servidores usa `database` ou `redis`.',
      },
      {
        type: 'note',
        text: 'O throttle conta por utilizador quando o encontra e por IP para convidados. Se usas um request guard, coloca o throttle **depois** de `auth.Via`, senão conta por IP. A rota `/up` responde `200` assim que a aplicação arranca: aponta-lhe o health check do load balancer.',
      },
    ],
    exercise: {
      prompt:
        'Na função `Middleware` de `bootstrap/app.go`, confia no load balancer `10.0.0.0/8` e limita todas as rotas do grupo `api` a 60 pedidos por minuto.',
      starter: `Middleware: func(m *laravel.Middleware, cfg *config.Config) {
    // TODO
},`,
      checks: [
        { pattern: 'm\\.Proxies\\s*=\\s*\\[\\]string\\{\\s*"10\\.0\\.0\\.0/8"\\s*\\}', hint: 'Define `m.Proxies = []string{"10.0.0.0/8"}`.' },
        { pattern: 'm\\.API\\.Append\\(\\s*middleware\\.ThrottlePerMinute\\(\\s*60\\s*\\)\\s*\\)', hint: 'Acrescenta `m.API.Append(middleware.ThrottlePerMinute(60))`.' },
      ],
      solution: `Middleware: func(m *laravel.Middleware, cfg *config.Config) {
    m.Proxies = []string{"10.0.0.0/8"}
    m.API.Append(middleware.ThrottlePerMinute(60))
},`,
    },
    quiz: [
      {
        q: 'Quem ganha se `.env` e o ambiente do servidor definirem a mesma variável?',
        options: ['O `.env`', 'O ambiente do servidor', 'O que aparecer primeiro', 'A aplicação recusa arrancar'],
        answer: 1,
        why: 'As variáveis do servidor ou do process manager têm precedência sobre o `.env`.',
      },
      {
        q: 'Porque se usa `slog.InfoContext(r, ...)` em vez de `slog.Info(...)`?',
        options: [
          'É mais rápido',
          'A linha passa a levar o contexto do pedido/job (ID do pedido, valores de `log.With`)',
          '`slog.Info` não existe',
          'Para escrever em JSON',
        ],
        answer: 1,
        why: 'Só as funções terminadas em `Context` levam o contexto activo; a documentação recomenda usá-las sempre.',
      },
      {
        q: 'Que comando corre as migrações num deploy sem pedir confirmação?',
        options: ['`./app migrate`', '`./app migrate --force`', '`./app migrate:fresh`', '`go run migrate`'],
        answer: 1,
        why: 'Em produção, `migrate` pede confirmação; `--force` salta-a num script de deploy.',
      },
    ],
  },
]
