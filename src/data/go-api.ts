import type { Lesson } from './types'

const DOCS = 'https://laravel.com/go/docs'
const PART = 'Projecto: API de encomendas'

/**
 * Projecto: API de encomendas de restaurante em Laravel Go.
 * O mesmo enunciado é implementado na trilha de Laravel Rust (mesmas tabelas, endpoints e estados).
 */
export const goApiLessons: Lesson[] = [
  {
    slug: 'api-desenho',
    part: PART,
    title: 'Desenho do domínio',
    summary: 'Tabelas, endpoints, dinheiro em cêntimos e a máquina de estados de uma encomenda.',
    source: { label: 'Database: Models', url: `${DOCS}/models` },
    blocks: [
      {
        type: 'p',
        text: 'Vamos construir uma API JSON para um restaurante: o **menu** é público, os **clientes** fazem encomendas autenticados por bearer token e o **staff** gere o menu e faz avançar o estado das encomendas. Quando uma encomenda fica `ready`, o cliente recebe uma notificação por email através da fila. Os modelos serão `User`, `MenuItem`, `Order` e `OrderItem`.',
      },
      {
        type: 'code',
        lang: 'sql',
        title: 'Esboço das tabelas',
        code: `-- users: tabela por omissão do Laravel + role ('customer' | 'staff') e api_token (hash)
menu_items  (id, name UNIQUE, description NULL, category, price_cents BIGINT CHECK > 0,
             available BOOL DEFAULT true, created_at, updated_at)
orders      (id, user_id FK users, status TEXT DEFAULT 'pending', total_cents BIGINT,
             notes NULL, created_at, updated_at)
order_items (id, order_id FK orders ON DELETE CASCADE, menu_item_id FK menu_items,
             quantity INT, unit_price_cents BIGINT, created_at, updated_at)`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Endpoints (routes/api.go, todos com prefixo /api)',
        code: `GET    /api/menu                  # público: só itens disponíveis, ?category=, paginado
POST   /api/menu                  # staff
PUT    /api/menu/{item}           # staff
DELETE /api/menu/{item}           # staff
POST   /api/orders                # cliente autenticado -> 201 com a encomenda e itens
GET    /api/orders                # cliente: as suas; staff: todas; mais recentes primeiro, paginado
GET    /api/orders/{order}        # dono ou staff, senão 403
PATCH  /api/orders/{order}/status # staff: transições válidas; dono: só cancelar enquanto pending`,
      },
      {
        type: 'p',
        text: '**Dinheiro em cêntimos inteiros.** Um `float64` não representa 0,10 exactamente, e somar preços em vírgula flutuante acumula erros de arredondamento. Guardamos `price_cents` e `total_cents` como `int64` (BIGINT): 12,50 € é `1250`. A conta faz-se no servidor, em inteiros, e o cliente só formata para mostrar.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'models/order_status.go',
        code: `package models

import "slices"

// OrderStatus é guardado como texto: um tipo string com constantes lê e escreve directamente.
type OrderStatus string

const (
    StatusPending   OrderStatus = "pending"
    StatusConfirmed OrderStatus = "confirmed"
    StatusPreparing OrderStatus = "preparing"
    StatusReady     OrderStatus = "ready"
    StatusDelivered OrderStatus = "delivered"
    StatusCancelled OrderStatus = "cancelled"
)

// pending -> confirmed -> preparing -> ready -> delivered; pending ou confirmed -> cancelled.
var transitions = map[OrderStatus][]OrderStatus{
    StatusPending:   {StatusConfirmed, StatusCancelled},
    StatusConfirmed: {StatusPreparing, StatusCancelled},
    StatusPreparing: {StatusReady},
    StatusReady:     {StatusDelivered},
}

func (s OrderStatus) CanBecome(next OrderStatus) bool {
    return slices.Contains(transitions[s], next)
}

type Role string

const (
    RoleCustomer Role = "customer"
    RoleStaff    Role = "staff"
)`,
      },
      {
        type: 'note',
        text: 'A documentação mostra `numeric.Decimal` para valores monetários exactos. Aqui escolhemos inteiros em cêntimos para ter exactamente o mesmo contrato JSON na versão Rust e para que as somas sejam aritmética inteira simples. Qualquer transição que não esteja no mapa (`delivered` → `pending`, `ready` → `cancelled`...) será respondida com `422` e um erro no campo `status`.',
      },
    ],
    exercise: {
      prompt:
        'Completa o mapa `transitions` com o fluxo pending → confirmed → preparing → ready → delivered (pending e confirmed também podem ir para cancelled) e implementa `CanBecome` com `slices.Contains`.',
      starter: `var transitions = map[OrderStatus][]OrderStatus{
    // TODO
}

func (s OrderStatus) CanBecome(next OrderStatus) bool {
    return false // TODO
}`,
      checks: [
        { pattern: 'StatusPending:\\s*\\{\\s*StatusConfirmed\\s*,\\s*StatusCancelled\\s*\\}', hint: '`StatusPending` vai para `{StatusConfirmed, StatusCancelled}`.' },
        { pattern: 'StatusConfirmed:\\s*\\{\\s*StatusPreparing\\s*,\\s*StatusCancelled\\s*\\}', hint: '`StatusConfirmed` vai para `{StatusPreparing, StatusCancelled}`.' },
        { pattern: 'StatusPreparing:\\s*\\{\\s*StatusReady\\s*\\}', hint: '`StatusPreparing` só vai para `{StatusReady}`.' },
        { pattern: 'StatusReady:\\s*\\{\\s*StatusDelivered\\s*\\}', hint: '`StatusReady` só vai para `{StatusDelivered}`.' },
        { pattern: 'return\\s+slices\\.Contains\\(\\s*transitions\\[s\\]\\s*,\\s*next\\s*\\)', hint: '`CanBecome` devolve `slices.Contains(transitions[s], next)`.' },
      ],
      solution: `var transitions = map[OrderStatus][]OrderStatus{
    StatusPending:   {StatusConfirmed, StatusCancelled},
    StatusConfirmed: {StatusPreparing, StatusCancelled},
    StatusPreparing: {StatusReady},
    StatusReady:     {StatusDelivered},
}

func (s OrderStatus) CanBecome(next OrderStatus) bool {
    return slices.Contains(transitions[s], next)
}`,
    },
    quiz: [
      {
        q: 'Porque guardamos preços em cêntimos inteiros?',
        options: [
          'Porque o PostgreSQL não tem tipo decimal',
          'Porque floats não representam valores como 0,10 exactamente e as somas acumulam erros',
          'Para poupar espaço',
          'Porque o JSON não suporta números decimais',
        ],
        answer: 1,
        why: 'Vírgula flutuante binária não representa a maioria das fracções decimais. Inteiros em cêntimos dão somas exactas.',
      },
      {
        q: 'Que transição é válida?',
        options: ['ready → cancelled', 'confirmed → cancelled', 'delivered → ready', 'pending → preparing'],
        answer: 1,
        why: 'Só pending e confirmed podem ser canceladas; o resto segue a ordem pending → confirmed → preparing → ready → delivered.',
      },
    ],
  },
  {
    slug: 'api-migracoes',
    part: PART,
    title: 'Migrações do projecto',
    summary: 'role e api_token em users, menu_items, orders e order_items com chaves e check constraints.',
    source: { label: 'Database: Schema Builder', url: `${DOCS}/schema` },
    blocks: [
      {
        type: 'p',
        text: 'A aplicação nova já cria `users`. Em vez de editar essa migração (que já correu), acrescentamos colunas com `schema.Alter`. As restantes tabelas são criadas com `schema.Create`. As regras de negócio que a base de dados consegue garantir ficam também na base de dados: `UNIQUE` no nome do item, `CHECK` no preço e na quantidade, `CASCADE` dos itens quando a encomenda é apagada.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Gerar as migrações',
        code: `laravel make:migration add_role_to_users_table
laravel make:migration create_menu_items_table
laravel make:migration create_orders_table
laravel make:migration create_order_items_table
laravel migrate`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'database/migrations: users e menu_items',
        code: `func addRoleToUsersTable(ctx context.Context) error {
    return schema.Alter(ctx, "users", func(table *schema.Blueprint) {
        table.String("role").Length(20).Default("customer")
        table.String("api_token").Length(64).Nullable().Unique() // hash SHA-256 em hex
    })
}

func createMenuItemsTable(ctx context.Context) error {
    return schema.Create(ctx, "menu_items", func(table *schema.Blueprint) {
        table.ID()
        table.String("name").Unique()
        table.Text("description").Nullable()
        table.String("category").Length(50)
        table.BigInteger("price_cents")
        table.Boolean("available").Default(true)
        table.Timestamps()

        table.Index("available", "category")
        table.Check("menu_items_price_cents_check", "price_cents > 0")
    })
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'database/migrations: orders e order_items',
        code: `func createOrdersTable(ctx context.Context) error {
    return schema.Create(ctx, "orders", func(table *schema.Blueprint) {
        table.ID()
        table.ForeignID("user_id").Constrained().RestrictOnDelete()
        table.String("status").Length(20).Default("pending")
        table.BigInteger("total_cents")
        table.Text("notes").Nullable()
        table.Timestamps()

        table.Index("user_id", "created_at")
        table.Check("orders_status_check",
            "status in ('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled')")
        table.Check("orders_total_cents_check", "total_cents >= 0")
    })
}

func createOrderItemsTable(ctx context.Context) error {
    return schema.Create(ctx, "order_items", func(table *schema.Blueprint) {
        table.ID()
        table.ForeignID("order_id").Constrained().CascadeOnDelete()
        table.ForeignID("menu_item_id").Constrained().RestrictOnDelete()
        table.Integer("quantity")
        table.BigInteger("unit_price_cents")
        table.Timestamps()

        table.Check("order_items_quantity_check", "quantity between 1 and 20")
    })
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'database/migrations/migrations.go',
        code: `var All = []db.Migration{
    // ... migrações que a aplicação nova já traz (users, cache, jobs)
    {Name: "2026_12_01_090000_add_role_to_users_table", Run: addRoleToUsersTable},
    {Name: "2026_12_01_090100_create_menu_items_table", Run: createMenuItemsTable},
    {Name: "2026_12_01_090200_create_orders_table", Run: createOrdersTable},
    {Name: "2026_12_01_090300_create_order_items_table", Run: createOrderItemsTable},
}`,
      },
      {
        type: 'note',
        text: '`menu_item_id` usa `RestrictOnDelete`: um item que já foi encomendado não pode ser apagado, porque as encomendas antigas deixariam de fazer sentido. A API traduz essa falha num `409` e sugere marcar o item como indisponível. O estado fica numa coluna de texto com `CHECK` (há também `table.Enum`, mas texto + check mantém o mesmo esquema da versão Rust).',
      },
      {
        type: 'note',
        text: 'A coluna `api_token` não faz parte da tabela `users` por omissão: é o que o guard da documentação de autenticação pressupõe. A documentação não traz emissão de tokens; veremos um helper nosso na lição do menu.',
      },
    ],
    exercise: {
      prompt:
        'Escreve `createOrderItemsTable`: `order_id` com cascata ao apagar, `menu_item_id` com restrição ao apagar, `quantity` inteiro, `unit_price_cents` BIGINT e timestamps.',
      starter: `func createOrderItemsTable(ctx context.Context) error {
    return schema.Create(ctx, "order_items", func(table *schema.Blueprint) {
        table.ID()
        // TODO
    })
}`,
      checks: [
        { pattern: 'table\\.ForeignID\\(\\s*"order_id"\\s*\\)\\s*\\.Constrained\\(\\)\\s*\\.CascadeOnDelete\\(\\)', hint: 'Falta `table.ForeignID("order_id").Constrained().CascadeOnDelete()`.' },
        { pattern: 'table\\.ForeignID\\(\\s*"menu_item_id"\\s*\\)\\s*\\.Constrained\\(\\)\\s*\\.RestrictOnDelete\\(\\)', hint: 'Falta `table.ForeignID("menu_item_id").Constrained().RestrictOnDelete()`.' },
        { pattern: 'table\\.Integer\\(\\s*"quantity"\\s*\\)', hint: 'Falta `table.Integer("quantity")`.' },
        { pattern: 'table\\.BigInteger\\(\\s*"unit_price_cents"\\s*\\)', hint: 'Falta `table.BigInteger("unit_price_cents")`.' },
        { pattern: 'table\\.Timestamps\\(\\)', hint: 'Falta `table.Timestamps()`.' },
      ],
      solution: `func createOrderItemsTable(ctx context.Context) error {
    return schema.Create(ctx, "order_items", func(table *schema.Blueprint) {
        table.ID()
        table.ForeignID("order_id").Constrained().CascadeOnDelete()
        table.ForeignID("menu_item_id").Constrained().RestrictOnDelete()
        table.Integer("quantity")
        table.BigInteger("unit_price_cents")
        table.Timestamps()
    })
}`,
    },
    quiz: [
      {
        q: 'Porque se acrescenta `role` com `schema.Alter` em vez de editar a migração de `users`?',
        options: [
          'Porque `schema.Create` não aceita defaults',
          'Porque uma migração que já correu não volta a correr se for editada',
          'Porque `users` é só de leitura',
          'Por convenção, sem efeito prático',
        ],
        answer: 1,
        why: 'As migrações são registadas por nome; editar uma que já correu não tem efeito em bases de dados que já a executaram.',
      },
      {
        q: 'O que acontece aos `order_items` quando se apaga a encomenda?',
        options: ['Ficam órfãos', 'São apagados (CascadeOnDelete)', 'O DELETE falha', 'O order_id passa a NULL'],
        answer: 1,
        why: '`order_id` foi criado com `CascadeOnDelete()`.',
      },
    ],
  },
  {
    slug: 'api-modelos',
    part: PART,
    title: 'Modelos e relações',
    summary: 'User com role, MenuItem, Order e OrderItem com belongs_to/has_many e defaults da base de dados.',
    source: { label: 'Models: Relationships', url: `${DOCS}/model-relationships` },
    blocks: [
      {
        type: 'p',
        text: 'Cada modelo é uma struct com um campo por coluna. As colunas com default na base de dados (`role`, `status`, `available`) levam a tag `db:",default"` para que `model.Create` as omita quando estão a zero e leia de volta o valor que a base de dados atribuiu.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'models/user.go (acrescentos ao modelo da aplicação nova)',
        code: `type User struct {
    ID              int64      \`json:"id"\`
    Name            string     \`json:"name"\`
    Email           string     \`json:"email"\`
    EmailVerifiedAt *time.Time \`json:"email_verified_at"\`
    Role            Role       \`json:"role" db:",default"\`
    Password        string     \`json:"-"\`
    RememberToken   *string    \`json:"-"\`
    APIToken        *string    \`json:"-" db:"api_token"\`
    CreatedAt       time.Time  \`json:"created_at"\`
    UpdatedAt       time.Time  \`json:"updated_at"\`

    Orders []Order \`json:"orders,omitzero" model:"has_many"\`
}

func (u User) IsStaff() bool {
    return u.Role == RoleStaff
}

// Para o canal de email das notificações
func (u User) MailAddress() mail.Address {
    return mail.Address{Name: u.Name, Email: u.Email}
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'models/menu_item.go',
        code: `type MenuItem struct {
    ID          int64     \`json:"id"\`
    Name        string    \`json:"name"\`
    Description *string   \`json:"description"\`
    Category    string    \`json:"category"\`
    PriceCents  int64     \`json:"price_cents"\`
    Available   *bool     \`json:"available" db:",default"\`
    CreatedAt   time.Time \`json:"created_at"\`
    UpdatedAt   time.Time \`json:"updated_at"\`
}`,
      },
      {
        type: 'note',
        text: 'Porquê `*bool` em `Available`? Com `db:",default"`, um `bool` a `false` é o valor zero e seria omitido do INSERT, por isso a base de dados poria `true`: nunca conseguirias criar um item indisponível. A documentação recomenda exactamente isto: ponteiro quando precisas de escrever o valor zero numa coluna com default (`nil` usa o default, `new(false)` escreve `false`).',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'models/order.go e models/order_item.go',
        code: `type Order struct {
    ID         int64       \`json:"id"\`
    UserID     int64       \`json:"user_id"\`
    Status     OrderStatus \`json:"status" db:",default"\`
    TotalCents int64       \`json:"total_cents"\`
    Notes      *string     \`json:"notes"\`
    CreatedAt  time.Time   \`json:"created_at"\`
    UpdatedAt  time.Time   \`json:"updated_at"\`

    User  *User       \`json:"user,omitzero" model:"belongs_to"\`
    Items []OrderItem \`json:"items,omitzero" model:"has_many"\`
}

type OrderItem struct {
    ID             int64     \`json:"id"\`
    OrderID        int64     \`json:"order_id"\`
    MenuItemID     int64     \`json:"menu_item_id"\`
    Quantity       int       \`json:"quantity"\`
    UnitPriceCents int64     \`json:"unit_price_cents"\`
    CreatedAt      time.Time \`json:"created_at"\`
    UpdatedAt      time.Time \`json:"updated_at"\`

    MenuItem *MenuItem \`json:"menu_item,omitzero" model:"belongs_to"\`
}`,
      },
      {
        type: 'p',
        text: 'As convenções fazem o resto: `MenuItem` mapeia para `menu_items`, `OrderItem` para `order_items`; a relação `Items` (nome `items`) procura `order_id` em `order_items`; `MenuItem` em `OrderItem` lê `menu_item_id`. Assim `With("items.menu_item")` carrega uma encomenda com os itens e o produto de cada linha em três queries.',
      },
    ],
    exercise: {
      prompt:
        'Completa `Order`: `Status` do tipo `OrderStatus` com default da base de dados, a relação `User` (belongs_to) e a relação `Items` (has_many de `OrderItem`), ambas com `omitzero` no JSON.',
      starter: `type Order struct {
    ID         int64     \`json:"id"\`
    UserID     int64     \`json:"user_id"\`
    TotalCents int64     \`json:"total_cents"\`
    Notes      *string   \`json:"notes"\`
    CreatedAt  time.Time \`json:"created_at"\`
    UpdatedAt  time.Time \`json:"updated_at"\`
    // TODO: Status, User, Items
}`,
      checks: [
        { pattern: 'Status\\s+OrderStatus\\s+`json:"status"\\s+db:",default"`', hint: 'Declara `Status OrderStatus` com a tag `json:"status" db:",default"`.' },
        { pattern: 'User\\s+\\*User\\s+`json:"user,omitzero"\\s+model:"belongs_to"`', hint: 'Declara `User *User` com `json:"user,omitzero" model:"belongs_to"`.' },
        { pattern: 'Items\\s+\\[\\]OrderItem\\s+`json:"items,omitzero"\\s+model:"has_many"`', hint: 'Declara `Items []OrderItem` com `json:"items,omitzero" model:"has_many"`.' },
      ],
      solution: `type Order struct {
    ID         int64       \`json:"id"\`
    UserID     int64       \`json:"user_id"\`
    Status     OrderStatus \`json:"status" db:",default"\`
    TotalCents int64       \`json:"total_cents"\`
    Notes      *string     \`json:"notes"\`
    CreatedAt  time.Time   \`json:"created_at"\`
    UpdatedAt  time.Time   \`json:"updated_at"\`

    User  *User       \`json:"user,omitzero" model:"belongs_to"\`
    Items []OrderItem \`json:"items,omitzero" model:"has_many"\`
}`,
    },
    quiz: [
      {
        q: 'Que coluna usa a relação `Items []OrderItem` com `model:"has_many"` em `Order`?',
        options: ['`items_id` em orders', '`order_id` em order_items', '`id` em order_items', '`order_item_id` em orders'],
        answer: 1,
        why: 'Por convenção, a chave estrangeira na tabela relacionada é o nome do tipo em snake case seguido de `_id`: `order_id`.',
      },
      {
        q: 'O que faz `db:",default"` num campo a zero durante `model.Create`?',
        options: [
          'Escreve o valor zero',
          'Omite a coluna do INSERT e lê de volta o default da base de dados',
          'Falha a validação',
          'Usa o default definido na tag json',
        ],
        answer: 1,
        why: 'É o comportamento documentado: a coluna é omitida, aplica-se o default e o valor guardado é lido para a struct.',
      },
    ],
  },
  {
    slug: 'api-menu',
    part: PART,
    title: 'Menu: rotas, validação e acesso de staff',
    summary: 'Guard de API, middleware de staff, listagem paginada com filtro e CRUD validado do menu.',
    source: { label: 'Middleware', url: `${DOCS}/middleware` },
    blocks: [
      {
        type: 'p',
        text: 'Todas as rotas vivem em `routes/api.go`. O menu é público; tudo o resto passa por `auth.Via(apitokens.User)`, o guard que lê o bearer token. Dentro desse grupo, as rotas de gestão do menu têm ainda o middleware `roles.Staff{}`. Grupos aninhados correm primeiro o middleware do grupo exterior.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'routes/api.go',
        code: `package routes

import (
    "go.laravel.com/auth"
    "go.laravel.com/config"
    "go.laravel.com/middleware"
    "go.laravel.com/routing"

    "app/handlers/apitokens"
    "app/handlers/menu"
    "app/handlers/orders"
    "app/roles"
)

func API(route *routing.Router, cfg *config.Config) {
    route.Get("/menu", menu.Index)

    route.Middleware(auth.Via(apitokens.User), middleware.ThrottlePerMinute(60)).Group(func(route *routing.Router) {
        route.Post("/orders", orders.Store)
        route.Get("/orders", orders.Index)
        route.Get("/orders/{order}", orders.Show).Where("order", routing.Number)
        route.Patch("/orders/{order}/status", orders.UpdateStatus).Where("order", routing.Number)

        route.Middleware(roles.Staff{}).Group(func(route *routing.Router) {
            route.Post("/menu", menu.Store)
            route.Put("/menu/{item}", menu.Update).Where("item", routing.Number)
            route.Delete("/menu/{item}", menu.Destroy).Where("item", routing.Number)
        })
    })
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'roles/staff.go e handlers/apitokens/apitokens.go',
        code: `package roles

// Staff só deixa passar utilizadores com role "staff". Corre depois de auth.Via.
type Staff struct{}

func (Staff) Handle(r *web.Request, next web.Next) *web.Response {
    user := r.User[models.User]()
    if user == nil || !user.IsStaff() {
        return web.Abortf(http.StatusForbidden, "Only staff can manage the menu.")
    }

    return next(r)
}

package apitokens

// O guard da documentação: procura o utilizador pelo hash SHA-256 do bearer token.
func User(r *web.Request) (*models.User, error) {
    token := r.BearerToken()
    if token == "" {
        return nil, nil
    }
    sum := sha256.Sum256([]byte(token))

    user, err := model.Query[models.User]().Where("api_token", "=", hex.EncodeToString(sum[:])).First(r)

    return auth.Found(&user, err)
}

// Helper nosso (fora da documentação): emite um token e guarda só o hash.
func Issue(ctx context.Context, user *models.User) (string, error) {
    token := rand.Text()
    sum := sha256.Sum256([]byte(token))

    err := model.Update(ctx, user, db.Values{"api_token": hex.EncodeToString(sum[:])})

    return token, err
}`,
      },
      {
        type: 'note',
        text: 'Limites da documentação: não há emissão de tokens de API nem um sistema de papéis. O guard (`auth.Via` + `r.BearerToken`) e o padrão de middleware estão documentados; `apitokens.Issue` (com `crypto/rand`) e a coluna `role` são nossos. Para regras que dependem de um registo (ver/alterar uma encomenda) usaremos policies; para "só staff" num grupo de rotas, um middleware é mais simples.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'handlers/menu/menu.go: listagem pública',
        code: `type MenuFilters struct {
    Category string \`json:"category"\`
}

func Index(r *web.Request) *web.Response {
    filters, err := r.Query[MenuFilters]()
    if err != nil {
        return web.Fail(err)
    }

    query := model.Query[models.MenuItem]().
        WhereEq("available", true).
        OrderBy("category").
        OrderBy("name")
    if filters.Category != "" {
        query = query.WhereEq("category", filters.Category)
    }

    items, err := query.Paginate(r, r.Page(20))
    if err != nil {
        return web.Fail(err)
    }

    return web.JSON(items) // { "data": [...], "current_page": 1, "total": ..., ... }
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'handlers/menu/menu.go: criar, actualizar, apagar (staff)',
        code: `type StoreMenuItem struct {
    Name        string  \`json:"name"\`
    Description *string \`json:"description"\`
    Category    string  \`json:"category"\`
    PriceCents  int64   \`json:"price_cents"\`
    Available   *bool   \`json:"available"\`
}

func (f *StoreMenuItem) Rules() validation.Rules {
    return validation.For(f,
        rule.Field(&f.Name, rule.Required, rule.Max(255), model.Unique[models.MenuItem]()),
        rule.Field(&f.Description, rule.Max(1000)),
        rule.Field(&f.Category, rule.Required, rule.Max(50)),
        rule.Field(&f.PriceCents, rule.Required, rule.Min(1)),
    )
}

func Store(r *web.Request) *web.Response {
    form, err := r.Validate[StoreMenuItem]()
    if err != nil {
        return web.Fail(err)
    }

    item := models.MenuItem{
        Name: form.Name, Description: form.Description, Category: form.Category,
        PriceCents: form.PriceCents, Available: form.Available, // nil -> default true
    }
    if err := model.Create(r, &item); err != nil {
        return web.Fail(err)
    }

    return web.Created(item)
}

type UpdateMenuItem struct {
    Name        string                    \`json:"name"\`
    Description *string                   \`json:"description"\`
    Category    string                    \`json:"category"\`
    PriceCents  int64                     \`json:"price_cents"\`
    Available   validation.Sometimes[bool] \`json:"available"\`
}

func (f *UpdateMenuItem) Rules(r *web.Request) (validation.Rules, error) {
    item, err := model.FromRoute[models.MenuItem](r, "item")
    if err != nil {
        return nil, err
    }

    return validation.For(f,
        rule.Field(&f.Name, rule.Required, rule.Max(255), model.Unique[models.MenuItem]().Ignore(item)),
        rule.Field(&f.Description, rule.Max(1000)),
        rule.Field(&f.Category, rule.Required, rule.Max(50)),
        rule.Field(&f.PriceCents, rule.Required, rule.Min(1)),
    ), nil
}

func Update(r *web.Request) *web.Response {
    item, err := model.FromRoute[models.MenuItem](r, "item")
    if err != nil {
        return web.Fail(err)
    }

    form, err := r.Validate[UpdateMenuItem]()
    if err != nil {
        return web.Fail(err)
    }

    if err := model.Update(r, &item, db.Values{
        "name": form.Name, "description": form.Description, "category": form.Category,
        "price_cents": form.PriceCents, "available": form.Available,
    }); err != nil {
        return web.Fail(err)
    }

    return web.JSON(item)
}

func Destroy(r *web.Request) *web.Response {
    item, err := model.FromRoute[models.MenuItem](r, "item")
    if err != nil {
        return web.Fail(err)
    }

    err = model.Delete(r, &item)
    if db.FailureOf(err) == db.ForeignKeyViolation {
        return web.Abortf(http.StatusConflict, "Item #%d is part of existing orders; mark it unavailable instead.", item.ID)
    }
    if err != nil {
        return web.Fail(err)
    }

    return web.NoContent()
}`,
      },
    ],
    exercise: {
      prompt:
        'Implementa `Index`: só itens disponíveis, filtro opcional por `category` vindo da query string, e paginação de 20 por página devolvida em JSON.',
      starter: `func Index(r *web.Request) *web.Response {
    filters, err := r.Query[MenuFilters]()
    if err != nil {
        return web.Fail(err)
    }

    // TODO: query, filtro, paginação, resposta
}`,
      checks: [
        { pattern: 'model\\.Query\\[models\\.MenuItem\\]\\(\\)[\\s\\S]*?\\.WhereEq\\(\\s*"available"\\s*,\\s*true\\s*\\)', hint: 'Começa com `model.Query[models.MenuItem]().WhereEq("available", true)`.' },
        { pattern: 'if\\s+filters\\.Category\\s*!=\\s*""', hint: 'Só filtra quando `filters.Category != ""`.' },
        { pattern: '\\.WhereEq\\(\\s*"category"\\s*,\\s*filters\\.Category\\s*\\)', hint: 'Filtra com `.WhereEq("category", filters.Category)`.' },
        { pattern: '\\.Paginate\\(\\s*r\\s*,\\s*r\\.Page\\(\\s*20\\s*\\)\\s*\\)', hint: 'Pagina com `.Paginate(r, r.Page(20))`.' },
        { pattern: 'return\\s+web\\.JSON\\(\\s*items\\s*\\)', hint: 'Responde com `web.JSON(items)`.' },
      ],
      solution: `func Index(r *web.Request) *web.Response {
    filters, err := r.Query[MenuFilters]()
    if err != nil {
        return web.Fail(err)
    }

    query := model.Query[models.MenuItem]().WhereEq("available", true).OrderBy("name")
    if filters.Category != "" {
        query = query.WhereEq("category", filters.Category)
    }

    items, err := query.Paginate(r, r.Page(20))
    if err != nil {
        return web.Fail(err)
    }

    return web.JSON(items)
}`,
    },
    quiz: [
      {
        q: 'Um cliente autenticado (role customer) faz `POST /api/menu`. O que recebe?',
        options: ['201', '401', '403 do middleware `roles.Staff`', '422'],
        answer: 2,
        why: '`auth.Via` encontra o utilizador, mas `roles.Staff` recusa com `web.Abortf(http.StatusForbidden, ...)`.',
      },
      {
        q: 'Porque é que `UpdateMenuItem` usa `model.Unique[models.MenuItem]().Ignore(item)`?',
        options: [
          'Para permitir nomes duplicados',
          'Porque a própria linha já tem o nome actual e seria dada como repetida',
          'Por desempenho',
          'Porque `Unique` não funciona em PUT',
        ],
        answer: 1,
        why: 'Sem `Ignore`, actualizar um item mantendo o mesmo nome falharia a validação contra a sua própria linha.',
      },
      {
        q: 'O que faz `validation.Sometimes[bool]` em `db.Values`?',
        options: [
          'Escreve sempre `false`',
          'Omite a coluna se o pedido não enviou o campo',
          'Torna o campo obrigatório',
          'Converte texto em bool',
        ],
        answer: 1,
        why: 'Campos `Sometimes` presentes são desembrulhados; os que o pedido deixou de fora são omitidos do UPDATE.',
      },
    ],
  },
  {
    slug: 'api-encomendas',
    part: PART,
    title: 'Criar encomendas numa transacção',
    summary: 'Validar linhas, congelar o preço unitário, calcular o total no servidor e gravar tudo atomicamente.',
    source: { label: 'Database: Getting Started', url: `${DOCS}/database` },
    blocks: [
      {
        type: 'p',
        text: 'Criar uma encomenda são várias escritas (a encomenda e as suas linhas) que têm de ter sucesso juntas. Além disso, **o cliente nunca envia preços**: enviamos apenas `menu_item_id` e `quantity`, e o servidor lê o preço actual, guarda-o em `unit_price_cents` (o preço pode mudar amanhã, a encomenda não) e calcula `total_cents`.',
      },
      {
        type: 'code',
        lang: 'json',
        title: 'POST /api/orders',
        code: `{
    "items": [
        { "menu_item_id": 1, "quantity": 2 },
        { "menu_item_id": 4, "quantity": 1 }
    ],
    "notes": "Sem cebola, por favor."
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'handlers/orders/store.go: validação',
        code: `type OrderLine struct {
    MenuItemID int64 \`json:"menu_item_id"\`
    Quantity   int   \`json:"quantity"\`
}

// Uma slice de structs com Rules valida cada item (erros em items.0.quantity, ...).
func (l *OrderLine) Rules() validation.Rules {
    return validation.For(l,
        rule.Field(&l.MenuItemID, rule.Required, model.Exists[models.MenuItem]().Where("available", true)),
        rule.Field(&l.Quantity, rule.Required, rule.Between(1, 20)),
    )
}

type StoreOrder struct {
    Items []OrderLine \`json:"items"\`
    Notes *string     \`json:"notes"\`
}

func (f *StoreOrder) Rules() validation.Rules {
    return validation.For(f,
        rule.Field(&f.Items, rule.Required, rule.Min(1), rule.Max(20)),
        rule.Field(&f.Notes, rule.Max(500)),
    )
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'handlers/orders/store.go: transacção',
        code: `func Store(r *web.Request) *web.Response {
    form, err := r.Validate[StoreOrder]()
    if err != nil {
        return web.Fail(err) // 422 com items.N.campo
    }

    customer := r.User[models.User]()
    order, err := db.TransactionValue(r, func(ctx context.Context) (models.Order, error) {
        return placeOrder(ctx, customer.ID, form.Items, form.Notes)
    })
    if err != nil {
        return web.Fail(err)
    }

    return web.Created(order) // 201
}

func placeOrder(ctx context.Context, userID int64, lines []OrderLine, notes *string) (models.Order, error) {
    ids := make([]int64, 0, len(lines))
    for _, line := range lines {
        ids = append(ids, line.MenuItemID)
    }

    // Relemos dentro da transacção: o item pode ter ficado indisponível desde a validação.
    menu, err := model.Query[models.MenuItem]().WhereEq("available", true).FindMany(ctx, ids)
    if err != nil {
        return models.Order{}, err
    }
    byID := make(map[int64]models.MenuItem, len(menu))
    for _, item := range menu {
        byID[item.ID] = item
    }

    var total int64
    items := make([]models.OrderItem, 0, len(lines))
    for _, line := range lines {
        item, ok := byID[line.MenuItemID]
        if !ok {
            return models.Order{}, web.Errorf(http.StatusUnprocessableEntity,
                "Menu item %d is no longer available.", line.MenuItemID)
        }

        total += item.PriceCents * int64(line.Quantity)
        items = append(items, models.OrderItem{
            MenuItemID:     item.ID,
            Quantity:       line.Quantity,
            UnitPriceCents: item.PriceCents, // preço congelado
        })
    }

    order := models.Order{UserID: userID, TotalCents: total, Notes: notes}
    if err := model.Create(ctx, &order); err != nil {
        return models.Order{}, err // rollback
    }
    if err := model.CreateManyRelated(ctx, &order, "items", items); err != nil {
        return models.Order{}, err // rollback: a encomenda também desaparece
    }
    order.Items = items

    return order, nil
}`,
      },
      {
        type: 'note',
        text: 'Armadilha: dentro da função da transacção tudo tem de usar `ctx`. Um `model.Create(r, ...)` lá dentro correria fora da transacção e não seria desfeito. Repara também que `placeOrder` recebe `ctx` e devolve `error` (não `*web.Response`); por isso usa `web.Errorf` em vez de `web.Abortf`.',
      },
      {
        type: 'note',
        text: 'Duas falhas diferentes dão `422`: as regras (`model.Exists(...).Where("available", true)`) produzem erros por campo (`items.0.menu_item_id`), e a re-verificação dentro da transacção produz um `422` só com `message`, para o caso raro de o item mudar entre a validação e a escrita. Com `rule.Max(20)` limitamos também as queries de `Exists`, que correm uma por item.',
      },
    ],
    exercise: {
      prompt:
        'Completa o ciclo de `placeOrder`: soma ao total o preço do item vezes a quantidade, congela o preço em `UnitPriceCents`, e depois cria a encomenda e as linhas com o `ctx` da transacção.',
      starter: `var total int64
items := make([]models.OrderItem, 0, len(lines))
for _, line := range lines {
    item := byID[line.MenuItemID]
    // TODO: total e linha
}

order := models.Order{UserID: userID, TotalCents: total, Notes: notes}
// TODO: criar encomenda e linhas`,
      checks: [
        { pattern: 'total\\s*\\+=\\s*item\\.PriceCents\\s*\\*\\s*int64\\(\\s*line\\.Quantity\\s*\\)', hint: 'Soma `total += item.PriceCents * int64(line.Quantity)`.' },
        { pattern: 'UnitPriceCents:\\s*item\\.PriceCents', hint: 'Congela o preço com `UnitPriceCents: item.PriceCents`.' },
        { pattern: 'model\\.Create\\(\\s*ctx\\s*,\\s*&order\\s*\\)', hint: 'Cria a encomenda com `model.Create(ctx, &order)`.' },
        { pattern: 'model\\.CreateManyRelated\\(\\s*ctx\\s*,\\s*&order\\s*,\\s*"items"\\s*,\\s*items\\s*\\)', hint: 'Cria as linhas com `model.CreateManyRelated(ctx, &order, "items", items)`.' },
      ],
      solution: `var total int64
items := make([]models.OrderItem, 0, len(lines))
for _, line := range lines {
    item := byID[line.MenuItemID]
    total += item.PriceCents * int64(line.Quantity)
    items = append(items, models.OrderItem{
        MenuItemID:     item.ID,
        Quantity:       line.Quantity,
        UnitPriceCents: item.PriceCents,
    })
}

order := models.Order{UserID: userID, TotalCents: total, Notes: notes}
if err := model.Create(ctx, &order); err != nil {
    return models.Order{}, err
}
if err := model.CreateManyRelated(ctx, &order, "items", items); err != nil {
    return models.Order{}, err
}`,
    },
    quiz: [
      {
        q: 'Porque se guarda `unit_price_cents` em cada linha?',
        options: [
          'Para poupar um JOIN',
          'Para que a encomenda mantenha o preço pago mesmo que o menu mude depois',
          'Porque a FK o exige',
          'Para permitir que o cliente envie o preço',
        ],
        answer: 1,
        why: 'É um snapshot: o preço do menu pode mudar, a encomenda histórica não.',
      },
      {
        q: 'Se `CreateManyRelated` falhar, o que acontece à encomenda já inserida?',
        options: ['Fica gravada sem itens', 'É desfeita pelo rollback da transacção', 'Fica com status cancelled', 'É apagada por CASCADE'],
        answer: 1,
        why: 'A função devolve o erro, `db.TransactionValue` faz rollback e nada fica gravado.',
      },
      {
        q: 'Que resposta tem um pedido com 21 linhas?',
        options: ['201', '400', '422 com erro em `items`', '413'],
        answer: 2,
        why: '`rule.Max(20)` numa slice conta os itens; a falha de validação dá 422 com o erro no campo `items`.',
      },
    ],
  },
  {
    slug: 'api-estados',
    part: PART,
    title: 'Estados e regras de autorização',
    summary: 'Policies para ver e mudar o estado, listagem por papel e transições válidas com 422.',
    source: { label: 'Authorization', url: `${DOCS}/authorization` },
    blocks: [
      {
        type: 'p',
        text: 'Há duas perguntas diferentes: **quem pode** fazer a alteração (autorização, `403`) e **se a alteração faz sentido** no estado actual (regra de domínio, `422`). As primeiras ficam em policies; a segunda fica em `OrderStatus.CanBecome`, que desenhámos na primeira lição.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'policies/order.go',
        code: `package policies

func ViewOrder(order *models.Order) auth.Ability[models.User] {
    return func(_ context.Context, user *models.User) error {
        if user.IsStaff() || user.ID == order.UserID {
            return nil
        }

        return auth.Deny("You do not own this order.")
    }
}

// Staff: qualquer transição (a validade é verificada à parte).
// Dono: só cancelar, e só enquanto pending.
func ChangeOrderStatus(order *models.Order, next models.OrderStatus) auth.Ability[models.User] {
    return func(_ context.Context, user *models.User) error {
        if user.IsStaff() {
            return nil
        }
        if user.ID != order.UserID {
            return auth.Deny("You do not own this order.")
        }
        if next == models.StatusCancelled && order.Status == models.StatusPending {
            return nil
        }

        return auth.Deny("Customers may only cancel pending orders.")
    }
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'handlers/orders/orders.go: listar e mostrar',
        code: `func Index(r *web.Request) *web.Response {
    user := r.User[models.User]()

    query := model.Query[models.Order]().With("items").Latest("created_at").OrderByDesc("id")
    if !user.IsStaff() {
        query = query.WhereEq("user_id", user.ID)
    }

    orders, err := query.Paginate(r, r.Page(15))
    if err != nil {
        return web.Fail(err)
    }

    return web.JSON(orders)
}

func Show(r *web.Request) *web.Response {
    order, err := model.Query[models.Order]().With("items.menu_item").FromRoute(r, "order")
    if err != nil {
        return web.Fail(err) // 404
    }

    if err := auth.Authorize(r, policies.ViewOrder(&order)); err != nil {
        return web.Fail(err) // 403
    }

    return web.JSON(order)
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'handlers/orders/status.go',
        code: `type ChangeStatus struct {
    Status models.OrderStatus \`json:"status"\`
}

func (f *ChangeStatus) Rules() validation.Rules {
    return validation.For(f, rule.Field(&f.Status, rule.Required, rule.In(
        models.StatusPending, models.StatusConfirmed, models.StatusPreparing,
        models.StatusReady, models.StatusDelivered, models.StatusCancelled,
    )))
}

func UpdateStatus(r *web.Request) *web.Response {
    order, err := model.FromRoute[models.Order](r, "order")
    if err != nil {
        return web.Fail(err)
    }

    form, err := r.Validate[ChangeStatus]()
    if err != nil {
        return web.Fail(err)
    }

    if err := auth.Authorize(r, policies.ChangeOrderStatus(&order, form.Status)); err != nil {
        return web.Fail(err) // 403
    }

    if !order.Status.CanBecome(form.Status) {
        return web.Invalid("status", fmt.Sprintf("An order cannot go from %s to %s.", order.Status, form.Status))
    }

    err = db.Transaction(r, func(ctx context.Context) error {
        // Update condicional: só muda se ninguém mudou o estado entretanto.
        changed, err := model.Query[models.Order]().
            WhereEq("id", order.ID).
            WhereEq("status", order.Status).
            Update(ctx, db.Values{"status": form.Status})
        if err != nil {
            return err
        }
        if changed == 0 {
            return web.Errorf(http.StatusConflict, "Order #%d was changed by someone else.", order.ID)
        }

        if form.Status == models.StatusReady {
            return event.Dispatch(ctx, events.OrderReady{OrderID: order.ID})
        }

        return nil
    })
    if err != nil {
        return web.Fail(err)
    }

    if err := model.Refresh(r, &order); err != nil {
        return web.Fail(err)
    }

    return web.JSON(order)
}`,
      },
      {
        type: 'note',
        text: 'Concorrência: dois funcionários podem mudar a mesma encomenda ao mesmo tempo. A documentação mostra `LockForUpdate` no query builder (`db.Table`), mas não em queries de modelo; optámos por um update condicional (`WHERE id = ? AND status = ?`), que devolve o número de linhas alteradas: zero significa que alguém chegou primeiro, e respondemos `409`. Repara que updates por query não disparam eventos de modelo, por isso despachamos `OrderReady` explicitamente.',
      },
      {
        type: 'note',
        text: 'Ordem das verificações: validação do valor (`rule.In`, 422) → autorização (403) → transição (422 em `status`, via `web.Invalid`). Um cliente que tente `confirmed` recebe 403, mesmo que a transição fosse válida para o staff.',
      },
    ],
    exercise: {
      prompt:
        'Escreve a policy `ChangeOrderStatus`: staff pode sempre; quem não é dono recebe "You do not own this order."; o dono só pode cancelar enquanto a encomenda está `pending`, senão "Customers may only cancel pending orders.".',
      starter: `func ChangeOrderStatus(order *models.Order, next models.OrderStatus) auth.Ability[models.User] {
    return func(_ context.Context, user *models.User) error {
        // TODO
        return nil
    }
}`,
      checks: [
        { pattern: 'if\\s+user\\.IsStaff\\(\\)\\s*\\{\\s*return\\s+nil\\s*\\}', hint: 'Começa por `if user.IsStaff() { return nil }`.' },
        { pattern: 'user\\.ID\\s*!=\\s*order\\.UserID[\\s\\S]*?auth\\.Deny\\(\\s*"You do not own this order\\."\\s*\\)', hint: 'Recusa quem não é dono: `user.ID != order.UserID` → `auth.Deny("You do not own this order.")`.' },
        { pattern: 'next\\s*==\\s*models\\.StatusCancelled\\s*&&\\s*order\\.Status\\s*==\\s*models\\.StatusPending', hint: 'O dono só pode `next == models.StatusCancelled && order.Status == models.StatusPending`.' },
        { pattern: 'auth\\.Deny\\(\\s*"Customers may only cancel pending orders\\."\\s*\\)', hint: 'No fim, `auth.Deny("Customers may only cancel pending orders.")`.' },
      ],
      solution: `func ChangeOrderStatus(order *models.Order, next models.OrderStatus) auth.Ability[models.User] {
    return func(_ context.Context, user *models.User) error {
        if user.IsStaff() {
            return nil
        }
        if user.ID != order.UserID {
            return auth.Deny("You do not own this order.")
        }
        if next == models.StatusCancelled && order.Status == models.StatusPending {
            return nil
        }

        return auth.Deny("Customers may only cancel pending orders.")
    }
}`,
    },
    quiz: [
      {
        q: 'Um funcionário pede `preparing` → `delivered`. Qual é a resposta?',
        options: ['200', '403', '422 com erro em `status`', '409'],
        answer: 2,
        why: 'O staff passa a policy, mas `CanBecome` recusa a transição e o handler devolve `web.Invalid("status", ...)`.',
      },
      {
        q: 'Um cliente tenta cancelar a sua encomenda já `confirmed`. Qual é a resposta?',
        options: ['200', '403', '422', '404'],
        answer: 1,
        why: 'O dono só pode cancelar enquanto `pending`; a policy recusa com 403.',
      },
      {
        q: 'Porque é que `GET /api/orders` não usa uma policy para filtrar?',
        options: [
          'Porque policies não funcionam em listas',
          'Porque o filtro é uma condição da query (`WhereEq("user_id", ...)`) consoante o papel',
          'Porque a listagem é pública',
          'Por desempenho apenas',
        ],
        answer: 1,
        why: 'Uma policy decide sobre um registo ou acção; numa listagem, o que muda é o conjunto de linhas, por isso restringe-se a query.',
      },
    ],
  },
  {
    slug: 'api-eventos-filas',
    part: PART,
    title: 'Encomenda pronta: evento, fila e notificação',
    summary: 'OrderReady despachado na transacção, listener que põe uma notificação em fila para o cliente.',
    source: { label: 'Events', url: `${DOCS}/events` },
    blocks: [
      {
        type: 'p',
        text: 'Quando uma encomenda passa a `ready`, o cliente deve receber um email. O handler não deve esperar pelo servidor de email, e não deve haver email se a alteração de estado for desfeita. Por isso: o handler despacha `OrderReady` **com o `ctx` da transacção** (o evento só corre depois do commit), o listener põe a notificação **na fila**, e um worker envia-a.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'events/order_ready.go e listeners',
        code: `package events

// Só IDs: o listener relê o que precisa, e o evento funciona igual num comando ou teste.
type OrderReady struct {
    OrderID int64
}

package listeners

func NotifyCustomer(ctx context.Context, e events.OrderReady) error {
    order, err := model.Query[models.Order]().With("user").Find(ctx, e.OrderID)
    if err != nil {
        return err
    }

    ready := notifications.OrderReady{OrderID: order.ID, TotalCents: order.TotalCents}

    return notification.Queue(ctx, ready, order.User)
}

// listeners/listeners.go
var All = []laravel.Listener{
    laravel.Listen(NotifyCustomer),
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'notifications/order_ready.go',
        code: `package notifications

type OrderReady struct {
    OrderID    int64
    TotalCents int64
}

// Messages não recebe ctx: tudo o que precisa vem nos campos.
func (n OrderReady) Messages(user *models.User) (notification.Messages, error) {
    return notification.Messages{
        Mail: mail.Message{
            Subject: fmt.Sprintf("Order #%d is ready", n.OrderID),
            Text: fmt.Sprintf("Hi %s, your order #%d (%d.%02d EUR) is ready for pickup.",
                user.Name, n.OrderID, n.TotalCents/100, n.TotalCents%100),
        },
    }, nil
}`,
      },
      {
        type: 'p',
        text: 'O destinatário vem de `User.MailAddress()` (definido em `models/user.go`). `notification.Queue` cria um job por notifiable e canal; em produção corre `./app queue:work` ao lado do servidor. Nos testes, `QUEUE_CONNECTION` é `sync` e o job corre logo.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Alternativa: listener em fila (o próprio listener corre num worker)',
        code: `type NotifyOrderReady struct {
    Order models.Order \`queue:"model"\`
}

func QueueOrderReady(e events.OrderReady) NotifyOrderReady {
    return NotifyOrderReady{Order: models.Order{ID: e.OrderID}}
}

func (j NotifyOrderReady) Handle(ctx context.Context) error {
    if err := model.Load(ctx, &j.Order, "user"); err != nil {
        return err
    }

    ready := notifications.OrderReady{OrderID: j.Order.ID, TotalCents: j.Order.TotalCents}

    return notification.Send(ctx, ready, j.Order.User)
}

var All = []laravel.Listener{
    laravel.ListenQueued(QueueOrderReady),
}`,
      },
      {
        type: 'note',
        text: 'Se despachasses com `r` em vez de `ctx` dentro de `db.Transaction`, o listener corria logo, antes do commit: o cliente podia ser notificado de uma alteração que acabou desfeita. Com `ctx`, eventos, jobs e notificações em fila esperam pelo commit e são descartados num rollback. Um erro de um listener depois do commit é reportado por `db.Transaction`, não devolvido: a encomenda já está `ready`.',
      },
    ],
    exercise: {
      prompt:
        'Escreve o listener `NotifyCustomer`: carrega a encomenda com o utilizador (`With("user")` + `Find`), põe em fila a notificação `OrderReady` para `order.User` e regista o listener em `listeners.All`.',
      starter: `func NotifyCustomer(ctx context.Context, e events.OrderReady) error {
    // TODO
    return nil
}

var All = []laravel.Listener{
    // TODO
}`,
      checks: [
        { pattern: 'model\\.Query\\[models\\.Order\\]\\(\\)\\s*\\.With\\(\\s*"user"\\s*\\)\\s*\\.Find\\(\\s*ctx\\s*,\\s*e\\.OrderID\\s*\\)', hint: 'Carrega com `model.Query[models.Order]().With("user").Find(ctx, e.OrderID)`.' },
        { pattern: 'notification\\.Queue\\(\\s*ctx\\s*,[\\s\\S]*?order\\.User\\s*\\)', hint: 'Põe em fila com `notification.Queue(ctx, ..., order.User)`.' },
        { pattern: 'notifications\\.OrderReady\\{', hint: 'Usa a notificação `notifications.OrderReady{...}`.' },
        { pattern: 'laravel\\.Listen\\(\\s*NotifyCustomer\\s*\\)', hint: 'Regista com `laravel.Listen(NotifyCustomer)` em `All`.' },
      ],
      solution: `func NotifyCustomer(ctx context.Context, e events.OrderReady) error {
    order, err := model.Query[models.Order]().With("user").Find(ctx, e.OrderID)
    if err != nil {
        return err
    }

    ready := notifications.OrderReady{OrderID: order.ID, TotalCents: order.TotalCents}

    return notification.Queue(ctx, ready, order.User)
}

var All = []laravel.Listener{
    laravel.Listen(NotifyCustomer),
}`,
    },
    quiz: [
      {
        q: 'Quando correm os listeners de um evento despachado com o `ctx` de `db.Transaction`?',
        options: ['Imediatamente', 'Depois do commit da transacção exterior', 'Só quando um worker os apanha', 'Nunca'],
        answer: 1,
        why: 'Eventos despachados dentro de uma transacção esperam pelo commit e são descartados se houver rollback.',
      },
      {
        q: 'Porque é que `Messages` recebe tudo pelos campos da notificação?',
        options: [
          'Porque não recebe `ctx` e não pode consultar a base de dados',
          'Por desempenho',
          'Porque o email é enviado pelo browser',
          'Porque o Laravel serializa a notificação em XML',
        ],
        answer: 0,
        why: 'A documentação diz que `Messages` não recebe contexto: carrega antes o que precisas e passa-o em campos.',
      },
    ],
  },
  {
    slug: 'api-testes',
    part: PART,
    title: 'Testes de funcionalidade da API',
    summary: 'Factories, menu, criação de encomenda, transição inválida, acesso proibido e notificação.',
    source: { label: 'Testing', url: `${DOCS}/testing` },
    blocks: [
      {
        type: 'p',
        text: 'Cada teste chama `tests.New(t)`, que constrói a aplicação com `RefreshDatabase` (cada cliente corre numa transacção nunca confirmada) e fila `sync`. `ActingAs` autentica sem correr o guard de tokens. Os pedidos JSON usam `GetJSON`, `PostJSON` e `PatchJSON`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'database/factories: menu_item.go e order.go',
        code: `var MenuItem = factory.New(func(fake *factory.Faker) models.MenuItem {
    return models.MenuItem{
        Name:       fake.Unique().Word(),
        Category:   fake.Pick("starters", "mains", "desserts"),
        PriceCents: int64(fake.Number(300, 2500)),
    }
})

var Order = factory.New(func(fake *factory.Faker) models.Order {
    return models.Order{TotalCents: 0}
}).For("user", User)

func Staff(_ *factory.Faker, user *models.User) {
    user.Role = models.RoleStaff
}

func Preparing(_ *factory.Faker, order *models.Order) {
    order.Status = models.StatusPreparing
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'tests/feature/menu_test.go',
        code: `func TestMenuListsOnlyAvailableItems(t *testing.T) {
    client := tests.New(t)
    client.Create(factories.MenuItem, func(m *models.MenuItem) { m.Name = "Bacalhau" })
    client.Create(factories.MenuItem, func(m *models.MenuItem) { m.Name = "Sopa"; m.Available = new(false) })

    client.GetJSON("/api/menu").
        AssertOK().
        AssertJSONCount("data", 1).
        AssertJSONPath("data.0.name", "Bacalhau")
}

func TestCustomersCannotChangeTheMenu(t *testing.T) {
    client := tests.New(t)
    customer := client.Create(factories.User)

    client.ActingAs(&customer).
        PostJSON("/api/menu", map[string]any{"name": "Prego", "category": "mains", "price_cents": 850}).
        AssertForbidden()
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'tests/feature/orders_test.go',
        code: `func TestCustomerPlacesAnOrder(t *testing.T) {
    client := tests.New(t)
    customer := client.Create(factories.User)
    soup := client.Create(factories.MenuItem, func(m *models.MenuItem) { m.PriceCents = 450 })

    client.ActingAs(&customer).
        PostJSON("/api/orders", map[string]any{
            "items": []map[string]any{{"menu_item_id": soup.ID, "quantity": 2}},
        }).
        AssertCreated().
        AssertJSONPath("status", "pending").
        AssertJSONPathWhere("total_cents", func(total int64) bool { return total == 900 }).
        AssertJSONCount("items", 1)

    client.AssertDatabaseHas("order_items", db.Values{"menu_item_id": soup.ID, "unit_price_cents": 450})
}

func TestUnavailableItemsAreRejected(t *testing.T) {
    client := tests.New(t)
    customer := client.Create(factories.User)
    gone := client.Create(factories.MenuItem, func(m *models.MenuItem) { m.Available = new(false) })

    client.ActingAs(&customer).
        PostJSON("/api/orders", map[string]any{
            "items": []map[string]any{{"menu_item_id": gone.ID, "quantity": 1}},
        }).
        AssertUnprocessable().
        AssertInvalid("items.0.menu_item_id")
}

func TestInvalidTransitionIsRejected(t *testing.T) {
    client := tests.New(t)
    staff := client.Create(factories.User.State(factories.Staff))
    order := client.Create(factories.Order)

    client.ActingAs(&staff).
        PatchJSON(fmt.Sprintf("/api/orders/%d/status", order.ID), map[string]any{"status": "delivered"}).
        AssertUnprocessable().
        AssertInvalid("status")
}

func TestCustomersCannotSeeOtherOrders(t *testing.T) {
    client := tests.New(t)
    order := client.Create(factories.Order)
    stranger := client.Create(factories.User)

    client.ActingAs(&stranger).
        GetJSON(fmt.Sprintf("/api/orders/%d", order.ID)).
        AssertForbidden()
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Encomenda pronta notifica o cliente',
        code: `func TestReadyOrderNotifiesTheCustomer(t *testing.T) {
    client := tests.New(t)
    staff := client.Create(factories.User.State(factories.Staff))
    order := client.Create(factories.Order.State(factories.Preparing))
    sent := notificationtest.New(client)

    client.ActingAs(&staff).
        PatchJSON(fmt.Sprintf("/api/orders/%d/status", order.ID), map[string]any{"status": "ready"}).
        AssertOK().
        AssertJSONPath("status", "ready")

    sent.AssertSentTo(order.User, func(n notificationtest.Sent[notifications.OrderReady]) bool {
        return n.Notification.OrderID == order.ID && n.Queued && n.Mail != nil
    })
}`,
      },
      {
        type: 'note',
        text: 'Cria os registos de que o teste precisa **antes** de instalar fakes como `eventtest.New` ou `notificationtest.New`, para que o fake só registe o que o pedido fez. A notificação é testada com o fake, sem servidor de email; o fake continua a construir e validar a mensagem como um envio real.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Correr',
        code: `go test ./tests/feature -run Order
go test -race ./...`,
      },
    ],
    exercise: {
      prompt:
        'Escreve `TestCustomersCannotSeeOtherOrders`: cria uma encomenda (com o seu próprio dono pela factory), cria outro utilizador e verifica que esse utilizador recebe `403` em `GET /api/orders/{id}`.',
      starter: `func TestCustomersCannotSeeOtherOrders(t *testing.T) {
    // TODO
}`,
      checks: [
        { pattern: 'client\\s*:=\\s*tests\\.New\\(\\s*t\\s*\\)', hint: 'Começa com `client := tests.New(t)`.' },
        { pattern: 'order\\s*:=\\s*client\\.Create\\(\\s*factories\\.Order\\s*\\)', hint: 'Cria a encomenda com `client.Create(factories.Order)`.' },
        { pattern: 'stranger\\s*:=\\s*client\\.Create\\(\\s*factories\\.User\\s*\\)', hint: 'Cria o outro utilizador com `stranger := client.Create(factories.User)`.' },
        { pattern: 'client\\.ActingAs\\(\\s*&stranger\\s*\\)\\s*\\.\\s*GetJSON\\([\\s\\S]*?order\\.ID[\\s\\S]*?\\.\\s*AssertForbidden\\(\\)', hint: 'Faz `client.ActingAs(&stranger).GetJSON(...order.ID...).AssertForbidden()`.' },
      ],
      solution: `func TestCustomersCannotSeeOtherOrders(t *testing.T) {
    client := tests.New(t)
    order := client.Create(factories.Order)
    stranger := client.Create(factories.User)

    client.ActingAs(&stranger).
        GetJSON(fmt.Sprintf("/api/orders/%d", order.ID)).
        AssertForbidden()
}`,
    },
    quiz: [
      {
        q: 'Porque é que `ActingAs` funciona numa rota protegida por `auth.Via(apitokens.User)`?',
        options: [
          'Porque gera um token automaticamente',
          'Porque a documentação garante que `ActingAs` funciona com request guards, sem correr o guard',
          'Porque os testes desligam a autenticação',
          'Não funciona; é preciso enviar o header Authorization',
        ],
        answer: 1,
        why: 'A secção de autenticação diz que `ActingAs` também funciona em rotas protegidas por um request guard, sem o executar.',
      },
      {
        q: 'Como é que os dados de um teste não passam para o seguinte?',
        options: [
          'Cada teste apaga as tabelas no fim',
          '`RefreshDatabase`: o cliente corre numa transacção que nunca é confirmada',
          'Usa SQLite em memória',
          'Os testes correm em série',
        ],
        answer: 1,
        why: 'O `tests.New` da aplicação acrescenta `laraveltest.RefreshDatabase`; as alterações desaparecem quando o teste termina.',
      },
      {
        q: 'Que asserção verifica um 422 com erro num campo concreto?',
        options: ['`AssertStatus(400)`', '`AssertUnprocessable().AssertInvalid("status")`', '`AssertJSONMissing("status")`', '`AssertForbidden()`'],
        answer: 1,
        why: '`AssertInvalid` lê os erros da resposta 422 em JSON.',
      },
    ],
  },
]
