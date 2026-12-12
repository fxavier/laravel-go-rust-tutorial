export interface CompareRow {
  concept: string
  spring: string
  go: string
  rust: string
}

export const compareRows: CompareRow[] = [
  {
    concept: 'Registar uma rota',
    spring: '@GetMapping("/users") num @RestController',
    go: 'route.Get("/users", users.Index)',
    rust: 'route.get("/users", users::index);',
  },
  {
    concept: 'Parâmetro de caminho',
    spring: '@PathVariable Long id',
    go: 'r.PathInt("post") / model.FromRoute[T]',
    rust: 'Params(id): Params<u64> ou o próprio modelo',
  },
  {
    concept: 'Grupo + middleware',
    spring: '@RequestMapping("/admin") + SecurityFilterChain',
    go: 'route.Prefix("/admin").Middleware(auth.Authenticate{})',
    rust: 'route.prefix("/admin").middleware(Authenticate).group(|route| { ... })',
  },
  {
    concept: 'Validação',
    spring: '@Valid + @NotBlank / @Size',
    go: 'Rules() com rule.Field(&f.Title, rule.Required, rule.Max(255))',
    rust: '#[validate(required, max_length(255))] + Valid<T>',
  },
  {
    concept: 'Consulta ao modelo',
    spring: 'repository.findAll(spec) / JPQL',
    go: 'model.Query[models.Post]().WhereNotNull("published_at").Get(r)',
    rust: 'Post::query().filter(Post::votes.gt(100)).get().await?',
  },
  {
    concept: 'Teste HTTP',
    spring: '@SpringBootTest + MockMvc',
    go: 'tests.New(t).Get("/").AssertOK()',
    rust: '#[laravel::test] async fn ...(app: Application) { app.get("/").await.assert_ok(); }',
  },
  {
    concept: 'Arranque em dev',
    spring: 'mvn spring-boot:run / quarkus:dev',
    go: 'laravel dev (app + Vite + queue worker)',
    rust: 'laravel dev (app + queue worker)',
  },
]

export const officialNotes = [
  {
    label: 'Introducing Laravel Go',
    url: 'https://laravel.com/blog/introducing-laravel-for-go',
    text: 'Go idiomático sobre net/http, troca parte da "magia" sintáctica do Rust por compilação rápida e sintaxe simples.',
  },
  {
    label: 'Introducing Laravel Rust',
    url: 'https://laravel.com/blog/introducing-laravel-for-rust',
    text: 'Sobre Axum e Tokio, com tipos que apanham erros de modelo e de query à compilação.',
  },
]

// ---------------------------------------------------------------------------
// Síntese final: a API de encomendas em Spring Boot vs Laravel Go vs Laravel Rust.
// Os excertos Go e Rust NÃO são copiados: são lidos das lições (slug + título do bloco),
// por isso a síntese mostra sempre o mesmo código que as lições ensinam.
// ---------------------------------------------------------------------------

export interface BlockRef {
  slug: string
  block: string
}

export interface ApiTopic {
  title: string
  text: string
  spring: { title: string; code: string }
  go: BlockRef
  rust: BlockRef
}

