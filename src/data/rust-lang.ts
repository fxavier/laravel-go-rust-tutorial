import type { Lesson } from './types'

const BOOK = 'https://doc.rust-lang.org/book'

/** Parte 'Linguagem Rust · Iniciante'. */
const iniciante: Omit<Lesson, 'part'>[] = [
  {
    slug: 'lang-cargo',
    title: 'Instalar Rust, cargo e o primeiro programa',
    summary: 'rustup, cargo new/run/check/build, clippy, fmt e o hello world.',
    source: { label: 'The Book · Getting Started', url: `${BOOK}/ch01-00-getting-started.html` },
    blocks: [
      {
        type: 'p',
        text: 'Rust é compilado antecipadamente para código nativo e não tem garbage collector. A segurança de memória é garantida pelo compilador, não por um runtime. Por isso o ciclo de trabalho gira à volta do compilador: quanto mais rápido obténs o feedback dele, mais rápido avanças.',
      },
      {
        type: 'p',
        text: 'Há duas ferramentas centrais. O `rustup` instala e actualiza toolchains (stable, beta, nightly) e componentes como `clippy` e `rustfmt`. O `cargo` é ao mesmo tempo sistema de build, gestor de dependências, test runner e gerador de documentação. Neste curso usamos a edição 2024 (Rust 1.85 ou superior), que é o que o `cargo new` gera hoje.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Instalar e criar um projecto',
        code: `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup update            # actualizar a toolchain stable
rustc --version

cargo new hello          # cria hello/Cargo.toml e hello/src/main.rs
cd hello
cargo run                # compila (debug) e executa
cargo check              # só verifica tipos e borrows, sem gerar binário
cargo build --release    # binário optimizado em target/release/
cargo clippy             # lints: código suspeito ou pouco idiomático
cargo fmt                # formata segundo o estilo oficial
cargo doc --open         # documentação do projecto e das dependências`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'src/main.rs',
        code: `fn main() {
    let name = "Rust";
    // println! é uma macro (repara no !): valida o formato à compilação
    println!("Olá, {name}!");
    println!("{} + {} = {}", 2, 3, 2 + 3);
    eprintln!("isto vai para o stderr");
}`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Cargo.toml',
        code: `[package]
name = "hello"
version = "0.1.0"
edition = "2024"

[dependencies]
# cargo add serde --features derive  acrescenta aqui a dependência`,
      },
      {
        type: 'p',
        text: 'Usa `cargo check` em ciclo enquanto escreves: salta a geração de código e é bastante mais rápido que `cargo build`. O `cargo clippy` apanha erros lógicos que compilam (comparações inúteis, clones desnecessários) e ensina Rust idiomático; trata os avisos dele como revisão de código gratuita.',
      },
      {
        type: 'note',
        text: 'Armadilha: medir desempenho com `cargo run` sem `--release`. O perfil debug não optimiza e verifica overflow aritmético (faz panic), por isso pode ser 10 a 100 vezes mais lento. Em release, o overflow de inteiros dá a volta (wrap) em silêncio.',
      },
    ],
    exercise: {
      prompt: 'Escreve a função `main` que declara `let name = "Rust";` e imprime `Olá, Rust!` com `println!` usando a variável capturada no formato (`{name}`).',
      starter: `fn main() {
    // TODO
}`,
      checks: [
        { pattern: 'fn\\s+main\\s*\\(\\s*\\)\\s*\\{', hint: 'Define `fn main() { ... }`.' },
        { pattern: 'let\\s+name\\s*=\\s*"Rust"\\s*;', hint: 'Declara `let name = "Rust";`.' },
        { pattern: 'println!\\(\\s*"Olá, \\{name\\}!"\\s*\\)', hint: 'Usa `println!("Olá, {name}!")`.' },
      ],
      solution: `fn main() {
    let name = "Rust";
    println!("Olá, {name}!");
}`,
    },
    quiz: [
      {
        q: 'O que faz `cargo check`?',
        options: ['Corre os testes', 'Verifica tipos e borrows sem gerar binário', 'Formata o código', 'Actualiza dependências'],
        answer: 1,
        why: 'Faz a análise do compilador sem a fase de geração de código, por isso é o feedback mais rápido.',
      },
      {
        q: 'Porque é que `println!` tem um `!`?',
        options: ['Porque pode falhar', 'Porque é uma macro', 'Porque é unsafe', 'Porque escreve no stderr'],
        answer: 1,
        why: 'O `!` identifica uma invocação de macro. A macro expande e valida a string de formato à compilação.',
      },
      {
        q: 'Que comando deves usar antes de medir desempenho?',
        options: ['cargo run', 'cargo check', 'cargo build --release', 'cargo fmt'],
        answer: 2,
        why: 'Só o perfil release aplica optimizações. Medir em debug dá números sem significado.',
      },
    ],
  },
  {
    slug: 'lang-variaveis-tipos',
    title: 'Variáveis, mutabilidade e tipos',
    summary: 'let, mut, const, shadowing, tipos escalares, tuplos, arrays e conversões.',
    source: { label: 'The Book · Common Concepts', url: `${BOOK}/ch03-00-common-programming-concepts.html` },
    blocks: [
      {
        type: 'p',
        text: 'Em Rust as variáveis são imutáveis por defeito. Não é dogma: se um valor não muda, podes raciocinar sobre ele lendo só a linha onde nasce, e o compilador pode partilhá-lo entre threads sem medo. Quando precisas de mudar, dizes `mut` explicitamente e isso fica visível a quem lê.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'let, mut, const e static',
        code: `const MAX_POINTS: u32 = 100_000;      // avaliado à compilação, tipo obrigatório
static GREETING: &str = "olá";          // um único endereço durante todo o programa

fn main() {
    let x = 5;
    // x = 6;              // erro: cannot assign twice to immutable variable
    let mut y = 5;
    y += 1;                // ok

    // shadowing: uma NOVA variável com o mesmo nome (pode mudar de tipo)
    let spaces = "   ";
    let spaces = spaces.len();          // agora é usize
    println!("{x} {y} {spaces} {MAX_POINTS} {GREETING}");
}`,
      },
      {
        type: 'p',
        text: 'Shadowing não é mutação. `let spaces = spaces.len();` cria outra variável, e a anterior deixa de estar acessível. É útil para transformar um valor (parse, trim) sem inventar nomes como `spaces_str` e `spaces_num`. Já `mut` mantém o mesmo tipo e o mesmo sítio na memória.',
      },
      {
        type: 'p',
        text: 'Tipos escalares: inteiros com sinal `i8` a `i128` e `isize`, sem sinal `u8` a `u128` e `usize` (tamanho de índices), `f32`/`f64`, `bool` e `char` (4 bytes, um valor Unicode, não um byte). O tipo por defeito de um literal inteiro é `i32`, e de um decimal é `f64`. Rust nunca converte tipos numéricos implicitamente: `u8 + u32` não compila.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Compostos, overflow e conversões',
        code: `let point: (i32, f64, char) = (10, 2.5, 'ç');
let (a, b, c) = point;                 // desestruturar
let first = point.0;

let zeros = [0u8; 4];                  // array de tamanho fixo [u8; 4]
let days = ["seg", "ter", "qua"];
// days[10]                            // panic em runtime: index out of bounds

let n: u8 = 250;
let checked = n.checked_add(10);       // None em vez de overflow
let wrapped = n.wrapping_add(10);      // 4
let saturated = n.saturating_add(10);  // 255

let big: i32 = 300;
let lossy = big as u8;                 // 44 (trunca em silêncio!)
let safe = u8::try_from(big);          // Err(TryFromIntError)
let parsed: i64 = "42".parse().unwrap();`,
      },
      {
        type: 'note',
        text: 'Armadilha: `as` entre inteiros trunca sem avisar (`300 as u8` dá `44`). Para valores que vêm de fora (pedidos HTTP, ficheiros), usa `try_from` ou `checked_*` e trata o erro.',
      },
    ],
    exercise: {
      prompt: 'Declara a constante `const MAX: u32 = 10;`. Em `main`, cria `let mut count: u32 = 0;`, incrementa-o com `count += 1;` e depois faz shadowing para String com `let count = count.to_string();`.',
      starter: `fn main() {
    let count = 0;
    count += 1;
}`,
      checks: [
        { pattern: 'const\\s+MAX\\s*:\\s*u32\\s*=\\s*10\\s*;', hint: 'Declara `const MAX: u32 = 10;`.' },
        { pattern: 'let\\s+mut\\s+count\\s*:\\s*u32\\s*=\\s*0\\s*;', hint: 'A variável tem de ser `let mut count: u32 = 0;`.' },
        { pattern: 'count\\s*\\+=\\s*1\\s*;', hint: 'Incrementa com `count += 1;`.' },
        { pattern: 'let\\s+count\\s*=\\s*count\\.to_string\\(\\s*\\)\\s*;', hint: 'Faz shadowing: `let count = count.to_string();`.' },
      ],
      solution: `const MAX: u32 = 10;

fn main() {
    let mut count: u32 = 0;
    count += 1;
    let count = count.to_string();
    println!("{count} de {MAX}");
}`,
    },
    quiz: [
      {
        q: 'Quanto vale `300i32 as u8`?',
        options: ['255', '44', 'Panic', 'Não compila'],
        answer: 1,
        why: '`as` trunca para os 8 bits menos significativos: 300 - 256 = 44.',
      },
      {
        q: 'Qual é a diferença entre shadowing e `mut`?',
        options: [
          'Nenhuma',
          'Shadowing cria uma nova variável e pode mudar o tipo; mut altera a mesma variável com o mesmo tipo',
          'mut é só para constantes',
          'Shadowing só funciona dentro de loops',
        ],
        answer: 1,
        why: '`let x = ...` de novo cria outra ligação; `mut` permite reatribuir a mesma, sem mudar de tipo.',
      },
    ],
  },
  {
    slug: 'lang-controlo-fluxo',
    title: 'Controlo de fluxo como expressões',
    summary: 'if como expressão, loop com valor, labels, while, for e ranges.',
    source: { label: 'The Book · Control Flow', url: `${BOOK}/ch03-05-control-flow.html` },
    blocks: [
      {
        type: 'p',
        text: 'Rust é uma linguagem orientada a expressões: quase tudo devolve um valor, incluindo `if`, `match`, `loop` e blocos `{ }`. Isso elimina o operador ternário e muitas variáveis `mut` inicializadas "por enquanto". A condição de um `if` tem de ser `bool`: não há truthiness, `if 1 { }` não compila.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'if como expressão',
        code: `let code = 404;
let status = if code < 400 { "ok" } else if code < 500 { "erro do cliente" } else { "erro do servidor" };

// os dois ramos têm de ter o mesmo tipo:
// let x = if cond { 5 } else { "cinco" };   // erro: incompatible types`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'loop com valor e labels',
        code: `let mut attempts = 0;
let result = loop {
    attempts += 1;
    if attempts == 3 {
        break attempts * 10;   // o valor do loop
    }
};
assert_eq!(result, 30);

'outer: for x in 0..10 {
    for y in 0..10 {
        if x * y > 20 {
            break 'outer;      // sai dos dois loops
        }
        if y > x {
            continue 'outer;
        }
    }
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'while, for e ranges',
        code: `let mut n = 3;
while n > 0 {
    n -= 1;
}

for i in 0..5 { }            // 0, 1, 2, 3, 4  (exclusivo)
for i in 0..=5 { }           // 0 ... 5        (inclusivo)
for i in (1..=3).rev() { }   // 3, 2, 1
for i in (0..10).step_by(3) { } // 0, 3, 6, 9

let names = ["Ana", "Rui"];
for (i, name) in names.iter().enumerate() {
    println!("{i}: {name}");
}`,
      },
      {
        type: 'p',
        text: 'Prefere `for` sobre `while` com índice manual. O `for` percorre um iterador: não há off-by-one, não há verificação de limites a cada acesso e o compilador optimiza para um loop tão rápido como em C. `while` fica para condições que não são "percorrer uma colecção".',
      },
      {
        type: 'note',
        text: 'Armadilha: o `;` muda o tipo de um bloco. `{ x + 1 }` vale `x + 1`, mas `{ x + 1; }` vale `()`. Um `;` a mais na última linha de um ramo de `if` dá erros como "expected i32, found ()".',
      },
    ],
    exercise: {
      prompt: 'Usa `loop` como expressão para encontrar o primeiro múltiplo de 7 maior que 50: `let found = loop { ... break n; };`. Depois soma os números de 1 a 10 (inclusivo) com `for i in 1..=10`.',
      starter: `fn main() {
    let mut n = 50;
    let mut found = 0;
    while found == 0 {
        n += 1;
        if n % 7 == 0 {
            found = n;
        }
    }
}`,
      checks: [
        { pattern: 'let\\s+found\\s*=\\s*loop\\s*\\{', hint: 'Atribui o resultado do loop: `let found = loop { ... };`.' },
        { pattern: 'break\\s+n\\s*;', hint: 'Devolve o valor com `break n;`.' },
        { pattern: 'for\\s+\\w+\\s+in\\s+1\\s*\\.\\.=\\s*10', hint: 'Percorre `1..=10` com um `for`.' },
      ],
      solution: `fn main() {
    let mut n = 50;
    let found = loop {
        n += 1;
        if n % 7 == 0 {
            break n;
        }
    };

    let mut sum = 0;
    for i in 1..=10 {
        sum += i;
    }
    println!("{found} {sum}");
}`,
    },
    quiz: [
      {
        q: 'Que valores percorre `0..5`?',
        options: ['0 a 5', '0 a 4', '1 a 5', '1 a 4'],
        answer: 1,
        why: '`..` é exclusivo no fim. Para incluir o 5 usa `0..=5`.',
      },
      {
        q: 'Compila `if 1 { println!("sim"); }`?',
        options: ['Sim, 1 é verdadeiro', 'Não, a condição tem de ser bool', 'Só em release', 'Sim, com um aviso'],
        answer: 1,
        why: 'Rust não converte inteiros em booleanos. Escreve `if n != 0`.',
      },
    ],
  },
  {
    slug: 'lang-funcoes-strings',
    title: 'Funções, expressões e String vs &str',
    summary: 'Assinaturas, retorno implícito, statements vs expressões e as duas strings.',
    source: { label: 'The Book · Functions', url: `${BOOK}/ch03-03-how-functions-work.html` },
    blocks: [
      {
        type: 'p',
        text: 'Numa função, os tipos dos parâmetros e do retorno são obrigatórios. A inferência existe, mas só dentro do corpo. Essa escolha é deliberada: a assinatura é um contrato, e um erro dentro de uma função nunca se propaga como mudança de tipo para quem a chama.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Funções e expressões',
        code: `fn add(a: i32, b: i32) -> i32 {
    a + b                 // última expressão, sem ;  é o retorno
}

fn safe_div(a: i32, b: i32) -> Option<i32> {
    if b == 0 {
        return None;      // return explícito para sair cedo
    }
    Some(a / b)
}

fn main() {
    let y = {
        let x = 3;
        x + 1             // o bloco vale 4
    };
    let nothing = println!("{y}");   // println! devolve ()  (o tipo unit)
}`,
      },
      {
        type: 'p',
        text: 'Um statement executa algo e não produz valor (`let x = 5;`, ou qualquer expressão seguida de `;`). Uma expressão produz um valor. Por isso não podes escrever `let a = (let b = 1);` e o tipo `()` aparece quando "não há valor".',
      },
      {
        type: 'p',
        text: '`String` é uma string com dono: vive no heap, cresce, e é libertada quando o dono sai de scope. `&str` é um empréstimo: uma vista (ponteiro + comprimento) sobre bytes UTF-8 que pertencem a outra coisa, seja uma `String`, seja o próprio binário no caso dos literais. Em parâmetros, prefere `&str`: aceita literais e, por deref coercion, `&String`.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'String vs &str',
        code: `fn greet(name: &str) -> String {
    format!("Olá, {name}!")          // format! constrói uma String nova
}

fn main() {
    let literal: &str = "mundo";       // aponta para o binário
    let mut owned = String::from("Ana");
    owned.push_str(" Silva");
    let other = "texto".to_string();

    greet(literal);
    greet(&owned);                     // &String -> &str automaticamente

    let s = String::from("ação");
    println!("{}", s.len());           // 6 bytes, não 4 caracteres
    println!("{}", s.chars().count()); // 4
    let first: &str = &s[0..1];        // fatia por bytes
}`,
      },
      {
        type: 'note',
        text: 'Armadilha: `s[0]` não compila (um índice em UTF-8 é ambíguo) e `&s[0..2]` em "ação" faz panic se cortar a meio de um carácter multibyte. Para percorrer caracteres usa `.chars()`; para fatiar, garante fronteiras com `char_indices()`.',
      },
    ],
    exercise: {
      prompt: 'Muda `greet` para receber `name: &str` e devolver `String` construída com `format!("Olá, {name}!")`. Em `main`, chama-a com uma `String` emprestada (`greet(&owned)`).',
      starter: `fn greet(name: String) -> String {
    return "Olá".to_string();
}

fn main() {
    let owned = String::from("Ana");
    greet(owned);
}`,
      checks: [
        { pattern: 'fn\\s+greet\\s*\\(\\s*name\\s*:\\s*&str\\s*\\)\\s*->\\s*String', hint: 'Assinatura: `fn greet(name: &str) -> String`.' },
        { pattern: 'format!\\(\\s*"Olá, \\{name\\}!"\\s*\\)', hint: 'Constrói o texto com `format!("Olá, {name}!")`.' },
        { pattern: 'greet\\(\\s*&owned\\s*\\)', hint: 'Empresta a String: `greet(&owned)`.' },
      ],
      solution: `fn greet(name: &str) -> String {
    format!("Olá, {name}!")
}

fn main() {
    let owned = String::from("Ana");
    let msg = greet(&owned);
    println!("{msg} {}", greet("mundo"));
}`,
    },
    quiz: [
      {
        q: 'O que devolve um bloco cuja última linha é `x + 1;` (com ponto e vírgula)?',
        options: ['x + 1', '()', 'Erro de sintaxe', 'O valor de x'],
        answer: 1,
        why: 'O `;` transforma a expressão num statement; o bloco passa a valer `()`.',
      },
      {
        q: 'Porque se prefere `&str` em parâmetros?',
        options: [
          'Porque é mais rápido de copiar que String',
          'Porque aceita literais e &String sem obrigar quem chama a abdicar do valor',
          'Porque String não é UTF-8',
          'Porque &str é mutável',
        ],
        answer: 1,
        why: 'Um `&str` é só um empréstimo; quem chama mantém a posse e qualquer tipo de string serve.',
      },
    ],
  },
  {
    slug: 'lang-ownership',
    title: 'Ownership e borrowing',
    summary: 'Move, Copy, Clone, & e &mut e as regras do borrow checker.',
    source: { label: 'The Book · Ownership', url: `${BOOK}/ch04-00-understanding-ownership.html` },
    blocks: [
      {
        type: 'p',
        text: 'Ownership é a ideia que torna Rust diferente. Três regras: cada valor tem um dono; só há um dono de cada vez; quando o dono sai de scope, o valor é libertado (`drop`). Com isto o compilador sabe exactamente quando libertar memória, sem GC e sem `free` manual, e o mesmo mecanismo fecha ficheiros, sockets e locks de forma determinística.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Move, Copy e Clone',
        code: `let s1 = String::from("olá");
let s2 = s1;                 // MOVE: s2 passa a ser o dono, s1 fica inválido
// println!("{s1}");         // erro E0382: borrow of moved value

let a = 5;
let b = a;                   // i32 é Copy: copia bits, a continua válido
println!("{a} {b}");

let s3 = s2.clone();         // cópia profunda explícita (aloca)

fn take(s: String) { }       // recebe a posse e liberta no fim
take(s3);                    // s3 foi movido para dentro da função`,
      },
      {
        type: 'p',
        text: 'Mover em vez de copiar é o que evita double free: só o dono final liberta. Tipos simples que vivem na stack (inteiros, `bool`, `char`, tuplos destes) implementam `Copy` e são copiados. Tudo o que gere um recurso (`String`, `Vec`, `File`) move-se. `clone()` existe, mas é explícito para que o custo fique visível.',
      },
      {
        type: 'p',
        text: 'Para usar um valor sem lhe tirar a posse, empresta-o. As regras do borrow checker: em cada momento podes ter várias referências partilhadas `&T` OU uma única referência exclusiva `&mut T`, nunca as duas; e uma referência nunca pode viver mais que o valor. Isto elimina em compilação data races e a invalidação de iteradores. Um empréstimo termina no último uso, não no fim do bloco.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: '& e &mut',
        code: `fn len(s: &String) -> usize { s.len() }        // lê, não possui
fn shout(s: &mut String) { s.push('!'); }      // altera, não possui

let mut s = String::from("olá");
let n = len(&s);
shout(&mut s);

let mut v = vec![1, 2, 3];
let first = &v[0];           // empréstimo partilhado
// v.push(4);                // erro: push pode realocar e invalidar first
println!("{first}");         // último uso de first
v.push(4);                   // agora pode`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Referência pendurada (não compila)',
        code: `fn dangle() -> &String {     // erro: missing lifetime specifier
    let s = String::from("x");
    &s                       // s é libertada aqui; a referência ficaria inválida
}

fn no_dangle() -> String {   // solução: devolver a posse
    String::from("x")
}`,
      },
      {
        type: 'note',
        text: 'Armadilha: espalhar `.clone()` para calar o borrow checker. Compila, mas aloca a cada chamada e esconde o desenho. Pergunta primeiro: esta função precisa de possuir o valor, ou basta um `&`? Em parâmetros, `&[T]` e `&str` são quase sempre suficientes.',
      },
    ],
    exercise: {
      prompt: 'Corrige as funções para não consumirem o vector: `total_len` deve receber `words: &[String]` e `add_word` deve receber `words: &mut Vec<String>`. Em `main`, chama `add_word(&mut words, "mundo")` e `total_len(&words)`.',
      starter: `fn total_len(words: Vec<String>) -> usize {
    let mut n = 0;
    for w in words {
        n += w.len();
    }
    n
}

fn add_word(mut words: Vec<String>, w: &str) {
    words.push(w.to_string());
}

fn main() {
    let words = vec![String::from("olá")];
    add_word(words, "mundo");
}`,
      checks: [
        { pattern: 'fn\\s+total_len\\s*\\(\\s*words\\s*:\\s*&\\[\\s*String\\s*\\]\\s*\\)', hint: '`total_len` deve receber `words: &[String]`.' },
        { pattern: 'fn\\s+add_word\\s*\\(\\s*words\\s*:\\s*&mut\\s+Vec<\\s*String\\s*>', hint: '`add_word` deve receber `words: &mut Vec<String>`.' },
        { pattern: 'add_word\\(\\s*&mut\\s+words\\s*,', hint: 'Empresta mutavelmente: `add_word(&mut words, "mundo")`.' },
        { pattern: 'total_len\\(\\s*&words\\s*\\)', hint: 'Empresta para leitura: `total_len(&words)`.' },
      ],
      solution: `fn total_len(words: &[String]) -> usize {
    let mut n = 0;
    for w in words {
        n += w.len();
    }
    n
}

fn add_word(words: &mut Vec<String>, w: &str) {
    words.push(w.to_string());
}

fn main() {
    let mut words = vec![String::from("olá")];
    add_word(&mut words, "mundo");
    let n = total_len(&words);
    println!("{n} bytes em {} palavras", words.len());
}`,
    },
    quiz: [
      {
        q: 'Depois de `let b = a;` com `a: String`, o que acontece a `a`?',
        options: ['É copiada', 'Fica inválida (foi movida)', 'Passa a ser uma referência', 'É libertada imediatamente'],
        answer: 1,
        why: '`String` não é `Copy`: a posse passa para `b` e o compilador rejeita usos posteriores de `a`.',
      },
      {
        q: 'Qual destas combinações de empréstimos é permitida ao mesmo tempo?',
        options: ['Dois &mut', 'Um & e um &mut', 'Vários &', 'Um &mut e uma leitura directa do dono'],
        answer: 2,
        why: 'Vários leitores ou um único escritor. Nunca as duas coisas em simultâneo.',
      },
      {
        q: 'Quando termina um empréstimo?',
        options: ['No fim da função', 'No fim do bloco', 'No último uso da referência', 'Quando se chama drop'],
        answer: 2,
        why: 'Com non-lexical lifetimes, o empréstimo dura até ao último uso, o que torna o código mais flexível.',
      },
    ],
  },
  {
    slug: 'lang-structs-enums',
    title: 'Structs, enums e match',
    summary: 'impl, métodos, enums com dados, match exaustivo, if let e let else.',
    source: { label: 'The Book · Enums and Pattern Matching', url: `${BOOK}/ch06-00-enums.html` },
    blocks: [
      {
        type: 'p',
        text: 'Uma `struct` agrupa dados; o comportamento vem em blocos `impl`. O primeiro parâmetro de um método diz o que ele faz ao valor: `&self` lê, `&mut self` altera, `self` consome. Funções sem `self` (como `new`) são funções associadas e chamam-se com `Tipo::new()`. Não há construtores especiais nem herança.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'struct e impl',
        code: `#[derive(Debug)]
struct User {
    name: String,
    email: String,
    active: bool,
}

impl User {
    fn new(name: &str, email: &str) -> Self {
        Self { name: name.to_string(), email: email.to_string(), active: true }
    }

    fn deactivate(&mut self) {
        self.active = false;
    }

    fn into_email(self) -> String {   // consome o User
        self.email
    }
}

let mut u = User::new("Ana", "ana@example.com");
u.deactivate();
let other = User { name: "Rui".into(), ..User::new("x", "rui@example.com") };
println!("{u:?}");`,
      },
      {
        type: 'p',
        text: 'Um `enum` em Rust é um tipo soma: um valor é exactamente uma das variantes, e cada variante pode transportar dados diferentes. Isto permite tornar estados inválidos impossíveis de representar: em vez de uma struct com `kind: String` e campos opcionais que "só fazem sentido se", modelas cada caso com os seus dados.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'enum e match',
        code: `enum Command {
    Quit,
    Move { x: i32, y: i32 },
    Write(String),
    Color(u8, u8, u8),
}

fn run(cmd: &Command) -> String {
    match cmd {
        Command::Quit => "sair".to_string(),
        Command::Move { x: 0, y } => format!("vertical {y}"),
        Command::Move { x, y } if x == y => format!("diagonal {x}"),
        Command::Move { x, y } => format!("mover {x},{y}"),
        Command::Write(text) => text.clone(),
        Command::Color(r, _, _) if *r > 200 => "avermelhado".into(),
        Command::Color(..) => "outra cor".into(),
    }
}

let n = 7;
let size = match n {
    0 => "zero",
    1..=9 => "um dígito",
    big @ 10.. if big % 2 == 0 => "par grande",
    _ => "outro",
};`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'if let e let else',
        code: `let cmd = Command::Write("olá".into());
if let Command::Write(text) = &cmd {
    println!("{text}");
}

fn parse_port(raw: &str) -> u16 {
    // let else: o padrão tem de corresponder, senão o else tem de divergir
    let Ok(port) = raw.parse::<u16>() else {
        return 8080;
    };
    port
}`,
      },
      {
        type: 'p',
        text: 'O `match` é exaustivo: se acrescentares uma variante ao enum, todos os `match` que não a tratam deixam de compilar. É o compilador a fazer a lista de sítios a actualizar por ti. `if let` serve quando só te interessa um caso; `let else` serve para "extrai ou sai cedo" e mantém o caminho feliz sem indentação.',
      },
      {
        type: 'note',
        text: 'Armadilha: um braço `_ =>` desliga a verificação de exaustividade. Quando alguém acrescentar uma variante nova, ela cai em silêncio no caso genérico. Em enums do teu domínio, prefere listar as variantes todas.',
      },
    ],
    exercise: {
      prompt: 'Cria `enum Shape` com as variantes `Circle(f64)` (raio) e `Rect { w: f64, h: f64 }`. Implementa `fn area(&self) -> f64` usando `match self`.',
      starter: `struct Shape {
    kind: String,
    radius: f64,
    w: f64,
    h: f64,
}`,
      checks: [
        { pattern: 'enum\\s+Shape\\s*\\{', hint: 'Declara `enum Shape { ... }`.' },
        { pattern: 'Circle\\(\\s*f64\\s*\\)', hint: 'Variante `Circle(f64)`.' },
        { pattern: 'Rect\\s*\\{\\s*w\\s*:\\s*f64\\s*,\\s*h\\s*:\\s*f64\\s*,?\\s*\\}', hint: 'Variante `Rect { w: f64, h: f64 }`.' },
        { pattern: 'fn\\s+area\\s*\\(\\s*&self\\s*\\)\\s*->\\s*f64', hint: 'Método `fn area(&self) -> f64`.' },
        { pattern: 'match\\s+self\\s*\\{', hint: 'Usa `match self { ... }`.' },
      ],
      solution: `enum Shape {
    Circle(f64),
    Rect { w: f64, h: f64 },
}

impl Shape {
    fn area(&self) -> f64 {
        match self {
            Shape::Circle(r) => std::f64::consts::PI * r * r,
            Shape::Rect { w, h } => w * h,
        }
    }
}`,
    },
    quiz: [
      {
        q: 'O que acontece a um `match` sem `_` quando acrescentas uma variante ao enum?',
        options: ['Ignora a variante', 'Faz panic em runtime', 'Deixa de compilar até tratares a variante', 'Usa o primeiro braço'],
        answer: 2,
        why: 'O match tem de ser exaustivo; a nova variante tem de ser tratada.',
      },
      {
        q: 'Que tipo de `self` usa um método que consome o valor?',
        options: ['&self', '&mut self', 'self', 'Self'],
        answer: 2,
        why: '`self` por valor move a instância para dentro do método.',
      },
      {
        q: 'O que exige o bloco `else` de um `let else`?',
        options: ['Devolver um valor do mesmo tipo', 'Divergir (return, break, continue ou panic)', 'Nada', 'Um segundo padrão'],
        answer: 1,
        why: 'Depois do `let else` a variável tem de existir; por isso o `else` não pode continuar o fluxo normal.',
      },
    ],
  },
]

