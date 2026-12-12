import type { Lesson } from './types'

/*
 * Projecto: API de encomendas de restaurante em Laravel Rust.
 * A mesma especificação é implementada em Laravel Go; as 8 lições formam um único projecto coerente
 * (src/models, src/http/handlers/{menu,orders}.rs, src/orders.rs, src/policies, src/events.rs, tests/).
 */

const DOCS = 'https://laravel.com/rust/docs'
const PART = 'Projecto: API de encomendas'

export const rustApiLessons: Lesson[] = [
  {
    slug: 'api-desenho',
    part: PART,
    title: 'Desenho: domínio, tabelas e endpoints',
    summary: 'O que vamos construir, dinheiro em cêntimos, as quatro tabelas, os endpoints e o enum de estado.',
    source: { label: 'Models (Enum columns)', url: `${DOCS}/models` },
    blocks: [
      {
        type: 'p',
        text: 'Vamos construir a API de encomendas de um restaurante: um menu público, gestão do menu pelo pessoal (`staff`), clientes que fazem encomendas e uma máquina de estados que leva cada encomenda de `pending` a `delivered`. A mesma especificação é implementada em Laravel Go, por isso nomes de tabelas, endpoints e estados são idênticos.',
      },
      {
        type: 'p',
        text: 'O dinheiro guarda-se como **inteiro em cêntimos** (`price_cents`, `total_cents`, tipo `i64`). Um `f64` não representa 0,10 exactamente, e somar muitas linhas acumula erro: 0,1 + 0,2 não dá 0,3. Com cêntimos, `450 * 2 + 1890` é exacto e a conversão para euros só acontece na apresentação. O schema builder tem `decimal` (mapeado para `laravel::numeric::Decimal`), mas inteiros são mais simples e comparáveis entre linguagens.',
      },
      {
        type: 'code',
        lang: 'sql',
        title: 'Modelo de dados (visão lógica)',
        code: `users        (id, name, email, password, ..., role TEXT DEFAULT 'customer', api_token)
menu_items   (id, name UNIQUE, description NULL, category, price_cents BIGINT CHECK (> 0),
              available BOOL DEFAULT true, created_at, updated_at)
orders       (id, user_id -> users, status TEXT DEFAULT 'pending', total_cents BIGINT,
              notes NULL, created_at, updated_at)
order_items  (id, order_id -> orders ON DELETE CASCADE, menu_item_id -> menu_items,
              quantity INT, unit_price_cents BIGINT, created_at, updated_at)`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Endpoints (src/routes/api.rs, prefixo /api automático)',
        code: `GET    /api/menu                  público; só disponíveis; ?category=; paginado
POST   /api/menu                  staff
PUT    /api/menu/{item}           staff
DELETE /api/menu/{item}           staff
POST   /api/orders                autenticado; 201 com a encomenda e as linhas
GET    /api/orders                cliente: as suas; staff: todas; mais recentes primeiro; paginado
GET    /api/orders/{order}        dono ou staff; senão 403
PATCH  /api/orders/{order}/status staff: qualquer transição válida; dono: só cancelar em pending`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/models/order.rs: o estado como enum',
        code: `use laravel::prelude::*;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "lowercase")]
pub enum OrderStatus {
    Pending,
    Confirmed,
    Preparing,
    Ready,
    Delivered,
    Cancelled,
}

impl OrderStatus {
    /// pending → confirmed → preparing → ready → delivered; pending|confirmed → cancelled
    pub fn can_transition_to(self, next: OrderStatus) -> bool {
        use OrderStatus::*;
        matches!(
            (self, next),
            (Pending, Confirmed)
                | (Confirmed, Preparing)
                | (Preparing, Ready)
                | (Ready, Delivered)
                | (Pending | Confirmed, Cancelled)
        )
    }
}`,
      },
      {
        type: 'note',
        text: 'Com `#[derive(Enum)]` o enum guarda-se numa coluna de texto com o nome Serde da variante (`"pending"`), funciona em queries tipadas (`Order::status.eq(OrderStatus::Ready)`) e, num campo de input, só aceita esses nomes: `{"status": "shipped"}` dá 422 antes de o handler correr. A documentação mostra `rename_all = "snake_case"`; usamos `lowercase`, que é o atributo Serde normal e dá o mesmo resultado para variantes de uma palavra.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Organização do projecto',
        code: `src/models/{mod,user,menu_item,order,order_item}.rs
src/http/guards.rs                 # ApiTokens (RequestGuard)
src/http/middleware/ensure_role.rs # só staff
src/http/handlers/{menu,orders}.rs
src/orders.rs                      # place(): lógica de domínio da encomenda
src/policies/{mod,order}.rs        # OrderPolicy
src/events.rs  src/listeners/notify_customer.rs  src/notifications.rs
database/migrations/*.rs
tests/{menu,orders}.rs`,
      },
    ],
    exercise: {
      prompt:
        'Escreve o enum `OrderStatus` (deriva `Enum`, Serde em `lowercase`, as seis variantes pela ordem da especificação) e o método `can_transition_to` com as cinco transições permitidas.',
      starter: `use laravel::prelude::*;
use serde::{Deserialize, Serialize};

pub enum OrderStatus {
    // TODO
}`,
      checks: [
        { pattern: String.raw`#\[derive\([^)]*\bEnum\b[^)]*\)\]`, hint: 'Deriva `Enum` (com `Clone, Copy, Debug, PartialEq, Serialize, Deserialize`).' },
        { pattern: String.raw`#\[serde\(\s*rename_all\s*=\s*"lowercase"\s*\)\]`, hint: 'Acrescenta `#[serde(rename_all = "lowercase")]`.' },
        { pattern: String.raw`pub\s+enum\s+OrderStatus\s*\{\s*Pending\s*,\s*Confirmed\s*,\s*Preparing\s*,\s*Ready\s*,\s*Delivered\s*,\s*Cancelled\s*,?\s*\}`, hint: 'Variantes: `Pending, Confirmed, Preparing, Ready, Delivered, Cancelled`.' },
        { pattern: String.raw`\(\s*Ready\s*,\s*Delivered\s*\)`, hint: 'Falta a transição `(Ready, Delivered)`.' },
        { pattern: String.raw`\(\s*Pending\s*\|\s*Confirmed\s*,\s*Cancelled\s*\)`, hint: 'O cancelamento: `(Pending | Confirmed, Cancelled)`.' },
      ],
      solution: `use laravel::prelude::*;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "lowercase")]
pub enum OrderStatus {
    Pending,
    Confirmed,
    Preparing,
    Ready,
    Delivered,
    Cancelled,
}

impl OrderStatus {
    pub fn can_transition_to(self, next: OrderStatus) -> bool {
        use OrderStatus::*;
        matches!(
            (self, next),
            (Pending, Confirmed)
                | (Confirmed, Preparing)
                | (Preparing, Ready)
                | (Ready, Delivered)
                | (Pending | Confirmed, Cancelled)
        )
    }
}`,
    },
    quiz: [
      {
        q: 'Porque guardamos preços em cêntimos inteiros?',
        options: ['Ocupa menos espaço', 'Porque f64 não representa valores como 0,10 exactamente e as somas acumulam erro', 'Porque o Laravel Rust não tem decimal', 'Por causa do JSON'],
        answer: 1,
        why: 'Aritmética inteira é exacta; a conversão para euros fica para a apresentação.',
      },
      {
        q: 'O que acontece se o cliente enviar `{"status": "shipped"}` para um campo `OrderStatus`?',
        options: ['Fica Pending', 'Panic', '422: o campo só aceita os nomes Serde das variantes', '500'],
        answer: 2,
        why: 'Um campo de input com um enum que deriva `Enum` só aceita os nomes das variantes.',
      },
    ],
  },
  {
    slug: 'api-migracoes',
    part: PART,
    title: 'Migrações da API',
    summary: 'Alterar users, criar menu_items, orders e order_items com chaves estrangeiras e check constraint.',
    source: { label: 'Database: Schema Builder', url: `${DOCS}/schema` },
    blocks: [
      {
        type: 'p',
        text: 'A aplicação nova já traz a migração de `users` (com `password` e `remember_token`). Como as migrações são só para a frente, acrescentamos `role` e `api_token` numa migração nova. Depois criamos as três tabelas pela ordem das dependências: `menu_items`, `orders` e por fim `order_items`, que aponta para as duas.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Gerar',
        code: `laravel make:migration add_role_to_users_table
laravel make:migration create_menu_items_table
laravel make:migration create_orders_table
laravel make:migration create_order_items_table
laravel migrate`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'database/migrations/2026_12_01_100000_add_role_to_users_table.rs',
        code: `use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table.string("role").default("customer");   // 'customer' | 'staff'
            table.string("api_token").nullable().unique(); // hash SHA-256 do token
        })
        .await
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'database/migrations/2026_12_01_100100_create_menu_items_table.rs',
        code: `use laravel::db::{Transaction, col};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("menu_items", |table| {
            table.id();
            table.string("name").unique();
            table.text("description").nullable();
            table.string("category").index();
            table.big_integer("price_cents");
            table.boolean("available").default(true);
            table.timestamps();

            table.check("menu_items_price_cents_check", col("price_cents").gt(0));
        })
        .await
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'create_orders_table.rs e create_order_items_table.rs',
        code: `// database/migrations/2026_12_01_100200_create_orders_table.rs
use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("orders", |table| {
            table.id();
            table.foreign_id("user_id").constrained();
            table.string("status").default("pending");
            table.big_integer("total_cents");
            table.text("notes").nullable();
            table.timestamps();

            table.index(["user_id", "created_at"]);
        })
        .await
}

// database/migrations/2026_12_01_100300_create_order_items_table.rs
use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("order_items", |table| {
            table.id();
            table.foreign_id("order_id").constrained().cascade_on_delete();
            table.foreign_id("menu_item_id").constrained().restrict_on_delete();
            table.integer("quantity");
            table.big_integer("unit_price_cents");
            table.timestamps();
        })
        .await
}`,
      },
      {
        type: 'note',
        text: 'Decisões: `order_items.menu_item_id` usa `restrict_on_delete()`, por isso a base de dados recusa apagar um prato que aparece em encomendas antigas (o handler devolve 409 antes disso, na lição do menu). `status` é texto simples; o schema builder também tem `enumeration(name, [..])`, mas a regra já vive no enum Rust e na validação. A check constraint protege `price_cents > 0` mesmo contra escritas que não passem pela API.',
      },
      {
        type: 'note',
        text: 'Em MySQL/MariaDB cada DDL faz commit implícito, por isso cada tabela fica no seu ficheiro. Em desenvolvimento, enquanto nada foi partilhado, podes editar uma migração e correr `laravel migrate:fresh`; depois de chegar a produção, só migrações novas.',
      },
    ],
    exercise: {
      prompt:
        'Escreve a migração de `order_items`: `id`, `order_id` com `constrained()` e `cascade_on_delete()`, `menu_item_id` com `constrained()`, `quantity` (`integer`), `unit_price_cents` (`big_integer`) e `timestamps()`.',
      starter: `use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("order_items", |table| {
            table.id();
            // TODO
        })
        .await
}`,
      checks: [
        { pattern: String.raw`\.create\(\s*"order_items"`, hint: 'A tabela chama-se `order_items`.' },
        { pattern: String.raw`table\.foreign_id\(\s*"order_id"\s*\)\s*\.constrained\(\)\s*\.cascade_on_delete\(\)`, hint: 'Falta `table.foreign_id("order_id").constrained().cascade_on_delete();`.' },
        { pattern: String.raw`table\.foreign_id\(\s*"menu_item_id"\s*\)\s*\.constrained\(\)`, hint: 'Falta `table.foreign_id("menu_item_id").constrained()`.' },
        { pattern: String.raw`table\.integer\(\s*"quantity"\s*\)`, hint: 'Falta `table.integer("quantity");`.' },
        { pattern: String.raw`table\.big_integer\(\s*"unit_price_cents"\s*\)`, hint: 'O preço unitário é `table.big_integer("unit_price_cents");`.' },
      ],
      solution: `use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("order_items", |table| {
            table.id();
            table.foreign_id("order_id").constrained().cascade_on_delete();
            table.foreign_id("menu_item_id").constrained().restrict_on_delete();
            table.integer("quantity");
            table.big_integer("unit_price_cents");
            table.timestamps();
        })
        .await
}`,
    },
    quiz: [
      {
        q: 'Como acrescentas `role` à tabela `users` que a aplicação já trouxe?',
        options: ['Editas a migração original', 'Uma migração nova com alter("users", ..)', 'Com laravel migrate:rollback', 'No modelo User'],
        answer: 1,
        why: 'Migrações são forward-only: alterações a tabelas existentes vão numa migração nova.',
      },
      {
        q: 'O que faz `cascade_on_delete()` em `order_items.order_id`?',
        options: ['Apaga a encomenda quando apagas uma linha', 'Apaga as linhas quando apagas a encomenda', 'Impede apagar a encomenda', 'Põe order_id a NULL'],
        answer: 1,
        why: 'A acção aplica-se à linha filha quando o pai (`orders`) é apagado.',
      },
    ],
  },
  {
    slug: 'api-modelos',
    part: PART,
    title: 'Modelos e relações',
    summary: 'User com papel, MenuItem, Order e OrderItem com #[belongs_to], #[has_many] e factories.',
    source: { label: 'Database: Model Relationships', url: `${DOCS}/model-relationships` },
    blocks: [
      {
        type: 'p',
        text: 'Cada tabela tem um modelo em `src/models/`. Os nomes de tabela inferem-se por convenção (`MenuItem` → `menu_items`, `OrderItem` → `order_items`). Colunas `big_integer` são `i64`, `integer` é `i32`, texto nullable é `Option<String>`, e os campos com default na base de dados levam `#[default]` para podermos omiti-los no `create!`.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/models/user.rs (acrescentos ao modelo por omissão)',
        code: `use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::Order;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "lowercase")]
pub enum Role {
    Customer,
    Staff,
}

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    #[default]
    pub role: Role,
    #[serde(skip)]
    pub api_token: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub orders: HasMany<Order>,
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn staff(self) -> Self {
        self.state(|user, _| user.role(Role::Staff))
    }
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/models/menu_item.rs',
        code: `use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct MenuItem {
    pub id: i64,
    pub name: String,
    pub description: Option<String>,
    pub category: String,
    pub price_cents: i64,
    #[default]
    pub available: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(MenuItem)]
pub struct MenuItemFactory;

impl MenuItemFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<MenuItem> {
        create!(MenuItem {
            name: fake.unique().word(),
            category: fake.pick(&["starters", "mains", "desserts"]),
            price_cents: fake.number(100..=3_000),
        })
    }

    pub fn unavailable(self) -> Self {
        self.state(|item, _| item.available(false))
    }
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/models/order.rs e src/models/order_item.rs',
        code: `// src/models/order.rs (OrderStatus definido na lição de desenho)
use laravel::model::{BelongsTo, HasMany, model};
use laravel::time::Timestamp;

use crate::models::{OrderItem, User};

#[model]
pub struct Order {
    pub id: i64,
    pub user_id: i64,
    #[default]
    pub status: OrderStatus,
    pub total_cents: i64,
    pub notes: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub items: HasMany<OrderItem>,      // espera order_items.order_id
}

// src/models/order_item.rs
use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{MenuItem, Order};

#[model]
pub struct OrderItem {
    pub id: i64,
    pub order_id: i64,
    pub menu_item_id: i64,
    pub quantity: i32,
    pub unit_price_cents: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub order: BelongsTo<Order>,
    #[belongs_to]
    pub menu_item: BelongsTo<MenuItem>,
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/models/mod.rs',
        code: `mod menu_item;
mod order;
mod order_item;
mod user;

pub use menu_item::{MenuItem, MenuItemFactory};
pub use order::{Order, OrderStatus};
pub use order_item::OrderItem;
pub use user::{Role, User, UserFactory};`,
      },
      {
        type: 'note',
        text: '`api_token` leva `#[serde(skip)]` para nunca sair em JSON (tal como `password`, que o próprio `#[model]` obriga a esconder). Relações não carregadas são omitidas do JSON, por isso `Order` serializa sem `user` e sem `items` até fazeres `with(Order::items)` ou `load`. Ler `order.items` sem o carregar faz panic.',
      },
    ],
    exercise: {
      prompt:
        'Completa o modelo `Order`: `status: OrderStatus` com `#[default]`, `total_cents: i64`, a relação `#[belongs_to] user: BelongsTo<User>` e `#[has_many] items: HasMany<OrderItem>`.',
      starter: `#[model]
pub struct Order {
    pub id: i64,
    pub user_id: i64,
    pub notes: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
    // TODO
}`,
      checks: [
        { pattern: String.raw`#\[model\]\s*pub\s+struct\s+Order\s*\{`, hint: 'Mantém `#[model] pub struct Order`.' },
        { pattern: String.raw`#\[default\]\s*pub\s+status\s*:\s*OrderStatus`, hint: '`status` tem default na BD: `#[default] pub status: OrderStatus`.' },
        { pattern: String.raw`pub\s+total_cents\s*:\s*i64`, hint: 'Falta `pub total_cents: i64`.' },
        { pattern: String.raw`#\[belongs_to\]\s*pub\s+user\s*:\s*BelongsTo<\s*User\s*>`, hint: 'Falta `#[belongs_to] pub user: BelongsTo<User>`.' },
        { pattern: String.raw`#\[has_many\]\s*pub\s+items\s*:\s*HasMany<\s*OrderItem\s*>`, hint: 'Falta `#[has_many] pub items: HasMany<OrderItem>`.' },
      ],
      solution: `#[model]
pub struct Order {
    pub id: i64,
    pub user_id: i64,
    #[default]
    pub status: OrderStatus,
    pub total_cents: i64,
    pub notes: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub items: HasMany<OrderItem>,
}`,
    },
    quiz: [
      {
        q: 'Que coluna espera `#[has_many] items: HasMany<OrderItem>` no modelo `Order`?',
        options: ['items_id', 'order_items.order_id', 'order_items.item_id', 'orders.order_item_id'],
        answer: 1,
        why: 'A chave estrangeira na tabela filha é o nome do pai em snake_case seguido de `_id`.',
      },
      {
        q: 'Para que serve `#[default]` em `status`?',
        options: ['Dá o valor Rust Default::default()', 'Indica que a coluna tem default na BD e pode ser omitida no create!', 'Torna o campo opcional no JSON', 'Esconde o campo'],
        answer: 1,
        why: 'Com `#[default]` omites o campo em `create!` e recebes o valor atribuído pela base de dados.',
      },
    ],
  },
  {
    slug: 'api-menu',
    part: PART,
    title: 'Menu: rotas, validação, paginação e acesso de staff',
    summary: 'Rotas da API, guard de token, middleware ensure_role, listagem filtrada e CRUD do menu.',
    source: { label: 'Middleware', url: `${DOCS}/middleware` },
    blocks: [
      {
        type: 'p',
        text: 'Todas as rotas da API ficam em `src/routes/api.rs`. A listagem do menu é pública; o resto passa pelo guard `ApiTokens` (lição de autenticação), e as escritas no menu passam também por `ensure_role(Role::Staff)`, um middleware com parâmetro que responde 403 a quem não for staff.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/routes/api.rs (a API completa)',
        code: `use laravel::auth::Authenticate;
use laravel::prelude::*;

use crate::http::guards::ApiTokens;
use crate::http::handlers::{menu, orders};
use crate::http::middleware::ensure_role;
use crate::models::Role;

pub fn routes(route: &mut Router) {
    route.get("/menu", menu::index);

    route.middleware(Authenticate::via::<ApiTokens>()).group(|route| {
        route.middleware(ensure_role(Role::Staff)).group(|route| {
            route.post("/menu", menu::store);
            route.put("/menu/{menu_item}", menu::update);
            route.delete("/menu/{menu_item}", menu::destroy);
        });

        route.post("/orders", orders::store);
        route.get("/orders", orders::index);
        route.get("/orders/{order}", orders::show);
        route.patch("/orders/{order}/status", orders::update_status);
    });
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/http/middleware/ensure_role.rs',
        code: `use laravel::auth::Auth;
use laravel::http::{Next, Request, Response, middleware};

use crate::models::{Role, User};

#[middleware]
pub async fn ensure_role(
    auth: Auth<User>,
    request: Request,
    next: Next,
    role: Role,
) -> laravel::Result<Response> {
    let user = auth.user().await?;
    laravel::abort_unless(user.is_some_and(|user| user.role == role), 403)?;
    Ok(next.run(request).await)
}`,
      },
      {
        type: 'note',
        text: 'O URL é exactamente o da especificação (`/api/menu/42`), mas o marcador chama-se `{menu_item}` e não `{item}`: o route model binding encontra o modelo pelo parâmetro com o nome da struct em snake_case (`{post}` para `Post`). Com `{item}` terias de usar `Params<i64>` e `MenuItem::find_or_fail(id)`, ou `request.model::<MenuItem>("item")`. A documentação também não cobre a emissão de tokens de API, só a sua verificação (ver lição de autenticação).',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/http/handlers/menu.rs: listagem pública',
        code: `use laravel::pagination::Paginator;
use laravel::prelude::*;

use crate::models::MenuItem;

#[laravel::query]
pub struct MenuFilters {
    category: Option<String>,
}

// GET /api/menu?category=mains&page=2
pub async fn index(Query(filters): Query<MenuFilters>) -> laravel::Result<Json<Paginator<MenuItem>>> {
    let mut query = MenuItem::query().filter(MenuItem::available.eq(true));
    if let Some(category) = filters.category {
        query = query.filter(MenuItem::category.eq(category));
    }
    let items = query
        .order_by(MenuItem::category)
        .order_by(MenuItem::name)
        .paginate(15)
        .await?
        .with_query_string();
    Ok(Json(items))
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/http/handlers/menu.rs: escrita (staff)',
        code: `use laravel::http::{Created, NoContent};
use laravel::model::{create, update};
use laravel::validation::Sometimes;

use crate::models::OrderItem;

#[laravel::input(fills = MenuItem)]
#[validate(authenticated)]
pub struct StoreMenuItem {
    #[validate(required, max_length(255), unique(MenuItem::name))]
    pub name: String,
    #[validate(max_length(1000))]
    pub description: Option<String>,
    #[validate(required, max_length(50))]
    pub category: String,
    #[validate(required, min_value(1))]
    pub price_cents: i64,
    pub available: Sometimes<bool>,   // omitido => default da BD (true)
}

#[laravel::input(fills = MenuItem)]
#[validate(authenticated)]
pub struct UpdateMenuItem {
    #[validate(required, max_length(255), unique(MenuItem::name, ignore = route("menu_item")))]
    pub name: String,
    #[validate(max_length(1000))]
    pub description: Option<String>,
    #[validate(required, max_length(50))]
    pub category: String,
    #[validate(required, min_value(1))]
    pub price_cents: i64,
    pub available: Sometimes<bool>,
}

pub async fn store(Valid(input): Valid<StoreMenuItem>) -> laravel::Result<Created<MenuItem>> {
    let item = create!(MenuItem { ..input }).await?;
    Ok(Created(item))
}

pub async fn update(
    mut menu_item: MenuItem,
    Valid(input): Valid<UpdateMenuItem>,
) -> laravel::Result<Json<MenuItem>> {
    update!(menu_item { ..input }).await?;
    Ok(Json(menu_item))
}

pub async fn destroy(menu_item: MenuItem) -> laravel::Result<NoContent> {
    let ordered = OrderItem::query()
        .filter(OrderItem::menu_item_id.eq(menu_item.id))
        .exists()
        .await?;
    if ordered {
        laravel::abort!(409, "This item appears in orders; mark it unavailable instead.");
    }
    menu_item.delete().await?;
    Ok(NoContent)
}`,
      },
      {
        type: 'note',
        text: 'Ordena sempre antes de paginar, senão as linhas mudam de página entre pedidos. `with_query_string()` mantém `?category=` nos links `next_page_url`. A alternativa ao middleware seria uma política com `#[validate(authorize(MenuItemPolicy::create))]` no input; usamos o middleware porque a regra é igual para as três rotas e não depende do registo.',
      },
    ],
    exercise: {
      prompt:
        'Escreve `index`: recebe `Query(filters): Query<MenuFilters>`, filtra `available = true`, aplica `category` só se vier (`if let Some(category) = filters.category`) e pagina 15 por página.',
      starter: `#[laravel::query]
pub struct MenuFilters {
    category: Option<String>,
}

pub async fn index() -> laravel::Result<Json<Paginator<MenuItem>>> {
    // TODO
}`,
      checks: [
        { pattern: String.raw`pub\s+async\s+fn\s+index\(\s*Query\(\s*filters\s*\)\s*:\s*Query<\s*MenuFilters\s*>\s*\)`, hint: 'O argumento é `Query(filters): Query<MenuFilters>`.' },
        { pattern: String.raw`\.filter\(\s*MenuItem::available\.eq\(\s*true\s*\)\s*\)`, hint: 'Filtra com `.filter(MenuItem::available.eq(true))`.' },
        { pattern: String.raw`if\s+let\s+Some\(\s*category\s*\)\s*=\s*filters\.category`, hint: 'Usa `if let Some(category) = filters.category`.' },
        { pattern: String.raw`MenuItem::category\.eq\(\s*category\s*\)`, hint: 'Compara com `MenuItem::category.eq(category)`.' },
        { pattern: String.raw`\.paginate\(\s*15\s*\)\s*\.await\s*\?`, hint: 'Pagina com `.paginate(15).await?`.' },
      ],
      solution: `#[laravel::query]
pub struct MenuFilters {
    category: Option<String>,
}

pub async fn index(Query(filters): Query<MenuFilters>) -> laravel::Result<Json<Paginator<MenuItem>>> {
    let mut query = MenuItem::query().filter(MenuItem::available.eq(true));
    if let Some(category) = filters.category {
        query = query.filter(MenuItem::category.eq(category));
    }
    let items = query
        .order_by(MenuItem::name)
        .paginate(15)
        .await?
        .with_query_string();
    Ok(Json(items))
}`,
    },
    quiz: [
      {
        q: 'Porque é que a rota usa `{menu_item}` em vez de `{item}`?',
        options: ['Por estética', 'O route model binding procura o parâmetro com o nome da struct em snake_case', 'Porque item é palavra reservada', 'Para mudar o URL'],
        answer: 1,
        why: '`MenuItem` liga-se a `{menu_item}`; o URL público continua `/api/menu/42`.',
      },
      {
        q: 'O que acontece a um cliente (não staff) que faz POST /api/menu?',
        options: ['422', '401', '403 vindo de ensure_role', '201'],
        answer: 2,
        why: 'Está autenticado (passa o guard), mas `abort_unless(..., 403)` no middleware recusa-o.',
      },
      {
        q: 'Como fica `available` se o POST não o enviar?',
        options: ['false', 'Erro 422', 'true, o default da BD, porque o campo é Sometimes<bool>', 'NULL'],
        answer: 2,
        why: '`create!` ignora campos `Sometimes` em falta e a coluna recebe o default.',
      },
    ],
  },
  {
    slug: 'api-encomendas',
    part: PART,
    title: 'Criar uma encomenda numa transacção',
    summary: 'Validação de listas, preço congelado por linha, total calculado no servidor e db::transaction.',
    source: { label: 'Database: Getting Started (Transactions)', url: `${DOCS}/database` },
    blocks: [
      {
        type: 'p',
        text: 'Uma encomenda tem duas camadas de defesa. As regras do input rejeitam o que é estruturalmente errado (lista vazia, mais de 20 linhas, quantidade fora de 1–20, prato inexistente ou indisponível) com 422. Depois, dentro de **uma** transacção, voltamos a ler os pratos, congelamos o preço de cada linha em `unit_price_cents` e calculamos o total. O cliente nunca envia preços.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/http/handlers/orders.rs: input',
        code: `use laravel::prelude::*;

use crate::models::MenuItem;

#[laravel::input]
#[validate(authenticated)]
pub struct StoreOrder {
    #[validate(required, min_items(1), max_items(20))]
    pub items: Vec<OrderLine>,
    #[validate(max_length(1000))]
    pub notes: Option<String>,
}

#[laravel::input]
pub struct OrderLine {
    #[validate(required, exists(MenuItem::id, filter = MenuItem::available.eq(true)))]
    pub menu_item_id: i64,
    #[validate(required, min_value(1), max_value(20))]
    pub quantity: i32,
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/orders.rs: lógica de domínio',
        code: `use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::http::handlers::orders::StoreOrder;
use crate::models::{MenuItem, Order, User};

pub async fn place(user: &User, input: &StoreOrder) -> laravel::Result<Order> {
    let ids: Vec<i64> = input.items.iter().map(|line| line.menu_item_id).collect();
    let menu = MenuItem::query()
        .filter(MenuItem::id.is_in(ids) & MenuItem::available.eq(true))
        .get()
        .await?;

    // o prato pode ter ficado indisponível entre a validação e este ponto
    let mut lines = Vec::new();
    for (index, line) in input.items.iter().enumerate() {
        let Some(item) = menu.iter().find(|item| item.id == line.menu_item_id) else {
            invalid!(format!("items.{index}.menu_item_id") => "This item is no longer available.");
        };
        lines.push((item, line.quantity));
    }

    let total_cents: i64 = lines
        .iter()
        .map(|(item, quantity)| item.price_cents * i64::from(*quantity))
        .sum();

    let mut order = create!(Order { user, total_cents, notes: input.notes.clone() }).await?;

    for (item, quantity) in lines {
        create!(order.items() {
            menu_item: item,
            quantity,
            unit_price_cents: item.price_cents,   // preço congelado
        })
        .await?;
    }

    order.load(Order::items).await?;
    Ok(order)
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/http/handlers/orders.rs: handler',
        code: `use laravel::db;
use laravel::http::Created;

use crate::models::{Order, User};
use crate::orders;

// POST /api/orders
pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreOrder>,
) -> laravel::Result<Created<Order>> {
    let order = db::transaction(async |_| orders::place(&user, &input).await).await?;
    tracing::info!(order_id = order.id, total_cents = order.total_cents, "Order placed");
    Ok(Created(order))
}`,
      },
      {
        type: 'code',
        lang: 'json',
        title: 'Pedido e resposta 201',
        code: `POST /api/orders
{ "items": [{ "menu_item_id": 1, "quantity": 2 }, { "menu_item_id": 3, "quantity": 1 }],
  "notes": "Sem cebola" }

201 Created
{
  "id": 17, "user_id": 4, "status": "pending", "total_cents": 2790, "notes": "Sem cebola",
  "created_at": "...", "updated_at": "...",
  "items": [
    { "id": 31, "order_id": 17, "menu_item_id": 1, "quantity": 2, "unit_price_cents": 450, ... },
    { "id": 32, "order_id": 17, "menu_item_id": 3, "quantity": 1, "unit_price_cents": 1890, ... }
  ]
}`,
      },
      {
        type: 'note',
        text: 'Porque é que tudo cabe numa transacção sem passar `tx`: a documentação garante que `create!` e queries de modelos feitas dentro do closure de `db::transaction` entram na transacção, e um `Err` (incluindo o de `invalid!`) faz rollback da encomenda e de todas as linhas. `exists(..)` corre uma query por item, por isso `max_items(20)` limita esse custo. Limite da documentação: `lock_for_update` só aparece em exemplos de `db::table`, não em queries de modelos, por isso não bloqueamos as linhas de `menu_items`; a releitura dentro da transacção cobre o caso "deixou de estar disponível".',
      },
    ],
    exercise: {
      prompt:
        'Escreve o handler `store`: `Authenticated(user)`, `Valid(input): Valid<StoreOrder>` como último argumento, chama `orders::place(&user, &input)` dentro de `db::transaction(async |_| ...)` e responde `Created(order)`.',
      starter: `pub async fn store(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Json<Order>> {
    // TODO
}`,
      checks: [
        { pattern: String.raw`Valid\(\s*input\s*\)\s*:\s*Valid<\s*StoreOrder\s*>\s*,?\s*\)`, hint: '`Valid(input): Valid<StoreOrder>` é o último argumento.' },
        { pattern: String.raw`->\s*laravel::Result<\s*Created<\s*Order\s*>\s*>`, hint: 'Devolve `laravel::Result<Created<Order>>`.' },
        { pattern: String.raw`db::transaction\(\s*async\s*\|\s*_\s*\|\s*orders::place\(\s*&user\s*,\s*&input\s*\)\s*\.await\s*\)\s*\.await\s*\?`, hint: 'Usa `db::transaction(async |_| orders::place(&user, &input).await).await?`.' },
        { pattern: String.raw`Ok\(\s*Created\(\s*order\s*\)\s*\)`, hint: 'Termina com `Ok(Created(order))`.' },
      ],
      solution: `pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreOrder>,
) -> laravel::Result<Created<Order>> {
    let order = db::transaction(async |_| orders::place(&user, &input).await).await?;
    Ok(Created(order))
}`,
    },
    quiz: [
      {
        q: 'Porque é que `unit_price_cents` é copiado para cada linha?',
        options: ['Para poupar joins', 'Para que mudanças futuras de preço no menu não alterem encomendas já feitas', 'Porque o Laravel obriga', 'Para validação'],
        answer: 1,
        why: 'A linha guarda o preço no momento da compra; o total continua a bater certo com as linhas.',
      },
      {
        q: 'Se `invalid!` disparar a meio de `place`, o que fica gravado?',
        options: ['A encomenda sem linhas', 'As linhas já criadas', 'Nada: o Err faz rollback da transacção', 'Depende da BD'],
        answer: 2,
        why: '`db::transaction` faz rollback quando o closure devolve `Err`.',
      },
      {
        q: 'Que regra rejeita uma lista com 21 linhas?',
        options: ['max_value(20)', 'max_items(20) no campo items', 'each(max(20))', 'Nenhuma, é verificado no handler'],
        answer: 1,
        why: 'Regras fora de `each(...)` aplicam-se à lista; `max_items` limita o número de itens.',
      },
    ],
  },
  {
    slug: 'api-estados',
    part: PART,
    title: 'Máquina de estados e regras de acesso',
    summary: 'OrderPolicy (403) separada da validação de transições (422), listagem e detalhe por papel.',
    source: { label: 'Authorization', url: `${DOCS}/authorization` },
    blocks: [
      {
        type: 'p',
        text: 'Há duas perguntas diferentes e cada uma tem o seu código de erro. **Quem** pode mexer nesta encomenda é autorização: uma política responde 403. **Que** transição é válida é regra de negócio: `can_transition_to` falha e `invalid!(status => ..)` responde 422 com o erro no campo `status`, igual a uma validação falhada.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/policies/order.rs',
        code: `use laravel::auth::policy;

use crate::models::{Order, OrderStatus, Role, User};

pub struct OrderPolicy;

#[policy]
impl OrderPolicy {
    fn before(user: &User) -> Option<bool> {
        (user.role == Role::Staff).then_some(true)   // staff pode tudo
    }

    pub fn view(user: &User, order: &Order) -> bool {
        user.id == order.user_id
    }

    pub fn update_status(_user: &User, _order: &Order) -> bool {
        false                                         // só staff, via before
    }

    pub fn cancel(user: &User, order: &Order) -> bool {
        user.id == order.user_id && order.status == OrderStatus::Pending
    }
}

// src/policies/mod.rs: mod order; pub use order::OrderPolicy;
// src/lib.rs: pub mod policies;`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/http/handlers/orders.rs: mudar estado',
        code: `use laravel::model::update;
use laravel::validation::invalid;

use crate::models::OrderStatus;
use crate::policies::OrderPolicy;

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateStatus {
    pub status: OrderStatus,     // valor fora do enum => 422 automático
}

// PATCH /api/orders/{order}/status
pub async fn update_status(
    Authenticated(user): Authenticated<User>,
    mut order: Order,
    Valid(input): Valid<UpdateStatus>,
) -> laravel::Result<Json<Order>> {
    if input.status == OrderStatus::Cancelled {
        user.authorize(OrderPolicy::cancel, &order).await?;
    } else {
        user.authorize(OrderPolicy::update_status, &order).await?;
    }

    if !order.status.can_transition_to(input.status) {
        invalid!(status => "This status change is not allowed.");
    }

    update!(order { status: input.status }).await?;
    Ok(Json(order))
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Listagem e detalhe',
        code: `use laravel::pagination::Paginator;

use crate::models::Role;

// GET /api/orders
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Paginator<Order>>> {
    let mut query = Order::query().with(Order::items);
    if user.role != Role::Staff {
        query = query.filter(Order::user_id.eq(user.id));
    }
    let orders = query
        .latest(Order::created_at)
        .order_by(Order::id.desc())     // desempate estável
        .paginate(15)
        .await?
        .with_query_string();
    Ok(Json(orders))
}

// GET /api/orders/{order}
pub async fn show(Authenticated(user): Authenticated<User>, mut order: Order) -> laravel::Result<Json<Order>> {
    user.authorize(OrderPolicy::view, &order).await?;   // 403 para outro cliente
    order.load(Order::items).await?;
    Ok(Json(order))
}`,
      },
      {
        type: 'code',
        lang: 'json',
        title: 'Transição inválida (staff: pending → delivered)',
        code: `422 Unprocessable Content
{
  "message": "This status change is not allowed.",
  "errors": { "status": ["This status change is not allowed."] }
}`,
      },
      {
        type: 'note',
        text: 'A ordem importa: autorização primeiro, depois a transição. Um cliente que tente `confirmed` recebe 403 (não pode), não 422. Limite: duas pessoas do staff a mudar a mesma encomenda ao mesmo tempo podem ambas passar a verificação. Uma saída documentada é um `update!` condicional sobre uma query (`Order::query().filter(Order::id.eq(order.id) & Order::status.eq(order.status))`), que devolve o número de linhas afectadas; se for 0, outra pessoa mudou primeiro. Escritas em massa não disparam eventos de modelo, o que aqui não importa porque o nosso evento é explícito.',
      },
      {
        type: 'note',
        text: 'Uma política com `before` a devolver `Some(true)` para staff evita repetir `user.role == Role::Staff` em cada método. Usámos 403 para "não é teu" como pede a especificação; `Access::deny_as_not_found()` daria 404 e esconderia a existência da encomenda.',
      },
    ],
    exercise: {
      prompt:
        'Completa `update_status`: autoriza com `OrderPolicy::cancel` quando o novo estado é `Cancelled` e com `OrderPolicy::update_status` nos outros casos; se `!order.status.can_transition_to(input.status)` usa `invalid!(status => ...)`; grava com `update!`.',
      starter: `pub async fn update_status(
    Authenticated(user): Authenticated<User>,
    mut order: Order,
    Valid(input): Valid<UpdateStatus>,
) -> laravel::Result<Json<Order>> {
    // TODO: autorização, transição, gravação
    Ok(Json(order))
}`,
      checks: [
        { pattern: String.raw`user\.authorize\(\s*OrderPolicy::cancel\s*,\s*&order\s*\)\s*\.await\s*\?`, hint: 'Para cancelar: `user.authorize(OrderPolicy::cancel, &order).await?`.' },
        { pattern: String.raw`user\.authorize\(\s*OrderPolicy::update_status\s*,\s*&order\s*\)\s*\.await\s*\?`, hint: 'Nos outros casos: `user.authorize(OrderPolicy::update_status, &order).await?`.' },
        { pattern: String.raw`if\s*!\s*order\.status\.can_transition_to\(\s*input\.status\s*\)`, hint: 'Verifica `if !order.status.can_transition_to(input.status)`.' },
        { pattern: String.raw`invalid!\(\s*status\s*=>`, hint: 'O erro vai no campo `status`: `invalid!(status => "...")`.' },
        { pattern: String.raw`update!\(\s*order\s*\{\s*status\s*:\s*input\.status\s*,?\s*\}\s*\)\s*\.await\s*\?`, hint: 'Grava com `update!(order { status: input.status }).await?`.' },
      ],
      solution: `pub async fn update_status(
    Authenticated(user): Authenticated<User>,
    mut order: Order,
    Valid(input): Valid<UpdateStatus>,
) -> laravel::Result<Json<Order>> {
    if input.status == OrderStatus::Cancelled {
        user.authorize(OrderPolicy::cancel, &order).await?;
    } else {
        user.authorize(OrderPolicy::update_status, &order).await?;
    }

    if !order.status.can_transition_to(input.status) {
        invalid!(status => "This status change is not allowed.");
    }

    update!(order { status: input.status }).await?;
    Ok(Json(order))
}`,
    },
    quiz: [
      {
        q: 'Um cliente tenta cancelar a sua encomenda já `confirmed`. O que recebe?',
        options: ['200', '422', '403: OrderPolicy::cancel só permite ao dono em pending', '404'],
        answer: 2,
        why: 'A especificação só deixa o dono cancelar em `pending`; para staff, confirmed → cancelled é válido.',
      },
      {
        q: 'Staff tenta `pending → delivered`. O que acontece?',
        options: ['403', '422 com erro em status', '200', '409'],
        answer: 1,
        why: 'Passa a política (staff), mas `can_transition_to` falha e `invalid!` responde 422.',
      },
    ],
  },
  {
    slug: 'api-eventos-filas',
    part: PART,
    title: 'Encomenda pronta: evento, fila e notificação',
    summary: 'OrderReady despachado no handler, listener e notificação por email em fila para o cliente.',
    source: { label: 'Notifications', url: `${DOCS}/notifications` },
    blocks: [
      {
        type: 'p',
        text: 'Quando a encomenda passa a `ready`, o cliente recebe um email. O handler não deve saber como se avisa um cliente nem esperar pelo servidor SMTP. Por isso despacha um evento de domínio `OrderReady`; um listener reage e põe uma notificação na **fila**, que um worker entrega e repete se o fornecedor de email falhar.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/events.rs e o handler',
        code: `// src/events.rs
use laravel::event::Event;

use crate::models::Order;

#[derive(Event)]
pub struct OrderReady {
    pub order: Order,
}

// src/http/handlers/orders.rs, em update_status, depois do update!
update!(order { status: input.status }).await?;

if order.status == OrderStatus::Ready {
    OrderReady { order: order.clone() }.dispatch().await?;
}
Ok(Json(order))`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/listeners/notify_customer.rs',
        code: `use laravel::event::{Event, listener};
use laravel::notification;

use crate::events::OrderReady;
use crate::models::User;
use crate::notifications::OrderReadyNotification;

#[listener]
pub async fn notify_customer(event: Event<OrderReady>) -> laravel::Result<()> {
    let customer = User::find_or_fail(event.order.user_id).await?;
    notification::to(&customer)
        .queue(OrderReadyNotification { order: event.order.clone() })
        .await?;
    Ok(())
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/notifications.rs',
        code: `use laravel::mail::{Address, Mailable};
use laravel::notification::{self, ReceivesMail};

use crate::models::{Order, User};

#[derive(Mailable)]
#[mail(subject = "Order #{order_id} is ready")]
pub struct OrderReadyEmail {              // resources/views/mail/order-ready-email.html
    pub name: String,
    pub order_id: i64,
}

pub struct OrderReadyNotification {
    pub order: Order,
}

#[notification]
impl OrderReadyNotification {
    fn mail(&self, user: &User) -> impl Mailable {
        OrderReadyEmail { name: user.name.clone(), order_id: self.order.id }
    }
}

impl ReceivesMail for User {
    fn mail_address(&self) -> Option<Address> {
        Some(Address::new(&self.email).with_name(&self.name))
    }
}`,
      },
      {
        type: 'code',
        lang: 'html',
        title: 'resources/views/mail/order-ready-email.html',
        code: `<p>Olá {{ name }},</p>
<p>A tua encomenda #{{ order_id }} está pronta.</p>`,
      },
      {
        type: 'note',
        text: 'Alternativa documentada: ouvir o evento de modelo `Updated<Order>` com `#[listener(queued)]` e testar `event.changes.has(Order::status)`. Escolhemos um evento explícito porque o nome diz a intenção e não depende de a escrita ser feita sobre uma instância (escritas em massa não disparam eventos de modelo). Os canais documentados para notificações são mail, SMS, Slack e canais de pacotes; **não há canal "database"** como no Laravel PHP, por isso uma caixa de notificações na app teria de ser uma tabela própria.',
      },
      {
        type: 'note',
        text: 'A fila por omissão é a `database` (tabelas criadas pela migração `laravel::queue::tables!()` da aplicação nova). Em desenvolvimento, `laravel dev` arranca também um worker; em produção corre `./example-app queue:work` ao lado do servidor. Se o evento fosse despachado dentro de uma transacção, o listener e a notificação esperariam pelo commit.',
      },
    ],
    exercise: {
      prompt:
        'Escreve o listener `notify_customer`: recebe `Event<OrderReady>`, carrega o cliente com `User::find_or_fail(event.order.user_id)` e põe `OrderReadyNotification { order: event.order.clone() }` na fila com `notification::to(&customer).queue(...)`.',
      starter: `use laravel::event::{Event, listener};
use laravel::notification;

// TODO`,
      checks: [
        { pattern: String.raw`#\[listener\]\s*pub\s+async\s+fn\s+notify_customer\(\s*event\s*:\s*Event<\s*OrderReady\s*>\s*\)\s*->\s*laravel::Result<\(\)>`, hint: 'Assinatura: `#[listener] pub async fn notify_customer(event: Event<OrderReady>) -> laravel::Result<()>`.' },
        { pattern: String.raw`User::find_or_fail\(\s*event\.order\.user_id\s*\)\s*\.await\s*\?`, hint: 'Carrega o cliente com `User::find_or_fail(event.order.user_id).await?`.' },
        { pattern: String.raw`notification::to\(\s*&customer\s*\)\s*\.queue\(\s*OrderReadyNotification\s*\{\s*order\s*:\s*event\.order\.clone\(\)\s*\}\s*\)\s*\.await\s*\?`, hint: 'Usa `notification::to(&customer).queue(OrderReadyNotification { order: event.order.clone() }).await?`.' },
        { pattern: String.raw`Ok\(\(\)\)`, hint: 'Termina com `Ok(())`.' },
      ],
      solution: `use laravel::event::{Event, listener};
use laravel::notification;

#[listener]
pub async fn notify_customer(event: Event<OrderReady>) -> laravel::Result<()> {
    let customer = User::find_or_fail(event.order.user_id).await?;
    notification::to(&customer)
        .queue(OrderReadyNotification { order: event.order.clone() })
        .await?;
    Ok(())
}`,
    },
    quiz: [
      {
        q: 'Porque usar `queue` em vez de `send` na notificação?',
        options: ['É mais barato', 'Para o pedido não esperar pelo fornecedor de email e haver retries no worker', 'Porque send não existe', 'Para enviar SMS'],
        answer: 1,
        why: 'A documentação recomenda pôr notificações em fila; o worker repete cada mensagem que falhe.',
      },
      {
        q: 'O que a documentação de notificações do Laravel Rust NÃO inclui?',
        options: ['Canal de email', 'Canal SMS', 'Canal Slack', 'Um canal "database" para guardar notificações'],
        answer: 3,
        why: 'Os canais documentados são mail, SMS, Slack e canais de pacotes.',
      },
    ],
  },
  {
    slug: 'api-testes',
    part: PART,
    title: 'Testes de funcionalidade da API',
    summary: 'Menu público, criação de encomenda, transição inválida, acesso proibido e notificação em fila.',
    source: { label: 'Testing', url: `${DOCS}/testing` },
    blocks: [
      {
        type: 'p',
        text: 'Cada ficheiro em `tests/` é um crate que depende da aplicação (`use app::models::...`). Com `refresh_database()` em `src/testing.rs` cada teste corre numa base de dados migrada e isolada, em paralelo. `acting_as(&user)` autentica o pedido mesmo em rotas protegidas por um request guard, sem executar o guard, e a fila corre em `sync`.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'tests/menu.rs',
        code: `use app::models::{MenuItem, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_menu_lists_only_available_items(app: Application) -> laravel::Result<()> {
    create!(MenuItem::factory() { name: "Bacalhau", category: "mains" }).await?;
    create!(MenuItem::factory() { name: "Arroz doce", category: "desserts" }).await?;
    MenuItem::factory().unavailable().create().category("mains").await?;

    app.get("/api/menu?category=mains")
        .await
        .assert_ok()
        .assert_json_count_at("data", 1)
        .assert_json_path("data.0.name", "Bacalhau");
    Ok(())
}

#[laravel::test]
async fn customers_cannot_change_the_menu(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;

    app.post("/api/menu")
        .acting_as(&customer)
        .json(json!({ "name": "Prego", "category": "mains", "price_cents": 750 }))
        .await
        .assert_forbidden();
    app.assert_database_missing("menu_items", json!({ "name": "Prego" })).await;
    Ok(())
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'tests/orders.rs: criar',
        code: `use app::models::{MenuItem, Order, OrderStatus, User};
use app::notifications::OrderReadyNotification;
use laravel::model::create;
use laravel::notification;
use laravel::testing::prelude::*;

#[laravel::test]
async fn placing_an_order_snapshots_prices_and_computes_the_total(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let soup = create!(MenuItem::factory() { price_cents: 450 }).await?;
    let steak = create!(MenuItem::factory() { price_cents: 1_890 }).await?;

    app.post("/api/orders")
        .acting_as(&customer)
        .json(json!({
            "items": [
                { "menu_item_id": soup.id, "quantity": 2 },
                { "menu_item_id": steak.id, "quantity": 1 }
            ],
            "notes": "Sem cebola"
        }))
        .await
        .assert_created()
        .assert_json_path("status", "pending")
        .assert_json_path("total_cents", 2_790)
        .assert_json_count_at("items", 2);

    app.assert_database_has(
        "order_items",
        json!({ "menu_item_id": soup.id, "quantity": 2, "unit_price_cents": 450 }),
    )
    .await;
    Ok(())
}

#[laravel::test]
async fn unavailable_items_cannot_be_ordered(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let item = MenuItem::factory().unavailable().create().await?;

    app.post("/api/orders")
        .acting_as(&customer)
        .json(json!({ "items": [{ "menu_item_id": item.id, "quantity": 1 }] }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["items.0.menu_item_id"]);
    app.assert_database_empty("orders").await;
    Ok(())
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'tests/orders.rs: estados, acesso e notificação',
        code: `#[laravel::test]
async fn staff_cannot_skip_states(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;
    let customer = User::factory().create().await?;
    let order = create!(Order { user: &customer, total_cents: 1_200 }).await?;

    app.patch(format!("/api/orders/{}/status", order.id))
        .acting_as(&staff)
        .json(json!({ "status": "delivered" }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["status"]);
    Ok(())
}

#[laravel::test]
async fn customers_cannot_see_other_orders(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let other = User::factory().create().await?;
    let order = create!(Order { user: &owner, total_cents: 1_200 }).await?;

    app.get(format!("/api/orders/{}", order.id))
        .acting_as(&other)
        .await
        .assert_forbidden();
    Ok(())
}

#[laravel::test]
async fn a_ready_order_notifies_the_customer(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;
    let customer = User::factory().create().await?;
    let order = create!(Order {
        user: &customer,
        total_cents: 1_200,
        status: OrderStatus::Preparing,
    })
    .await?;
    let notifications = notification::fake();

    app.patch(format!("/api/orders/{}/status", order.id))
        .acting_as(&staff)
        .json(json!({ "status": "ready" }))
        .await
        .assert_ok()
        .assert_json_path("status", "ready");

    notifications.assert_sent_to::<OrderReadyNotification>(&customer);
    Ok(())
}`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Correr',
        code: `cargo test
cargo nextest run          # também suportado`,
      },
      {
        type: 'note',
        text: 'Compara com os ids devolvidos pelos modelos que criaste, nunca com ids fixos como 1: as sequências de auto-incremento continuam entre testes. Os valores falsos das factories são semeados pelo nome do teste, por isso uma falha repete-se. Um teste de guest (`app.post("/api/orders")` sem `acting_as`) deve dar `assert_unauthorized()`, porque o guard devolve 401 em JSON.',
      },
    ],
    exercise: {
      prompt:
        'Escreve o teste `staff_cannot_skip_states`: com uma encomenda `pending`, um utilizador staff faz `PATCH /api/orders/{id}/status` com `{"status": "delivered"}` e espera 422 com erro em `status`.',
      starter: `#[laravel::test]
async fn staff_cannot_skip_states(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;
    let customer = User::factory().create().await?;
    let order = create!(Order { user: &customer, total_cents: 1_200 }).await?;

    // TODO
    Ok(())
}`,
      checks: [
        { pattern: String.raw`app\s*\.patch\(\s*format!\(\s*"/api/orders/\{\}/status"\s*,\s*order\.id\s*\)\s*\)`, hint: 'Usa `app.patch(format!("/api/orders/{}/status", order.id))`.' },
        { pattern: String.raw`\.acting_as\(\s*&staff\s*\)`, hint: 'Autentica com `.acting_as(&staff)`.' },
        { pattern: String.raw`\.json\(\s*json!\(\s*\{\s*"status"\s*:\s*"delivered"\s*\}\s*\)\s*\)`, hint: 'Envia `.json(json!({ "status": "delivered" }))`.' },
        { pattern: String.raw`\.assert_unprocessable\(\)`, hint: 'Espera `.assert_unprocessable()`.' },
        { pattern: String.raw`\.assert_invalid\(\s*&\[\s*"status"\s*\]\s*\)`, hint: 'E `.assert_invalid(&["status"])`.' },
      ],
      solution: `#[laravel::test]
async fn staff_cannot_skip_states(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;
    let customer = User::factory().create().await?;
    let order = create!(Order { user: &customer, total_cents: 1_200 }).await?;

    app.patch(format!("/api/orders/{}/status", order.id))
        .acting_as(&staff)
        .json(json!({ "status": "delivered" }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["status"]);
    Ok(())
}`,
    },
    quiz: [
      {
        q: 'Como testas que a notificação foi posta na fila sem enviar email?',
        options: ['Com mail::fake e ler a caixa', 'Com notification::fake() e assert_sent_to::<OrderReadyNotification>(&customer)', 'Com queue::fake e contar jobs', 'Não é possível'],
        answer: 1,
        why: 'O fake de notificações regista notificações enviadas e em fila; `queued()` distingue-as.',
      },
      {
        q: 'Porque é que `acting_as` funciona em rotas com `Authenticate::via::<ApiTokens>()`?',
        options: ['Porque cria um token', 'Porque autentica o pedido sem executar o request guard', 'Porque desliga o middleware', 'Não funciona'],
        answer: 1,
        why: 'A documentação diz que `acting_as` funciona em rotas protegidas por um request guard sem o executar.',
      },
      {
        q: 'Porque não comparar com ids fixos como 1?',
        options: ['Por estilo', 'As sequências de auto-incremento continuam entre testes', 'Os ids são UUID', 'Os testes não usam BD'],
        answer: 1,
        why: 'A documentação recomenda usar as chaves devolvidas pelos modelos criados.',
      },
    ],
  },
]