export const apiTopics: ApiTopic[] = [
  {
    title: 'Rotas e controlo de acesso',
    text: 'Em Spring, as rotas vivem nas anotações dos controllers e o acesso numa `SecurityFilterChain` separada. Em Laravel Go e Rust, rotas, grupos e middleware de acesso estão num único ficheiro de rotas, por isso vês num sítio quem pode chamar o quê.',
    spring: {
      title: 'SecurityConfig.java + MenuController.java',
      code: `@Configuration
@EnableMethodSecurity
class SecurityConfig {
    @Bean
    SecurityFilterChain api(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())                // API stateless com bearer token
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.GET, "/api/menu").permitAll()
                .requestMatchers("/api/menu/**").hasRole("STAFF")
                .anyRequest().authenticated())
            .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
            .build();
    }
}

@RestController
@RequestMapping("/api/menu")
class MenuController {
    private final MenuItemRepository menu;

    MenuController(MenuItemRepository menu) { this.menu = menu; }

    @GetMapping
    Page<MenuItemResponse> index(@RequestParam(required = false) String category, Pageable page) {
        return menu.findAvailable(category, page).map(MenuItemResponse::from);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    MenuItemResponse store(@Valid @RequestBody MenuItemRequest req) { ... }
}`,
    },
    go: { slug: 'api-menu', block: 'routes/api.go' },
    rust: { slug: 'api-menu', block: 'src/routes/api.rs (a API completa)' },
  },
  {
    title: 'Estado da encomenda',
    text: 'As três versões guardam o estado como texto e mantêm a tabela de transições no domínio. Em Java, um `enum` com `switch` exaustivo; em Go, um tipo `string` com constantes (o compilador não garante exaustividade); em Rust, um `enum` cujo `match` o compilador obriga a cobrir por inteiro.',
    spring: {
      title: 'OrderStatus.java',
      code: `public enum OrderStatus {
    @JsonProperty("pending") PENDING,
    @JsonProperty("confirmed") CONFIRMED,
    @JsonProperty("preparing") PREPARING,
    @JsonProperty("ready") READY,
    @JsonProperty("delivered") DELIVERED,
    @JsonProperty("cancelled") CANCELLED;

    public boolean canBecome(OrderStatus next) {
        return switch (this) {
            case PENDING -> next == CONFIRMED || next == CANCELLED;
            case CONFIRMED -> next == PREPARING || next == CANCELLED;
            case PREPARING -> next == READY;
            case READY -> next == DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
    }
}

// Na entidade: @Enumerated(EnumType.STRING) para gravar "PENDING" e não 0.
// Para gravar em minúsculas como Go e Rust, usa um AttributeConverter.`,
    },
    go: { slug: 'api-desenho', block: 'models/order_status.go' },
    rust: { slug: 'api-desenho', block: 'src/models/order.rs: o estado como enum' },
  },
  {
    title: 'Criar uma encomenda numa transacção',
    text: 'O ponto em que os três mais diferem. Spring usa `@Transactional` num bean: a transacção é implícita, vem de um proxy, e falha em silêncio se chamares o método a partir da mesma classe. Laravel Go passa a transacção de forma explícita num `context.Context`. Laravel Rust embrulha a lógica em `db::transaction(async |_| ...)`: um `Err` devolvido com `?` faz rollback.',
    spring: {
      title: 'OrderService.java',
      code: `public record OrderLine(@NotNull Long menuItemId, @Min(1) @Max(20) int quantity) {}
public record CreateOrder(@NotEmpty @Size(max = 20) List<@Valid OrderLine> items, String notes) {}

@Service
class OrderService {
    private final MenuItemRepository menu;
    private final OrderRepository orders;

    OrderService(MenuItemRepository menu, OrderRepository orders) {
        this.menu = menu;
        this.orders = orders;
    }

    @Transactional
    public Order place(AppUser customer, CreateOrder req) {
        Order order = new Order(customer, req.notes());
        for (OrderLine line : req.items()) {
            MenuItem item = menu.findByIdAndAvailableTrue(line.menuItemId())
                .orElseThrow(() -> new InvalidField("items", "Menu item " + line.menuItemId() + " is no longer available."));
            order.addItem(item, line.quantity()); // congela price_cents e soma ao total_cents
        }
        return orders.save(order);                // cascade = ALL grava os order_items
    }
}

// InvalidField é nossa; um @RestControllerAdvice traduz para 422 { message, errors }.`,
    },
    go: { slug: 'api-encomendas', block: 'handlers/orders/store.go: transacção' },
    rust: { slug: 'api-encomendas', block: 'src/http/handlers/orders.rs: handler' },
  },
  {
    title: 'Transição de estado e autorização',
    text: 'Spring separa a autorização (`@PreAuthorize` ou um bean de política) da regra de negócio. As versões Laravel usam políticas documentadas para o 403 e devolvem 422 em `status` para transições inválidas, o mesmo contrato HTTP em todas.',
    spring: {
      title: 'OrderService.java (transição)',
      code: `@Transactional
public Order changeStatus(long id, OrderStatus next, AppUser user) {
    Order order = orders.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

    boolean ownerCancelling = order.getUserId().equals(user.getId())
        && next == OrderStatus.CANCELLED
        && order.getStatus() == OrderStatus.PENDING;
    if (!user.isStaff() && !ownerCancelling) {
        throw new AccessDeniedException("Customers may only cancel pending orders."); // 403
    }

    if (!order.getStatus().canBecome(next)) {
        throw new InvalidField("status", "An order cannot go from %s to %s.".formatted(order.getStatus(), next)); // 422
    }

    order.setStatus(next);                        // @Version na entidade → 409 em concorrência
    if (next == OrderStatus.READY) {
        events.publishEvent(new OrderReady(order.getId()));
    }
    return order;                                 // dirty checking grava no commit
}`,
    },
    go: { slug: 'api-estados', block: 'handlers/orders/status.go' },
    rust: { slug: 'api-estados', block: 'src/http/handlers/orders.rs: mudar estado' },
  },
  {
    title: 'Encomenda pronta: evento e notificação em fila',
    text: 'Spring publica um evento em memória e só o entrega depois do commit com `@TransactionalEventListener`; o trabalho assíncrono fica num thread pool (`@Async`), que se perde se o processo cair. Os dois Laravel enviam o trabalho para uma fila persistente (base de dados ou Redis) processada por um worker, o equivalente a juntar Spring com uma fila a sério (RabbitMQ, SQS, JobRunr).',
    spring: {
      title: 'OrderReadyListener.java',
      code: `public record OrderReady(long orderId) {}

@Component
class OrderReadyListener {
    private final OrderRepository orders;
    private final JavaMailSender mail;

    OrderReadyListener(OrderRepository orders, JavaMailSender mail) {
        this.orders = orders;
        this.mail = mail;
    }

    @Async                                         // thread pool, não uma fila persistente
    @TransactionalEventListener                    // por omissão: AFTER_COMMIT
    void on(OrderReady e) {
        Order order = orders.findWithUserById(e.orderId()).orElseThrow();
        var msg = new SimpleMailMessage();
        msg.setTo(order.getUser().getEmail());
        msg.setSubject("Order #%d is ready".formatted(order.getId()));
        msg.setText("Your order is ready for pickup.");
        mail.send(msg);
    }
}`,
    },
    go: { slug: 'api-eventos-filas', block: 'events/order_ready.go e listeners' },
    rust: { slug: 'api-eventos-filas', block: 'src/events.rs e o handler' },
  },
  {
    title: 'Testes de funcionalidade',
    text: 'Os três arrancam a aplicação inteira e falam HTTP em memória. Spring precisa de contexto (`@SpringBootTest`, `@AutoConfigureMockMvc`, utilizadores de teste) e o arranque do contexto é o custo dominante. Em Laravel, o cliente de teste e as factories vêm do framework e a base de dados é refrescada por teste.',
    spring: {
      title: 'OrderApiTests.java',
      code: `@SpringBootTest
@AutoConfigureMockMvc
@Transactional                                       // rollback no fim de cada teste
class OrderApiTests {
    @Autowired MockMvc mvc;
    @Autowired TestData data;                        // helper nosso: não há factories nativas

    @Test
    void invalidTransitionIsRejected() throws Exception {
        Order order = data.pendingOrder();
        mvc.perform(patch("/api/orders/{id}/status", order.getId())
                .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_STAFF")))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"status": "delivered"}
                    """))
            .andExpect(status().isUnprocessableEntity())
            .andExpect(jsonPath("$.errors.status").exists());
    }
}`,
    },
    go: { slug: 'api-testes', block: 'tests/feature/orders_test.go' },
    rust: { slug: 'api-testes', block: 'tests/orders.rs: estados, acesso e notificação' },
  },
]