/** Parte 'Linguagem Rust · Intermédio'. */
const intermedio: Omit<Lesson, 'part'>[] = [
  {
    slug: 'lang-erros',
    title: 'Option, Result e o operador ?',
    summary: 'Ausência e erro no tipo, ?, unwrap vs expect e erros próprios com From.',
    source: { label: 'The Book · Error Handling', url: `${BOOK}/ch09-00-error-handling.html` },
    blocks: [
      {
        type: 'p',
        text: 'Rust não tem `null` nem excepções. A ausência de valor é `Option<T>` (`Some(v)` ou `None`) e um erro recuperável é `Result<T, E>` (`Ok(v)` ou `Err(e)`). Como estão no tipo de retorno, quem chama é obrigado a decidir o que fazer: não há erros invisíveis que rebentam três camadas acima. O `panic!` fica para bugs (invariantes violados), não para erros esperados.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Option',
        code: `fn find_user(id: u64) -> Option<String> {
    if id == 1 { Some("Ana".into()) } else { None }
}

let name = find_user(2).unwrap_or_else(|| "anónimo".into());
let upper = find_user(1).map(|n| n.to_uppercase());       // Option<String>
let len = find_user(1).as_deref().map(str::len).unwrap_or(0);
let required: Result<String, &str> = find_user(3).ok_or("não encontrado");`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Result e ?',
        code: `use std::num::ParseIntError;

fn read_port(raw: &str) -> Result<u16, ParseIntError> {
    let port = raw.trim().parse::<u16>()?;   // se Err, devolve já o erro
    Ok(port)
}

// o mesmo, sem açúcar:
fn read_port_long(raw: &str) -> Result<u16, ParseIntError> {
    let port = match raw.trim().parse::<u16>() {
        Ok(p) => p,
        Err(e) => return Err(From::from(e)),
    };
    Ok(port)
}`,
      },
      {
        type: 'p',
        text: 'O `?` faz duas coisas: em `Err(e)` sai da função com `Err(From::from(e))`, e em `Ok(v)` desembrulha o `v`. A conversão `From` é o que te deixa juntar erros de várias origens num só tipo de erro da aplicação. Regra prática: `?` em código de biblioteca e em handlers; `expect("porquê isto nunca falha")` quando um erro é mesmo um bug; `unwrap()` só em testes e protótipos.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Um erro próprio: enum + Display + Error + From',
        code: `use std::fmt;
use std::num::ParseIntError;

#[derive(Debug)]
pub enum ConfigError {
    Missing(String),
    InvalidPort(ParseIntError),
}

impl fmt::Display for ConfigError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ConfigError::Missing(key) => write!(f, "variável em falta: {key}"),
            ConfigError::InvalidPort(e) => write!(f, "porta inválida: {e}"),
        }
    }
}

impl std::error::Error for ConfigError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        match self {
            ConfigError::InvalidPort(e) => Some(e),
            ConfigError::Missing(_) => None,
        }
    }
}

impl From<ParseIntError> for ConfigError {
    fn from(e: ParseIntError) -> Self {
        ConfigError::InvalidPort(e)
    }
}

fn port_from_env() -> Result<u16, ConfigError> {
    let raw = std::env::var("PORT").map_err(|_| ConfigError::Missing("PORT".into()))?;
    let port = raw.parse::<u16>()?;     // ParseIntError -> ConfigError via From
    Ok(port)
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let port = port_from_env()?;
    println!("a ouvir em {port}");
    Ok(())
}`,
      },
      {
        type: 'p',
        text: 'Em projectos reais, o crate `thiserror` gera o `Display` e o `From` a partir de atributos, e o `anyhow` dá um erro genérico para aplicações. No Laravel Rust vais ver handlers que devolvem `laravel::Result<T>`: é exactamente este padrão, em que o `?` converte o teu erro numa resposta HTTP em vez de rebentar o servidor.',
      },
      {
        type: 'note',
        text: 'Armadilha: o `?` só funciona numa função que devolve `Result` ou `Option`, e não converte entre os dois. Numa função que devolve `Result`, um `Option` precisa de `.ok_or(erro)?`. E `main` também pode devolver `Result<(), Box<dyn Error>>`.',
      },
    ],
    exercise: {
      prompt: 'Implementa `fn parse_age(s: &str) -> Result<u8, AgeError>` sem `unwrap`, usando `s.parse::<u8>()?`. Para o `?` funcionar, implementa `From<ParseIntError> for AgeError` e também `Display` para `AgeError`.',
      starter: `use std::num::ParseIntError;

#[derive(Debug)]
enum AgeError {
    Invalid(ParseIntError),
}

fn parse_age(s: &str) -> u8 {
    s.parse::<u8>().unwrap()
}`,
      checks: [
        { pattern: 'impl\\s+From<\\s*(std::num::)?ParseIntError\\s*>\\s+for\\s+AgeError', hint: 'Implementa `From<ParseIntError> for AgeError`.' },
        { pattern: 'impl\\s+(std::)?(fmt::)?Display\\s+for\\s+AgeError', hint: 'Implementa `fmt::Display for AgeError`.' },
        { pattern: 'fn\\s+parse_age\\s*\\(\\s*s\\s*:\\s*&str\\s*\\)\\s*->\\s*Result<\\s*u8\\s*,\\s*AgeError\\s*>', hint: 'Assinatura: `fn parse_age(s: &str) -> Result<u8, AgeError>`.' },
        { pattern: '\\.parse(::<\\s*u8\\s*>)?\\(\\s*\\)\\s*\\?', hint: 'Propaga o erro com `s.parse::<u8>()?`.' },
      ],
      solution: `use std::fmt;
use std::num::ParseIntError;

#[derive(Debug)]
enum AgeError {
    Invalid(ParseIntError),
}

impl fmt::Display for AgeError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            AgeError::Invalid(e) => write!(f, "idade inválida: {e}"),
        }
    }
}

impl From<ParseIntError> for AgeError {
    fn from(e: ParseIntError) -> Self {
        AgeError::Invalid(e)
    }
}

fn parse_age(s: &str) -> Result<u8, AgeError> {
    let age = s.trim().parse::<u8>()?;
    Ok(age)
}`,
    },
    quiz: [
      {
        q: 'O que faz `?` quando o valor é `Err(e)`?',
        options: ['Faz panic', 'Devolve Err(From::from(e)) da função actual', 'Ignora o erro', 'Converte para None'],
        answer: 1,
        why: 'O `?` sai cedo e aplica `From` para converter o erro no tipo de erro da função.',
      },
      {
        q: 'Quando é aceitável `expect("...")`?',
        options: [
          'Sempre que o erro é chato de tratar',
          'Quando uma falha significa um bug, e a mensagem explica o invariante',
          'Em todos os handlers HTTP',
          'Nunca',
        ],
        answer: 1,
        why: '`expect` documenta porque é que algo não pode falhar. Erros esperados devem ser propagados.',
      },
      {
        q: 'Numa função que devolve `Result<T, E>`, como usas `?` sobre um `Option<T>`?',
        options: ['Directamente', 'Com .ok_or(erro)?', 'Com .unwrap()?', 'Não é possível'],
        answer: 1,
        why: '`ok_or` transforma o `Option` num `Result`, e aí o `?` já funciona.',
      },
    ],
  },
  {
    slug: 'lang-colecoes-iteradores',
    title: 'Colecções e iteradores',
    summary: 'Vec, HashMap e String; iter, iter_mut, into_iter; map, filter e collect.',
    source: { label: 'The Book · Iterators', url: `${BOOK}/ch13-02-iterators.html` },
    blocks: [
      {
        type: 'p',
        text: 'As colecções da biblioteca padrão vivem no heap e possuem os seus elementos: quando um `Vec` é libertado, os elementos também são. As três que vais usar sempre são `Vec<T>`, `HashMap<K, V>` e `String` (que é, no fundo, um `Vec<u8>` com garantia de UTF-8).',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Vec',
        code: `let mut v: Vec<i32> = Vec::new();
v.push(1);
let mut w = vec![10, 20, 30];
w.extend([40, 50]);

let third = w[2];               // panic se o índice não existir
let maybe = w.get(99);          // Option<&i32>: None, sem panic
let last = w.pop();             // Option<i32>
let slice: &[i32] = &w[1..3];   // vista sobre parte do Vec
w.retain(|x| x % 20 == 0);
w.sort_unstable();
w.dedup();`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'HashMap e a entry API',
        code: `use std::collections::HashMap;

let text = "o rato roeu a rolha o rato";
let mut counts: HashMap<&str, usize> = HashMap::new();
for word in text.split_whitespace() {
    *counts.entry(word).or_insert(0) += 1;   // uma só procura por palavra
}

if let Some(n) = counts.get("rato") {
    println!("rato: {n}");
}
counts.insert("gato", 0);
counts.remove("a");
for (word, n) in &counts {        // ordem NÃO garantida
    println!("{word} = {n}");
}`,
      },
      {
        type: 'p',
        text: 'Há três formas de percorrer uma colecção e a diferença é ownership. `iter()` dá `&T` (lês), `iter_mut()` dá `&mut T` (alteras no sítio), `into_iter()` dá `T` (consome a colecção). `for x in &v` é açúcar para `v.iter()`, `for x in &mut v` para `iter_mut()` e `for x in v` para `into_iter()`, que move o `v`.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Cadeias de iteradores',
        code: `struct User { email: String, active: bool, age: u32 }

fn active_emails(users: &[User]) -> Vec<String> {
    users
        .iter()
        .filter(|u| u.active)
        .map(|u| u.email.to_lowercase())
        .collect()
}

let ages: Vec<u32> = vec![30, 17, 45];
let total: u32 = ages.iter().sum();
let adults = ages.iter().filter(|&&a| a >= 18).count();
let any_minor = ages.iter().any(|&a| a < 18);
let oldest = ages.iter().max();                       // Option<&u32>

let mut prices = vec![10.0, 20.0];
for p in prices.iter_mut() {
    *p *= 1.23;                                       // IVA no sítio
}

// collect decide o contentor pelo tipo pedido:
let by_len: HashMap<usize, &str> = ["ab", "abc"].iter().map(|s| (s.len(), *s)).collect();
let parsed: Result<Vec<i32>, _> = ["1", "2", "x"].iter().map(|s| s.parse::<i32>()).collect();`,
      },
      {
        type: 'p',
        text: 'Os iteradores são preguiçosos: `map` e `filter` não fazem nada até um consumidor (`collect`, `sum`, `count`, `for`) puxar os elementos. E são abstracções de custo zero: depois de optimizada, uma cadeia `filter().map().sum()` compila para um loop equivalente ao escrito à mão, sem alocações intermédias.',
      },
      {
        type: 'note',
        text: 'Armadilha: `v.iter().map(|x| println!("{x}"));` não imprime nada, porque falta um consumidor (o compilador avisa: iterators are lazy). E `collect()` precisa de saber o tipo destino: anota a variável (`let v: Vec<_> = ...`) ou usa turbofish `collect::<Vec<_>>()`.',
      },
    ],
    exercise: {
      prompt: 'A partir de `nums`, calcula `evens_squared: Vec<i32>` com `iter().filter(...)`, `.map(...)` e `.collect()`. Depois conta palavras de `text` num `HashMap` com `entry(word).or_insert(0)`.',
      starter: `use std::collections::HashMap;

fn main() {
    let nums = vec![1, 2, 3, 4, 5, 6];
    let mut evens_squared = Vec::new();
    for i in 0..nums.len() {
        if nums[i] % 2 == 0 {
            evens_squared.push(nums[i] * nums[i]);
        }
    }
    let text = "a b a";
    let mut counts: HashMap<&str, usize> = HashMap::new();
}`,
      checks: [
        { pattern: '\\.iter\\(\\s*\\)\\s*\\.filter\\(', hint: 'Começa com `nums.iter().filter(...)`.' },
        { pattern: '\\.filter\\([^;]*\\)\\s*\\.map\\(', hint: 'Encadeia `.map(...)` depois do `filter`.' },
        { pattern: '\\.collect(::<[^>]*>)?\\(\\s*\\)', hint: 'Termina com `.collect()`.' },
        { pattern: '\\.entry\\(\\s*\\w+\\s*\\)\\s*\\.or_insert\\(\\s*0\\s*\\)', hint: 'Conta com `*counts.entry(word).or_insert(0) += 1`.' },
      ],
      solution: `use std::collections::HashMap;

fn main() {
    let nums = vec![1, 2, 3, 4, 5, 6];
    let evens_squared: Vec<i32> = nums
        .iter()
        .filter(|n| *n % 2 == 0)
        .map(|n| n * n)
        .collect();

    let text = "a b a";
    let mut counts: HashMap<&str, usize> = HashMap::new();
    for word in text.split_whitespace() {
        *counts.entry(word).or_insert(0) += 1;
    }
    println!("{evens_squared:?} {counts:?}");
}`,
    },
    quiz: [
      {
        q: 'Que tipo de elemento produz `v.iter()` sobre um `Vec<T>`?',
        options: ['T', '&T', '&mut T', 'Option<T>'],
        answer: 1,
        why: '`iter()` empresta cada elemento. `into_iter()` é que dá `T` e consome o `Vec`.',
      },
      {
        q: 'O que acontece com `v.iter().map(f);` sozinho numa linha?',
        options: ['Aplica f a todos', 'Nada: falta um consumidor', 'Erro de compilação', 'Panic'],
        answer: 1,
        why: 'Iteradores são preguiçosos. O compilador avisa que o resultado não é usado.',
      },
      {
        q: 'Qual é a vantagem de `w.get(i)` sobre `w[i]`?',
        options: ['É mais rápido', 'Devolve Option em vez de fazer panic fora dos limites', 'Devolve uma cópia', 'Funciona em HashMap'],
        answer: 1,
        why: '`get` torna o caso "não existe" explícito no tipo.',
      },
    ],
  },
  {
    slug: 'lang-traits-genericos',
    title: 'Traits e genéricos',
    summary: 'Traits com métodos por defeito, impl Trait, bounds, where, derive, From/Into e Display.',
    source: { label: 'The Book · Traits', url: `${BOOK}/ch10-02-traits.html` },
    blocks: [
      {
        type: 'p',
        text: 'Um trait define comportamento partilhado: um conjunto de métodos que um tipo promete ter. Parece uma interface, com duas diferenças importantes: podes implementar os teus traits para tipos que não são teus (até para `i32` ou `Vec<T>`), e os traits podem ter métodos com implementação por defeito.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Definir e implementar',
        code: `pub trait Summary {
    fn author(&self) -> String;

    fn summarize(&self) -> String {          // implementação por defeito
        format!("(Ler mais de {}...)", self.author())
    }
}

pub struct Post { pub title: String, pub user: String }

impl Summary for Post {
    fn author(&self) -> String {
        format!("@{}", self.user)
    }
    // summarize herda o comportamento por defeito
}`,
      },
      {
        type: 'p',
        text: 'Os genéricos com trait bounds são monomorfizados: o compilador gera uma cópia especializada da função para cada tipo concreto usado. Resultado: dispatch estático, inlining possível e zero custo em runtime. O preço é tempo de compilação e tamanho do binário. Quando precisas de misturar tipos diferentes numa colecção, aí entra `dyn Trait` (lição de smart pointers).',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'impl Trait, bounds e where',
        code: `use std::fmt::{Debug, Display};

fn notify(item: &impl Summary) {                 // açúcar para o de baixo
    println!("Novo: {}", item.summarize());
}

fn notify_generic<T: Summary>(a: &T, b: &T) { }  // a e b do MESMO tipo

fn report<T, U>(t: &T, u: &U) -> String
where
    T: Display + Clone,
    U: Debug + Summary,
{
    format!("{t} {u:?}")
}

fn make_post() -> impl Summary {                  // o tipo concreto fica escondido
    Post { title: "Olá".into(), user: "ana".into() }
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'derive, Default, Display e From/Into',
        code: `use std::fmt;

#[derive(Debug, Clone, PartialEq, Eq, Hash, Default)]
struct Settings {
    name: String,       // Default: ""
    retries: u32,       // Default: 0
    verbose: bool,      // Default: false
}

let s = Settings { retries: 3, ..Default::default() };

struct Email(String);

impl fmt::Display for Email {                     // Display não se deriva
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "<{}>", self.0)
    }
}

impl From<&str> for Email {
    fn from(s: &str) -> Self {
        Email(s.trim().to_lowercase())
    }
}

let a = Email::from("Ana@Example.com");
let b: Email = "rui@example.com".into();          // Into vem de graça com From
println!("{a} {b}");                              // to_string() também vem de Display`,
      },
      {
        type: 'p',
        text: 'A regra órfã (orphan rule) diz que só podes implementar um trait para um tipo se fores dono do trait ou do tipo. Parece limitativa, mas garante coerência: duas bibliotecas nunca podem dar implementações contraditórias de `Display for Vec<u8>`. O contorno habitual é o padrão newtype, como o `Email(String)` acima.',
      },
      {
        type: 'note',
        text: 'Armadilha: implementar `Into` à mão. Implementa sempre `From`; a implementação genérica da biblioteca padrão dá-te `Into` no sentido inverso. E lembra-te de que `Debug` se deriva, mas `Display` é texto para humanos e tem de ser escrito por ti.',
      },
    ],
    exercise: {
      prompt: 'Define `trait Describe { fn describe(&self) -> String; }`, implementa-o para `Product` e escreve uma função genérica `print_all` que recebe `items: &[T]` com `T: Describe` (em `<T: Describe>` ou numa cláusula `where`).',
      starter: `struct Product {
    name: String,
    price: f64,
}

fn print_all(items: &[Product]) {
    for p in items {
        println!("{} {}", p.name, p.price);
    }
}`,
      checks: [
        { pattern: 'trait\\s+Describe\\s*\\{[^}]*fn\\s+describe\\s*\\(\\s*&self\\s*\\)\\s*->\\s*String', hint: 'Declara `trait Describe { fn describe(&self) -> String; }`.' },
        { pattern: 'impl\\s+Describe\\s+for\\s+Product', hint: 'Implementa `Describe for Product`.' },
        { pattern: 'fn\\s+print_all\\s*<\\s*T\\s*:\\s*Describe\\s*>|fn\\s+print_all\\s*<\\s*T\\s*>[^{]*where\\s+T\\s*:\\s*Describe', hint: 'Torna `print_all` genérica com `T: Describe`.' },
        { pattern: 'items\\s*:\\s*&\\[\\s*T\\s*\\]', hint: 'O parâmetro deve ser `items: &[T]`.' },
      ],
      solution: `trait Describe {
    fn describe(&self) -> String;
}

struct Product {
    name: String,
    price: f64,
}

impl Describe for Product {
    fn describe(&self) -> String {
        format!("{} custa {:.2} €", self.name, self.price)
    }
}

fn print_all<T: Describe>(items: &[T]) {
    for item in items {
        println!("{}", item.describe());
    }
}`,
    },
    quiz: [
      {
        q: 'O que significa monomorfização?',
        options: [
          'Os genéricos são resolvidos em runtime',
          'O compilador gera uma versão da função para cada tipo concreto usado',
          'Só um tipo pode implementar cada trait',
          'Os traits não podem ter genéricos',
        ],
        answer: 1,
        why: 'Cada instanciação gera código especializado: dispatch estático, sem custo em runtime.',
      },
      {
        q: 'Qual deves implementar para converter `&str` em `Email`?',
        options: ['Into<Email> for &str', 'From<&str> for Email', 'Os dois', 'AsRef<Email>'],
        answer: 1,
        why: 'Com `From` implementado, `Into` fica disponível automaticamente.',
      },
      {
        q: 'Que trait não pode ser derivado com `#[derive]` na biblioteca padrão?',
        options: ['Debug', 'Clone', 'Display', 'Default'],
        answer: 2,
        why: '`Display` é a representação para utilizadores e não há uma forma óbvia de a gerar.',
      },
    ],
  },
  {
    slug: 'lang-lifetimes',
    title: 'Lifetimes',
    summary: "Anotações 'a em funções e structs, regras de elisão e o que 'static significa.",
    source: { label: 'The Book · Lifetimes', url: `${BOOK}/ch10-03-lifetime-syntax.html` },
    blocks: [
      {
        type: 'p',
        text: 'Cada referência tem um lifetime: a região de código durante a qual é válida. Na maior parte dos casos o compilador infere-o. Uma anotação de lifetime nunca muda quanto tempo um valor vive; só descreve relações entre referências, para o compilador poder verificar que nenhuma sobrevive aos dados para onde aponta.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Porque são necessárias',
        code: `// Não compila: o retorno vem de x ou de y? O compilador não sabe.
// fn longest(x: &str, y: &str) -> &str

fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() { x } else { y }
}

fn main() {
    let a = String::from("comprido");
    let result;
    {
        let b = String::from("xyz");
        result = longest(&a, &b);
        println!("{result}");      // ok: a e b ainda vivem
    }
    // println!("{result}");       // erro: b does not live long enough
}`,
      },
      {
        type: 'p',
        text: "Lê `<'a>` como: existe uma região `'a` em que `x` e `y` são ambas válidas, e o retorno só é garantido durante essa região. Na prática, o resultado vive tanto quanto o menor dos dois argumentos. É por isso que o segundo `println!` falha.",
      },
      {
        type: 'p',
        text: "Regras de elisão (porque raramente escreves lifetimes): 1) cada parâmetro referência recebe o seu próprio lifetime; 2) se houver exactamente um lifetime de entrada, ele é dado a todas as referências de saída; 3) se um dos parâmetros for `&self` ou `&mut self`, o lifetime de `self` vai para as saídas. Só quando as regras não chegam é que o compilador te pede anotações.",
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Structs com referências e elisão',
        code: `fn first_word(s: &str) -> &str {          // regra 2: implícito <'a>
    s.split(' ').next().unwrap_or("")
}

struct Excerpt<'a> {
    part: &'a str,                          // a struct não pode viver mais que o texto
}

impl<'a> Excerpt<'a> {
    fn part(&self) -> &str {                // regra 3
        self.part
    }
}

fn parse(text: &str) -> Excerpt<'_> {       // '_ : "o lifetime inferido"
    Excerpt { part: first_word(text) }
}`,
      },
      {
        type: 'p',
        text: "`'static` aparece em dois sítios com significados diferentes. Em `&'static str`, a referência é válida durante todo o programa (os literais de string estão no binário). Num bound `T: 'static`, o tipo não contém referências não-`'static`: na prática, possui os seus dados. É esse bound que `thread::spawn` e `tokio::spawn` exigem, e é por isso que lá usas `move` e `Arc` em vez de referências.",
      },
      {
        type: 'note',
        text: "Armadilha: pôr referências em structs cedo demais e espalhar `'a` por todo o código. Se a struct é de longa duração (estado de aplicação, modelos, DTOs), usa tipos com dono (`String`, `Vec`). E acrescentar `'static` para calar um erro quase nunca é a correcção certa.",
      },
    ],
    exercise: {
      prompt: "Corrige `longest` com um lifetime explícito `'a` nos dois parâmetros e no retorno, e declara `struct Parser<'a>` com o campo `input: &'a str`.",
      starter: `fn longest(x: &str, y: &str) -> &str {
    if x.len() > y.len() { x } else { y }
}

struct Parser {
    input: &str,
}`,
      checks: [
        { pattern: "fn\\s+longest\\s*<\\s*'a\\s*>\\s*\\(\\s*x\\s*:\\s*&'a\\s+str\\s*,\\s*y\\s*:\\s*&'a\\s+str\\s*\\)\\s*->\\s*&'a\\s+str", hint: "Assinatura: `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str`." },
        { pattern: "struct\\s+Parser\\s*<\\s*'a\\s*>", hint: "Declara `struct Parser<'a>`." },
        { pattern: "input\\s*:\\s*&'a\\s+str", hint: "O campo deve ser `input: &'a str`." },
      ],
      solution: `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() { x } else { y }
}

struct Parser<'a> {
    input: &'a str,
}

impl<'a> Parser<'a> {
    fn peek(&self) -> Option<char> {
        self.input.chars().next()
    }
}`,
    },
    quiz: [
      {
        q: 'Uma anotação de lifetime faz um valor viver mais tempo?',
        options: ['Sim', 'Não, só descreve relações entre referências para o compilador verificar', 'Só com static', 'Só em structs'],
        answer: 1,
        why: 'As anotações são descritivas; quem decide quanto tempo um valor vive é o seu dono.',
      },
      {
        q: "O que significa o bound `T: 'static` em `tokio::spawn`?",
        options: [
          'A tarefa corre para sempre',
          'O valor nunca é libertado',
          'O tipo não guarda referências emprestadas não-static (possui os seus dados)',
          'Só aceita literais',
        ],
        answer: 2,
        why: "Um `String` satisfaz `'static`; um `&str` emprestado de uma variável local não.",
      },
      {
        q: 'Porque é que `fn first(s: &str) -> &str` não precisa de anotações?',
        options: ['Porque str é especial', 'Pela regra de elisão: um único lifetime de entrada vai para a saída', 'Porque devolve uma cópia', 'Porque é static'],
        answer: 1,
        why: 'Com um único parâmetro referência, o compilador sabe de onde vem o retorno.',
      },
    ],
  },
  {
    slug: 'lang-modulos-cargo',
    title: 'Módulos, crates e Cargo',
    summary: 'mod, use, pub e pub(crate), Cargo.toml, features e workspaces.',
    source: { label: 'The Book · Packages, Crates and Modules', url: `${BOOK}/ch07-00-managing-growing-projects-with-packages-crates-and-modules.html` },
    blocks: [
      {
        type: 'p',
        text: 'Vocabulário: um package é o que um `Cargo.toml` descreve; contém crates. Um crate é a unidade de compilação: uma biblioteca (`src/lib.rs`) e/ou binários (`src/main.rs`, `src/bin/*.rs`). Dentro de um crate há uma árvore de módulos com raiz no `lib.rs` ou `main.rs`. No Laravel Rust, a biblioteca chama-se sempre `app`, por isso os testes e o binário importam `app::...`, e dentro dela escreves `crate::http::handlers`.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Estrutura de ficheiros',
        code: `src/
  main.rs            # crate binário (usa a biblioteca)
  lib.rs             # raiz do crate biblioteca: mod http; mod models;
  http.rs            # módulo http  (ou src/http/mod.rs, estilo antigo)
  http/
    handlers.rs      # submódulo http::handlers (declarado em http.rs)
  models.rs
tests/
  api.rs             # testes de integração (outro crate)`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'mod, pub e use',
        code: `// src/lib.rs
pub mod http;              // procura src/http.rs ou src/http/mod.rs
mod models;                // privado: só visível dentro deste crate

pub use models::User;      // re-export: app::User em vez de app::models::User

// src/http.rs
pub mod handlers;

// src/http/handlers.rs
use crate::models::User;   // caminho absoluto a partir da raiz do crate
use super::helpers;        // módulo pai (se existir)

pub fn index() -> &'static str { "users" }
pub(crate) fn audit() { }  // visível em todo o crate, mas não fora dele
fn internal() { }          // privado a este módulo

pub struct Page {
    pub number: u32,       // campos também são privados por defeito
    size: u32,
}`,
      },
      {
        type: 'p',
        text: 'Tudo é privado por defeito, e a privacidade é por módulo: um item privado é visível no módulo onde nasce e nos seus filhos. `pub(crate)` é o meio-termo ideal para código partilhado internamente que não queres expor como API pública. `mod` declara um módulo (uma vez, no pai); `use` só cria um atalho para um caminho.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Cargo.toml: dependências, features e workspace',
        code: `[package]
name = "shop"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }   # "1" significa >=1.0.0, <2.0.0
tokio = { version = "1", features = ["full"] }
serde_json = { version = "1", optional = true }

[dev-dependencies]                                  # só para testes e exemplos
pretty_assertions = "1"

[features]
default = ["json"]
json = ["dep:serde_json"]                           # activa a dependência opcional

# Num repositório com vários crates, o Cargo.toml da raiz:
# [workspace]
# members = ["app", "core", "cli"]
# resolver = "3"
# Partilham um Cargo.lock e a pasta target/.`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Código condicional a uma feature',
        code: `#[cfg(feature = "json")]
pub fn to_json(page: &Page) -> String {
    serde_json::to_string(&page.number).unwrap_or_default()
}`,
      },
      {
        type: 'note',
        text: 'Armadilha: escrever `mod x;` em dois ficheiros diferentes. Isso cria dois módulos distintos com o mesmo código; nos outros sítios usa `use crate::x`. Outra clássica: uma `pub struct` com campos privados não pode ser construída fora do módulo; dá-lhe um `new` ou torna os campos `pub`.',
      },
    ],
    exercise: {
      prompt: 'Num só ficheiro, cria `mod http` com o submódulo público `handlers`. Dentro dele, `pub fn index()` e `pub(crate) fn helper()`. Em `main`, importa com `use crate::http::handlers;` e chama `handlers::index()`.',
      starter: `mod http {
    mod handlers {
        fn index() -> &'static str { "users" }
    }
}

fn main() {
    println!("{}", http::handlers::index());
}`,
      checks: [
        { pattern: 'mod\\s+http\\s*\\{', hint: 'Declara `mod http { ... }`.' },
        { pattern: 'pub\\s+mod\\s+handlers', hint: 'O submódulo tem de ser `pub mod handlers`.' },
        { pattern: 'pub\\s+fn\\s+index\\s*\\(', hint: '`index` tem de ser `pub fn`.' },
        { pattern: 'pub\\(crate\\)\\s+fn\\s+helper\\s*\\(', hint: 'Declara `pub(crate) fn helper()`.' },
        { pattern: 'use\\s+crate::http::handlers\\s*;', hint: 'Importa com `use crate::http::handlers;`.' },
      ],
      solution: `mod http {
    pub mod handlers {
        pub fn index() -> &'static str {
            helper();
            "users"
        }

        pub(crate) fn helper() {}
    }
}

use crate::http::handlers;

fn main() {
    println!("{}", handlers::index());
}`,
    },
    quiz: [
      {
        q: 'O que significa `pub(crate)`?',
        options: ['Público para qualquer crate', 'Visível em todo o crate actual, mas não fora', 'Só visível no módulo pai', 'Exportado no Cargo.toml'],
        answer: 1,
        why: 'É visibilidade interna ao crate: útil para partilhar sem comprometer a API pública.',
      },
      {
        q: 'Qual é a diferença entre `mod` e `use`?',
        options: ['Nenhuma', 'mod declara um módulo na árvore; use cria um atalho para um caminho', 'use declara, mod importa', 'mod é só para ficheiros'],
        answer: 1,
        why: 'Um módulo é declarado uma vez com `mod`; depois é referido em qualquer sítio com `use`.',
      },
      {
        q: 'Em `serde = "1"`, que versões aceita o Cargo?',
        options: ['Só a 1.0.0', '>=1.0.0 e <2.0.0', 'Qualquer versão', 'A mais recente, mesmo 2.x'],
        answer: 1,
        why: 'Por defeito os requisitos são compatíveis com SemVer (equivalente a `^1`).',
      },
    ],
  },
  {
    slug: 'lang-testes',
    title: 'Testes',
    summary: '#[test], #[cfg(test)], testes de integração em tests/, doc tests e #[should_panic].',
    source: { label: 'The Book · Writing Tests', url: `${BOOK}/ch11-00-testing.html` },
    blocks: [
      {
        type: 'p',
        text: 'Os testes fazem parte da linguagem e do Cargo, sem frameworks externos. Há três tipos. Testes unitários ficam no mesmo ficheiro, num módulo `#[cfg(test)]` que só é compilado em `cargo test`, e podem testar funções privadas. Testes de integração ficam em `tests/` e usam o crate como um cliente externo, só pela API pública. Doc tests são os exemplos nos comentários `///`, compilados e executados para que a documentação nunca minta.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Testes unitários',
        code: `pub fn slugify(s: &str) -> String {
    s.trim().to_lowercase().replace(' ', "-")
}

fn divide(a: i32, b: i32) -> i32 {
    if b == 0 {
        panic!("divisão por zero");
    }
    a / b
}

#[cfg(test)]
mod tests {
    use super::*;                     // traz slugify e divide (incluindo privadas)

    #[test]
    fn slug_basico() {
        assert_eq!(slugify(" Olá Mundo "), "olá-mundo");
    }

    #[test]
    fn mensagens_uteis() {
        let s = slugify("A B");
        assert!(s.contains('-'), "esperava um hífen em {s:?}");
        assert_ne!(s, "a b");
    }

    #[test]
    #[should_panic(expected = "divisão por zero")]
    fn divide_por_zero() {
        divide(1, 0);
    }

    #[test]
    fn com_result() -> Result<(), std::num::ParseIntError> {
        let n: i32 = "42".parse()?;     // ? funciona dentro do teste
        assert_eq!(n, 42);
        Ok(())
    }

    #[test]
    #[ignore = "lento: corre com --ignored"]
    fn teste_lento() { }
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'tests/api.rs e doc tests',
        code: `// tests/api.rs  (cada ficheiro em tests/ é um crate separado)
use shop::slugify;

#[test]
fn slug_via_api_publica() {
    assert_eq!(slugify("Rust 2024"), "rust-2024");
}

// src/lib.rs
/// Converte um título num slug.
///
/// \`\`\`
/// assert_eq!(shop::slugify("Olá Mundo"), "olá-mundo");
/// \`\`\`
pub fn slugify(s: &str) -> String {
    s.trim().to_lowercase().replace(' ', "-")
}`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Correr testes',
        code: `cargo test                     # unitários, integração e doc tests
cargo test slug                # só testes cujo nome contém "slug"
cargo test --test api          # só tests/api.rs
cargo test --doc               # só doc tests
cargo test -- --nocapture      # mostra println! dos testes que passam
cargo test -- --ignored        # corre os #[ignore]
cargo test -- --test-threads=1 # em série`,
      },
      {
        type: 'p',
        text: 'Repara que `#[test]` e `#[cfg(test)]` são atributos: instruções ao compilador, não código que corre. O `#[laravel::test]` que vais usar no framework é um atributo de macro que embrulha este mesmo mecanismo e, se o teste receber `app: Application`, arranca a aplicação antes de chamar o teu corpo.',
      },
      {
        type: 'note',
        text: 'Armadilha: os testes correm em paralelo, em várias threads, por defeito. Testes que partilham estado (ficheiros, variáveis de ambiente, a mesma base de dados) ficam intermitentes. Isola-os ou usa `--test-threads=1`. E os testes de integração só funcionam se o projecto tiver um crate biblioteca (`src/lib.rs`).',
      },
    ],
    exercise: {
      prompt: 'Escreve um módulo `#[cfg(test)] mod tests` com `use super::*;`, um teste com `assert_eq!(add(2, 2), 4)` e um teste `#[should_panic]` que chama `divide(1, 0)`.',
      starter: `fn add(a: i32, b: i32) -> i32 {
    a + b
}

fn divide(a: i32, b: i32) -> i32 {
    a / b
}

fn test_add() {
    if add(2, 2) != 4 {
        println!("falhou");
    }
}`,
      checks: [
        { pattern: '#\\[cfg\\(test\\)\\]\\s*mod\\s+tests\\s*\\{', hint: 'Cria `#[cfg(test)] mod tests { ... }`.' },
        { pattern: 'use\\s+super::\\*\\s*;', hint: 'Importa o módulo pai com `use super::*;`.' },
        { pattern: '#\\[test\\]\\s*fn\\s+\\w+', hint: 'Anota os testes com `#[test]`.' },
        { pattern: 'assert_eq!\\(\\s*add\\(\\s*2\\s*,\\s*2\\s*\\)\\s*,\\s*4\\s*\\)', hint: 'Usa `assert_eq!(add(2, 2), 4)`.' },
        { pattern: '#\\[should_panic[^\\]]*\\]\\s*fn\\s+\\w+\\s*\\(\\s*\\)\\s*\\{[^}]*divide\\(\\s*1\\s*,\\s*0\\s*\\)', hint: 'Um teste `#[should_panic]` que chama `divide(1, 0)`.' },
      ],
      solution: `fn add(a: i32, b: i32) -> i32 {
    a + b
}

fn divide(a: i32, b: i32) -> i32 {
    a / b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn adds() {
        assert_eq!(add(2, 2), 4);
    }

    #[test]
    #[should_panic]
    fn divide_by_zero() {
        divide(1, 0);
    }
}`,
    },
    quiz: [
      {
        q: 'Porque é que os testes unitários vão num módulo `#[cfg(test)]`?',
        options: [
          'Para correrem mais depressa',
          'Para só serem compilados em cargo test e não irem para o binário final',
          'Porque é obrigatório para usar assert_eq!',
          'Para serem testes de integração',
        ],
        answer: 1,
        why: '`cfg(test)` é compilação condicional: o módulo só existe quando se compila para testes.',
      },
      {
        q: 'O que podem testar os testes em `tests/`?',
        options: ['Funções privadas', 'Só a API pública do crate biblioteca', 'Só o main', 'Só doc tests'],
        answer: 1,
        why: 'Cada ficheiro em `tests/` é um crate externo e usa o teu crate como dependência.',
      },
      {
        q: 'Onde vivem os doc tests?',
        options: ['Em tests/docs.rs', 'Nos blocos de código dos comentários ///', 'Em README.md apenas', 'Em #[doc_test]'],
        answer: 1,
        why: 'O `cargo test` compila e executa os exemplos da documentação dos itens públicos.',
      },
    ],
  },
]

