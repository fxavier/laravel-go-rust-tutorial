import type { Lesson } from './types'

/*
 * Laravel Rust · Avançado: o que a API de encomendas vai precisar.
 * Tudo o que aparece no código está nas páginas de https://laravel.com/rust/docs (beta pública).
 */

const DOCS = 'https://laravel.com/rust/docs'
const PART = 'Laravel Rust · Avançado'

export const rustLaravelExtra: Lesson[] = [
  {
    slug: 'fw-migracoes',
    part: PART,
    title: 'Migrações e schema builder',
    summary: 'Migrações em Rust compiladas no binário, tipos de coluna, chaves estrangeiras e check constraints.',
    source: { label: 'Database: Migrations', url: `${DOCS}/migrations` },
    blocks: [
      {
        type: 'p',
        text: 'Cada migração é um ficheiro Rust em `database/migrations` com uma única função pública `migrate`. O nome começa com a data UTC, por isso correm pela ordem em que as crias. A macro `laravel::db::migrations!` em `src/app.rs` lê a pasta à compilação e embute as migrações no binário: um servidor de produção corre `migrate` sem ter o código-fonte.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'CLI',
        code: `laravel make:migration create_comments_table     # cria a tabela com id e timestamps
laravel make:migration add_slug_to_posts_table   # gera um alter("posts", ..)
laravel migrate                                  # corre só as que esta BD ainda não viu
laravel migrate:fresh                            # reconstrói a BD local do zero`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'database/migrations/2026_11_02_090000_create_comments_table.rs',
        code: `use laravel::db::Transaction;
use laravel::db::col;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("comments", |table| {
            table.id();                                              // i64 auto-incremento
            table.foreign_id("post_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").constrained();
            table.text("body");
            table.boolean("approved").default(false);
            table.integer("score").default(0);
            table.timestamps();

            table.index(["post_id", "created_at"]);
            table.check("comments_score_check", col("score").ge(0));
        })
        .await
}`,
      },
      {
        type: 'p',
        text: 'Cada tipo de coluna decodifica sempre para o mesmo tipo Rust, em qualquer base de dados: `id`, `foreign_id` e os inteiros para `i64` (ou um inteiro mais pequeno como `i32`), `boolean` para `bool`, `string`/`text` para `String`, `timestamps()` para `laravel::time::Timestamp`. Uma coluna `.nullable()` passa a `Option<T>` no modelo. As colunas são **NOT NULL** por omissão.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Alterar uma tabela existente (nova migração)',
        code: `use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("posts", |table| {
            table.string("slug").unique();
            table.integer("votes").default(0);
            table.drop_column("legacy_flags");
        })
        .await
}`,
      },
      {
        type: 'note',
        text: 'As migrações são só para a frente: não há função `down` nem comando de rollback. Para desfazer, escreves uma migração nova. Nunca edites nem renomeies uma migração que já correu num ambiente partilhado (editada não volta a correr; renomeada corre duas vezes). Em MySQL/MariaDB cada DDL faz commit implícito, por isso mantém uma tabela por ficheiro.',
      },
      {
        type: 'note',
        text: 'O Cargo não detecta ficheiros novos sozinho: o `build.rs` da aplicação tem `cargo::rerun-if-changed=database/migrations`. Se aceitares `&Connection` em vez de `&mut Transaction<\'_>`, a migração corre fora de transacção (necessário, por exemplo, para `CREATE INDEX CONCURRENTLY` em PostgreSQL).',
      },
    ],
    exercise: {
      prompt:
        'Escreve a migração da tabela `comments`: `id`, `post_id` como chave estrangeira com `constrained()` e `cascade_on_delete()`, `body` em `text`, `approved` booleano com default `false` e `timestamps()`.',
      starter: `use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("comments", |table| {
            table.id();
            // TODO
        })
        .await
}`,
      checks: [
        { pattern: String.raw`pub\s+async\s+fn\s+migrate\(\s*tx\s*:\s*&mut\s+Transaction<'_>\s*\)`, hint: 'Mantém a assinatura `pub async fn migrate(tx: &mut Transaction<\'_>)`.' },
        { pattern: String.raw`table\.foreign_id\(\s*"post_id"\s*\)\s*\.constrained\(\)\s*\.cascade_on_delete\(\)`, hint: 'Falta `table.foreign_id("post_id").constrained().cascade_on_delete();`.' },
        { pattern: String.raw`table\.text\(\s*"body"\s*\)`, hint: 'Falta `table.text("body");`.' },
        { pattern: String.raw`table\.boolean\(\s*"approved"\s*\)\s*\.default\(\s*false\s*\)`, hint: 'Falta `table.boolean("approved").default(false);`.' },
        { pattern: String.raw`table\.timestamps\(\)`, hint: 'Falta `table.timestamps();`.' },
      ],
      solution: `use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("comments", |table| {
            table.id();
            table.foreign_id("post_id").constrained().cascade_on_delete();
            table.text("body");
            table.boolean("approved").default(false);
            table.timestamps();
        })
        .await
}`,
    },
    quiz: [
      {
        q: 'Como desfazes uma coluna adicionada por uma migração que já correu em produção?',
        options: ['laravel migrate:rollback', 'Implementas a função down', 'Escreves uma migração nova com drop_column', 'Editas a migração original'],
        answer: 2,
        why: 'As migrações são forward-only: não há `down` nem rollback, e uma migração editada não volta a correr.',
      },
      {
        q: 'Que tipo Rust corresponde a `table.text("notes").nullable()`?',
        options: ['String', 'Option<String>', '&str', 'Text'],
        answer: 1,
        why: 'Texto decodifica para `String`; uma coluna nullable embrulha-se em `Option<T>`.',
      },
      {
        q: 'Porque é que a documentação recomenda uma tabela por migração em MySQL?',
        options: ['Por desempenho', 'Porque cada DDL faz commit implícito e uma falha deixa a migração a meio', 'Porque o MySQL não suporta foreign keys', 'Não recomenda'],
        answer: 1,
        why: 'Em PostgreSQL e SQLite a migração faz rollback limpo; em MySQL/MariaDB o DDL faz commit implícito.',
      },
    ],
  },
  {
    slug: 'fw-relacoes',
    part: PART,
    title: 'Relações e eager loading',
    summary: '#[belongs_to], #[has_many], with, load e porque é que N+1 é impossível por desenho.',
    source: { label: 'Database: Model Relationships', url: `${DOCS}/model-relationships` },
    blocks: [
      {
        type: 'p',
        text: 'Uma relação é um campo do modelo anotado com `#[belongs_to]`, `#[has_many]` ou `#[has_one]`, com o tipo envolvente correspondente (`BelongsTo<User>`, `HasMany<Comment>`). Não é uma coluna. A chave estrangeira segue a convenção: `#[belongs_to] user` lê `user_id`, e `#[has_many]` em `Post` espera `post_id` na tabela filha.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/models/post.rs e src/models/comment.rs',
        code: `use laravel::model::{BelongsTo, HasMany, model};
use laravel::time::Timestamp;

use crate::models::{Comment, User};

#[model]
pub struct Post {
    pub id: i64,
    pub user_id: i64,
    pub title: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub comments: HasMany<Comment>,
}

#[model]
pub struct Comment {
    pub id: i64,
    pub post_id: i64,
    pub user_id: i64,
    pub body: String,
    pub approved: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub post: BelongsTo<Post>,
    #[belongs_to]
    pub user: BelongsTo<User>,
}`,
      },
      {
        type: 'p',
        text: 'As relações **nunca** são carregadas preguiçosamente. Pedes o que precisas com `with` (uma query por relação, não uma por linha), por isso o problema N+1 não acontece por acidente. Para um modelo que já tens (por exemplo, vindo de route model binding), usas `load`.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Eager loading',
        code: `use laravel::prelude::*;

let posts = Post::query()
    .with((Post::user, Post::comments))       // tuplo: várias relações
    .get()
    .await?;

let post = Post::query()
    .with(Post::user)
    .with(Post::comments.with(Comment::user))  // aninhado
    .find_or_fail(id)
    .await?;

// filtrar/ordenar o que é carregado
let users = User::query()
    .with(User::posts.query(|posts| posts.order_by(Post::created_at.desc()).limit(3)))
    .with_count(User::posts)                   // contar sem carregar
    .get()
    .await?;

// num modelo que já existe
pub async fn show(mut post: Post) -> laravel::Result<Json<Post>> {
    post.load(Post::comments).await?;
    Ok(Json(post))
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Consultar e criar através da relação',
        code: `use laravel::model::create;

// db::Builder<Post> já restrito aos posts do utilizador
let drafts = user.posts().filter(Post::published_at.is_null()).get().await?;

// preenche post_id automaticamente
create!(post.comments() { body: "First!", user: &user }).await?;`,
      },
      {
        type: 'note',
        text: 'Ler uma relação não carregada faz **panic** com a mensagem `Post::comments isn\'t loaded; add .with(Post::comments) to the query`. Quando não tens a certeza, usa `is_loaded()` ou `try_loaded()`. Se a chave estrangeira for nullable, declara `BelongsTo<Option<User>>`, senão o eager loading devolve erro quando o pai não existe.',
      },
      {
        type: 'p',
        text: 'Na serialização para JSON, relações não carregadas são omitidas e as carregadas aparecem como objecto ou lista. Isso permite devolver o mesmo modelo com mais ou menos detalhe conforme o endpoint.',
      },
    ],
    exercise: {
      prompt:
        'Carrega o post `id` com o autor (`Post::user`) e os comentários, cada um com o seu autor (`Comment::user`). Usa duas chamadas a `with` e termina com `find_or_fail(id)`.',
      starter: `let post = Post::query()
    // TODO
    .await?;`,
      checks: [
        { pattern: String.raw`Post::query\(\)`, hint: 'Começa com `Post::query()`.' },
        { pattern: String.raw`\.with\(\s*Post::user\s*\)`, hint: 'Falta `.with(Post::user)`.' },
        { pattern: String.raw`\.with\(\s*Post::comments\.with\(\s*Comment::user\s*\)\s*\)`, hint: 'Falta `.with(Post::comments.with(Comment::user))`.' },
        { pattern: String.raw`\.find_or_fail\(\s*id\s*\)\s*\.await\s*\?`, hint: 'Termina com `.find_or_fail(id).await?`.' },
      ],
      solution: `let post = Post::query()
    .with(Post::user)
    .with(Post::comments.with(Comment::user))
    .find_or_fail(id)
    .await?;`,
    },
    quiz: [
      {
        q: 'O que acontece se leres `post.comments` sem o ter carregado?',
        options: ['Faz uma query automática', 'Devolve uma lista vazia', 'Panic com a indicação do with em falta', 'Erro de compilação'],
        answer: 2,
        why: 'Não há lazy loading: o acesso faz panic e a mensagem indica o `.with(...)` a acrescentar.',
      },
      {
        q: 'Como obténs o número de comentários de cada post sem os carregar?',
        options: ['.with(Post::comments) e .len()', '.with_count(Post::comments)', 'Um db::raw! com COUNT', '.count() em cada post'],
        answer: 1,
        why: '`with_count` calcula a agregação na mesma ida à base de dados; lês com `post.comments.count()`.',
      },
    ],
  },
  {
    slug: 'fw-http-api',
    part: PART,
    title: 'Pedidos, respostas JSON, erros e paginação',
    summary: 'Query<T>, Created, NoContent, abort!, erros com Status e Paginator em rotas de API.',
    source: { label: 'Responses', url: `${DOCS}/responses` },
    blocks: [
      {
        type: 'p',
        text: 'As rotas de `src/routes/api.rs` são stateless, correm no grupo de middleware `api` e ficam com o prefixo `/api`. Nesse grupo, todos os erros saem como JSON (`{ "message": ... }`) e uma validação falhada dá **422** com o objecto `errors`. Não precisas de escrever esse código.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Query string tipada',
        code: `use laravel::prelude::*;

#[laravel::query]
pub struct PostFilters {
    #[default]
    q: String,
    author_id: Option<i64>,
}

// GET /api/posts?q=rust&author_id=3
pub async fn search(Query(filters): Query<PostFilters>) -> String {
    format!("{} / {:?}", filters.q, filters.author_id)
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Listar com paginação, criar (201) e apagar (204)',
        code: `use laravel::http::{Created, NoContent};
use laravel::model::create;
use laravel::pagination::Paginator;
use laravel::prelude::*;

use crate::models::{Post, User};

pub async fn index() -> laravel::Result<Json<Paginator<Post>>> {
    let posts = Post::query()
        .order_by(Post::created_at.desc())
        .paginate(15)              // lê ?page= do pedido
        .await?
        .with_query_string();      // mantém os outros filtros nos links
    Ok(Json(posts))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewPost>,   // sempre o último argumento
) -> laravel::Result<Created<Post>> {
    let post = create!(Post { user: &user, ..input }).await?;
    Ok(Created(post))
}

pub async fn destroy(post: Post) -> laravel::Result<NoContent> {
    post.delete().await?;
    Ok(NoContent)
}`,
      },
      {
        type: 'code',
        lang: 'json',
        title: 'Paginator serializado (excerto) e erro de validação',
        code: `{
  "current_page": 2,
  "data": [{ "id": 16, "title": "..." }],
  "last_page": 3,
  "next_page_url": "https://example.com/api/posts?page=3",
  "per_page": 15,
  "total": 45
}

{
  "message": "The title field is required. (and 1 more error)",
  "errors": {
    "title": ["The title field is required."],
    "author.name": ["The author.name field is required."]
  }
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Parar com um status HTTP',
        code: `use laravel::errors::Status;

laravel::abort!(409, "The name \`{}\` is taken.", user.name);
let user = User::find(id).await?.or_abort(404)?;
laravel::abort_if(post.user_id != user.id, 403)?;

#[derive(Debug, thiserror::Error, Status)]
#[error("This time slot is already booked")]
#[status(409)]
pub struct BookingConflict;`,
      },
      {
        type: 'note',
        text: '`Valid<T>` e `Request` lêem ambos o corpo, por isso um handler não pode receber os dois; usa `ValidRequest<T>`. `Valid<T>` só lê campos com nome: para um corpo JSON cujo topo é uma lista, usa `request.json()`. Com `APP_DEBUG=false`, erros 5xx saem como "Server Error" para não expor detalhes internos.',
      },
    ],
    exercise: {
      prompt:
        'Muda `store` para responder **201** com `Created<Post>` e completa `destroy`: recebe `post: Post`, apaga-o e devolve `laravel::Result<NoContent>`.',
      starter: `use laravel::http::{Created, NoContent};
use laravel::model::create;
use laravel::prelude::*;

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewPost>,
) -> laravel::Result<Json<Post>> {
    let post = create!(Post { user: &user, ..input }).await?;
    Ok(Json(post))
}

// TODO: destroy`,
      checks: [
        { pattern: String.raw`->\s*laravel::Result<\s*Created<\s*Post\s*>\s*>`, hint: '`store` devolve `laravel::Result<Created<Post>>`.' },
        { pattern: String.raw`Ok\(\s*Created\(\s*post\s*\)\s*\)`, hint: 'Responde com `Ok(Created(post))`.' },
        { pattern: String.raw`pub\s+async\s+fn\s+destroy\(\s*post\s*:\s*Post\s*\)\s*->\s*laravel::Result<\s*NoContent\s*>`, hint: 'Assinatura: `pub async fn destroy(post: Post) -> laravel::Result<NoContent>`.' },
        { pattern: String.raw`post\.delete\(\)\s*\.await\s*\?`, hint: 'Apaga com `post.delete().await?`.' },
        { pattern: String.raw`Ok\(\s*NoContent\s*\)`, hint: 'Termina com `Ok(NoContent)`.' },
      ],
      solution: `use laravel::http::{Created, NoContent};
use laravel::model::create;
use laravel::prelude::*;

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewPost>,
) -> laravel::Result<Created<Post>> {
    let post = create!(Post { user: &user, ..input }).await?;
    Ok(Created(post))
}

pub async fn destroy(post: Post) -> laravel::Result<NoContent> {
    post.delete().await?;
    Ok(NoContent)
}`,
    },
    quiz: [
      {
        q: 'Em que posição tem de estar `Valid<T>` nos argumentos do handler?',
        options: ['Primeira', 'Qualquer', 'Última, porque lê o corpo', 'Logo a seguir a Request'],
        answer: 2,
        why: 'A documentação exige que `Valid<T>` seja o último argumento, porque consome o corpo do pedido.',
      },
      {
        q: 'Que formato tem um erro numa rota do grupo api?',
        options: ['Página HTML', 'Redirect com sessão', 'JSON com "message" (e "errors" na validação)', 'Texto simples'],
        answer: 2,
        why: 'Pedidos que esperam JSON e todas as rotas do grupo api recebem erros em JSON.',
      },
      {
        q: 'Quando preferes `simple_paginate` a `paginate`?',
        options: ['Nunca', 'Quando só precisas de anterior/seguinte e queres evitar a query de contagem', 'Para cursores', 'Para JSON'],
        answer: 1,
        why: '`paginate` corre uma segunda query para o total; `simple_paginate` não.',
      },
    ],
  },
  {
    slug: 'fw-auth',
    part: PART,
    title: 'Autenticação por token e políticas',
    summary: 'RequestGuard para APIs stateless, Authenticate::via, middleware com parâmetros e #[policy].',
    source: { label: 'Authorization', url: `${DOCS}/authorization` },
    blocks: [
      {
        type: 'p',
        text: 'A autenticação usa um **guard** (quem é o utilizador neste pedido) e um **provider** (carrega-o da tabela `users`). O guard de sessão serve as rotas web. As rotas de API não têm sessão, por isso implementas `RequestGuard` e proteges as rotas com `Authenticate::via::<T>()`. Guarda só o hash do token, nunca o token em claro.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/http/guards.rs (página Authentication)',
        code: `use laravel::auth::RequestGuard;
use laravel::container::singleton;
use laravel::prelude::*;
use sha2::{Digest, Sha256};

use crate::models::User;

#[singleton]
pub struct ApiTokens;

impl RequestGuard for ApiTokens {
    type User = User;

    async fn user(&self, request: &Request) -> laravel::Result<Option<User>> {
        let Some(token) = request.bearer_token() else {
            return Ok(None);
        };
        let hash = hex::encode(Sha256::digest(token));
        User::first_where(User::api_token.eq(hash)).await
    }
}

// src/routes/api.rs
route.middleware(Authenticate::via::<ApiTokens>()).group(|route| {
    route.get("/me", users::me);   // None => 401 em JSON
});`,
      },
      {
        type: 'note',
        text: 'A documentação mostra como **verificar** um bearer token (`RequestGuard`, `bearer_token()`, hash SHA-256 com os crates `sha2` e `hex`), mas não inclui um sistema para **emitir** tokens (nada equivalente ao Sanctum). Gerar o token, guardar o hash e revogá-lo fica a cargo da aplicação. Nos testes, `acting_as` funciona em rotas protegidas por um request guard sem o executar.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Middleware com parâmetro (página Middleware)',
        code: `use laravel::auth::Auth;
use laravel::http::{Next, Request, Response, middleware};

#[middleware]
pub async fn ensure_role(
    auth: Auth<User>,
    request: Request,
    next: Next,
    role: Role,                     // parâmetro da rota; tem de ser Clone
) -> laravel::Result<Response> {
    let user = auth.user().await?;
    laravel::abort_unless(user.is_some_and(|user| user.role == role), 403)?;
    Ok(next.run(request).await)
}

route.delete("/posts/{post}", posts::destroy).middleware(ensure_role(Role::Admin));`,
      },
      {
        type: 'p',
        text: 'Para regras que dependem do registo (o autor pode editar o seu post), usa políticas. Uma política é um `impl` com `#[policy]`; passas o próprio método ao verificar, por isso um nome errado ou um tipo trocado não compila. Um método que devolve `false` dá **403** com "This action is unauthorized.".',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/policies/post.rs e uso no handler',
        code: `use laravel::auth::{Access, policy};

use crate::models::{Post, User};

pub struct PostPolicy;

#[policy]
impl PostPolicy {
    fn before(user: &User) -> Option<bool> {
        user.is_admin.then_some(true)       // None => decide o método
    }

    pub fn update(user: &User, post: &Post) -> Access {
        if user.id == post.user_id {
            Access::allow()
        } else {
            Access::deny("You do not own this post.")
        }
    }
}

pub async fn edit(user: Authenticated<User>, post: Post) -> laravel::Result<Json<Post>> {
    user.authorize(PostPolicy::update, &post).await?;   // Err => 403
    let can_delete = user.can(PostPolicy::delete, &post).await?; // bool
    Ok(Json(post))
}

// ou no próprio input
#[laravel::input]
#[validate(authorize(PostPolicy::update, route("post")))]
pub struct UpdatePost { /* ... */ }`,
      },
      {
        type: 'note',
        text: 'Um método de política que recebe `&User` nega automaticamente visitantes; aceita `Option<&User>` para os avaliar. `Access::deny_as_not_found()` responde 404 em vez de 403 quando não queres revelar que o registo existe. Esconder um botão no frontend não protege o endpoint: o handler tem sempre de chamar `authorize`.',
      },
    ],
    exercise: {
      prompt:
        'Escreve `PostPolicy` com `#[policy]`: um `before` que dá tudo a administradores (`user.is_admin.then_some(true)`) e um `update(user: &User, post: &Post) -> Access` que só permite o autor e, caso contrário, nega com uma mensagem.',
      starter: `use laravel::auth::{Access, policy};

use crate::models::{Post, User};

pub struct PostPolicy;

// TODO`,
      checks: [
        { pattern: String.raw`#\[policy\]\s*impl\s+PostPolicy`, hint: 'Anota o bloco com `#[policy] impl PostPolicy`.' },
        { pattern: String.raw`fn\s+before\(\s*user\s*:\s*&User\s*\)\s*->\s*Option<bool>`, hint: 'Declara `fn before(user: &User) -> Option<bool>`.' },
        { pattern: String.raw`user\.is_admin\.then_some\(\s*true\s*\)`, hint: 'Em `before`, devolve `user.is_admin.then_some(true)`.' },
        { pattern: String.raw`pub\s+fn\s+update\(\s*user\s*:\s*&User\s*,\s*post\s*:\s*&Post\s*\)\s*->\s*Access`, hint: 'Declara `pub fn update(user: &User, post: &Post) -> Access`.' },
        { pattern: String.raw`Access::allow\(\).*Access::deny\(\s*"`, hint: 'Usa `Access::allow()` e `Access::deny("...")`.' },
      ],
      solution: `use laravel::auth::{Access, policy};

use crate::models::{Post, User};

pub struct PostPolicy;

#[policy]
impl PostPolicy {
    fn before(user: &User) -> Option<bool> {
        user.is_admin.then_some(true)
    }

    pub fn update(user: &User, post: &Post) -> Access {
        if user.id == post.user_id {
            Access::allow()
        } else {
            Access::deny("You do not own this post.")
        }
    }
}`,
    },
    quiz: [
      {
        q: 'Qual a diferença entre `authorize` e `can`?',
        options: ['Nenhuma', 'authorize devolve erro (403) quando nega; can devolve bool', 'can é assíncrono e authorize não', 'authorize só funciona em web'],
        answer: 1,
        why: 'Com `?`, `authorize` aborta o handler; `can` deixa-te decidir.',
      },
      {
        q: 'O que significa `before` devolver `None`?',
        options: ['Nega', 'Permite', 'Passa a decisão ao método pedido', 'Erro 500'],
        answer: 2,
        why: '`Some(true)` permite, `Some(false)` nega e `None` cai no método da habilidade.',
      },
      {
        q: 'Como autentica a documentação pedidos stateless de uma API?',
        options: ['Com o guard de sessão', 'Com um RequestGuard e Authenticate::via', 'Com Sanctum', 'Com cookies encriptados'],
        answer: 1,
        why: 'O exemplo `ApiTokens` implementa `RequestGuard` e é aplicado com `Authenticate::via::<ApiTokens>()`.',
      },
    ],
  },
  {
    slug: 'fw-transacoes',
    part: PART,
    title: 'Transacções na base de dados',
    summary: 'db::transaction, savepoints, lock_for_update, after_commit e retries em deadlock.',
    source: { label: 'Database: Getting Started (Transactions)', url: `${DOCS}/database` },
    blocks: [
      {
        type: 'p',
        text: '`db::transaction` corre um closure async numa transacção da ligação por omissão: faz commit se o closure devolver `Ok` e rollback se devolver `Err`. Dentro do closure, **todas** as queries nessa ligação entram na transacção, mesmo as que não usam `tx`: `create!`, queries de modelos e funções auxiliares que chames. O valor devolvido pelo closure sai de `db::transaction` depois do commit.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Duas escritas, tudo ou nada',
        code: `use laravel::db;
use laravel::model::create;

let post = db::transaction(async |_| {
    let post = create!(Post { title: "Hello", user: &user }).await?;
    create!(post.comments() { body: "First!", user: &user }).await?;
    Ok(post)        // Err em qualquer ? => rollback das duas
})
.await?;`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Bloquear a linha para evitar corridas',
        code: `use laravel::db::{self, col};
use laravel::numeric::Decimal;

let (id, amount) = (1_i64, Decimal::from(25));

db::transaction(async |_| {
    let balance: Decimal = db::table("accounts")
        .filter(col("id").eq(id))
        .lock_for_update()           // SELECT ... FOR UPDATE
        .value("balance")
        .await?
        .or_abort(404)?;

    if balance >= amount {
        db::table("accounts").filter(col("id").eq(id)).decrement("balance", &amount).await?;
    }
    Ok(())
})
.await?;`,
      },
      {
        type: 'p',
        text: 'Eventos, jobs e notificações em fila despachados dentro de uma transacção esperam pelo commit e são descartados no rollback. Assim nunca envias um email sobre uma encomenda que não ficou gravada. Para trabalho em memória só depois do commit, existe `db::after_commit`.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'after_commit e retries em deadlock',
        code: `db::after_commit(async move || {
    tracing::info!(user_id, "Order placed");
    Ok(())
})
.await?;

// repete o closure (tem de ser Clone) em deadlock ou lock wait timeout
db::transaction_with_attempts(3, async |tx| {
    db::query!(tx, "UPDATE accounts SET balance = balance + 1 WHERE id = {id}")
        .update()
        .await?;
    Ok(())
})
.await?;`,
      },
      {
        type: 'note',
        text: 'Armadilhas documentadas: uma query num `task::spawn` dentro da transacção falha; um `db::transaction` aninhado cria um savepoint; o SQLite não tem locks de linha (usa `transaction_with_attempts`); o MySQL faz commit ao correr DDL. Os callbacks de `after_commit` vivem só em memória: para trabalho que tem de sobreviver a um crash, despacha um job em fila. `lock_for_update` aparece documentado no query builder (`db::table`), não em exemplos com queries de modelos.',
      },
    ],
    exercise: {
      prompt:
        'Envolve as duas escritas de `publish_with_comment` em `db::transaction(async |_| { ... })`, devolvendo `Ok(post)` de dentro do closure, para que ou ficam as duas ou nenhuma.',
      starter: `use laravel::db;
use laravel::model::create;

pub async fn publish_with_comment(user: &User) -> laravel::Result<Post> {
    let post = create!(Post { title: "Hello", user }).await?;
    create!(post.comments() { body: "First!", user }).await?;
    Ok(post)
}`,
      checks: [
        { pattern: String.raw`db::transaction\(\s*async\s*\|\s*_\s*\|\s*\{`, hint: 'Abre `db::transaction(async |_| { ... })`.' },
        { pattern: String.raw`db::transaction\(.*create!\(\s*Post\s*\{.*create!\(\s*post\.comments\(\)`, hint: 'As duas chamadas a `create!` têm de estar dentro do closure.' },
        { pattern: String.raw`Ok\(\s*post\s*\)\s*\}\s*\)\s*\.await`, hint: 'Devolve `Ok(post)` do closure e faz `.await` à transacção.' },
      ],
      solution: `use laravel::db;
use laravel::model::create;

pub async fn publish_with_comment(user: &User) -> laravel::Result<Post> {
    db::transaction(async |_| {
        let post = create!(Post { title: "Hello", user }).await?;
        create!(post.comments() { body: "First!", user }).await?;
        Ok(post)
    })
    .await
}`,
    },
    quiz: [
      {
        q: 'Uma query de modelo feita numa função auxiliar chamada dentro do closure participa na transacção?',
        options: ['Não, só as que usam tx', 'Sim, todas as queries nessa ligação participam', 'Só se usar db::query!', 'Só em PostgreSQL'],
        answer: 1,
        why: 'A documentação diz que todas as queries na ligação da transacção entram nela, mesmo sem passar por `tx`.',
      },
      {
        q: 'O que acontece a um job despachado dentro de uma transacção que faz rollback?',
        options: ['Corre na mesma', 'É descartado', 'Fica na failed_jobs', 'Corre duas vezes'],
        answer: 1,
        why: 'Jobs e eventos despachados dentro da transacção esperam pelo commit e são descartados no rollback.',
      },
    ],
  },
  {
    slug: 'fw-filas-eventos',
    part: PART,
    title: 'Filas, eventos e notificações',
    summary: 'Jobs com #[job], eventos e listeners (também em fila), eventos de modelo e notificações.',
    source: { label: 'Queues', url: `${DOCS}/queues` },
    blocks: [
      {
        type: 'p',
        text: 'Um job é uma struct que deriva `Queueable` com um `impl` marcado `#[job]` e um método `handle`. Não há registo: o framework descobre-o. Por omissão a fila usa o driver `database` (tabela `jobs`, criada pela migração `laravel::queue::tables!()`), e nos testes tudo corre em `sync`. Um job pode guardar modelos: só a chave é serializada e o worker recarrega o registo antes de `handle`.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/jobs/index_post.rs',
        code: `use laravel::queue::{Queueable, job};

use crate::models::Post;

#[derive(Queueable)]
pub struct IndexPost {
    pub post: Post,          // serializa só a chave
}

#[job(name = "posts.index")]  // nome estável se moveres a struct
impl IndexPost {
    async fn handle(self) -> laravel::Result<()> {
        tracing::info!(post_id = self.post.id, "Indexing post");
        Ok(())
    }
}

// despachar
IndexPost { post }.dispatch().on_queue("search").delay(10.minutes()).await?;`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Evento e listener em fila',
        code: `use laravel::event::{Event, listener};
use laravel::queue::Queueable;

#[derive(Event, Queueable)]
pub struct CommentPosted {
    pub comment_id: i64,
    pub email: String,
}

#[listener(queued)]
pub async fn notify_author(event: Event<CommentPosted>) -> laravel::Result<()> {
    tracing::info!(comment_id = event.comment_id, "Notify {}", event.email);
    Ok(())
}

CommentPosted { comment_id: comment.id, email: author.email.clone() }
    .dispatch()
    .await?;`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Notificação por email em fila',
        code: `use laravel::mail::{Address, Mailable};
use laravel::notification::{self, ReceivesMail};

#[derive(Mailable)]
#[mail(subject = "New comment on post #{post_id}")]
pub struct NewCommentEmail {           // resources/views/mail/new-comment-email.html
    pub name: String,
    pub post_id: i64,
}

pub struct NewComment {
    pub post_id: i64,
}

#[notification]
impl NewComment {
    fn mail(&self, user: &User) -> impl Mailable {
        NewCommentEmail { name: user.name.clone(), post_id: self.post_id }
    }
}

impl ReceivesMail for User {
    fn mail_address(&self) -> Option<Address> {
        Some(Address::new(&self.email).with_name(&self.name))
    }
}

notification::to(&author).queue(NewComment { post_id: post.id }).await?;`,
      },
      {
        type: 'note',
        text: 'Os modelos também disparam `Created<M>`, `Updated<M>` e `Deleted<M>` (em `laravel::model`), e `event.changes.has(Post::title)` diz que colunas mudaram. Mas escritas em massa (`update!` sobre uma query, `insert`, `upsert`) **não** disparam hooks nem eventos. Dentro de uma transacção, listeners e jobs esperam pelo commit, excepto listeners `#[listener(at_dispatch)]`.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Workers',
        code: `laravel dev                               # app + queue worker em desenvolvimento
laravel queue:work --queue=high,default   # processa "high" primeiro
QUEUE_CONNECTION=redis                    # requer a feature redis`,
      },
      {
        type: 'note',
        text: 'Um worker corre o código com que foi compilado: reinicia os workers a cada deploy. Ao acrescentar campos a um job já em produção, usa `#[serde(default)]`, porque os jobs que estão na fila foram serializados com a forma antiga.',
      },
    ],
    exercise: {
      prompt:
        'Define o evento `CommentPosted` (`comment_id: i64`, `email: String`) que pode ir para a fila e um listener em fila `notify_author` que recebe `Event<CommentPosted>` e devolve `laravel::Result<()>`.',
      starter: `use laravel::event::{Event, listener};
use laravel::queue::Queueable;

pub struct CommentPosted {
    pub comment_id: i64,
    pub email: String,
}

// TODO: listener`,
      checks: [
        { pattern: String.raw`#\[derive\(\s*Event\s*,\s*Queueable\s*\)\]\s*pub\s+struct\s+CommentPosted`, hint: 'O evento precisa de `#[derive(Event, Queueable)]`.' },
        { pattern: String.raw`#\[listener\(\s*queued\s*\)\]`, hint: 'Marca o listener com `#[listener(queued)]`.' },
        { pattern: String.raw`pub\s+async\s+fn\s+notify_author\(\s*event\s*:\s*Event<\s*CommentPosted\s*>\s*\)\s*->\s*laravel::Result<\(\)>`, hint: 'Assinatura: `pub async fn notify_author(event: Event<CommentPosted>) -> laravel::Result<()>`.' },
        { pattern: String.raw`Ok\(\(\)\)`, hint: 'Termina com `Ok(())`.' },
      ],
      solution: `use laravel::event::{Event, listener};
use laravel::queue::Queueable;

#[derive(Event, Queueable)]
pub struct CommentPosted {
    pub comment_id: i64,
    pub email: String,
}

#[listener(queued)]
pub async fn notify_author(event: Event<CommentPosted>) -> laravel::Result<()> {
    tracing::info!(comment_id = event.comment_id, "Notify {}", event.email);
    Ok(())
}`,
    },
    quiz: [
      {
        q: 'Porque é que o evento de um listener `#[listener(queued)]` tem de derivar `Queueable`?',
        options: ['Para ter Clone', 'Porque a fila serializa o evento até um worker o processar', 'Para ser descoberto', 'Não precisa'],
        answer: 1,
        why: 'O evento é guardado na fila como payload de um job, por isso tem de ser serializável.',
      },
      {
        q: 'Um `update!` sobre uma query (escrita em massa) dispara `Updated<M>`?',
        options: ['Sim, uma vez por linha', 'Sim, uma vez no total', 'Não, escritas em massa não disparam hooks nem eventos', 'Só com #[listener(queued)]'],
        answer: 2,
        why: 'Hooks e eventos só correm em escritas sobre instâncias de modelos.',
      },
      {
        q: 'Que ligação de fila usam os testes por omissão?',
        options: ['database', 'redis', 'sync', 'discard'],
        answer: 2,
        why: 'Em testes os jobs vão para `sync` e correm durante o teste, a não ser que uses `queue::fake()`.',
      },
    ],
  },
  {
    slug: 'fw-producao',
    part: PART,
    title: 'Configuração, contentor, logs e deploy',
    summary: 'Secções de configuração tipadas, #[singleton] e Inject, tracing, Throttle e o binário em produção.',
    source: { label: 'Configuration', url: `${DOCS}/configuration` },
    blocks: [
      {
        type: 'p',
        text: 'A configuração vem de variáveis de ambiente (`.env` em desenvolvimento) e cada definição é um campo tipado. As tuas definições vivem numa struct que deriva `Section`, com `#[env(..)]` em cada campo. Uma variável `required` em falta impede a aplicação de arrancar e a lista de problemas aparece logo no arranque, não no primeiro pedido.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/config/services.rs e uso',
        code: `use laravel::config::Section;
use laravel::time::ExactDuration;

#[derive(Clone, Section)]
pub struct Stripe {
    #[env("STRIPE_KEY", required)]
    pub key: String,
    #[env("STRIPE_TIMEOUT", seconds, default = 10)]
    pub timeout: ExactDuration,
}

pub async fn store(stripe: Section<Stripe>) -> laravel::Result<Redirect> { /* ... */ }

let key = &laravel::config().section::<Stripe>().key;   // fora de handlers
let env = &laravel::config().app.env;                    // env.is_local()`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Contentor: registar ao lado do código e injectar',
        code: `use laravel::container::singleton;

#[singleton]
async fn stripe(config: Section<StripeConfig>) -> laravel::Result<StripeClient> {
    Ok(StripeClient::new(&config.key))
}

pub async fn charge(stripe: Inject<StripeClient>) -> laravel::Result<Redirect> {
    stripe.charge(2_000).await?;
    Ok(Redirect::back())
}

let stripe = laravel::resolve::<StripeClient>().await?;  // em jobs, comandos, testes`,
      },
      {
        type: 'p',
        text: 'A documentação do contentor deixa uma regra útil: reserva-o para configuração, clientes externos, estado partilhado ou contratos que queres trocar em testes. Lógica de domínio sem estado (como "fazer uma encomenda") fica em funções `pub async fn` num módulo como `src/orders.rs`, não numa struct vazia registada como singleton.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Logs estruturados e rate limiting',
        code: `tracing::info!(order_id = order.id, total_cents = order.total_cents, "Order placed");

// src/app.rs: 60 pedidos/minuto por cliente em toda a API
use laravel::http::middleware::Throttle;

.with_middleware(|middleware, _| {
    middleware.api(|api| {
        api.append(Throttle::per_minute(60));
    });
})`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Produção',
        code: `cargo build --release && npm run build     # um binário, com as migrações lá dentro

# .env de produção (mínimo)
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:...
APP_URL=https://example.com
DATABASE_URL=postgres://app:secret@db/example
LOG_FORMAT=json

./example-app migrate --force   # num só servidor, antes de servir tráfego
./example-app                   # servidor (SERVER_HOST=0.0.0.0 em contentores)
./example-app queue:work        # reinicia os workers a cada deploy`,
      },
      {
        type: 'note',
        text: 'Nunca deixes `APP_DEBUG=true` em produção: a página de debug mostra o erro, a rota e o pedido a quem os provocar. O store de cache `memory` serve para rate limiting só em desenvolvimento; em produção usa `database` ou Redis para os contadores serem partilhados entre servidores. A rota `/up` responde 200 para health checks.',
      },
    ],
    exercise: {
      prompt:
        'Cria a secção `Kitchen`: `webhook_url: String` lida de `KITCHEN_WEBHOOK_URL` (obrigatória) e `timeout: ExactDuration` lida de `KITCHEN_TIMEOUT` em segundos, com default 5.',
      starter: `use laravel::config::Section;
use laravel::time::ExactDuration;

pub struct Kitchen {
    // TODO
}`,
      checks: [
        { pattern: String.raw`#\[derive\(\s*Clone\s*,\s*Section\s*\)\]\s*pub\s+struct\s+Kitchen`, hint: 'Deriva `#[derive(Clone, Section)]` em `Kitchen`.' },
        { pattern: String.raw`#\[env\(\s*"KITCHEN_WEBHOOK_URL"\s*,\s*required\s*\)\]\s*pub\s+webhook_url\s*:\s*String`, hint: '`webhook_url`: `#[env("KITCHEN_WEBHOOK_URL", required)]`.' },
        { pattern: String.raw`#\[env\(\s*"KITCHEN_TIMEOUT"\s*,\s*seconds\s*,\s*default\s*=\s*5\s*\)\]\s*pub\s+timeout\s*:\s*ExactDuration`, hint: '`timeout`: `#[env("KITCHEN_TIMEOUT", seconds, default = 5)]`.' },
      ],
      solution: `use laravel::config::Section;
use laravel::time::ExactDuration;

#[derive(Clone, Section)]
pub struct Kitchen {
    #[env("KITCHEN_WEBHOOK_URL", required)]
    pub webhook_url: String,
    #[env("KITCHEN_TIMEOUT", seconds, default = 5)]
    pub timeout: ExactDuration,
}`,
    },
    quiz: [
      {
        q: 'O que acontece se uma variável marcada `required` não existir?',
        options: ['Fica uma String vazia', 'Falha no primeiro pedido que a usar', 'A aplicação recusa-se a arrancar e lista os problemas', 'Usa o .env.example'],
        answer: 2,
        why: 'A validação do ambiente acontece no arranque.',
      },
      {
        q: 'Onde deve ficar a lógica "fazer uma encomenda", segundo a documentação do contentor?',
        options: ['Num singleton', 'Numa função pub async fn num módulo como src/orders.rs', 'Num middleware', 'No main.rs'],
        answer: 1,
        why: 'Lógica de domínio sem estado não precisa do contentor.',
      },
      {
        q: 'Em produção, como corres as migrações num deploy com vários servidores?',
        options: ['Em todos', 'Num só, com migrate --force, antes de servir tráfego', 'Não é preciso, correm sozinhas', 'Com migrate:fresh'],
        answer: 1,
        why: '`migrate` pede confirmação em produção, por isso usa-se `--force`, e só num servidor.',
      },
    ],
  },
]