export interface Criterion {
  criterion: string
  spring: string
  go: string
  rust: string
}

/** Comparação qualitativa. Sem números: mede no teu caso (ver nota na página). */
export const criteria: Criterion[] = [
  {
    criterion: 'Maturidade',
    spring: 'Mais de 20 anos, produção em todo o lado, LTS e suporte comercial.',
    go: 'Beta público (Dez 2026). A linguagem Go é madura; o framework ainda muda.',
    rust: 'Beta público (Dez 2026). Assenta em Axum e Tokio, que são maduros; o framework ainda muda.',
  },
  {
    criterion: 'Código para a mesma API',
    spring: 'Mais ficheiros e cerimónia: entidade, repositório, DTO, serviço, controller, advice, configuração de segurança.',
    go: 'Explícito e verboso no tratamento de erros (`if err != nil`), mas com pouca configuração. Tokens e papéis são código nosso.',
    rust: 'O mais compacto nos handlers (extractors, `?`, macros), à custa de tipos e macros mais densos de ler.',
  },
  {
    criterion: 'Onde os erros aparecem',
    spring: 'Muitos em runtime: queries derivadas, proxies `@Transactional`, configuração de beans.',
    go: 'Compilação apanha tipos; nomes de colunas são strings (`WhereEq("status", ...)`) e falham em runtime/testes.',
    rust: 'Colunas, modelos e extractors são tipados: uma coluna ou um tipo errado não compila.',
  },
  {
    criterion: 'Modelo de concorrência',
    spring: 'Threads de plataforma ou virtual threads (Java 21+); bloqueante por omissão.',
    go: 'Goroutines e `context.Context`; código bloqueante simples, escalável por omissão.',
    rust: 'async/await sobre Tokio; não se pode bloquear o runtime (ver lição de async).',
  },
  {
    criterion: 'Transacções',
    spring: 'Implícitas por proxy (`@Transactional`), com armadilhas de auto-invocação.',
    go: 'Explícitas: `db.Transaction(r, func(ctx) ...)`, e o `ctx` leva a transacção.',
    rust: 'Explícitas: `db::transaction(async |_| ...)`; um `Err` faz rollback.',
  },
  {
    criterion: 'Filas e trabalho assíncrono',
    spring: 'Eventos em memória + `@Async`; fila persistente exige outra peça (RabbitMQ, SQS, JobRunr).',
    go: 'Filas, jobs, eventos e notificações incluídos; `laravel dev` arranca o worker.',
    rust: 'Filas, jobs, eventos e notificações incluídos; `laravel dev` arranca o worker.',
  },
  {
    criterion: 'Arranque, memória e deploy',
    spring: 'JVM: arranque e memória maiores; GraalVM native image reduz ambos, com restrições a reflexão.',
    go: 'Binário único, arranque rápido, memória baixa; compilação muito rápida.',
    rust: 'Binário único, arranque rápido, memória mais baixa e previsível (sem GC); compilação lenta.',
  },
  {
    criterion: 'Curva de aprendizagem (vindo de Java)',
    spring: 'Nenhuma: já conheces.',
    go: 'Baixa: linguagem pequena; o difícil é largar as abstracções e a DI.',
    rust: 'Alta: ownership, lifetimes e async levam semanas a assentar.',
  },
  {
    criterion: 'Escolhe quando…',
    spring: 'Precisas de ecossistema enterprise, integrações maduras, equipa Java e estabilidade contratual.',
    go: 'Queres produtividade de Laravel com binário leve e uma equipa que aprende depressa.',
    rust: 'Correcção e desempenho previsível compensam builds lentos e uma curva maior.',
  },
]

