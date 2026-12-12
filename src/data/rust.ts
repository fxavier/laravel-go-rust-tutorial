import { rustApiLessons } from './rust-api'
import { rustDsaLessons } from './rust-dsa'
import { rustLangLessons } from './rust-lang'
import { rustLaravelExtra } from './rust-laravel-extra'
import type { Lesson, Track } from './types'

const DOCS = 'https://laravel.com/rust/docs'

/** Lições base do framework (a parte 'Laravel Rust · Fundamentos'). */
const base: Omit<Lesson, 'part'>[] = [
    {
      slug: 'instalacao',
      title: 'Instalação e estrutura',
      summary: 'rustup, CLI, src/app.rs e comandos do dia-a-dia.',
      source: { label: 'Installation', url: `${DOCS}` },
      blocks: [
        {
          type: 'p',
          text: 'No Laravel Rust a aplicação é um crate cuja biblioteca se chama sempre `app`, por isso os imports começam em `app::`. A configuração e o routing ficam em `src/app.rs` e os handlers em `src/http/handlers`.',
        },
        {
          type: 'note',
          text: 'Estado: beta público. As APIs podem mudar entre versões. Confirma sempre em laravel.com/rust/docs antes de levar algo para produção.',
        },
        {
          type: 'code',
          lang: 'bash',
          title: 'Instalar Rust e o CLI',
          code: `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
curl -fsSL https://laravel.com/install.sh | sh`,
        },
        {
          type: 'code',
          lang: 'bash',
          title: 'Criar, migrar e arrancar',
          code: `laravel new example-app
cd example-app
laravel migrate
laravel dev          # app + queue worker
laravel route:list
laravel list

# produção
npm run build
cargo run --release`,
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'src/app.rs (routing)',
          code: `Application::configure()
    .with_routing(|routing, _| {
        routing
            .web(routes::web::routes)
            .api(routes::api::routes)
            .health("/up");
    })`,
        },
        {
          type: 'spring',
          text: 'Analogia aproximada: `Application::configure()` é o equivalente ao arranque do `SpringApplication`, mas como builder explícito em código. Não há classpath scanning: o que não for registado não existe.',
        },
      ],
      exercise: {
        prompt: 'Completa `with_routing` para registar as rotas web (`routes::web::routes`), API (`routes::api::routes`) e a rota de saúde `/up`.',
        starter: `Application::configure()
    .with_routing(|routing, _| {
        // TODO
    })`,
        checks: [
          { pattern: 'with_routing\\(\\s*\\|\\s*routing\\s*,\\s*_\\s*\\|', hint: 'Mantém o closure `|routing, _|`.' },
          { pattern: '\\.web\\(\\s*routes::web::routes\\s*\\)', hint: 'Falta `.web(routes::web::routes)`.' },
          { pattern: '\\.api\\(\\s*routes::api::routes\\s*\\)', hint: 'Falta `.api(routes::api::routes)`.' },
          { pattern: '\\.health\\(\\s*"/up"\\s*\\)', hint: 'Falta `.health("/up")`.' },
        ],
        solution: `Application::configure()
    .with_routing(|routing, _| {
        routing
            .web(routes::web::routes)
            .api(routes::api::routes)
            .health("/up");
    })`,
      },
      quiz: [
        {
          q: 'Como se chama a biblioteca do crate da aplicação?',
          options: ['laravel', 'app', 'crate', 'O nome em Cargo.toml'],
          answer: 1,
          why: 'O `[package] name` define o nome do projecto, mas a biblioteca chama-se sempre `app`.',
        },
        {
          q: 'Que comandos põem a aplicação em produção?',
          options: ['laravel deploy', 'cargo build --debug', 'npm run build e cargo run --release', 'laravel dev --prod'],
          answer: 2,
          why: 'A documentação indica `npm run build` seguido de `cargo run --release`.',
        },
      ],
    },
    {
      slug: 'routing',
      title: 'Routing e handlers',
      summary: 'Closures async, handlers por módulo e métodos HTTP.',
      source: { label: 'Routing', url: `${DOCS}/routing` },
      blocks: [
        {
          type: 'p',
          text: 'Um handler é uma função `async` num módulo em `src/http/handlers`. Os argumentos são **extractors** (tipos que o framework sabe construir a partir do pedido) e o retorno é qualquer coisa que se converta numa resposta.',
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'Closure',
          code: `use laravel::prelude::*;

pub fn routes(route: &mut Router) {
    route.get("/greeting", async || "Hello World");
}`,
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'Rotas para handlers',
          code: `use crate::http::handlers::users;

pub fn routes(route: &mut Router) {
    route.get("/users", users::index);
    route.get("/users/{user}", users::show);
    route.post("/users", users::store);
}`,
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'Outros métodos',
          code: `route.put(uri, handler);
route.patch(uri, handler);
route.delete(uri, handler);

use laravel::http::Method;
route.on(&[Method::GET, Method::POST], "/search", search::show);
route.any("/webhooks/stripe", webhooks::stripe);`,
        },
        {
          type: 'spring',
          text: 'Os extractors fazem o papel dos argument resolvers do Spring MVC (`@PathVariable`, `@RequestBody`). A diferença é que aqui a assinatura da função é o contrato: um tipo errado falha à compilação.',
        },
      ],
      exercise: {
        prompt: 'Regista três rotas: `GET /users` → `users::index`, `GET /users/{user}` → `users::show` e `POST /users` → `users::store`.',
        starter: `pub fn routes(route: &mut Router) {
    // TODO
}`,
        checks: [
          { pattern: 'route\\.get\\(\\s*"/users"\\s*,\\s*users::index\\s*\\)', hint: 'Falta `route.get("/users", users::index);`.' },
          { pattern: 'route\\.get\\(\\s*"/users/\\{user\\}"\\s*,\\s*users::show\\s*\\)', hint: 'Falta `route.get("/users/{user}", users::show);`.' },
          { pattern: 'route\\.post\\(\\s*"/users"\\s*,\\s*users::store\\s*\\)', hint: 'Falta `route.post("/users", users::store);`.' },
        ],
        solution: `pub fn routes(route: &mut Router) {
    route.get("/users", users::index);
    route.get("/users/{user}", users::show);
    route.post("/users", users::store);
}`,
      },
      quiz: [
        {
          q: 'O que é um handler em Laravel Rust?',
          options: [
            'Uma struct que implementa Controller',
            'Uma função async num módulo em src/http/handlers',
            'Uma macro #[handler] aplicada a um impl',
            'Um trait object registado no arranque',
          ],
          answer: 1,
          why: 'A documentação descreve-o como uma função async no seu próprio módulo.',
        },
        {
          q: 'Como registas uma rota para GET e POST ao mesmo tempo?',
          options: ['route.on(&[Method::GET, Method::POST], ...)', 'route.get_post(...)', 'route.any(...) apenas', 'Duas closures obrigatórias'],
          answer: 0,
          why: '`route.on` aceita uma lista de métodos. `route.any` aceita todos.',
        },
      ],
    },
    {
      slug: 'parametros-grupos',
      title: 'Parâmetros, grupos e middleware',
      summary: 'Params<T>, enums como constraint e middleware em grupos.',
      source: { label: 'Routing', url: `${DOCS}/routing` },
      blocks: [
        {
          type: 'code',
          lang: 'rust',
          title: 'Params<T>',
          code: `use laravel::prelude::*;

pub async fn show(Params(id): Params<u64>) -> String {
    format!("User {id}")
}

pub async fn show_comment(Params((post, comment)): Params<(u64, u64)>) -> String {
    format!("Comment {comment} on post {post}")
}`,
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'Enum como constraint',
          code: `#[derive(Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Category {
    Movies,
    Songs,
    Paintings,
}

pub async fn show(Params(category): Params<Category>) -> &'static str {
    match category {
        Category::Movies => "Movies",
        Category::Songs => "Songs",
        Category::Paintings => "Paintings",
    }
}`,
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'Grupos e middleware',
          code: `use laravel::auth::{Authenticate, RequireVerifiedEmail};

route.prefix("/admin").middleware(Authenticate).group(|route| {
    route.get("/", admin::dashboard);
    route.get("/billing", admin::billing).middleware(RequireVerifiedEmail);
    route.get("/status", admin::status).without_middleware::<Authenticate>();
});

// binding de modelo: o extractor é o próprio modelo
pub async fn show(post: Post) -> String {
    post.title
}`,
        },
        {
          type: 'spring',
          text: 'Em Spring, `@PathVariable Long id` converte em runtime e devolve 400 se falhar. Aqui o tipo em `Params<u64>` tem o mesmo papel, e um enum como `Category` restringe os valores aceites sem regex.',
        },
      ],
      exercise: {
        prompt: 'Escreve o handler `show_comment`: extrai `(post, comment)` como `Params<(u64, u64)>` e devolve `"Comment {comment} on post {post}"` com `format!`.',
        starter: `use laravel::prelude::*;

// TODO: pub async fn show_comment(...) -> String`,
        checks: [
          { pattern: 'pub\\s+async\\s+fn\\s+show_comment', hint: 'Declara `pub async fn show_comment`.' },
          { pattern: 'Params\\(\\s*\\(\\s*post\\s*,\\s*comment\\s*\\)\\s*\\)\\s*:\\s*Params<\\s*\\(\\s*u64\\s*,\\s*u64\\s*\\)\\s*>', hint: 'O argumento é `Params((post, comment)): Params<(u64, u64)>`.' },
          { pattern: '->\\s*String', hint: 'O tipo de retorno é `String`.' },
          { pattern: 'format!\\(\\s*"Comment \\{comment\\} on post \\{post\\}"\\s*\\)', hint: 'Usa `format!("Comment {comment} on post {post}")`.' },
        ],
        solution: `use laravel::prelude::*;

pub async fn show_comment(Params((post, comment)): Params<(u64, u64)>) -> String {
    format!("Comment {comment} on post {post}")
}`,
      },
      quiz: [
        {
          q: 'Como restringes um parâmetro de rota a "movies", "songs" ou "paintings"?',
          options: ['Com um regex no URI', 'Com um enum Deserialize em Params<Category>', 'Com #[validate(one_of)] na rota', 'Com route.where()'],
          answer: 1,
          why: 'O exemplo da documentação usa um enum com `#[derive(Deserialize)]` como tipo do `Params`.',
        },
        {
          q: 'Como excluis um middleware de grupo numa rota?',
          options: ['.skip_middleware()', '.without_middleware::<Authenticate>()', '.unless(Authenticate)', 'Não é possível'],
          answer: 1,
          why: 'É `without_middleware::<T>()`, com o tipo do middleware como parâmetro genérico.',
        },
      ],
    },
    {
      slug: 'validacao',
      title: 'Validação',
      summary: '#[laravel::input], atributos #[validate] e Valid<T>.',
      source: { label: 'Validation', url: `${DOCS}/validation` },
      blocks: [
        {
          type: 'p',
          text: 'A validação declara-se na própria struct com atributos `#[validate(...)]`. O extractor `Valid<T>` só entrega ao handler dados que passaram nas regras. Se falharem, o framework responde por ti: redirect com erros e input antigo em formulários web, ou 422 com JSON em pedidos de API.',
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'Input',
          code: `use laravel::prelude::*;

use crate::models::Post;

#[laravel::input(fills = Post)]
#[validate(anyone)]
pub struct StorePost {
    #[validate(required, max_length(255), unique(Post::title))]
    title: String,
    #[validate(required)]
    body: String,
}`,
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'Handler',
          code: `use laravel::model::create;
use laravel::prelude::*;

use crate::models::Post;

pub async fn store(Valid(form): Valid<StorePost>) -> laravel::Result<Redirect> {
    let post = create!(Post { ..form }).await?;

    Ok(redirect!(show, post.id))
}`,
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'Mais regras',
          code: `#[validate(required, one_of("draft", "published"))]
status: String,

#[validate(required, email, unique(User::email, ignore = user))]
email: String,

#[validate(accepted)]
terms: bool,`,
        },
        {
          type: 'spring',
          text: 'Semelhante a `@Valid @RequestBody` com Bean Validation, mas as regras são atributos de macro (processados à compilação) e `unique(Post::title)` referencia a coluna do modelo, não uma string.',
        },
      ],
      exercise: {
        prompt: 'Completa `StorePost`: `title` (`String`) obrigatório, máximo 255 e único em `Post::title`; `body` (`String`) obrigatório.',
        starter: `#[laravel::input(fills = Post)]
#[validate(anyone)]
pub struct StorePost {
    // TODO
}`,
        checks: [
          { pattern: '#\\[laravel::input\\(\\s*fills\\s*=\\s*Post\\s*\\)\\]', hint: 'Mantém `#[laravel::input(fills = Post)]`.' },
          { pattern: '#\\[validate\\(\\s*required\\s*,\\s*max_length\\(\\s*255\\s*\\)\\s*,\\s*unique\\(\\s*Post::title\\s*\\)\\s*\\)\\]\\s*title\\s*:\\s*String', hint: '`title`: `#[validate(required, max_length(255), unique(Post::title))]`.' },
          { pattern: '#\\[validate\\(\\s*required\\s*\\)\\]\\s*body\\s*:\\s*String', hint: '`body`: `#[validate(required)]`.' },
        ],
        solution: `#[laravel::input(fills = Post)]
#[validate(anyone)]
pub struct StorePost {
    #[validate(required, max_length(255), unique(Post::title))]
    title: String,
    #[validate(required)]
    body: String,
}`,
      },
      quiz: [
        {
          q: 'Que extractor garante que o handler só corre com dados válidos?',
          options: ['Params<T>', 'Valid<T>', 'Checked<T>', 'Request<T>'],
          answer: 1,
          why: '`Valid(form): Valid<StorePost>` entrega o formulário já validado.',
        },
        {
          q: 'Como se adiciona um erro de regra de negócio depois da validação?',
          options: ['return Err(StatusCode::UNPROCESSABLE_ENTITY)', 'invalid!(starts_on => "mensagem")', 'errors.push(...)', 'panic!'],
          answer: 1,
          why: 'A macro `invalid!(campo => "mensagem")` regista o erro no campo indicado.',
        },
      ],
    },
    {
      slug: 'modelos',
      title: 'Modelos e queries',
      summary: '#[model], query tipada com colunas e create!.',
      source: { label: 'Models', url: `${DOCS}/models` },
      blocks: [
        {
          type: 'code',
          lang: 'rust',
          title: 'src/models/post.rs',
          code: `use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Post {
    pub id: i64,
    pub user_id: i64,
    pub title: String,
    pub body: Option<String>,
    #[default]
    pub votes: i64,
    pub published_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}`,
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'Consultar e criar',
          code: `let posts = Post::query()
    .filter(Post::votes.gt(100) & Post::published_at.is_not_null())
    .order_by(Post::published_at.desc())
    .get()
    .await?;

let post: Option<Post> = Post::find(1).await?;

let post = create!(Post { title: "My first post", user: &user }).await?;

let post = Post::query()
    .with(Post::user)
    .with(Post::comments.with(Comment::user))
    .find_or_fail(id)
    .await?;`,
        },
        {
          type: 'spring',
          text: 'Parece Spring Data/JPA, mas as colunas são items tipados (`Post::votes.gt(100)`), por isso um nome de coluna errado ou um tipo incompatível não compila. É mais próximo de jOOQ/QueryDSL do que de derived queries por nome de método.',
        },
      ],
      exercise: {
        prompt: 'Escreve a query: posts com `votes > 100` e `published_at` não nulo, ordenados por `published_at` descendente.',
        starter: `let posts = // TODO`,
        checks: [
          { pattern: 'Post::query\\(\\)', hint: 'Começa com `Post::query()`.' },
          { pattern: '\\.filter\\(\\s*Post::votes\\.gt\\(\\s*100\\s*\\)\\s*&\\s*Post::published_at\\.is_not_null\\(\\)\\s*\\)', hint: 'Filtra com `Post::votes.gt(100) & Post::published_at.is_not_null()`.' },
          { pattern: '\\.order_by\\(\\s*Post::published_at\\.desc\\(\\)\\s*\\)', hint: 'Ordena com `.order_by(Post::published_at.desc())`.' },
          { pattern: '\\.get\\(\\)\\s*\\.await\\s*\\?', hint: 'Termina com `.get().await?`.' },
        ],
        solution: `let posts = Post::query()
    .filter(Post::votes.gt(100) & Post::published_at.is_not_null())
    .order_by(Post::published_at.desc())
    .get()
    .await?;`,
      },
      quiz: [
        {
          q: 'Como combinas duas condições num filter?',
          options: ['Com && entre expressões', 'Com o operador & entre condições de coluna', 'Encadeando .and()', 'Com uma string SQL'],
          answer: 1,
          why: 'O exemplo usa `Post::votes.gt(100) & Post::published_at.is_not_null()`.',
        },
        {
          q: 'O que devolve `Post::find(1).await?`?',
          options: ['Post', 'Option<Post>', 'Vec<Post>', 'Result<Post, Error> sem ?'],
          answer: 1,
          why: 'O exemplo anota `let post: Option<Post>`. Para falhar quando não existe, usa-se `find_or_fail`.',
        },
      ],
    },
    {
      slug: 'testes',
      title: 'Testes',
      summary: '#[laravel::test], app.get/post e asserções.',
      source: { label: 'Testing', url: `${DOCS}/testing` },
      blocks: [
        {
          type: 'p',
          text: 'Um teste anotado com `#[laravel::test]` e com um parâmetro `app: Application` arranca a aplicação. Sem parâmetros, é um teste unitário normal e não arranca nada.',
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'Teste HTTP',
          code: `use laravel::testing::prelude::*;

#[laravel::test]
async fn the_application_returns_a_successful_response(app: Application) {
    app.get("/").await.assert_ok();
}

#[laravel::test]
fn titles_become_slugs() {
    assert_eq!("Laravel Is Here!".slug(), "laravel-is-here");
}`,
        },
        {
          type: 'code',
          lang: 'rust',
          title: 'Validação e base de dados',
          code: `app.post("/sign-up")
    .form([("name", "Taylor"), ("email", "not-an-email")])
    .await
    .assert_invalid(&["email", "password"])
    .assert_valid(&["name"]);

app.assert_database_has("imports", json!({ "id": 7, "status": "failed" })).await;`,
        },
        {
          type: 'spring',
          text: 'Equivale a `@SpringBootTest` + `MockMvc`, mas o contexto vem como parâmetro da função de teste em vez de `@Autowired`.',
        },
      ],
      exercise: {
        prompt:
          'Escreve o teste `sign_up_requires_a_valid_email`: `POST /sign-up` com `name=Taylor` e `email=not-an-email`; espera `email` e `password` inválidos e `name` válido.',
        starter: `use laravel::testing::prelude::*;

// TODO`,
        checks: [
          { pattern: '#\\[laravel::test\\]', hint: 'Anota com `#[laravel::test]`.' },
          { pattern: 'async\\s+fn\\s+sign_up_requires_a_valid_email\\(\\s*app\\s*:\\s*Application\\s*\\)', hint: 'Assinatura: `async fn sign_up_requires_a_valid_email(app: Application)`.' },
          { pattern: 'app\\s*\\.post\\(\\s*"/sign-up"\\s*\\)', hint: 'Usa `app.post("/sign-up")`.' },
          { pattern: '\\.form\\(\\s*\\[\\s*\\(\\s*"name"\\s*,\\s*"Taylor"\\s*\\)\\s*,\\s*\\(\\s*"email"\\s*,\\s*"not-an-email"\\s*\\)\\s*,?\\s*\\]\\s*\\)', hint: 'Envia `.form([("name", "Taylor"), ("email", "not-an-email")])`.' },
          { pattern: '\\.assert_invalid\\(\\s*&\\[\\s*"email"\\s*,\\s*"password"\\s*\\]\\s*\\)', hint: 'Falta `.assert_invalid(&["email", "password"])`.' },
          { pattern: '\\.assert_valid\\(\\s*&\\[\\s*"name"\\s*\\]\\s*\\)', hint: 'Falta `.assert_valid(&["name"])`.' },
        ],
        solution: `use laravel::testing::prelude::*;

#[laravel::test]
async fn sign_up_requires_a_valid_email(app: Application) {
    app.post("/sign-up")
        .form([("name", "Taylor"), ("email", "not-an-email")])
        .await
        .assert_invalid(&["email", "password"])
        .assert_valid(&["name"]);
}`,
      },
      quiz: [
        {
          q: 'O que acontece num teste #[laravel::test] sem parâmetros?',
          options: ['Falha à compilação', 'Arranca a aplicação na mesma', 'É um teste unitário e não arranca a aplicação', 'Usa uma base de dados SQLite'],
          answer: 2,
          why: 'A documentação indica que um teste sem parâmetros não arranca a aplicação.',
        },
        {
          q: 'Que asserção verifica uma linha na base de dados?',
          options: ['assert_db(...)', 'assert_database_has(...)', 'assert_row(...)', 'assert_table(...)'],
          answer: 1,
          why: '`app.assert_database_has("imports", json!({...})).await` é a forma documentada.',
        },
      ],
    },
]

export const rustTrack: Track = {
  id: 'rust',
  name: 'Rust → Laravel Rust',
  tagline: 'Da linguagem Rust ao Laravel Rust e a uma API real.',
  accent: 'orange',
  lessons: [...rustLangLessons, ...rustDsaLessons, ...base.map((l) => ({ ...l, part: 'Laravel Rust · Fundamentos' })), ...rustLaravelExtra, ...rustApiLessons],
}
