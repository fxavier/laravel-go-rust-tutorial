import { goApiLessons } from './go-api'
import { goDsaLessons } from './go-dsa'
import { goLangLessons } from './go-lang'
import { goLaravelExtra } from './go-laravel-extra'
import type { Lesson, Track } from './types'

const DOCS = 'https://laravel.com/go/docs'

/** Lições base do framework (a parte 'Laravel Go · Fundamentos'). */
const base: Omit<Lesson, 'part'>[] = [
    {
      slug: 'instalacao',
      title: 'Instalação e estrutura',
      summary: 'CLI, requisitos, bootstrap/app.go e comandos do dia-a-dia.',
      source: { label: 'Installation', url: `${DOCS}` },
      blocks: [
        {
          type: 'p',
          text: 'O Laravel Go usa o `net/http` da biblioteca standard e o middleware padrão de Go. O módulo da aplicação chama-se sempre `app`, por isso os imports são do tipo `app/models`.',
        },
        {
          type: 'note',
          text: 'Estado: beta público. As APIs podem mudar entre versões. Confirma sempre em laravel.com/go/docs antes de levar algo para produção.',
        },
        { type: 'code', lang: 'bash', title: 'Instalar o CLI (macOS/Linux)', code: 'curl -fsSL https://laravel.com/install.sh | sh' },
        {
          type: 'code',
          lang: 'bash',
          title: 'Criar e arrancar uma aplicação',
          code: `laravel new example-app --go   # --go salta a pergunta sobre a linguagem
cd example-app
laravel migrate                # cria users, sessions e tabelas de queue
laravel dev                    # app + Vite + queue worker
laravel route:list             # lista as rotas`,
        },
        {
          type: 'p',
          text: 'Requisitos: Go 1.27 ou superior, Node.js LTS e Git. A base de dados por omissão é PostgreSQL, configurada em `.env` com `DATABASE_URL=postgres://...`.',
        },
        {
          type: 'code',
          lang: 'go',
          title: 'bootstrap/app.go',
          code: `package bootstrap

import (
    laravel "go.laravel.com"

    "app/routes"
)

func Options() laravel.Options {
    return laravel.Options{
        Routes: laravel.Routes{
            Web:    routes.Web,
            API:    routes.API,
            Health: "/up",
        },
    }
}`,
        },
        {
          type: 'spring',
          text: 'Analogia aproximada: o `bootstrap/app.go` faz o papel da configuração central de arranque (a tua `@SpringBootApplication` mais a configuração de web). A diferença é que aqui é código Go explícito, sem component scanning nem anotações.',
        },
      ],
      exercise: {
        prompt: 'Completa `Options()` para registar as rotas web e API e a rota de saúde em `/up`.',
        starter: `package bootstrap

import (
    laravel "go.laravel.com"

    "app/routes"
)

func Options() laravel.Options {
    return laravel.Options{
        // TODO: regista Web, API e Health ("/up")
    }
}`,
        checks: [
          { pattern: 'Routes:\\s*laravel\\.Routes\\s*\\{', hint: 'Usa o campo `Routes` com um valor `laravel.Routes{ ... }`.' },
          { pattern: 'Web:\\s*routes\\.Web', hint: 'Falta `Web: routes.Web`.' },
          { pattern: 'API:\\s*routes\\.API', hint: 'Falta `API: routes.API`.' },
          { pattern: 'Health:\\s*"/up"', hint: 'Falta `Health: "/up"`.' },
        ],
        solution: `func Options() laravel.Options {
    return laravel.Options{
        Routes: laravel.Routes{
            Web:    routes.Web,
            API:    routes.API,
            Health: "/up",
        },
    }
}`,
      },
      quiz: [
        {
          q: 'Qual é a versão mínima de Go exigida?',
          options: ['Go 1.21', 'Go 1.27', 'Go 1.19', 'Qualquer versão com generics'],
          answer: 1,
          why: 'A documentação de instalação indica Go 1.27 ou superior, Node.js LTS e Git.',
        },
        {
          q: 'Que comando lista as rotas registadas?',
          options: ['laravel routes', 'go run routes', 'laravel route:list', 'laravel list:routes'],
          answer: 2,
          why: '`laravel route:list` é o comando documentado.',
        },
      ],
    },
    {
      slug: 'routing',
      title: 'Routing e handlers',
      summary: 'Definir rotas, handlers por pacote e métodos HTTP.',
      source: { label: 'Routing', url: `${DOCS}/routing` },
      blocks: [
        {
          type: 'p',
          text: 'Em Laravel Go não há "controllers": há **handlers**, funções nomeadas num pacote dentro de `handlers/`. Cada handler recebe um `*web.Request` e devolve um `*web.Response`.',
        },
        {
          type: 'code',
          lang: 'go',
          title: 'Rota com função anónima',
          code: `package routes

import (
    "go.laravel.com/config"
    "go.laravel.com/routing"
    "go.laravel.com/web"
)

func Web(route *routing.Router, cfg *config.Config) {
    route.Get("/greeting", func(r *web.Request) *web.Response {
        return web.Text("Hello World")
    })
}`,
        },
        {
          type: 'code',
          lang: 'go',
          title: 'Rotas para handlers',
          code: `import (
    "go.laravel.com/config"
    "go.laravel.com/routing"

    "app/handlers/users"
)

func Web(route *routing.Router, cfg *config.Config) {
    route.Get("/users", users.Index)
    route.Get("/users/{user}", users.Show)
    route.Post("/users", users.Store)
}`,
        },
        {
          type: 'code',
          lang: 'go',
          title: 'Outros métodos',
          code: `route.Put(uri, handler)
route.Patch(uri, handler)
route.Delete(uri, handler)
route.Options(uri, handler)

route.Match([]string{http.MethodGet, http.MethodPost}, "/search", search.Show)
route.Any("/webhooks/stripe", webhooks.Stripe)`,
        },
        {
          type: 'spring',
          text: 'Em Spring, o mapeamento vive no método (`@GetMapping`). Aqui as rotas são registadas num ficheiro central de rotas e o handler é uma função simples. O resultado é parecido com um `RouterFunction` do WebFlux funcional, e não com `@RestController`.',
        },
      ],
      exercise: {
        prompt: 'Regista três rotas: `GET /users` → `users.Index`, `GET /users/{user}` → `users.Show` e `POST /users` → `users.Store`.',
        starter: `func Web(route *routing.Router, cfg *config.Config) {
    // TODO
}`,
        checks: [
          { pattern: 'route\\.Get\\(\\s*"/users"\\s*,\\s*users\\.Index\\s*\\)', hint: 'Falta `route.Get("/users", users.Index)`.' },
          { pattern: 'route\\.Get\\(\\s*"/users/\\{user\\}"\\s*,\\s*users\\.Show\\s*\\)', hint: 'Falta `route.Get("/users/{user}", users.Show)`.' },
          { pattern: 'route\\.Post\\(\\s*"/users"\\s*,\\s*users\\.Store\\s*\\)', hint: 'Falta `route.Post("/users", users.Store)`.' },
        ],
        solution: `func Web(route *routing.Router, cfg *config.Config) {
    route.Get("/users", users.Index)
    route.Get("/users/{user}", users.Show)
    route.Post("/users", users.Store)
}`,
      },
      quiz: [
        {
          q: 'Qual é a assinatura de um handler?',
          options: [
            'func(r *web.Request) *web.Response',
            'func(w http.ResponseWriter, r *http.Request)',
            'func(ctx context.Context) error',
            'func() string',
          ],
          answer: 0,
          why: 'Os handlers recebem `*web.Request` e devolvem `*web.Response`, como nos exemplos da documentação.',
        },
        {
          q: 'Que método regista uma rota para qualquer verbo HTTP?',
          options: ['route.All', 'route.Any', 'route.Match', 'route.Fallback'],
          answer: 1,
          why: '`route.Any` aceita qualquer verbo. `Match` recebe uma lista explícita e `Fallback` é para rotas não encontradas.',
        },
      ],
    },
    {
      slug: 'parametros-grupos',
      title: 'Parâmetros, grupos e middleware',
      summary: 'Constraints, prefixos, middleware e rotas nomeadas.',
      source: { label: 'Routing', url: `${DOCS}/routing` },
      blocks: [
        {
          type: 'code',
          lang: 'go',
          title: 'Parâmetros e constraints',
          code: `route.Get("/posts/{post}/comments/{comment}", comments.Show)

func Show(r *web.Request) *web.Response {
    post, err := r.PathInt("post")
    if err != nil {
        return web.Fail(err)
    }

    return web.Text(fmt.Sprintf("Comment %s on post %d", r.PathValue("comment"), post))
}

route.Get("/users/{user}", users.Show).Where("user", routing.Number)
route.Get("/files/{path...}", files.Show)             // wildcard
route.Get("/archive/{year?}/{month?}", archive.Show)  // opcionais`,
        },
        {
          type: 'code',
          lang: 'go',
          title: 'Grupos, middleware e nomes',
          code: `import "go.laravel.com/auth"

admin := route.Prefix("/admin").Middleware(auth.Authenticate{})

admin.Get("/", dashboard.Show)
admin.Get("/billing", billing.Show).Middleware(auth.RequireVerifiedEmail{})
admin.Get("/status", status.Show).Without(auth.Authenticate{})

route.Get("/users/{user}", users.Show).Name("users.show")
return web.RedirectRoute("users.show", "user", 7)`,
        },
        {
          type: 'spring',
          text: '`Prefix` + `Middleware` equivale, em espírito, a um `@RequestMapping("/admin")` mais uma regra de `SecurityFilterChain` para esse prefixo. `Without` não tem equivalente directo: é uma excepção local à regra do grupo.',
        },
      ],
      exercise: {
        prompt:
          'Cria o grupo `admin` com prefixo `/admin` e `auth.Authenticate{}`. Regista `GET /` → `dashboard.Show` e `GET /billing` → `billing.Show`, esta última com `auth.RequireVerifiedEmail{}` adicional.',
        starter: `import "go.laravel.com/auth"

// TODO: admin := ...`,
        checks: [
          { pattern: 'route\\.Prefix\\(\\s*"/admin"\\s*\\)\\s*\\.Middleware\\(\\s*auth\\.Authenticate\\{\\}\\s*\\)', hint: 'Começa com `route.Prefix("/admin").Middleware(auth.Authenticate{})`.' },
          { pattern: 'admin\\.Get\\(\\s*"/"\\s*,\\s*dashboard\\.Show\\s*\\)', hint: 'Falta `admin.Get("/", dashboard.Show)`.' },
          { pattern: 'admin\\.Get\\(\\s*"/billing"\\s*,\\s*billing\\.Show\\s*\\)', hint: 'Falta `admin.Get("/billing", billing.Show)`.' },
          { pattern: '\\.Middleware\\(\\s*auth\\.RequireVerifiedEmail\\{\\}\\s*\\)\\s*$', flags: 'm', hint: 'A rota `/billing` precisa de `.Middleware(auth.RequireVerifiedEmail{})`.' },
        ],
        solution: `import "go.laravel.com/auth"

admin := route.Prefix("/admin").Middleware(auth.Authenticate{})

admin.Get("/", dashboard.Show)
admin.Get("/billing", billing.Show).Middleware(auth.RequireVerifiedEmail{})`,
      },
      quiz: [
        {
          q: 'Como restringes `{user}` a valores numéricos?',
          options: [
            '.Where("user", routing.Number)',
            '.Only("user", "int")',
            '{user:int} no URI',
            'r.PathInt já valida a rota',
          ],
          answer: 0,
          why: '`Where` aplica uma constraint à rota. `PathInt` só converte o valor dentro do handler.',
        },
        {
          q: 'Como retiras um middleware de grupo numa rota específica?',
          options: ['.Skip()', '.Without(auth.Authenticate{})', '.Disable("auth")', 'Não é possível'],
          answer: 1,
          why: '`.Without(...)` exclui o middleware herdado do grupo.',
        },
      ],
    },
    {
      slug: 'validacao',
      title: 'Validação',
      summary: 'Structs com Rules(), r.Validate e respostas de erro.',
      source: { label: 'Validation', url: `${DOCS}/validation` },
      blocks: [
        {
          type: 'p',
          text: 'A validação define-se numa struct com um método `Rules()`. O handler chama `r.Validate[T]()`, que devolve o formulário validado ou um erro que `web.Fail` sabe traduzir (redirect com erros para formulários web, 422 com JSON para clientes de API).',
        },
        {
          type: 'code',
          lang: 'go',
          title: 'Regras',
          code: `type StorePost struct {
    Title string \`json:"title"\`
    Body  string \`json:"body"\`
}

func (f *StorePost) Rules() validation.Rules {
    return validation.For(f,
        rule.Field(&f.Title, rule.Required, rule.Max(255), model.Unique[models.Post]()),
        rule.Field(&f.Body, rule.Required),
    )
}`,
        },
        {
          type: 'code',
          lang: 'go',
          title: 'Handler',
          code: `func Store(r *web.Request) *web.Response {
    form, err := r.Validate[StorePost]()
    if err != nil {
        return web.Fail(err)
    }

    post := models.Post{Title: form.Title, Body: form.Body}
    if err := model.Create(r, &post); err != nil {
        return web.Fail(err)
    }

    return web.RedirectRoute("posts.show", "post", post.ID)
}`,
        },
        {
          type: 'code',
          lang: 'json',
          title: 'Resposta 422 para JSON',
          code: `{
    "message": "The title field is required. (and 1 more error)",
    "errors": {
        "title": ["The title field is required."]
    }
}`,
        },
        {
          type: 'spring',
          text: 'Equivale ao Bean Validation (`@NotBlank`, `@Size(max = 255)`), mas as regras ficam num método `Rules()` e não em anotações/tags. Campos opcionais usam ponteiros (`*string`) e actualizações parciais usam `validation.Sometimes[T]`.',
        },
      ],
      exercise: {
        prompt: 'Implementa `Rules()` de `StorePost`: `Title` obrigatório com máximo 255 e `Body` obrigatório.',
        starter: `func (f *StorePost) Rules() validation.Rules {
    // TODO
}`,
        checks: [
          { pattern: 'func\\s*\\(\\s*f\\s+\\*StorePost\\s*\\)\\s*Rules\\(\\)\\s*validation\\.Rules', hint: 'Mantém a assinatura `Rules() validation.Rules`.' },
          { pattern: 'validation\\.For\\(\\s*f\\s*,', hint: 'Devolve `validation.For(f, ...)`.' },
          { pattern: 'rule\\.Field\\(\\s*&f\\.Title\\s*,\\s*rule\\.Required\\s*,\\s*rule\\.Max\\(\\s*255\\s*\\)', hint: '`Title`: `rule.Field(&f.Title, rule.Required, rule.Max(255))`.' },
          { pattern: 'rule\\.Field\\(\\s*&f\\.Body\\s*,\\s*rule\\.Required', hint: '`Body`: `rule.Field(&f.Body, rule.Required)`.' },
        ],
        solution: `func (f *StorePost) Rules() validation.Rules {
    return validation.For(f,
        rule.Field(&f.Title, rule.Required, rule.Max(255)),
        rule.Field(&f.Body, rule.Required),
    )
}`,
      },
      quiz: [
        {
          q: 'Como se representa um campo opcional na struct?',
          options: ['Com tag `optional:"true"`', 'Com um ponteiro, por exemplo *string', 'Com validation.Optional', 'Com interface{}'],
          answer: 1,
          why: 'A documentação usa `Excerpt *string` para campos opcionais.',
        },
        {
          q: 'O que devolve a API quando a validação falha num cliente JSON?',
          options: ['400 com texto simples', '500', '422 com `message` e `errors`', '200 com `ok: false`'],
          answer: 2,
          why: 'O formato documentado é um JSON com `message` e `errors` por campo.',
        },
      ],
    },
    {
      slug: 'modelos',
      title: 'Modelos e queries',
      summary: 'Structs de modelo, Query, Find, Create e eager loading.',
      source: { label: 'Models', url: `${DOCS}/models` },
      blocks: [
        {
          type: 'code',
          lang: 'go',
          title: 'models/post.go',
          code: `type Post struct {
    ID          int64      \`json:"id"\`
    UserID      int64      \`json:"user_id"\`
    Title       string     \`json:"title"\`
    Body        *string    \`json:"body"\`
    Votes       int64      \`json:"votes" db:",default"\`
    PublishedAt *time.Time \`json:"published_at"\`
    CreatedAt   time.Time  \`json:"created_at"\`
    UpdatedAt   time.Time  \`json:"updated_at"\`

    User *User \`json:"user,omitzero" model:"belongs_to"\`
}`,
        },
        {
          type: 'code',
          lang: 'go',
          title: 'Consultar, criar e actualizar',
          code: `posts, err := model.Query[models.Post]().
    WhereNotNull("published_at").
    Latest("published_at").
    Limit(10).
    Get(r)

post, err := model.Find[models.Post](r, r.PathValue("post"))

post := models.Post{Title: "My first post", UserID: user.ID}
err := model.Create(r, &post)

err := model.Update(r, &post, db.Values{"title": form.Title})
err := model.Increment(r, &post, "votes", 1)

post, err := model.Query[models.Post]().With("user", "comments.user").Find(r, r.PathValue("post"))`,
        },
        {
          type: 'spring',
          text: 'Parece Spring Data/JPA, mas não é: não há sessão nem persistence context. Cada operação recebe `r` (o pedido) e o modelo é uma struct simples. Relações usam a tag `model:"belongs_to"` e carregam-se explicitamente com `With(...)`, o que se aproxima de um `@EntityGraph`.',
        },
      ],
      exercise: {
        prompt: 'Escreve a query que devolve os 10 posts publicados mais recentes: `published_at` não nulo, ordenado por `published_at` descendente e limite 10.',
        starter: `posts, err := // TODO`,
        checks: [
          { pattern: 'model\\.Query\\[models\\.Post\\]\\(\\)', hint: 'Começa com `model.Query[models.Post]()`.' },
          { pattern: 'WhereNotNull\\(\\s*"published_at"\\s*\\)', hint: 'Filtra com `WhereNotNull("published_at")`.' },
          { pattern: 'Latest\\(\\s*"published_at"\\s*\\)', hint: 'Ordena com `Latest("published_at")`.' },
          { pattern: 'Limit\\(\\s*10\\s*\\)', hint: 'Limita com `Limit(10)`.' },
          { pattern: '\\.\\s*Get\\(\\s*r\\s*\\)', hint: 'Termina com `.Get(r)`.' },
        ],
        solution: `posts, err := model.Query[models.Post]().
    WhereNotNull("published_at").
    Latest("published_at").
    Limit(10).
    Get(r)`,
      },
      quiz: [
        {
          q: 'Que tag declara uma relação belongs_to?',
          options: ['`db:"belongs_to"`', '`model:"belongs_to"`', '`rel:"belongs_to"`', '`json:"belongs_to"`'],
          answer: 1,
          why: 'O exemplo do modelo `Post` usa `model:"belongs_to"` no campo `User`.',
        },
        {
          q: 'Qual é a base de dados por omissão?',
          options: ['SQLite', 'MySQL', 'PostgreSQL', 'MongoDB'],
          answer: 2,
          why: 'A documentação de instalação configura `DATABASE_URL=postgres://...` e indica PostgreSQL como omissão.',
        },
      ],
    },
    {
      slug: 'testes',
      title: 'Testes',
      summary: 'tests.New, asserções HTTP e de base de dados.',
      source: { label: 'Testing', url: `${DOCS}/testing` },
      blocks: [
        {
          type: 'p',
          text: 'Os testes usam `go test` e um cliente HTTP em memória (`laraveltest`). O helper `tests.New(t)` arranca a aplicação com configuração de teste (queue `sync`, sessão e cache em memória) e `RefreshDatabase`.',
        },
        {
          type: 'code',
          lang: 'go',
          title: 'tests/feature/welcome_test.go',
          code: `func TestTheWelcomePageRenders(t *testing.T) {
    client := tests.New(t)

    client.Get("/").AssertOK()
}`,
        },
        {
          type: 'code',
          lang: 'go',
          title: 'Formulários, base de dados e utilizadores',
          code: `func TestPublishingAPostSavesIt(t *testing.T) {
    client := tests.New(t)

    client.Post("/posts", url.Values{"title": {"Hello"}}).AssertRedirect("/posts")

    client.AssertDatabaseHas("posts", db.Values{"title": "Hello"})
}

user := client.Create(factories.User)
client.ActingAs(&user).Get("/dashboard").AssertOK()`,
        },
        { type: 'code', lang: 'bash', title: 'Correr', code: `go test ./...\ngo test ./tests/feature -run Invitations` },
        {
          type: 'spring',
          text: 'Aproxima-se de `@SpringBootTest` com `MockMvc`, com a base de dados refrescada por teste (`RefreshDatabase`). A diferença prática: sem container de DI para configurar, o cliente é criado numa linha.',
        },
      ],
      exercise: {
        prompt: 'Escreve `TestPublishingAPostSavesIt`: faz `POST /posts` com `title=Hello`, espera redirect para `/posts` e verifica que a tabela `posts` tem uma linha com `title` = `Hello`.',
        starter: `func TestPublishingAPostSavesIt(t *testing.T) {
    // TODO
}`,
        checks: [
          { pattern: 'client\\s*:=\\s*tests\\.New\\(\\s*t\\s*\\)', hint: 'Cria o cliente com `tests.New(t)`.' },
          { pattern: 'client\\.Post\\(\\s*"/posts"\\s*,\\s*url\\.Values\\{\\s*"title"\\s*:\\s*\\{\\s*"Hello"\\s*\\}\\s*\\}\\s*\\)', hint: 'Usa `client.Post("/posts", url.Values{"title": {"Hello"}})`.' },
          { pattern: '\\.AssertRedirect\\(\\s*"/posts"\\s*\\)', hint: 'Falta `.AssertRedirect("/posts")`.' },
          { pattern: 'client\\.AssertDatabaseHas\\(\\s*"posts"\\s*,\\s*db\\.Values\\{\\s*"title"\\s*:\\s*"Hello"\\s*\\}\\s*\\)', hint: 'Falta `client.AssertDatabaseHas("posts", db.Values{"title": "Hello"})`.' },
        ],
        solution: `func TestPublishingAPostSavesIt(t *testing.T) {
    client := tests.New(t)

    client.Post("/posts", url.Values{"title": {"Hello"}}).AssertRedirect("/posts")

    client.AssertDatabaseHas("posts", db.Values{"title": "Hello"})
}`,
      },
      quiz: [
        {
          q: 'Que comando corre todos os testes?',
          options: ['laravel test', 'go test ./...', 'npm test', 'go run tests'],
          answer: 1,
          why: 'São testes Go standard: `go test ./...`.',
        },
        {
          q: 'Que valor de QUEUE_CONNECTION usa o helper de testes?',
          options: ['redis', 'database', 'sync', 'discard'],
          answer: 2,
          why: 'O helper define `QUEUE_CONNECTION` como `sync`, por isso os jobs correm inline no teste.',
        },
      ],
    },
]

export const goTrack: Track = {
  id: 'go',
  name: 'Go → Laravel Go',
  tagline: 'Da linguagem Go ao Laravel Go e a uma API real.',
  accent: 'cyan',
  lessons: [...goLangLessons, ...goDsaLessons, ...base.map((l) => ({ ...l, part: 'Laravel Go · Fundamentos' })), ...goLaravelExtra, ...goApiLessons],
}