export const synthesisQuiz = [
  {
    q: 'Na versão Spring, porque é que o email de "encomenda pronta" pode nunca ser enviado se o processo reiniciar?',
    options: [
      'Porque @TransactionalEventListener corre antes do commit',
      'Porque @Async usa um thread pool em memória, não uma fila persistente',
      'Porque JavaMailSender não suporta SMTP',
      'Porque o evento é publicado fora da transacção',
    ],
    answer: 1,
    why: 'O evento só é entregue após o commit, mas o trabalho fica num thread pool em memória. As versões Laravel usam uma fila persistente processada por um worker.',
  },
  {
    q: 'Em qual das três versões um nome de coluna errado numa query falha à compilação?',
    options: ['Spring Data JPA com @Query', 'Laravel Go', 'Laravel Rust', 'Em nenhuma'],
    answer: 2,
    why: 'Em Laravel Rust as colunas são items tipados (`Post::votes`); em Go são strings e em JPQL só falham no arranque ou em runtime.',
  },
  {
    q: 'Porque é que as três versões guardam dinheiro em cêntimos inteiros?',
    options: [
      'Porque é mais rápido',
      'Porque float/double não representam valores decimais com exactidão e somas acumulam erros',
      'Porque o PostgreSQL não tem tipo decimal',
      'Por exigência do JSON',
    ],
    answer: 1,
    why: '0.1 + 0.2 != 0.3 em vírgula flutuante. Inteiros em cêntimos (ou BigDecimal/numeric) evitam o problema.',
  },
]