/** Parte 'Linguagem Rust · Avançado'. */
const avancado: Omit<Lesson, 'part'>[] = [
  {
    slug: 'lang-closures-iteradores',
    title: 'Closures, Fn/FnMut/FnOnce e iteradores próprios',
    summary: 'Captura de ambiente, move, os três traits de closure e impl Iterator.',
    source: { label: 'The Book · Closures', url: `${BOOK}/ch13-01-closures.html` },
    blocks: [
      {
        type: 'p',
        text: 'Uma closure é uma função anónima que captura variáveis do ambiente onde é criada. O compilador escolhe a captura mais leve que funciona: por referência partilhada, por referência mutável ou por valor. Essa escolha determina que trait a closure implementa, e isso é o que as APIs exigem nas assinaturas.',
      },
      {
        type: 'p',
        text: '`Fn`: só lê o que capturou; pode ser chamada muitas vezes e em paralelo. `FnMut`: altera o que capturou; pode ser chamada muitas vezes, mas precisa de acesso exclusivo. `FnOnce`: consome algo que capturou; só pode ser chamada uma vez. Há uma hierarquia: toda a `Fn` é também `FnMut`, e toda a `FnMut` é também `FnOnce`. Por isso, ao aceitar uma closure, pede o trait mais permissivo para quem chama que te sirva.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Os três traits',
        code: `let prefix = String::from(">> ");
let show = |msg: &str| println!("{prefix}{msg}");       // Fn: lê prefix
show("a");
show("b");

let mut count = 0;
let mut inc = || count += 1;                             // FnMut: altera count
inc();
inc();

let name = String::from("Ana");
let consume = move || name;                              // FnOnce: devolve (move) name
let owned = consume();
// consume();                                            // erro: já foi consumida

fn apply<F: Fn(i32) -> i32>(f: F, x: i32) -> i32 { f(x) }
fn repeat(mut f: impl FnMut(), n: usize) { for _ in 0..n { f() } }
fn run_once<F: FnOnce() -> String>(f: F) -> String { f() }

fn make_adder(n: i32) -> impl Fn(i32) -> i32 {
    move |x| x + n                                       // move: a closure leva n consigo
}

let handlers: Vec<Box<dyn Fn(&str) -> String>> = vec![
    Box::new(|s| s.to_uppercase()),
    Box::new(|s| format!("<{s}>")),
];`,
      },
      {
        type: 'p',
        text: '`move` força a captura por valor. É obrigatório quando a closure tem de sobreviver ao scope onde nasceu: devolvê-la de uma função, passá-la a `thread::spawn` ou a `tokio::spawn`. No Laravel Rust já viste `route.get("/greeting", async || "Hello World")` (uma closure async, estável desde Rust 1.85) e `with_routing(|routing, _| { ... })`, onde o framework chama a tua closure com o router.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Um iterador próprio',
        code: `struct Countdown {
    n: u32,
}

impl Iterator for Countdown {
    type Item = u32;                    // tipo associado: o que o iterador produz

    fn next(&mut self) -> Option<Self::Item> {
        if self.n == 0 {
            None                        // fim
        } else {
            self.n -= 1;
            Some(self.n + 1)
        }
    }
}

// Ao implementar só next, ganhas map, filter, zip, take, sum, collect...
let v: Vec<u32> = Countdown { n: 3 }.collect();            // [3, 2, 1]
let total: u32 = Countdown { n: 5 }.filter(|x| x % 2 == 1).sum();

struct Team { members: Vec<String> }

impl Team {
    // Devolver um iterador sem alocar um Vec. Na edição 2024, impl Trait
    // em retorno captura automaticamente o lifetime de &self.
    fn initials(&self) -> impl Iterator<Item = char> {
        self.members.iter().filter_map(|m| m.chars().next())
    }
}`,
      },
      {
        type: 'note',
        text: 'Armadilha: com `move`, tipos `Copy` são copiados para dentro da closure. `let mut n = 0; let mut f = move || n += 1; f();` deixa o `n` original a 0. E uma closure que move um valor capturado para fora é só `FnOnce`: passá-la a algo que pede `Fn` dá "expected a closure that implements Fn".',
      },
    ],
    exercise: {
      prompt: 'Implementa `Iterator` para `struct Fib { a: u64, b: u64 }` (com `type Item = u64` e `fn next(&mut self)`), e escreve `fn make_adder(n: i32) -> impl Fn(i32) -> i32` que devolve `move |x| x + n`.',
      starter: `struct Fib {
    a: u64,
    b: u64,
}

fn make_adder(n: i32) -> i32 {
    n
}`,
      checks: [
        { pattern: 'impl\\s+Iterator\\s+for\\s+Fib', hint: 'Implementa `Iterator for Fib`.' },
        { pattern: 'type\\s+Item\\s*=\\s*u64\\s*;', hint: 'Declara `type Item = u64;`.' },
        { pattern: 'fn\\s+next\\s*\\(\\s*&mut\\s+self\\s*\\)\\s*->\\s*Option<\\s*(u64|Self::Item)\\s*>', hint: 'Método `fn next(&mut self) -> Option<Self::Item>`.' },
        { pattern: 'fn\\s+make_adder\\s*\\(\\s*n\\s*:\\s*i32\\s*\\)\\s*->\\s*impl\\s+Fn\\(\\s*i32\\s*\\)\\s*->\\s*i32', hint: 'Assinatura: `fn make_adder(n: i32) -> impl Fn(i32) -> i32`.' },
        { pattern: 'move\\s*\\|\\s*x\\s*(:\\s*i32\\s*)?\\|', hint: 'Devolve `move |x| x + n`.' },
      ],
      solution: `struct Fib {
    a: u64,
    b: u64,
}

impl Iterator for Fib {
    type Item = u64;

    fn next(&mut self) -> Option<Self::Item> {
        let current = self.a;
        self.a = self.b;
        self.b = current.checked_add(self.b)?;
        Some(current)
    }
}

fn make_adder(n: i32) -> impl Fn(i32) -> i32 {
    move |x| x + n
}

fn main() {
    let first: Vec<u64> = Fib { a: 0, b: 1 }.take(10).collect();
    let add5 = make_adder(5);
    println!("{first:?} {}", add5(1));
}`,
    },
    quiz: [
      {
        q: 'Uma closure que altera uma variável capturada implementa, no máximo, que trait?',
        options: ['Fn', 'FnMut', 'Só FnOnce', 'Nenhum'],
        answer: 1,
        why: 'Alterar o ambiente exige `&mut`, por isso é `FnMut` (e, por hierarquia, `FnOnce`), mas não `Fn`.',
      },
      {
        q: 'Porque é que `thread::spawn` exige normalmente `move`?',
        options: [
          'Para a closure correr mais depressa',
          'Porque a thread pode viver mais que o scope actual, e não pode guardar referências para ele',
          'Porque Fn não é Send',
          'É só estilo',
        ],
        answer: 1,
        why: 'A closure tem de ser `\'static`: tem de possuir o que usa.',
      },
      {
        q: 'Que método é obrigatório para implementar `Iterator`?',
        options: ['iter', 'next', 'collect', 'into_iter'],
        answer: 1,
        why: 'Só `next` é obrigatório; todos os adaptadores vêm com implementação por defeito.',
      },
    ],
  },
  {
    slug: 'lang-smart-pointers',
    title: 'Smart pointers e dyn Trait',
    summary: 'Box, Rc, RefCell, Arc, Weak, interior mutability e trait objects.',
    source: { label: 'The Book · Smart Pointers', url: `${BOOK}/ch15-00-smart-pointers.html` },
    blocks: [
      {
        type: 'p',
        text: 'Um smart pointer é uma struct que se comporta como referência (implementa `Deref`) e tem lógica extra ao ser libertada (implementa `Drop`). `String` e `Vec` já são smart pointers. Os que vais escolher conscientemente são `Box`, `Rc`, `Arc`, `RefCell` e `Mutex`, cada um para um problema de ownership diferente.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Box e dyn Trait',
        code: `// Box<T>: um dono, valor no heap. Usos: tipos recursivos, valores grandes, trait objects.
enum List {
    Cons(i32, Box<List>),     // sem Box o tamanho seria infinito
    Nil,
}

trait Shape {
    fn area(&self) -> f64;
}
struct Circle { r: f64 }
struct Square { side: f64 }
impl Shape for Circle { fn area(&self) -> f64 { 3.14159 * self.r * self.r } }
impl Shape for Square { fn area(&self) -> f64 { self.side * self.side } }

// tipos diferentes na mesma colecção: dispatch dinâmico via vtable
let shapes: Vec<Box<dyn Shape>> = vec![
    Box::new(Circle { r: 1.0 }),
    Box::new(Square { side: 2.0 }),
];
let total: f64 = shapes.iter().map(|s| s.area()).sum();

fn print_area(s: &dyn Shape) {           // também funciona com referências
    println!("{}", s.area());
}`,
      },
      {
        type: 'p',
        text: 'Genéricos (`impl Shape`, `T: Shape`) são resolvidos à compilação: rápidos, mas cada colecção só tem um tipo. `dyn Shape` decide em runtime através de uma vtable: permite misturar tipos e reduz o código gerado, ao custo de uma indirecção. Um trait só pode ser usado como `dyn` se for dyn-compatible (por exemplo, sem métodos genéricos nem que devolvam `Self`).',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Rc, RefCell e Weak',
        code: `use std::cell::RefCell;
use std::rc::{Rc, Weak};

// Rc<T>: vários donos na MESMA thread (contador de referências)
let config = Rc::new(String::from("prod"));
let a = Rc::clone(&config);              // só incrementa o contador, não copia a String
println!("{}", Rc::strong_count(&config)); // 2

// RefCell<T>: mutabilidade interior, regras de borrow verificadas em RUNTIME
let log = Rc::new(RefCell::new(Vec::<String>::new()));
let writer = Rc::clone(&log);
writer.borrow_mut().push("arranque".into());
println!("{:?}", log.borrow());

// Weak<T>: referência que não mantém o valor vivo (evita ciclos)
struct Node {
    value: i32,
    parent: RefCell<Weak<Node>>,
    children: RefCell<Vec<Rc<Node>>>,
}
let leaf = Rc::new(Node { value: 3, parent: RefCell::new(Weak::new()), children: RefCell::new(vec![]) });
let branch = Rc::new(Node { value: 5, parent: RefCell::new(Weak::new()), children: RefCell::new(vec![Rc::clone(&leaf)]) });
*leaf.parent.borrow_mut() = Rc::downgrade(&branch);
let parent_value = leaf.parent.borrow().upgrade().map(|p| p.value); // Some(5)`,
      },
      {
        type: 'p',
        text: 'Interior mutability é alterar dados através de uma referência partilhada `&T`. As regras de borrow continuam a aplicar-se, só que verificadas em runtime: `RefCell` (uma thread), `Mutex`/`RwLock` (várias threads), `Cell` para tipos `Copy`. Para várias threads, `Rc` passa a `Arc` (contador atómico). Um `Arc<dyn Trait + Send + Sync>` é a forma típica de partilhar um serviço (um cliente HTTP, um pool de ligações) entre todos os pedidos num servidor Axum/Tokio.',
      },
      {
        type: 'note',
        text: 'Armadilha: dois `borrow_mut()` vivos ao mesmo tempo no mesmo `RefCell` compilam, mas fazem panic com "already borrowed". Mantém os empréstimos curtos. E ciclos de `Rc` (pai aponta para filho e filho para pai, ambos com `Rc`) nunca são libertados: usa `Weak` num dos sentidos.',
      },
    ],
    exercise: {
      prompt: 'Cria `let shared = Rc::new(RefCell::new(vec![1, 2]));`, um segundo dono com `Rc::clone(&shared)`, acrescenta um elemento com `.borrow_mut().push(3)` e declara `let shapes: Vec<Box<dyn Shape>>` com pelo menos um `Box::new(...)`.',
      starter: `use std::cell::RefCell;
use std::rc::Rc;

trait Shape {
    fn area(&self) -> f64;
}

struct Circle {
    r: f64,
}

impl Shape for Circle {
    fn area(&self) -> f64 {
        3.14 * self.r * self.r
    }
}

fn main() {
    let shared = vec![1, 2];
    let other = shared.clone();
}`,
      checks: [
        { pattern: 'Rc::new\\(\\s*RefCell::new\\(', hint: 'Embrulha: `Rc::new(RefCell::new(vec![1, 2]))`.' },
        { pattern: 'Rc::clone\\(\\s*&\\w+\\s*\\)', hint: 'Cria outro dono com `Rc::clone(&shared)`.' },
        { pattern: '\\.borrow_mut\\(\\s*\\)\\s*\\.push\\(', hint: 'Altera com `.borrow_mut().push(3)`.' },
        { pattern: 'Vec<\\s*Box<\\s*dyn\\s+Shape\\s*>\\s*>', hint: 'Declara `Vec<Box<dyn Shape>>`.' },
        { pattern: 'Box::new\\(\\s*Circle', hint: 'Mete um `Box::new(Circle { ... })` na colecção.' },
      ],
      solution: `use std::cell::RefCell;
use std::rc::Rc;

trait Shape {
    fn area(&self) -> f64;
}

struct Circle {
    r: f64,
}

impl Shape for Circle {
    fn area(&self) -> f64 {
        3.14 * self.r * self.r
    }
}

fn main() {
    let shared = Rc::new(RefCell::new(vec![1, 2]));
    let other = Rc::clone(&shared);
    other.borrow_mut().push(3);
    println!("{:?}", shared.borrow());

    let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Circle { r: 1.0 })];
    let total: f64 = shapes.iter().map(|s| s.area()).sum();
    println!("{total}");
}`,
    },
    quiz: [
      {
        q: 'O que acontece se chamares `borrow_mut()` duas vezes ao mesmo tempo no mesmo RefCell?',
        options: ['Erro de compilação', 'Panic em runtime', 'Devolve None', 'Funciona'],
        answer: 1,
        why: 'RefCell verifica as regras de borrow em runtime e faz panic quando são violadas.',
      },
      {
        q: 'Qual é a diferença entre Rc e Arc?',
        options: ['Arc é para Strings', 'Arc usa um contador atómico e pode ser partilhado entre threads', 'Rc é mais seguro', 'Nenhuma'],
        answer: 1,
        why: '`Rc` não é `Send`; `Arc` paga um pequeno custo atómico para ser thread-safe.',
      },
      {
        q: 'Para que serve `Weak`?',
        options: ['Para referências mais rápidas', 'Para apontar sem manter o valor vivo, evitando ciclos', 'Para tornar o valor mutável', 'Para Box opcionais'],
        answer: 1,
        why: 'Um `Weak` não conta como dono; `upgrade()` devolve `None` se o valor já foi libertado.',
      },
    ],
  },
  {
    slug: 'lang-concorrencia',
    title: 'Concorrência com threads',
    summary: 'thread::spawn, move, Arc<Mutex<T>>, canais mpsc, Send/Sync e scoped threads.',
    source: { label: 'The Book · Fearless Concurrency', url: `${BOOK}/ch16-00-concurrency.html` },
    blocks: [
      {
        type: 'p',
        text: 'Rust chama-lhe "fearless concurrency": as mesmas regras de ownership e borrowing que evitam bugs de memória tornam as data races erros de compilação. Não é que a concorrência fique fácil; é que as classes de erro mais traiçoeiras deixam de compilar.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'thread::spawn e move',
        code: `use std::thread;

let data = vec![1, 2, 3];
let handle = thread::spawn(move || {      // move: a thread passa a ser dona de data
    data.iter().sum::<i32>()
});
let total = handle.join().unwrap();       // espera; Err se a thread fez panic
// println!("{data:?}");                  // erro: data foi movida`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Estado partilhado: Arc<Mutex<T>>',
        code: `use std::sync::{Arc, Mutex};
use std::thread;

let counter = Arc::new(Mutex::new(0));
let mut handles = vec![];

for _ in 0..8 {
    let counter = Arc::clone(&counter);   // cada thread recebe o seu Arc
    handles.push(thread::spawn(move || {
        let mut n = counter.lock().unwrap(); // MutexGuard: acesso exclusivo
        *n += 1;
    }));                                  // o guard é libertado aqui: unlock
}
for h in handles {
    h.join().unwrap();
}
println!("{}", *counter.lock().unwrap()); // 8`,
      },
      {
        type: 'p',
        text: 'Porque é que `Rc<RefCell<T>>` não compila aqui? Por causa de dois traits automáticos. `Send`: o valor pode ser transferido para outra thread. `Sync`: o valor pode ser partilhado por referência entre threads (`T` é `Sync` se `&T` for `Send`). `Rc` não é `Send` (o contador não é atómico) e `RefCell` não é `Sync`. `Arc` e `Mutex` são. O compilador deriva estes traits sozinho a partir dos campos de cada tipo.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Canais e scoped threads',
        code: `use std::sync::mpsc;
use std::thread;

let (tx, rx) = mpsc::channel();
for id in 0..3 {
    let tx = tx.clone();                  // vários produtores
    thread::spawn(move || {
        tx.send(format!("worker {id} pronto")).unwrap();
    });
}
drop(tx);                                 // sem isto o for abaixo nunca termina
for msg in rx {                           // termina quando todos os tx morrem
    println!("{msg}");
}

// thread::scope: as threads acabam antes do scope, por isso podem EMPRESTAR
let mut nums = vec![1, 2, 3, 4];
let (left, right) = nums.split_at_mut(2);
thread::scope(|s| {
    s.spawn(|| left.iter_mut().for_each(|x| *x *= 10));
    s.spawn(|| right.iter_mut().for_each(|x| *x += 1));
});
println!("{nums:?}");                     // [10, 20, 4, 5]`,
      },
      {
        type: 'p',
        text: 'Ferramentas complementares: `RwLock` para muitos leitores e poucos escritores, tipos atómicos (`AtomicUsize`, `AtomicBool`) para contadores simples sem lock. Em código async (Tokio), um `std::sync::Mutex` é aceitável para secções curtas, desde que o guard nunca atravesse um `.await`; caso contrário usa `tokio::sync::Mutex`.',
      },
      {
        type: 'note',
        text: 'Armadilha: Rust evita data races, não deadlocks. Duas threads que fazem lock de A e B em ordens diferentes bloqueiam para sempre. Mantém os guards o mais curtos possível (um bloco `{ }` à volta, ou `drop(guard)`) e adquire locks sempre pela mesma ordem.',
      },
    ],
    exercise: {
      prompt: 'Cria um contador `Arc::new(Mutex::new(0))` partilhado por 4 threads. Cada thread recebe o seu `Arc::clone(&counter)`, é criada com `thread::spawn(move || ...)` e incrementa com `counter.lock().unwrap()`. No fim, faz `join()` a todas.',
      starter: `use std::thread;

fn main() {
    let mut counter = 0;
    for _ in 0..4 {
        thread::spawn(|| {
            counter += 1;
        });
    }
}`,
      checks: [
        { pattern: 'Arc::new\\(\\s*Mutex::new\\(\\s*0', hint: 'Cria `Arc::new(Mutex::new(0))`.' },
        { pattern: 'Arc::clone\\(\\s*&\\w+\\s*\\)', hint: 'Clona o Arc para cada thread: `Arc::clone(&counter)`.' },
        { pattern: 'thread::spawn\\(\\s*move\\s*\\|\\|', hint: 'Usa `thread::spawn(move || { ... })`.' },
        { pattern: '\\.lock\\(\\s*\\)\\s*\\.unwrap\\(\\s*\\)', hint: 'Obtém o guard com `.lock().unwrap()`.' },
        { pattern: '\\.join\\(\\s*\\)', hint: 'Espera pelas threads com `.join()`.' },
      ],
      solution: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = Vec::new();

    for _ in 0..4 {
        let counter = Arc::clone(&counter);
        handles.push(thread::spawn(move || {
            *counter.lock().unwrap() += 1;
        }));
    }

    for h in handles {
        h.join().unwrap();
    }
    println!("{}", *counter.lock().unwrap());
}`,
    },
    quiz: [
      {
        q: 'Porque é que `Rc<T>` não pode ser enviado para outra thread?',
        options: ['Porque não é Clone', 'Porque o contador não é atómico, por isso Rc não é Send', 'Porque é imutável', 'Pode, com move'],
        answer: 1,
        why: 'Duas threads a alterar o contador ao mesmo tempo seriam uma data race; o compilador impede-o.',
      },
      {
        q: 'Quando termina `for msg in rx` num canal mpsc?',
        options: ['Após a primeira mensagem', 'Quando todos os Sender são libertados', 'Nunca', 'Após um timeout'],
        answer: 1,
        why: 'O iterador acaba quando não há mais emissores vivos. Esquecer o `drop(tx)` original deixa-o à espera.',
      },
      {
        q: 'O que permite `thread::scope` que `thread::spawn` não permite?',
        options: ['Threads mais rápidas', 'Emprestar dados locais sem Arc, porque as threads terminam antes do scope', 'Evitar deadlocks', 'Partilhar Rc'],
        answer: 1,
        why: 'O scope garante o join de todas as threads, por isso as referências continuam válidas.',
      },
    ],
  },
  {
    slug: 'lang-async-tokio',
    title: 'async/await com Tokio',
    summary: 'Futures preguiçosas, #[tokio::main], spawn, join!, select! e não bloquear o runtime.',
    source: { label: 'Tokio Tutorial', url: 'https://tokio.rs/tokio/tutorial' },
    blocks: [
      {
        type: 'p',
        text: 'Threads são boas para trabalho de CPU, mas caras para esperar: um servidor com 10 000 ligações abertas não quer 10 000 threads paradas à espera da rede. `async` resolve isso: uma `async fn` devolve uma `Future`, uma máquina de estados que avança até ter de esperar por I/O e aí devolve o controlo. Um runtime (Tokio) corre milhares destas tarefas num punhado de threads. O Laravel Rust assenta em Axum e Tokio, e é por isso que os teus handlers são `async fn`.',
      },
      {
        type: 'p',
        text: 'Ponto essencial: as futures são preguiçosas. Chamar uma `async fn` não executa nada; só cria a future. Ela corre quando alguém a espera com `.await` (ou a entrega ao runtime com `tokio::spawn`). A biblioteca padrão define o trait `Future`, mas não traz runtime: é o Tokio que fornece o executor, o reactor de I/O e os timers.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Primeiro programa async',
        code: `// Cargo.toml: tokio = { version = "1", features = ["full"] }
use std::time::Duration;
use tokio::time::sleep;

async fn fetch_user(id: u64) -> String {
    sleep(Duration::from_millis(100)).await;   // cede o controlo enquanto espera
    format!("user {id}")
}

#[tokio::main]                 // cria o runtime e corre main dentro dele
async fn main() {
    let f = fetch_user(1);     // nada aconteceu ainda
    let user = f.await;        // agora sim
    println!("{user}");
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Concorrência: join!, spawn e select!',
        code: `use std::time::Duration;

// sequencial: ~200 ms
let a = fetch_user(1).await;
let b = fetch_user(2).await;

// concorrente na mesma tarefa: ~100 ms
let (a, b) = tokio::join!(fetch_user(1), fetch_user(2));

// tarefa independente, pode correr noutra thread do runtime
let handle = tokio::spawn(async move {
    fetch_user(3).await           // exige Send + 'static: daí o move
});
let c = handle.await.unwrap();    // JoinHandle -> Result<T, JoinError>

// o primeiro que terminar ganha; o outro é cancelado (dropped)
tokio::select! {
    user = fetch_user(4) => println!("{user}"),
    _ = tokio::time::sleep(Duration::from_millis(50)) => println!("timeout"),
}

// ou, mais simples:
let r = tokio::time::timeout(Duration::from_secs(1), fetch_user(5)).await; // Result`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: '.await em loops e canais',
        code: `use tokio::sync::mpsc;

let (tx, mut rx) = mpsc::channel::<String>(32);   // canal com capacidade limitada

tokio::spawn(async move {
    for i in 0..3 {
        tx.send(format!("job {i}")).await.unwrap(); // espera se o canal estiver cheio
    }
});

while let Some(job) = rx.recv().await {             // None quando todos os tx caem
    println!("a processar {job}");
}`,
      },
      {
        type: 'p',
        text: 'Regra de ouro: nunca bloquear o runtime. Uma tarefa async só cede o controlo nos `.await`. Se chamares `std::thread::sleep`, fizeres I/O síncrono (`std::fs`, um driver de base de dados bloqueante) ou cálculos pesados, a thread do runtime fica presa e todos os outros pedidos nela param. Usa as versões async (`tokio::time::sleep`, `tokio::fs`) e, para CPU pesado ou bibliotecas bloqueantes, `tokio::task::spawn_blocking(|| ...)`.',
      },
      {
        type: 'note',
        text: 'Armadilha: esquecer o `.await`. `save(user);` numa `async fn` cria a future e deita-a fora, sem gravar nada (o compilador avisa com "futures do nothing unless you .await"). Outra clássica: manter um `std::sync::MutexGuard` vivo através de um `.await` torna a future não-`Send`, e `tokio::spawn` recusa-a.',
      },
    ],
    exercise: {
      prompt: 'Converte o programa para Tokio: `#[tokio::main] async fn main()`, corre `fetch(1)` e `fetch(2)` em concorrência com `tokio::join!`, e lança `fetch(3)` numa tarefa com `tokio::spawn(async move { ... })`, esperando pelo handle com `.await`.',
      starter: `use std::thread;
use std::time::Duration;

fn fetch(id: u64) -> String {
    thread::sleep(Duration::from_millis(100));
    format!("item {id}")
}

fn main() {
    let a = fetch(1);
    let b = fetch(2);
}`,
      checks: [
        { pattern: '#\\[tokio::main\\]\\s*async\\s+fn\\s+main', hint: 'Usa `#[tokio::main] async fn main()`.' },
        { pattern: 'async\\s+fn\\s+fetch', hint: 'Torna `fetch` numa `async fn`.' },
        { pattern: 'tokio::join!\\(\\s*fetch\\(', hint: 'Corre em concorrência com `tokio::join!(fetch(1), fetch(2))`.' },
        { pattern: 'tokio::spawn\\(\\s*async\\s+move', hint: 'Lança uma tarefa com `tokio::spawn(async move { ... })`.' },
        { pattern: 'tokio::time::sleep|use\\s+tokio::time::sleep', hint: 'Não bloqueies o runtime: usa `tokio::time::sleep(...).await`.' },
      ],
      solution: `use std::time::Duration;

async fn fetch(id: u64) -> String {
    tokio::time::sleep(Duration::from_millis(100)).await;
    format!("item {id}")
}

#[tokio::main]
async fn main() {
    let (a, b) = tokio::join!(fetch(1), fetch(2));

    let handle = tokio::spawn(async move { fetch(3).await });
    let c = handle.await.expect("a tarefa fez panic");

    println!("{a} {b} {c}");
}`,
    },
    quiz: [
      {
        q: 'O que acontece quando chamas uma `async fn` sem `.await`?',
        options: ['Corre em background', 'Nada: só cria a future', 'Corre de forma síncrona', 'Panic'],
        answer: 1,
        why: 'As futures são preguiçosas; sem `.await` ou `spawn` nunca são executadas.',
      },
      {
        q: 'Qual a diferença entre `tokio::join!` e `tokio::spawn`?',
        options: [
          'Nenhuma',
          'join! corre futures em concorrência dentro da tarefa actual; spawn cria uma tarefa independente gerida pelo runtime',
          'spawn é síncrono',
          'join! usa threads do sistema',
        ],
        answer: 1,
        why: '`spawn` exige `Send + \'static` porque a tarefa pode mudar de thread e viver mais que o chamador.',
      },
      {
        q: 'Onde deves correr uma função pesada de CPU dentro de um handler async?',
        options: ['Directamente', 'Em tokio::task::spawn_blocking', 'Dentro de select!', 'Num loop com .await'],
        answer: 1,
        why: '`spawn_blocking` corre-a num pool de threads próprio e não prende as threads do runtime.',
      },
    ],
  },
  {
    slug: 'lang-serde',
    title: 'serde e JSON',
    summary: 'Serialize/Deserialize, rename_all, Option, default, enums e a ligação aos extractors.',
    source: { label: 'serde.rs', url: 'https://serde.rs' },
    blocks: [
      {
        type: 'p',
        text: 'Rust não tem reflexão em runtime. A serialização é feita pelo crate `serde`: o `#[derive(Serialize, Deserialize)]` gera, à compilação, o código que converte a tua struct de e para um formato. O formato vem de outro crate (`serde_json`, `toml`, formulários urlencoded...). Não há custo de introspecção e um campo com o tipo errado é rejeitado na fronteira.',
      },
      {
        type: 'p',
        text: 'Isto importa muito para o Laravel Rust. Os extractors como `Params<T>` e `Valid<T>` deserializam o pedido para o teu tipo `T`: a struct é o esquema. Se o JSON não encaixar (campo em falta, tipo errado), o handler nem chega a ser chamado e o framework responde com erro. As respostas JSON fazem o caminho inverso com `Serialize`.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Básico',
        code: `// Cargo.toml:
// serde = { version = "1", features = ["derive"] }
// serde_json = "1"
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
struct User {
    id: u64,
    name: String,
    tags: Vec<String>,
}

fn main() -> Result<(), serde_json::Error> {
    let raw = r#"{ "id": 1, "name": "Ana", "tags": ["admin"] }"#;
    let user: User = serde_json::from_str(raw)?;
    let back = serde_json::to_string_pretty(&user)?;

    let ad_hoc = serde_json::json!({ "ok": true, "user": user.name });
    println!("{back}\\n{ad_hoc}");
    Ok(())
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Atributos que vais usar sempre',
        code: `#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]          // first_name <-> "firstName"
#[serde(deny_unknown_fields)]               // rejeita campos não previstos
struct CreateUser {
    first_name: String,
    email: String,

    #[serde(default, skip_serializing_if = "Option::is_none")]
    nickname: Option<String>,               // ausente ou null -> None

    #[serde(default)]
    newsletter: bool,                       // ausente -> false (Default)

    #[serde(rename = "type")]
    kind: String,                           // "type" é palavra reservada em Rust

    #[serde(skip)]
    internal: u32,                          // nunca (de)serializado; usa Default
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Enums',
        code: `#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
enum Status {
    Draft,          // "draft"
    Published,      // "published"
}

// Por defeito, enums com dados são "externally tagged": {"Card":{"last4":"4242"}}
// Com tag interna fica mais legível para APIs:
#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
enum Payment {
    Card { last4: String },          // {"type":"card","last4":"4242"}
    BankTransfer { iban: String },   // {"type":"bank_transfer","iban":"..."}
}`,
      },
      {
        type: 'p',
        text: 'Um enum `Deserialize` é uma forma elegante de validação: só os valores listados são aceites. É exactamente o que o Laravel Rust usa para restringir um parâmetro de rota a um conjunto de categorias. Repara que `rename_all` num enum muda os nomes das variantes; numa struct, os nomes dos campos.',
      },
      {
        type: 'note',
        text: 'Armadilha: um campo que não é `Option` e não tem `#[serde(default)]` é obrigatório, e o erro é "missing field". Para APIs PATCH, onde quase tudo é opcional, usa `Option<T>`. E cuidado com números: `"age": 300` num `u8` falha a deserialização, o que é bom, mas tens de devolver um erro claro ao cliente.',
      },
    ],
    exercise: {
      prompt: 'Define `CreateUser` com `#[derive(Serialize, Deserialize)]`, `#[serde(rename_all = "camelCase")]`, os campos `first_name: String` e `nickname: Option<String>`, e implementa `fn parse(raw: &str) -> Result<CreateUser, serde_json::Error>` com `serde_json::from_str`.',
      starter: `struct CreateUser {
    first_name: String,
    nickname: String,
}

fn parse(raw: &str) -> CreateUser {
    todo!()
}`,
      checks: [
        { pattern: '#\\[derive\\([^)]*Deserialize[^)]*\\)\\]', hint: 'Deriva `Deserialize` (e `Serialize`).' },
        { pattern: '#\\[serde\\(\\s*rename_all\\s*=\\s*"camelCase"\\s*\\)\\]', hint: 'Acrescenta `#[serde(rename_all = "camelCase")]`.' },
        { pattern: 'nickname\\s*:\\s*Option<\\s*String\\s*>', hint: '`nickname` deve ser `Option<String>`.' },
        { pattern: 'fn\\s+parse\\s*\\(\\s*raw\\s*:\\s*&str\\s*\\)\\s*->\\s*Result<\\s*CreateUser\\s*,\\s*serde_json::Error\\s*>', hint: 'Assinatura: `fn parse(raw: &str) -> Result<CreateUser, serde_json::Error>`.' },
        { pattern: 'serde_json::from_str', hint: 'Usa `serde_json::from_str(raw)`.' },
      ],
      solution: `use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CreateUser {
    first_name: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    nickname: Option<String>,
}

fn parse(raw: &str) -> Result<CreateUser, serde_json::Error> {
    serde_json::from_str(raw)
}`,
    },
    quiz: [
      {
        q: 'Como é que serde sabe os campos de uma struct, sem reflexão?',
        options: ['Lê o binário em runtime', 'O derive gera o código de (de)serialização à compilação', 'Usa os nomes das variáveis em JSON', 'Com unsafe'],
        answer: 1,
        why: 'As macros derive geram implementações de `Serialize`/`Deserialize` específicas para o tipo.',
      },
      {
        q: 'Um JSON sem o campo `nickname` deserializa para `nickname: Option<String>`?',
        options: ['Não, dá erro', 'Sim, fica None', 'Sim, fica Some("")', 'Só com deny_unknown_fields'],
        answer: 1,
        why: 'Campos `Option` em falta passam a `None`.',
      },
      {
        q: 'O que faz `#[serde(tag = "type")]` num enum?',
        options: [
          'Renomeia o enum para type',
          'Representa a variante num campo "type" dentro do próprio objecto',
          'Ignora o campo type',
          'Exige que o JSON seja uma string',
        ],
        answer: 1,
        why: 'É a representação internally tagged, comum em APIs: `{"type":"card",...}`.',
      },
    ],
  },
  {
    slug: 'lang-macros-unsafe',
    title: 'Macros e unsafe',
    summary: 'macro_rules!, macros procedimentais e de atributo, e o que unsafe garante.',
    source: { label: 'The Book · Macros', url: `${BOOK}/ch20-05-macros.html` },
    blocks: [
      {
        type: 'p',
        text: 'Uma macro é código que escreve código, executado à compilação. Existem porque as funções não chegam para certas coisas: número variável de argumentos (`println!`, `vec!`), validação em compilação (a string de formato), DSLs e gerar boilerplate a partir de uma declaração (`#[derive(Serialize)]`). O resultado da expansão é verificado pelo compilador como qualquer outro código.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'macro_rules!: macros declarativas',
        code: `use std::collections::HashMap;

macro_rules! hashmap {
    // $( ... ),*  repete o padrão separado por vírgulas; $(,)? aceita vírgula final
    ($($key:expr => $value:expr),* $(,)?) => {{
        let mut map = HashMap::new();
        $( map.insert($key, $value); )*
        map
    }};
}

macro_rules! getter {
    ($name:ident : $ty:ty) => {
        fn $name(&self) -> &$ty {
            &self.$name
        }
    };
}

struct User { email: String }
impl User {
    getter!(email: String);            // gera fn email(&self) -> &String
}

let roles = hashmap! { "admin" => 1, "editor" => 2, };`,
      },
      {
        type: 'p',
        text: 'As macros declarativas fazem pattern matching sobre tokens. Os fragmentos mais comuns: `expr` (expressão), `ident` (nome), `ty` (tipo), `literal`, `tt` (qualquer token). São higiénicas: a variável `map` criada dentro da macro não colide com um `map` de quem a usa.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Macros procedimentais (esboço)',
        code: `// Num crate à parte com  [lib] proc-macro = true
use proc_macro::TokenStream;

// #[derive(Describe)]
#[proc_macro_derive(Describe)]
pub fn derive_describe(input: TokenStream) -> TokenStream {
    // típico: let ast = syn::parse_macro_input!(input as syn::DeriveInput);
    //         quote::quote! { impl Describe for #name { ... } }.into()
    input
}

// #[log_call] fn handler() { ... }
#[proc_macro_attribute]
pub fn log_call(attr: TokenStream, item: TokenStream) -> TokenStream {
    item     // devolve a função, eventualmente reescrita
}`,
      },
      {
        type: 'p',
        text: 'Macros procedimentais são funções Rust que recebem e devolvem um `TokenStream`, compiladas num crate próprio. Há três tipos: derive (`#[derive(Serialize)]`), de atributo (`#[tokio::main]`, `#[laravel::test]`, `#[model]`, `#[laravel::input]`) e tipo função (`sqlx::query!`). Quando vês `#[model]` no Laravel Rust, uma macro está a ler a tua struct e a gerar código de acesso à base de dados; por isso os erros aparecem na compilação. Para ver o código gerado, instala `cargo install cargo-expand` e corre `cargo expand`.',
      },
      {
        type: 'p',
        text: '`unsafe` não desliga o borrow checker nem as verificações de tipos. Dá apenas cinco poderes extra: desreferenciar ponteiros crus, chamar funções `unsafe` (incluindo FFI), aceder a `static mut`, implementar traits `unsafe` (como `Send`) e ler campos de `union`. Ao escrever `unsafe`, és tu que garantes as invariantes que o compilador não consegue provar. A edição 2024 tornou isto mais explícito: blocos `extern` passam a `unsafe extern`, atributos como `#[unsafe(no_mangle)]` são marcados, e `std::env::set_var` passou a ser `unsafe`.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'unsafe dentro de uma abstracção segura',
        code: `fn split_at_mut(values: &mut [i32], mid: usize) -> (&mut [i32], &mut [i32]) {
    let len = values.len();
    let ptr = values.as_mut_ptr();
    assert!(mid <= len);              // a invariante que torna o unsafe correcto

    // SAFETY: mid <= len, por isso as duas fatias estão dentro do buffer
    // e não se sobrepõem.
    unsafe {
        (
            std::slice::from_raw_parts_mut(ptr, mid),
            std::slice::from_raw_parts_mut(ptr.add(mid), len - mid),
        )
    }
}`,
      },
      {
        type: 'note',
        text: 'Armadilha: achar que "funciona nos testes" prova que um bloco `unsafe` está certo. Comportamento indefinido nem sempre crasha; pode corromper dados em silêncio ou mudar com o nível de optimização. Escreve sempre um comentário `// SAFETY:` com o argumento, embrulha o `unsafe` numa API segura e, se possível, corre os testes com Miri. Em aplicações web, quase nunca precisas dele.',
      },
    ],
    exercise: {
      prompt: 'Escreve `macro_rules! hashmap` que aceita pares `chave => valor` separados por vírgulas (`$($key:expr => $value:expr),*`), insere cada par num `HashMap` com uma repetição `$( map.insert($key, $value); )*` e usa-a em `main` com `hashmap! { ... }`.',
      starter: `use std::collections::HashMap;

fn main() {
    let mut roles = HashMap::new();
    roles.insert("admin", 1);
    roles.insert("editor", 2);
}`,
      checks: [
        { pattern: 'macro_rules!\\s*hashmap\\s*\\{', hint: 'Declara `macro_rules! hashmap { ... }`.' },
        { pattern: '\\$\\(\\s*\\$\\w+\\s*:\\s*expr\\s*=>\\s*\\$\\w+\\s*:\\s*expr\\s*\\)\\s*,\\s*\\*', hint: 'O padrão deve ser `$($key:expr => $value:expr),*`.' },
        { pattern: '\\$\\(\\s*\\w+\\.insert\\(\\s*\\$\\w+\\s*,\\s*\\$\\w+\\s*\\)\\s*;\\s*\\)\\s*\\*', hint: 'Repete a inserção: `$( map.insert($key, $value); )*`.' },
        { pattern: 'hashmap!\\s*[{(\\[]', hint: 'Usa a macro em `main`: `hashmap! { "admin" => 1 }`.' },
      ],
      solution: `use std::collections::HashMap;

macro_rules! hashmap {
    ($($key:expr => $value:expr),* $(,)?) => {{
        let mut map = HashMap::new();
        $( map.insert($key, $value); )*
        map
    }};
}

fn main() {
    let roles = hashmap! { "admin" => 1, "editor" => 2 };
    println!("{roles:?}");
}`,
    },
    quiz: [
      {
        q: 'O que desliga um bloco `unsafe`?',
        options: [
          'O borrow checker',
          'Nada: só permite cinco operações extra cuja segurança passa a ser garantida pelo programador',
          'Todas as verificações de tipos',
          'Os panics',
        ],
        answer: 1,
        why: 'As regras normais continuam activas; `unsafe` só desbloqueia operações que o compilador não consegue verificar.',
      },
      {
        q: 'Que tipo de macro é `#[laravel::test]`?',
        options: ['macro_rules!', 'Macro procedimental de atributo', 'Derive', 'Uma função normal'],
        answer: 1,
        why: 'Um atributo `#[...]` aplicado a uma função e processado por uma macro procedimental à compilação.',
      },
      {
        q: 'O que significa `$(,)?` num padrão de `macro_rules!`?',
        options: ['Uma vírgula obrigatória', 'Uma vírgula final opcional', 'Qualquer separador', 'Zero ou mais vírgulas'],
        answer: 1,
        why: '`?` significa zero ou uma ocorrência; aceita `hashmap! { a => 1, }`.',
      },
    ],
  },
]

export const rustLangLessons: Lesson[] = [
  ...iniciante.map((l) => ({ ...l, part: 'Linguagem Rust · Iniciante' })),
  ...intermedio.map((l) => ({ ...l, part: 'Linguagem Rust · Intermédio' })),
  ...avancado.map((l) => ({ ...l, part: 'Linguagem Rust · Avançado' })),
]
