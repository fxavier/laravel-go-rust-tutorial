import type { Lab } from './types'

/*
 * Laboratório Rust: mini-projectos guiados para fazer localmente.
 * O código dos labs 1 a 4 foi compilado e testado (cargo test + cargo clippy) passo a passo.
 * O lab 5 usa só APIs do Laravel Rust que aparecem em rust.ts, rust-laravel-extra.ts e rust-api.ts.
 */

export const rustLabs: Lab[] = [
  {
    slug: 'cli-tarefas',
    track: 'rust',
    level: 'Iniciante',
    title: 'CLI de tarefas com persistência em JSON',
    summary: 'Um programa de linha de comandos com `add`, `list`, `done` e `rm` que guarda as tarefas num ficheiro JSON. Juntas structs, enums, `match` sobre os argumentos, serde, um enum de erros próprio com `From` e `?`, e testes unitários e de integração.',
    objectives: [
      'Modelar o domínio com uma `struct` e um `enum` e derivar `Serialize`/`Deserialize`.',
      'Ler `std::env::args` e fazer `match` sobre slices para escolher o subcomando.',
      'Criar um enum de erros próprio com `Display`, `From` e propagação com `?`.',
      'Guardar e ler JSON com `serde_json` sem nunca deixar o ficheiro a meio.',
      'Escrever testes unitários (`#[cfg(test)]`) e de integração em `tests/` que correm o binário com um ficheiro em `std::env::temp_dir()`.',
    ],
    prerequisites: ['lang-structs-enums', 'lang-erros', 'lang-colecoes-iteradores', 'lang-modulos-cargo', 'lang-serde'],
    setup: [
      { type: 'p', text: 'Cria o projecto e acrescenta as duas dependências. Vamos separar a lógica numa biblioteca (`src/lib.rs`) e deixar o `src/main.rs` fino: assim os testes de integração em `tests/` conseguem usar as funções directamente, como vimos em Módulos e Cargo.' },
      {
        type: 'code',
        lang: 'bash',
        title: 'Terminal',
        code: `cargo new cli-tarefas
cd cli-tarefas
cargo add serde --features derive
cargo add serde_json`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Cargo.toml',
        code: `[package]
name = "cli-tarefas"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Estrutura final',
        code: `cli-tarefas/
├── Cargo.toml
├── src/
│   ├── main.rs      # lê args, chama a biblioteca, escolhe o exit code
│   ├── lib.rs       # declara os módulos e reexporta o essencial
│   ├── task.rs      # Task e Status
│   ├── error.rs     # AppError
│   ├── store.rs     # TaskList: carregar, gravar, add/done/rm
│   └── cli.rs       # Command, parse() e run()
└── tests/
    └── cli.rs       # testes de integração (biblioteca e binário)`,
      },
      { type: 'note', text: 'O nome do pacote tem hífen (`cli-tarefas`), mas o crate da biblioteca usa sublinhado: nos testes e no `main.rs` escreves `use cli_tarefas::...`.' },
    ],
    steps: [
      {
        title: 'Modelo: Task e Status',
        checkpoint: 'cargo test',
        blocks: [
          { type: 'p', text: 'Uma tarefa tem um id, um título e um estado. O estado é um `enum` e não um `bool`, como vimos em Structs e enums: amanhã podes acrescentar `Cancelled` e o compilador aponta cada `match` que precisa de mudar. Com `#[serde(rename_all = "lowercase")]` o JSON fica com `"pending"`/`"done"` em vez dos nomes das variantes.' },
          { type: 'p', text: 'Implementar `Display` dá-nos `to_string()` e `{}` em `println!` de graça. O alinhamento `{:>3}` mantém a coluna dos ids direita até 999 tarefas.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/task.rs',
            code: `use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Status {
    Pending,
    Done,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Task {
    pub id: u32,
    pub title: String,
    pub status: Status,
}

impl Task {
    pub fn new(id: u32, title: impl Into<String>) -> Self {
        Self { id, title: title.into(), status: Status::Pending }
    }

    pub fn is_done(&self) -> bool {
        self.status == Status::Done
    }
}

impl std::fmt::Display for Task {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        let mark = match self.status {
            Status::Pending => ' ',
            Status::Done => 'x',
        };
        write!(f, "[{mark}] {:>3}  {}", self.id, self.title)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn new_tasks_start_pending() {
        let task = Task::new(1, "Comprar pão");
        assert_eq!(task.status, Status::Pending);
        assert!(!task.is_done());
    }

    #[test]
    fn display_shows_mark_id_and_title() {
        let mut task = Task::new(7, "Ligar ao fornecedor");
        assert_eq!(task.to_string(), "[ ]   7  Ligar ao fornecedor");
        task.status = Status::Done;
        assert_eq!(task.to_string(), "[x]   7  Ligar ao fornecedor");
    }

    #[test]
    fn status_serializes_in_lowercase() {
        let json = serde_json::to_string(&Task::new(1, "a")).unwrap();
        assert_eq!(json, r#"{"id":1,"title":"a","status":"pending"}"#);
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod task;`,
          },
          { type: 'note', text: 'Os testes unitários vivem no mesmo ficheiro, num módulo `#[cfg(test)]`, e vêem itens privados com `use super::*`. Usamos `serde_json` no teste de serialização porque já é dependência normal do projecto.' },
        ],
      },
      {
        title: 'Um enum de erros com From e ?',
        checkpoint: 'cargo build',
        blocks: [
          { type: 'p', text: 'Uma CLI pode falhar por várias razões: o disco (`std::io::Error`), um JSON corrompido (`serde_json::Error`), um comando mal escrito ou um id que não existe. Em vez de `Box<dyn Error>` ou `unwrap`, juntamos tudo num enum próprio, como na lição de Erros. Cada variante diz ao utilizador exactamente o que correu mal.' },
          { type: 'p', text: 'As duas implementações de `From` são o que faz o `?` funcionar: dentro de uma função que devolve `Result<_, AppError>`, um `?` sobre um `io::Result` converte o erro sozinho. O `source()` liga o erro original para quem o quiser inspeccionar.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/error.rs',
            code: `use std::fmt;

#[derive(Debug)]
pub enum AppError {
    Io(std::io::Error),
    Json(serde_json::Error),
    Usage(String),
    InvalidId(String),
    NotFound(u32),
}

impl fmt::Display for AppError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            AppError::Io(e) => write!(f, "erro de ficheiro: {e}"),
            AppError::Json(e) => write!(f, "ficheiro de tarefas inválido: {e}"),
            AppError::Usage(msg) => write!(f, "{msg}"),
            AppError::InvalidId(raw) => write!(f, "id inválido: {raw:?} (esperava um número)"),
            AppError::NotFound(id) => write!(f, "não existe nenhuma tarefa com id {id}"),
        }
    }
}

impl std::error::Error for AppError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        match self {
            AppError::Io(e) => Some(e),
            AppError::Json(e) => Some(e),
            _ => None,
        }
    }
}

impl From<std::io::Error> for AppError {
    fn from(e: std::io::Error) -> Self {
        AppError::Io(e)
    }
}

impl From<serde_json::Error> for AppError {
    fn from(e: serde_json::Error) -> Self {
        AppError::Json(e)
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod error;
pub mod task;

pub use error::AppError;`,
          },
          { type: 'note', text: 'O crate `thiserror` gera este `Display` e os `From` a partir de atributos. Fazê-lo à mão uma vez ajuda a perceber o que a macro escreve por ti.' },
        ],
      },
      {
        title: 'Persistência: TaskList em JSON',
        checkpoint: 'cargo test store',
        blocks: [
          { type: 'p', text: '`TaskList` guarda as tarefas e o próximo id. O contador é persistido para que um id apagado nunca seja reutilizado: se o utilizador apagar a tarefa 2 e criar outra, a nova é a 3, e um `done 2` antigo num script não marca a tarefa errada.' },
          { type: 'p', text: 'Em `load`, um ficheiro inexistente não é erro: é uma lista vazia. Repara no guard `if e.kind() == ErrorKind::NotFound` dentro do `match`. Em `save` escrevemos primeiro para `tarefas.json.tmp` e depois fazemos `rename`: se o programa morrer a meio da escrita, o ficheiro original continua intacto.' },
          { type: 'p', text: '`complete` e `remove` usam `ok_or(AppError::NotFound(id))?` para transformar o `Option` de `find`/`position` num erro com significado.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/store.rs',
            code: `use std::fs;
use std::io::ErrorKind;
use std::path::Path;

use serde::{Deserialize, Serialize};

use crate::error::AppError;
use crate::task::{Status, Task};

#[derive(Debug, Default, Serialize, Deserialize)]
pub struct TaskList {
    next_id: u32,
    tasks: Vec<Task>,
}

impl TaskList {
    /// Lê o ficheiro; se ainda não existir, começa com uma lista vazia.
    pub fn load(path: &Path) -> Result<Self, AppError> {
        match fs::read_to_string(path) {
            Ok(text) => Ok(serde_json::from_str(&text)?),
            Err(e) if e.kind() == ErrorKind::NotFound => Ok(Self::default()),
            Err(e) => Err(e.into()),
        }
    }

    /// Escreve num ficheiro temporário e renomeia: nunca deixa JSON a meio.
    pub fn save(&self, path: &Path) -> Result<(), AppError> {
        let json = serde_json::to_string_pretty(self)?;
        let tmp = path.with_extension("json.tmp");
        fs::write(&tmp, json)?;
        fs::rename(&tmp, path)?;
        Ok(())
    }

    pub fn add(&mut self, title: &str) -> &Task {
        self.next_id += 1;
        self.tasks.push(Task::new(self.next_id, title));
        self.tasks.last().expect("acabámos de inserir")
    }

    pub fn tasks(&self) -> &[Task] {
        &self.tasks
    }

    pub fn complete(&mut self, id: u32) -> Result<&Task, AppError> {
        let task = self.tasks.iter_mut().find(|t| t.id == id).ok_or(AppError::NotFound(id))?;
        task.status = Status::Done;
        Ok(task)
    }

    pub fn remove(&mut self, id: u32) -> Result<Task, AppError> {
        let index = self.tasks.iter().position(|t| t.id == id).ok_or(AppError::NotFound(id))?;
        Ok(self.tasks.remove(index))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::PathBuf;

    fn temp_file(name: &str) -> PathBuf {
        let path = std::env::temp_dir().join(format!("tarefas-{}-{name}.json", std::process::id()));
        let _ = fs::remove_file(&path);
        path
    }

    #[test]
    fn ids_keep_growing_after_removals() {
        let mut list = TaskList::default();
        list.add("a");
        list.add("b");
        list.remove(2).unwrap();
        assert_eq!(list.add("c").id, 3);
    }

    #[test]
    fn complete_and_remove_unknown_ids_fail() {
        let mut list = TaskList::default();
        assert!(matches!(list.complete(9), Err(AppError::NotFound(9))));
        assert!(matches!(list.remove(9), Err(AppError::NotFound(9))));
    }

    #[test]
    fn missing_file_means_empty_list() {
        let path = temp_file("missing");
        let list = TaskList::load(&path).unwrap();
        assert!(list.tasks().is_empty());
    }

    #[test]
    fn save_then_load_round_trips() {
        let path = temp_file("roundtrip");
        let mut list = TaskList::default();
        list.add("Comprar pão");
        list.add("Pagar a luz");
        list.complete(1).unwrap();
        list.save(&path).unwrap();

        let loaded = TaskList::load(&path).unwrap();
        assert_eq!(loaded.tasks(), list.tasks());
        assert!(loaded.tasks()[0].is_done());
        fs::remove_file(&path).unwrap();
    }

    #[test]
    fn corrupt_file_is_a_json_error() {
        let path = temp_file("corrupt");
        fs::write(&path, "{ isto não é json").unwrap();
        assert!(matches!(TaskList::load(&path), Err(AppError::Json(_))));
        fs::remove_file(&path).unwrap();
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod error;
pub mod store;
pub mod task;

pub use error::AppError;`,
          },
          { type: 'note', text: 'Os testes correm em paralelo, por isso cada um usa o seu próprio ficheiro: o nome inclui o `std::process::id()` e um sufixo diferente por teste. Dois testes a escrever no mesmo ficheiro dão falhas intermitentes muito difíceis de perceber.' },
        ],
      },
      {
        title: 'Subcomandos com match e o main',
        checkpoint: 'cargo run -- add "Comprar pão"',
        blocks: [
          { type: 'p', text: '`parse` recebe os argumentos **sem** o nome do programa e converte-os num `Command`. Converter `Vec<String>` em `Vec<&str>` permite fazer `match` sobre um slice com padrões literais: `["done", id]` só casa com exactamente dois elementos, e `["add", words @ ..]` apanha o resto para títulos com espaços quando o utilizador não usa aspas. O guard `if !words.is_empty()` rejeita um `add` sozinho.' },
          { type: 'p', text: '`run` faz o trabalho e devolve o texto a imprimir em vez de chamar `println!`. Isso torna-o testável sem capturar o stdout. Só gravamos quando algo mudou: `list` sai mais cedo com `return`.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/cli.rs',
            code: `use std::path::Path;

use crate::error::AppError;
use crate::store::TaskList;

pub const USAGE: &str = "uso: cli-tarefas <add \\"título\\" | list | done <id> | rm <id>>";

#[derive(Debug, PartialEq)]
pub enum Command {
    Add(String),
    List,
    Done(u32),
    Remove(u32),
}

fn parse_id(raw: &str) -> Result<u32, AppError> {
    raw.parse().map_err(|_| AppError::InvalidId(raw.to_string()))
}

/// Recebe os argumentos SEM o nome do programa.
pub fn parse(args: &[String]) -> Result<Command, AppError> {
    let args: Vec<&str> = args.iter().map(String::as_str).collect();
    match args.as_slice() {
        ["add", words @ ..] if !words.is_empty() => Ok(Command::Add(words.join(" "))),
        ["list"] | ["ls"] => Ok(Command::List),
        ["done", id] => Ok(Command::Done(parse_id(id)?)),
        ["rm", id] => Ok(Command::Remove(parse_id(id)?)),
        [] => Err(AppError::Usage(format!("falta o subcomando\\n{USAGE}"))),
        [other, ..] => Err(AppError::Usage(format!("comando desconhecido ou incompleto: {other}\\n{USAGE}"))),
    }
}

/// Executa o comando sobre o ficheiro e devolve o texto a imprimir.
pub fn run(command: Command, path: &Path) -> Result<String, AppError> {
    let mut list = TaskList::load(path)?;
    let output = match command {
        Command::Add(title) => {
            let task = list.add(&title);
            format!("adicionada: {task}")
        }
        Command::List => {
            if list.tasks().is_empty() {
                return Ok("sem tarefas".into());
            }
            let lines: Vec<String> = list.tasks().iter().map(|t| t.to_string()).collect();
            return Ok(lines.join("\\n"));
        }
        Command::Done(id) => format!("concluída: {}", list.complete(id)?),
        Command::Remove(id) => format!("removida: {}", list.remove(id)?),
    };
    list.save(path)?;
    Ok(output)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn args(list: &[&str]) -> Vec<String> {
        list.iter().map(|s| s.to_string()).collect()
    }

    #[test]
    fn parses_every_subcommand() {
        assert_eq!(parse(&args(&["add", "Comprar", "pão"])).unwrap(), Command::Add("Comprar pão".into()));
        assert_eq!(parse(&args(&["list"])).unwrap(), Command::List);
        assert_eq!(parse(&args(&["done", "3"])).unwrap(), Command::Done(3));
        assert_eq!(parse(&args(&["rm", "4"])).unwrap(), Command::Remove(4));
    }

    #[test]
    fn rejects_bad_input() {
        assert!(matches!(parse(&args(&[])), Err(AppError::Usage(_))));
        assert!(matches!(parse(&args(&["add"])), Err(AppError::Usage(_))));
        assert!(matches!(parse(&args(&["fly"])), Err(AppError::Usage(_))));
        assert!(matches!(parse(&args(&["done", "x"])), Err(AppError::InvalidId(_))));
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod cli;
pub mod error;
pub mod store;
pub mod task;

pub use cli::{Command, parse, run};
pub use error::AppError;`,
          },
          { type: 'p', text: 'O `main` fica com três responsabilidades: ler os argumentos, decidir o ficheiro (variável `TAREFAS_FILE` ou `tarefas.json` na pasta actual) e transformar o resultado num exit code. `and_then` encadeia `parse` e `run`: se o primeiro falhar, o segundo nem corre. Devolver `ExitCode` em vez de chamar `std::process::exit` deixa os destrutores correrem normalmente.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/main.rs',
            code: `use std::env;
use std::path::PathBuf;
use std::process::ExitCode;

fn main() -> ExitCode {
    let args: Vec<String> = env::args().skip(1).collect();
    let path = env::var_os("TAREFAS_FILE").map(PathBuf::from).unwrap_or_else(|| PathBuf::from("tarefas.json"));

    match cli_tarefas::parse(&args).and_then(|command| cli_tarefas::run(command, &path)) {
        Ok(output) => {
            println!("{output}");
            ExitCode::SUCCESS
        }
        Err(e) => {
            eprintln!("erro: {e}");
            ExitCode::FAILURE
        }
    }
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Experimenta',
            code: `cargo run -- add "Comprar pão"
cargo run -- add Pagar a luz
cargo run -- list
cargo run -- done 1
cargo run -- rm 2
cargo run -- done x        # erro: id inválido, exit code 1
cat tarefas.json`,
          },
          { type: 'note', text: 'O `--` separa os argumentos do cargo dos do teu programa. Sem ele, `cargo run add` tentaria interpretar `add` como opção do próprio cargo.' },
        ],
      },
      {
        title: 'Testes de integração',
        checkpoint: 'cargo test',
        blocks: [
          { type: 'p', text: 'Cada ficheiro em `tests/` é compilado como um crate à parte que só vê a API pública da biblioteca. O primeiro teste usa `run` directamente; os outros correm o **binário** verdadeiro. O Cargo compila-o antes dos testes de integração e expõe o caminho em `env!("CARGO_BIN_EXE_cli-tarefas")`, por isso não precisas de crates extra para testar a CLI de ponta a ponta.' },
          { type: 'p', text: 'A variável `TAREFAS_FILE` aponta cada execução para um ficheiro em `std::env::temp_dir()`. Verificamos o stdout, o stderr, o exit code e o próprio JSON gravado.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'tests/cli.rs',
            code: `use std::fs;
use std::path::PathBuf;
use std::process::{Command as Process, Output};

use cli_tarefas::{Command, run};

fn temp_file(name: &str) -> PathBuf {
    let path = std::env::temp_dir().join(format!("tarefas-it-{}-{name}.json", std::process::id()));
    let _ = fs::remove_file(&path);
    path
}

#[test]
fn full_flow_through_the_library() {
    let path = temp_file("lib");
    run(Command::Add("Comprar pão".into()), &path).unwrap();
    run(Command::Add("Pagar a luz".into()), &path).unwrap();
    run(Command::Done(1), &path).unwrap();
    run(Command::Remove(2), &path).unwrap();

    let listing = run(Command::List, &path).unwrap();
    assert_eq!(listing, "[x]   1  Comprar pão");
    fs::remove_file(&path).unwrap();
}

/// Corre o binário compilado pelo cargo, com o ficheiro de tarefas indicado.
fn cli(path: &PathBuf, args: &[&str]) -> Output {
    Process::new(env!("CARGO_BIN_EXE_cli-tarefas"))
        .args(args)
        .env("TAREFAS_FILE", path)
        .output()
        .expect("o binário devia arrancar")
}

#[test]
fn binary_prints_and_persists() {
    let path = temp_file("bin");
    let out = cli(&path, &["add", "Comprar", "pão"]);
    assert!(out.status.success());
    assert_eq!(String::from_utf8_lossy(&out.stdout).trim(), "adicionada: [ ]   1  Comprar pão");

    let out = cli(&path, &["list"]);
    assert!(String::from_utf8_lossy(&out.stdout).contains("Comprar pão"));
    assert!(fs::read_to_string(&path).unwrap().contains("\\"status\\": \\"pending\\""));
    fs::remove_file(&path).unwrap();
}

#[test]
fn binary_fails_with_exit_code_on_unknown_id() {
    let path = temp_file("missing-id");
    let out = cli(&path, &["done", "42"]);
    assert!(!out.status.success());
    assert!(String::from_utf8_lossy(&out.stderr).contains("não existe nenhuma tarefa com id 42"));
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Correr só uma parte',
            code: `cargo test                       # unitários + integração
cargo test --test cli            # só tests/cli.rs
cargo test binary_               # só os testes cujo nome contém binary_
cargo clippy --all-targets`,
          },
          { type: 'note', text: '`String::from_utf8_lossy(&out.stdout)` é a forma segura de ler a saída de um processo: não faz panic se aparecer um byte que não seja UTF-8.' },
        ],
      },
    ],
    extensions: [
      'Acrescenta `edit <id> "novo título"` e um filtro `list --pending`; o `match` sobre slices aceita `["list", "--pending"]` como mais um braço.',
      'Troca o enum de erros por `thiserror` (`#[derive(Error)]`, `#[error(...)]`, `#[from]`) e compara o código.',
      'Usa o crate `clap` com `#[derive(Parser, Subcommand)]` para ter `--help` e mensagens de erro geradas.',
      'Acrescenta uma data de criação com `std::time::SystemTime` (segundos desde a época) e ordena a listagem pelas mais antigas por fazer.',
    ],
  },
  {
    slug: 'verificador-links',
    track: 'rust',
    level: 'Intermédio',
    title: 'Verificador de links concorrente',
    summary: 'Uma ferramenta que lê uma lista de URLs e verifica-os em paralelo com Tokio e `reqwest`, com limite de concorrência, timeout por pedido e resultados pela ordem de entrada. Os testes sobem um servidor axum local num porto aleatório, sem tocar na internet.',
    objectives: [
      'Limitar a concorrência de futures com `buffer_unordered` e, em alternativa, com `JoinSet` e um `Semaphore`.',
      'Pôr um prazo em qualquer future com `tokio::time::timeout` e distinguir timeout, erro HTTP e falha de rede.',
      'Devolver resultados pela ordem de entrada mesmo quando chegam fora de ordem.',
      'Testar código de rede contra um servidor local em `127.0.0.1:0`, medindo a concorrência real do lado do servidor.',
    ],
    prerequisites: ['lang-async-tokio', 'lang-concorrencia', 'lang-closures-iteradores', 'lang-smart-pointers', 'lang-erros'],
    setup: [
      { type: 'p', text: 'Precisamos de três dependências normais: `tokio` (runtime), `reqwest` (cliente HTTP) e `futures` (para `buffer_unordered`). O `axum` só entra como dependência de desenvolvimento, para o servidor de teste: não é compilado no binário final.' },
      {
        type: 'code',
        lang: 'bash',
        title: 'Terminal',
        code: `cargo new verificador-links
cd verificador-links
cargo add tokio --features full
cargo add reqwest
cargo add futures
cargo add --dev axum`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Cargo.toml',
        code: `[package]
name = "verificador-links"
version = "0.1.0"
edition = "2024"

[dependencies]
futures = "0.3"
reqwest = "0.13"
tokio = { version = "1", features = ["full"] }

[dev-dependencies]
axum = "0.8"`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Estrutura final',
        code: `verificador-links/
├── Cargo.toml
├── src/
│   ├── main.rs       # CLI: lê o ficheiro, imprime, exit code
│   ├── lib.rs
│   ├── report.rs     # Outcome, CheckResult, parse_urls
│   ├── check.rs      # check_one + check_all (buffer_unordered)
│   └── joinset.rs    # check_all_joinset (JoinSet + Semaphore)
└── tests/
    ├── common/mod.rs # servidor axum de teste
    ├── check.rs
    └── joinset.rs`,
      },
      { type: 'note', text: 'A versão 0.13 do `reqwest` usa rustls por omissão, por isso não precisas do OpenSSL instalado. A primeira compilação demora um pouco por causa da criptografia; as seguintes são incrementais.' },
    ],
    steps: [
      {
        title: 'Tipos de resultado e leitura da lista',
        checkpoint: 'cargo test',
        blocks: [
          { type: 'p', text: 'Antes de qualquer rede, decide o que é um resultado. Um link pode responder bem, responder com erro (404, 500), não responder a tempo ou falhar antes de haver resposta (DNS, ligação recusada). Quatro situações diferentes, quatro variantes de um `enum`: assim o `main` e os testes fazem `match` em vez de comparar strings.' },
          { type: 'p', text: '`parse_urls` é uma cadeia de iteradores, como na lição de Closures e iteradores: `lines`, `trim`, `filter` para tirar linhas vazias e comentários, e `collect`.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/report.rs',
            code: `use std::fmt;

#[derive(Debug, Clone, PartialEq)]
pub enum Outcome {
    /// 2xx ou 3xx (depois de seguir redirects)
    Ok(u16),
    /// 4xx ou 5xx
    Broken(u16),
    /// não respondeu dentro do prazo
    Timeout,
    /// DNS, ligação recusada, TLS, URL inválido...
    Failed(String),
}

impl Outcome {
    pub fn is_ok(&self) -> bool {
        matches!(self, Outcome::Ok(_))
    }
}

#[derive(Debug, Clone, PartialEq)]
pub struct CheckResult {
    pub url: String,
    pub outcome: Outcome,
}

impl fmt::Display for CheckResult {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match &self.outcome {
            Outcome::Ok(code) => write!(f, "OK    {code}  {}", self.url),
            Outcome::Broken(code) => write!(f, "FALHA {code}  {}", self.url),
            Outcome::Timeout => write!(f, "TEMPO ---  {}", self.url),
            Outcome::Failed(why) => write!(f, "ERRO  ---  {} ({why})", self.url),
        }
    }
}

/// Lê um URL por linha, ignorando linhas vazias e comentários (#).
pub fn parse_urls(text: &str) -> Vec<String> {
    text.lines()
        .map(str::trim)
        .filter(|line| !line.is_empty() && !line.starts_with('#'))
        .map(String::from)
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_skips_blanks_and_comments() {
        let text = "https://a.pt\\n\\n  # comentário\\n  https://b.pt  \\n";
        assert_eq!(parse_urls(text), vec!["https://a.pt", "https://b.pt"]);
    }

    #[test]
    fn display_marks_each_outcome() {
        let r = CheckResult { url: "https://a.pt".into(), outcome: Outcome::Broken(404) };
        assert_eq!(r.to_string(), "FALHA 404  https://a.pt");
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod report;

pub use report::{CheckResult, Outcome, parse_urls};`,
          },
        ],
      },
      {
        title: 'Verificar com timeout e limite de concorrência',
        checkpoint: 'cargo build',
        blocks: [
          { type: 'p', text: '`check_one` embrulha o pedido em `tokio::time::timeout`. O resultado tem duas camadas: `Err(Elapsed)` se o prazo acabou, ou `Ok(...)` com o `Result` do próprio `reqwest`. O `match` sobre `Err(_)`, `Ok(Err(e))` e `Ok(Ok(response))` cobre os três casos sem um único `unwrap`. A função nunca devolve erro: cada falha é um resultado a reportar.' },
          { type: 'p', text: '`check_all` transforma a lista num stream de futures e usa `buffer_unordered(n)`: no máximo `n` futures estão a correr ao mesmo tempo, e cada uma é entregue assim que termina. Guardamos o índice de entrada em cada resultado e ordenamos no fim. Todo o trabalho acontece numa só task, por isso podemos emprestar `&client` às futures sem `Arc`.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/check.rs',
            code: `use std::time::Duration;

use futures::stream::{self, StreamExt};
use reqwest::Client;
use tokio::time::timeout;

use crate::report::{CheckResult, Outcome};

/// Verifica um URL. Nunca devolve Err: cada falha é um resultado.
pub async fn check_one(client: &Client, url: &str, limit: Duration) -> CheckResult {
    let outcome = match timeout(limit, client.get(url).send()).await {
        Err(_elapsed) => Outcome::Timeout,
        Ok(Err(e)) => Outcome::Failed(e.to_string()),
        Ok(Ok(response)) => {
            let status = response.status();
            if status.is_client_error() || status.is_server_error() {
                Outcome::Broken(status.as_u16())
            } else {
                Outcome::Ok(status.as_u16())
            }
        }
    };
    CheckResult { url: url.to_string(), outcome }
}

/// Verifica todos os URLs com no máximo \`concurrency\` pedidos em curso.
/// Os resultados vêm pela ordem de entrada, não pela ordem de chegada.
pub async fn check_all(urls: &[String], concurrency: usize, limit: Duration) -> Vec<CheckResult> {
    let client = Client::new();
    let mut indexed: Vec<(usize, CheckResult)> = stream::iter(urls.iter().enumerate())
        .map(|(i, url)| {
            let client = &client;
            async move { (i, check_one(client, url, limit).await) }
        })
        .buffer_unordered(concurrency.max(1))
        .collect()
        .await;
    indexed.sort_by_key(|(i, _)| *i);
    indexed.into_iter().map(|(_, result)| result).collect()
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod check;
pub mod report;

pub use check::{check_all, check_one};
pub use report::{CheckResult, Outcome, parse_urls};`,
          },
          { type: 'note', text: 'Cria **um** `reqwest::Client` e reutiliza-o: ele mantém um pool de ligações e reaproveita TCP/TLS entre pedidos ao mesmo servidor. Um `Client::new()` por URL funciona, mas paga o handshake todas as vezes.' },
        ],
      },
      {
        title: 'A CLI',
        checkpoint: 'cargo run -- urls.txt',
        blocks: [
          { type: 'p', text: 'O `main` é assíncrono graças a `#[tokio::main]`, que cria o runtime multi-thread (a feature `full` inclui-o). Os argumentos opcionais usam `and_then(|s| s.parse().ok()).unwrap_or(..)`: um valor inválido cai no default em vez de rebentar.' },
          { type: 'p', text: 'O exit code é útil em scripts e CI: 0 se todos os links estão bons, 1 se algum falhou e 2 para erros de utilização.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/main.rs',
            code: `use std::process::ExitCode;
use std::time::{Duration, Instant};

use verificador_links::{check_all, parse_urls};

#[tokio::main]
async fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let Some(path) = args.first() else {
        eprintln!("uso: verificador-links <ficheiro> [concorrência=8] [timeout_ms=5000]");
        return ExitCode::from(2);
    };
    let concurrency = args.get(1).and_then(|s| s.parse().ok()).unwrap_or(8);
    let timeout_ms = args.get(2).and_then(|s| s.parse().ok()).unwrap_or(5_000);

    let text = match tokio::fs::read_to_string(path).await {
        Ok(text) => text,
        Err(e) => {
            eprintln!("erro a ler {path}: {e}");
            return ExitCode::from(2);
        }
    };
    let urls = parse_urls(&text);

    let started = Instant::now();
    let results = check_all(&urls, concurrency, Duration::from_millis(timeout_ms)).await;
    for result in &results {
        println!("{result}");
    }

    let broken = results.iter().filter(|r| !r.outcome.is_ok()).count();
    println!("\\n{} links, {broken} com problemas, {:?}", results.len(), started.elapsed());
    if broken == 0 { ExitCode::SUCCESS } else { ExitCode::FAILURE }
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'urls.txt',
            code: `# links a verificar
https://www.rust-lang.org
https://docs.rs
https://httpbin.org/status/404
https://isto-nao-existe.invalid`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Experimenta',
            code: `cargo run -- urls.txt
cargo run -- urls.txt 2 1000   # concorrência 2, timeout de 1 s
echo $?                        # 1: houve links com problemas`,
          },
          { type: 'note', text: '`timeout` não cancela nada sozinho: quando o prazo acaba, o future do pedido é simplesmente largado (drop), e em Rust largar um future cancela-o. É por isso que não há `cancel()` nem tokens de cancelamento neste código.' },
        ],
      },
      {
        title: 'Testes sem internet: servidor local',
        checkpoint: 'cargo test --test check',
        blocks: [
          { type: 'p', text: 'Testes que dependem de sites reais falham quando a rede falha, e são lentos. Em vez disso sobe-se um servidor axum em `127.0.0.1:0`: o porto 0 pede ao sistema operativo um porto livre, e `local_addr()` diz qual foi. Cada teste tem o seu servidor, por isso correm em paralelo sem colisões.' },
          { type: 'p', text: 'O servidor tem rotas para cada caso (`/ok`, `/missing`, `/boom`, `/hang` que nunca responde a tempo) e uma rota `/slow` que conta os pedidos em curso com `AtomicUsize`. `fetch_max` guarda o máximo observado, o que permite provar do lado do servidor que o limite de concorrência é respeitado.' },
          { type: 'p', text: 'Código partilhado entre ficheiros de teste vai para `tests/common/mod.rs` e não `tests/common.rs`: assim o Cargo não o trata como mais um crate de testes.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'tests/common/mod.rs',
            code: `use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::time::Duration;

use axum::Router;
use axum::extract::State;
use axum::http::StatusCode;
use axum::routing::get;
use tokio::net::TcpListener;

/// Conta pedidos em curso no servidor e guarda o máximo observado.
#[derive(Clone, Default)]
pub struct Gauge {
    pub in_flight: Arc<AtomicUsize>,
    pub max_seen: Arc<AtomicUsize>,
}

async fn slow(State(gauge): State<Gauge>) -> &'static str {
    let now = gauge.in_flight.fetch_add(1, Ordering::SeqCst) + 1;
    gauge.max_seen.fetch_max(now, Ordering::SeqCst);
    tokio::time::sleep(Duration::from_millis(200)).await;
    gauge.in_flight.fetch_sub(1, Ordering::SeqCst);
    "devagar"
}

/// Arranca um servidor local num porto aleatório e devolve o URL base.
pub async fn spawn_server(gauge: Gauge) -> String {
    let app = Router::new()
        .route("/ok", get(|| async { "olá" }))
        .route("/missing", get(|| async { StatusCode::NOT_FOUND }))
        .route("/boom", get(|| async { StatusCode::INTERNAL_SERVER_ERROR }))
        .route("/slow", get(slow))
        .route(
            "/hang",
            get(|| async {
                tokio::time::sleep(Duration::from_secs(30)).await;
                "tarde demais"
            }),
        )
        .with_state(gauge);
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap(); // porto 0: o SO escolhe
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    format!("http://{addr}")
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'tests/check.rs',
            code: `mod common;

use std::sync::atomic::Ordering;
use std::time::{Duration, Instant};

use common::{Gauge, spawn_server};
use tokio::net::TcpListener;
use verificador_links::{Outcome, check_all};

#[tokio::test]
async fn classifies_each_kind_of_result_in_input_order() {
    let base = spawn_server(Gauge::default()).await;
    // um porto onde ninguém escuta: abre um listener, guarda o endereço e larga-o
    let closed = TcpListener::bind("127.0.0.1:0").await.unwrap().local_addr().unwrap();

    let urls = vec![
        format!("{base}/hang"),
        format!("{base}/ok"),
        format!("{base}/missing"),
        format!("{base}/boom"),
        format!("http://{closed}/"),
    ];
    let results = check_all(&urls, 4, Duration::from_millis(300)).await;

    let got: Vec<&str> = results.iter().map(|r| r.url.as_str()).collect();
    assert_eq!(got, urls.iter().map(String::as_str).collect::<Vec<_>>(), "a ordem é a de entrada");
    assert_eq!(results[0].outcome, Outcome::Timeout);
    assert_eq!(results[1].outcome, Outcome::Ok(200));
    assert_eq!(results[2].outcome, Outcome::Broken(404));
    assert_eq!(results[3].outcome, Outcome::Broken(500));
    assert!(matches!(results[4].outcome, Outcome::Failed(_)));
}

#[tokio::test]
async fn never_exceeds_the_concurrency_limit() {
    let gauge = Gauge::default();
    let base = spawn_server(gauge.clone()).await;
    let urls: Vec<String> = (0..12).map(|i| format!("{base}/slow?n={i}")).collect();

    let started = Instant::now();
    let results = check_all(&urls, 3, Duration::from_secs(5)).await;
    let elapsed = started.elapsed();

    assert!(results.iter().all(|r| r.outcome == Outcome::Ok(200)));
    assert_eq!(gauge.max_seen.load(Ordering::SeqCst), 3, "no máximo 3 em simultâneo");
    // 12 pedidos de 200 ms, 3 de cada vez: ~800 ms. Sequencial seria 2,4 s.
    assert!(elapsed < Duration::from_millis(2_000), "demorou {elapsed:?}");
}`,
          },
          { type: 'note', text: 'Para o caso "ligação recusada", abre-se um listener, guarda-se o endereço e larga-se o listener na mesma linha: o porto fica livre e ninguém escuta lá. Asserções de tempo devem ser generosas (aqui 2 s para um caso de ~0,8 s) para não falharem numa máquina de CI carregada.' },
        ],
      },
      {
        title: 'Alternativa com JoinSet e Semaphore',
        checkpoint: 'cargo test',
        blocks: [
          { type: 'p', text: '`buffer_unordered` corre tudo numa só task. Se o trabalho por URL fosse pesado em CPU (por exemplo, analisar o HTML), querias tasks verdadeiras que o runtime distribui pelas threads. A ferramenta é o `JoinSet`: `spawn` lança uma task e `join_next` devolve a próxima que terminar.' },
          { type: 'p', text: 'Lançar uma task por URL não limita nada, por isso cada task pede uma licença a um `Semaphore` partilhado com `Arc` antes de fazer o pedido. A licença é libertada no drop de `_permit`, no fim da task. Como as tasks têm de ser `\'static`, clonamos o `Client` (é um `Arc` por dentro) e o URL para dentro de cada uma.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/joinset.rs',
            code: `use std::sync::Arc;
use std::time::Duration;

use reqwest::Client;
use tokio::sync::Semaphore;
use tokio::task::JoinSet;

use crate::check::check_one;
use crate::report::CheckResult;

/// A mesma coisa com tarefas Tokio: cada URL é uma task (pode correr noutra thread),
/// e um Semaphore limita quantas fazem pedidos ao mesmo tempo.
pub async fn check_all_joinset(urls: &[String], concurrency: usize, limit: Duration) -> Vec<CheckResult> {
    let client = Client::new();
    let permits = Arc::new(Semaphore::new(concurrency.max(1)));
    let mut set = JoinSet::new();

    for (i, url) in urls.iter().cloned().enumerate() {
        let client = client.clone(); // barato: o Client é um Arc por dentro
        let permits = Arc::clone(&permits);
        set.spawn(async move {
            let _permit = permits.acquire_owned().await.expect("semaphore aberto");
            (i, check_one(&client, &url, limit).await)
        });
    }

    let mut slots: Vec<Option<CheckResult>> = vec![None; urls.len()];
    while let Some(joined) = set.join_next().await {
        let (i, result) = joined.expect("a task não devia fazer panic");
        slots[i] = Some(result);
    }
    slots.into_iter().map(|r| r.expect("todos os índices preenchidos")).collect()
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod check;
pub mod joinset;
pub mod report;

pub use check::{check_all, check_one};
pub use joinset::check_all_joinset;
pub use report::{CheckResult, Outcome, parse_urls};`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'tests/joinset.rs',
            code: `mod common;

use std::sync::atomic::Ordering;
use std::time::Duration;

use common::{Gauge, spawn_server};
use verificador_links::{check_all, check_all_joinset};

#[tokio::test]
async fn joinset_version_gives_the_same_answer() {
    let base = spawn_server(Gauge::default()).await;
    let urls = vec![format!("{base}/missing"), format!("{base}/ok"), format!("{base}/slow")];

    let a = check_all(&urls, 2, Duration::from_secs(5)).await;
    let b = check_all_joinset(&urls, 2, Duration::from_secs(5)).await;
    assert_eq!(a, b);
}

#[tokio::test]
async fn joinset_version_respects_the_limit() {
    let gauge = Gauge::default();
    let base = spawn_server(gauge.clone()).await;
    let urls: Vec<String> = (0..9).map(|i| format!("{base}/slow?n={i}")).collect();

    check_all_joinset(&urls, 3, Duration::from_secs(5)).await;
    assert_eq!(gauge.max_seen.load(Ordering::SeqCst), 3);
}`,
          },
          { type: 'note', text: 'Armadilha: chamar `permits.acquire()` no ciclo **antes** do `spawn` também limita, mas bloqueia o ciclo; com `acquire_owned()` dentro da task, todas as tasks são criadas de imediato e esperam pela vez. Outra armadilha é esquecer o `.max(1)`: um `Semaphore::new(0)` ou `buffer_unordered(0)` nunca deixa nada correr e o programa fica parado para sempre.' },
        ],
      },
    ],
    extensions: [
      'Extrai os links de uma página HTML (crate `scraper`) e verifica-os, com um limite de profundidade e um `HashSet` de URLs já vistos.',
      'Acrescenta retries com backoff exponencial para timeouts e respostas 5xx, mas nunca para 4xx.',
      'Limita a concorrência **por domínio** (no máximo 2 pedidos ao mesmo host) com um `HashMap<String, Arc<Semaphore>>`.',
      'Mostra o progresso em tempo real com um `tokio::sync::mpsc` entre as tasks e uma task que imprime.',
    ],
  },
  {
    slug: 'api-notas',
    track: 'rust',
    level: 'Avançado',
    title: 'API REST de notas com axum',
    summary: 'Uma API JSON de notas com axum 0.8 e Tokio, a mesma base sobre a qual assenta o Laravel Rust: rotas, extractors `Path`/`Json`/`State`, um repositório em memória com `Arc<RwLock<..>>` atrás de um trait, validação com erros 422, erros com `IntoResponse`, tracing com `TraceLayer` e testes sem rede com `oneshot`. No fim, opcionalmente, trocas a memória por SQLite com `sqlx`.',
    objectives: [
      'Montar um `Router` do axum 0.8 com parâmetros de caminho `/{id}` e estado partilhado.',
      'Esconder o armazenamento atrás de um trait genérico e partilhá-lo entre pedidos com `Arc<RwLock<..>>`.',
      'Converter erros de domínio em respostas JSON (404, 422, 500) implementando `IntoResponse`.',
      'Registar cada pedido com `tower_http::trace::TraceLayer` e `tracing-subscriber`.',
      'Testar a aplicação inteira com `tower::ServiceExt::oneshot`, sem abrir portos.',
    ],
    prerequisites: ['lang-async-tokio', 'lang-traits-genericos', 'lang-smart-pointers', 'lang-serde', 'lang-erros', 'routing'],
    setup: [
      { type: 'p', text: 'O Laravel Rust assenta em Tokio, e a camada HTTP segue o mesmo modelo de handlers `async` com extractors que vais usar aqui com o axum directamente. Fazer esta API "à mão" mostra o que o framework te dá feito: validação, erros JSON, binding de modelos.' },
      {
        type: 'code',
        lang: 'bash',
        title: 'Terminal',
        code: `cargo new api-notas
cd api-notas
cargo add axum
cargo add tokio --features full
cargo add serde --features derive
cargo add serde_json tracing
cargo add tower-http --features trace
cargo add tracing-subscriber --features env-filter
cargo add --dev tower --features util`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Cargo.toml',
        code: `[package]
name = "api-notas"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
tokio = { version = "1", features = ["full"] }
tower-http = { version = "0.7", features = ["trace"] }
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter"] }

[dev-dependencies]
tower = { version = "0.5", features = ["util"] }`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Estrutura final',
        code: `api-notas/
├── Cargo.toml
├── src/
│   ├── main.rs          # tracing + servidor em 127.0.0.1:3000
│   ├── lib.rs           # app(repo) -> Router
│   ├── model.rs         # Note, NewNote, NoteChanges + validação
│   ├── error.rs         # AppError, FieldErrors, IntoResponse
│   ├── store.rs         # trait NoteRepository + InMemoryNotes
│   ├── routes.rs        # handlers
│   └── sqlite_store.rs  # (opcional) SqliteNotes com sqlx
└── tests/
    ├── api.rs           # testes com oneshot
    └── sqlite.rs        # (opcional)`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Endpoints',
        code: `GET    /health          200 "ok"
GET    /notes           200 [nota, ...]   fixadas primeiro, depois as mais recentes
POST   /notes           201 nota          422 se o título for inválido
GET    /notes/{id}      200 nota          404 se não existir
PATCH  /notes/{id}      200 nota          só muda os campos enviados
DELETE /notes/{id}      204               404 se não existir`,
      },
    ],
    steps: [
      {
        title: 'Modelo, validação e erros',
        checkpoint: 'cargo test',
        blocks: [
          { type: 'p', text: 'Separamos o que o cliente envia do que guardamos: `NewNote` (corpo do POST) e `NoteChanges` (corpo do PATCH, tudo `Option`) são diferentes de `Note`. Com `#[serde(default)]`, campos em falta ficam com o valor por omissão em vez de dar erro de desserialização. O id é `i64` porque é o que o SQLite guarda, o que nos poupa uma conversão no passo opcional.' },
          { type: 'p', text: 'A validação devolve um `AppError::Validation` com os erros por campo, no mesmo formato do 422 do Laravel (`{"message": ..., "errors": {"title": [...]}}`). `AppError` implementa `IntoResponse`: é esse trait que deixa um handler devolver `Result<Json<Note>, AppError>` e ter o `?` a transformar falhas em respostas HTTP, como o `laravel::Result` faz por ti no framework.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/error.rs',
            code: `use std::collections::BTreeMap;

use axum::Json;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use serde_json::json;

/// Erros por campo, como o 422 do Laravel: { "title": ["..."] }
#[derive(Debug, Default)]
pub struct FieldErrors(pub BTreeMap<&'static str, Vec<String>>);

impl FieldErrors {
    pub fn add(&mut self, field: &'static str, message: impl Into<String>) {
        self.0.entry(field).or_default().push(message.into());
    }

    pub fn into_result(self) -> Result<(), AppError> {
        if self.0.is_empty() { Ok(()) } else { Err(AppError::Validation(self)) }
    }
}

#[derive(Debug)]
pub enum AppError {
    NotFound(i64),
    Validation(FieldErrors),
    Internal(String),
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, body) = match self {
            AppError::NotFound(id) => (
                StatusCode::NOT_FOUND,
                json!({ "message": format!("A nota {id} não existe.") }),
            ),
            AppError::Validation(errors) => (
                StatusCode::UNPROCESSABLE_ENTITY,
                json!({ "message": "Os dados enviados são inválidos.", "errors": errors.0 }),
            ),
            AppError::Internal(detail) => {
                // o detalhe vai para o log, nunca para o cliente
                tracing::error!(%detail, "erro interno");
                (StatusCode::INTERNAL_SERVER_ERROR, json!({ "message": "Erro interno." }))
            }
        };
        (status, Json(body)).into_response()
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/model.rs',
            code: `use serde::{Deserialize, Serialize};

use crate::error::{AppError, FieldErrors};

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Note {
    pub id: i64,
    pub title: String,
    pub body: String,
    pub pinned: bool,
}

/// Corpo de POST /notes.
#[derive(Debug, Deserialize)]
pub struct NewNote {
    pub title: String,
    #[serde(default)]
    pub body: String,
    #[serde(default)]
    pub pinned: bool,
}

/// Corpo de PATCH /notes/{id}: só muda o que vier.
#[derive(Debug, Default, Deserialize)]
pub struct NoteChanges {
    pub title: Option<String>,
    pub body: Option<String>,
    pub pinned: Option<bool>,
}

fn check_title(title: &str, errors: &mut FieldErrors) {
    if title.trim().is_empty() {
        errors.add("title", "O título é obrigatório.");
    } else if title.chars().count() > 120 {
        errors.add("title", "O título tem no máximo 120 caracteres.");
    }
}

fn check_body(body: &str, errors: &mut FieldErrors) {
    if body.chars().count() > 10_000 {
        errors.add("body", "O texto tem no máximo 10000 caracteres.");
    }
}

impl NewNote {
    pub fn validate(&self) -> Result<(), AppError> {
        let mut errors = FieldErrors::default();
        check_title(&self.title, &mut errors);
        check_body(&self.body, &mut errors);
        errors.into_result()
    }
}

impl NoteChanges {
    pub fn validate(&self) -> Result<(), AppError> {
        let mut errors = FieldErrors::default();
        if let Some(title) = &self.title {
            check_title(title, &mut errors);
        }
        if let Some(body) = &self.body {
            check_body(body, &mut errors);
        }
        errors.into_result()
    }

    pub fn apply(self, note: &mut Note) {
        if let Some(title) = self.title {
            note.title = title.trim().to_string();
        }
        if let Some(body) = self.body {
            note.body = body;
        }
        if let Some(pinned) = self.pinned {
            note.pinned = pinned;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn blank_title_is_rejected() {
        let input = NewNote { title: "   ".into(), body: String::new(), pinned: false };
        let Err(AppError::Validation(errors)) = input.validate() else {
            panic!("devia falhar a validação");
        };
        assert!(errors.0.contains_key("title"));
    }

    #[test]
    fn changes_only_touch_present_fields() {
        let mut note = Note { id: 1, title: "A".into(), body: "texto".into(), pinned: false };
        NoteChanges { pinned: Some(true), ..Default::default() }.apply(&mut note);
        assert_eq!(note.title, "A");
        assert_eq!(note.body, "texto");
        assert!(note.pinned);
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod error;
pub mod model;`,
          },
          { type: 'note', text: 'Num erro 500 o detalhe vai para o log e o cliente recebe só "Erro interno.". Mensagens de erro da base de dados ou caminhos de ficheiros no corpo da resposta são uma fuga de informação.' },
        ],
      },
      {
        title: 'Repositório: um trait e Arc<RwLock<..>>',
        checkpoint: 'cargo test store',
        blocks: [
          { type: 'p', text: 'Os handlers não devem saber onde vivem as notas. O trait `NoteRepository` é o contrato; hoje é memória, no último passo é SQLite, e os handlers não mudam. Os métodos devolvem `impl Future<Output = ..> + Send`: é a forma estável de dizer "método assíncrono cujo future pode mudar de thread", que o axum exige porque o runtime multi-thread move tarefas entre threads. Na implementação podes escrever `async fn` normalmente.' },
          { type: 'p', text: '`InMemoryNotes` deriva `Clone`, mas clonar só copia o `Arc`: todos os clones apontam para o mesmo `RwLock`, como vimos em Smart pointers. O axum clona o estado para cada pedido, por isso isto é obrigatório. Vários leitores em simultâneo usam `read()`; escritas usam `write()` e são exclusivas.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/store.rs',
            code: `use std::collections::BTreeMap;
use std::future::Future;
use std::sync::{Arc, RwLock};

use crate::error::AppError;
use crate::model::{NewNote, Note, NoteChanges};

/// O contrato que os handlers conhecem. Memória hoje, base de dados amanhã.
pub trait NoteRepository: Clone + Send + Sync + 'static {
    fn list(&self) -> impl Future<Output = Result<Vec<Note>, AppError>> + Send;
    fn get(&self, id: i64) -> impl Future<Output = Result<Note, AppError>> + Send;
    fn create(&self, input: NewNote) -> impl Future<Output = Result<Note, AppError>> + Send;
    fn update(&self, id: i64, changes: NoteChanges) -> impl Future<Output = Result<Note, AppError>> + Send;
    fn delete(&self, id: i64) -> impl Future<Output = Result<(), AppError>> + Send;
}

#[derive(Default)]
struct Inner {
    next_id: i64,
    notes: BTreeMap<i64, Note>,
}

/// Clonar é barato: todos os clones partilham o mesmo Arc<RwLock<..>>.
#[derive(Clone, Default)]
pub struct InMemoryNotes {
    inner: Arc<RwLock<Inner>>,
}

impl NoteRepository for InMemoryNotes {
    async fn list(&self) -> Result<Vec<Note>, AppError> {
        let inner = self.inner.read().expect("lock envenenado");
        // fixadas primeiro, depois as mais recentes (id maior)
        let mut notes: Vec<Note> = inner.notes.values().cloned().collect();
        notes.sort_by_key(|n| (!n.pinned, std::cmp::Reverse(n.id)));
        Ok(notes)
    }

    async fn get(&self, id: i64) -> Result<Note, AppError> {
        let inner = self.inner.read().expect("lock envenenado");
        inner.notes.get(&id).cloned().ok_or(AppError::NotFound(id))
    }

    async fn create(&self, input: NewNote) -> Result<Note, AppError> {
        let mut inner = self.inner.write().expect("lock envenenado");
        inner.next_id += 1;
        let note = Note {
            id: inner.next_id,
            title: input.title.trim().to_string(),
            body: input.body,
            pinned: input.pinned,
        };
        inner.notes.insert(note.id, note.clone());
        Ok(note)
    }

    async fn update(&self, id: i64, changes: NoteChanges) -> Result<Note, AppError> {
        let mut inner = self.inner.write().expect("lock envenenado");
        let note = inner.notes.get_mut(&id).ok_or(AppError::NotFound(id))?;
        changes.apply(note);
        Ok(note.clone())
    }

    async fn delete(&self, id: i64) -> Result<(), AppError> {
        let mut inner = self.inner.write().expect("lock envenenado");
        inner.notes.remove(&id).map(|_| ()).ok_or(AppError::NotFound(id))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn input(title: &str, pinned: bool) -> NewNote {
        NewNote { title: title.into(), body: String::new(), pinned }
    }

    #[tokio::test]
    async fn clones_share_the_same_notes() {
        let repo = InMemoryNotes::default();
        let other = repo.clone();
        repo.create(input("partilhada", false)).await.unwrap();
        assert_eq!(other.list().await.unwrap().len(), 1);
    }

    #[tokio::test]
    async fn list_puts_pinned_first_then_newest() {
        let repo = InMemoryNotes::default();
        repo.create(input("antiga", false)).await.unwrap();
        repo.create(input("fixada", true)).await.unwrap();
        repo.create(input("nova", false)).await.unwrap();
        let titles: Vec<String> = repo.list().await.unwrap().into_iter().map(|n| n.title).collect();
        assert_eq!(titles, ["fixada", "nova", "antiga"]);
    }

    #[tokio::test]
    async fn unknown_ids_are_not_found() {
        let repo = InMemoryNotes::default();
        assert!(matches!(repo.get(1).await, Err(AppError::NotFound(1))));
        assert!(matches!(repo.delete(1).await, Err(AppError::NotFound(1))));
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod error;
pub mod model;
pub mod store;`,
          },
          { type: 'note', text: 'Armadilha clássica: usar `std::sync::RwLock` e fazer `.await` com o guard na mão. O guard não é `Send`, por isso o compilador recusa o handler (erro longo sobre `Send`), e mesmo que compilasse bloquearia a thread. Aqui nenhum método faz `.await` com o lock aberto. Se precisares de esperar com o lock, usa `tokio::sync::RwLock`.' },
        ],
      },
      {
        title: 'Handlers e Router',
        checkpoint: 'cargo run',
        blocks: [
          { type: 'p', text: 'Cada handler é uma função `async` genérica sobre o repositório. Os argumentos são **extractors**: `State(repo)` tira o estado, `Path(id)` lê e converte o `{id}` do caminho (um `abc` dá 400 sem o teu código correr), `Json(input)` desserializa o corpo. O extractor que consome o corpo tem de ser o último argumento, a mesma regra do `Valid<T>` no Laravel Rust.' },
          { type: 'p', text: 'O retorno também é tipado: `(StatusCode, Json<Note>)` dá 201 com corpo, `StatusCode::NO_CONTENT` dá 204 vazio. No axum 0.8 os parâmetros de caminho escrevem-se `/{id}` (a sintaxe `/:id` das versões anteriores já não é aceite). Registamos `routes::list::<R>` com o tipo explícito porque o router precisa de uma função concreta.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/routes.rs',
            code: `use axum::Json;
use axum::extract::{Path, State};
use axum::http::StatusCode;

use crate::error::AppError;
use crate::model::{NewNote, Note, NoteChanges};
use crate::store::NoteRepository;

pub async fn list<R: NoteRepository>(State(repo): State<R>) -> Result<Json<Vec<Note>>, AppError> {
    Ok(Json(repo.list().await?))
}

pub async fn show<R: NoteRepository>(State(repo): State<R>, Path(id): Path<i64>) -> Result<Json<Note>, AppError> {
    Ok(Json(repo.get(id).await?))
}

pub async fn create<R: NoteRepository>(
    State(repo): State<R>,
    Json(input): Json<NewNote>, // o extractor que lê o corpo vem em último
) -> Result<(StatusCode, Json<Note>), AppError> {
    input.validate()?;
    let note = repo.create(input).await?;
    tracing::info!(note_id = note.id, "nota criada");
    Ok((StatusCode::CREATED, Json(note)))
}

pub async fn update<R: NoteRepository>(
    State(repo): State<R>,
    Path(id): Path<i64>,
    Json(changes): Json<NoteChanges>,
) -> Result<Json<Note>, AppError> {
    changes.validate()?;
    Ok(Json(repo.update(id, changes).await?))
}

pub async fn destroy<R: NoteRepository>(State(repo): State<R>, Path(id): Path<i64>) -> Result<StatusCode, AppError> {
    repo.delete(id).await?;
    Ok(StatusCode::NO_CONTENT)
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod error;
pub mod model;
pub mod routes;
pub mod store;

use axum::Router;
use axum::routing::get;

use crate::store::NoteRepository;

/// Constrói a aplicação para qualquer repositório. main.rs e os testes usam isto.
pub fn app<R: NoteRepository>(repo: R) -> Router {
    Router::new()
        .route("/health", get(|| async { "ok" }))
        .route("/notes", get(routes::list::<R>).post(routes::create::<R>))
        .route(
            "/notes/{id}",
            get(routes::show::<R>).patch(routes::update::<R>).delete(routes::destroy::<R>),
        )
        .with_state(repo)
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/main.rs',
            code: `use api_notas::app;
use api_notas::store::InMemoryNotes;

#[tokio::main]
async fn main() {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.expect("porto 3000 ocupado?");
    println!("a escutar em http://{}", listener.local_addr().unwrap());
    axum::serve(listener, app(InMemoryNotes::default())).await.unwrap();
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Experimenta (noutro terminal)',
            code: `cargo run
curl -i -X POST localhost:3000/notes -H 'content-type: application/json' -d '{"title":"Comprar pão"}'
curl localhost:3000/notes
curl -i -X PATCH localhost:3000/notes/1 -H 'content-type: application/json' -d '{"pinned":true}'
curl -i -X POST localhost:3000/notes -H 'content-type: application/json' -d '{"title":""}'
curl -i -X DELETE localhost:3000/notes/1`,
          },
          { type: 'note', text: 'Sem o cabeçalho `content-type: application/json`, o extractor `Json` responde 415 antes de chegar ao handler. JSON mal formado dá 400 e campos com o tipo errado dão 422, mas estes erros do axum vêm em texto simples, não no nosso formato JSON.' },
        ],
      },
      {
        title: 'Tracing: um log por pedido',
        checkpoint: 'cargo run',
        blocks: [
          { type: 'p', text: '`TraceLayer::new_for_http()` é middleware do `tower-http`: abre um span por pedido com método e URI, e regista quando começa e quando termina, com o status e a latência. `.layer(..)` aplica-o a todas as rotas registadas antes dele.' },
          { type: 'p', text: 'No `main`, o `tracing-subscriber` imprime os eventos. `EnvFilter` lê a variável `RUST_LOG`; sem ela, usamos `api_notas=debug,tower_http=debug`. O `tracing::info!(note_id = .., "nota criada")` em `create` aparece no mesmo span do pedido, com o campo estruturado.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod error;
pub mod model;
pub mod routes;
pub mod store;

use axum::Router;
use axum::routing::get;
use tower_http::trace::TraceLayer;

use crate::store::NoteRepository;

/// Constrói a aplicação para qualquer repositório. main.rs e os testes usam isto.
pub fn app<R: NoteRepository>(repo: R) -> Router {
    Router::new()
        .route("/health", get(|| async { "ok" }))
        .route("/notes", get(routes::list::<R>).post(routes::create::<R>))
        .route(
            "/notes/{id}",
            get(routes::show::<R>).patch(routes::update::<R>).delete(routes::destroy::<R>),
        )
        .layer(TraceLayer::new_for_http())
        .with_state(repo)
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/main.rs',
            code: `use api_notas::app;
use api_notas::store::InMemoryNotes;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("api_notas=debug,tower_http=debug")),
        )
        .init();

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.expect("porto 3000 ocupado?");
    tracing::info!("a escutar em http://{}", listener.local_addr().unwrap());
    axum::serve(listener, app(InMemoryNotes::default())).await.unwrap();
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Filtrar o log',
            code: `cargo run                                   # debug da app e do tower_http
RUST_LOG=api_notas=info cargo run           # só os teus eventos info+
RUST_LOG=tower_http=trace cargo run         # tudo do middleware`,
          },
        ],
      },
      {
        title: 'Testes com oneshot',
        checkpoint: 'cargo test',
        blocks: [
          { type: 'p', text: 'Um `Router` é um `tower::Service`: recebe um `Request` e devolve uma `Response`. `ServiceExt::oneshot` chama-o uma vez, em memória, sem porto nem rede, por isso os testes são rápidos e correm em paralelo. Como `oneshot` consome o serviço, clonamos o `Router` em cada chamada (é barato).' },
          { type: 'p', text: 'O helper `send` monta o pedido, lê o corpo com `axum::body::to_bytes` e tenta interpretá-lo como JSON; se não for (os erros do próprio axum são texto), guarda-o como string. Cada teste cria a sua `app(InMemoryNotes::default())`, por isso não há estado partilhado entre testes.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'tests/api.rs',
            code: `use api_notas::app;
use api_notas::store::InMemoryNotes;
use axum::Router;
use axum::body::{Body, to_bytes};
use axum::http::{Method, Request, StatusCode, header};
use serde_json::{Value, json};
use tower::ServiceExt; // traz .oneshot()

/// Envia um pedido à aplicação, sem rede, e devolve (status, corpo).
async fn send(app: &Router, method: Method, uri: &str, body: Option<Value>) -> (StatusCode, Value) {
    let mut request = Request::builder().method(method).uri(uri);
    let body = match body {
        Some(json) => {
            request = request.header(header::CONTENT_TYPE, "application/json");
            Body::from(json.to_string())
        }
        None => Body::empty(),
    };
    // oneshot consome o serviço, por isso clonamos o Router (barato)
    let response = app.clone().oneshot(request.body(body).unwrap()).await.unwrap();
    let status = response.status();
    let bytes = to_bytes(response.into_body(), usize::MAX).await.unwrap();
    // erros do próprio axum (Path, Json) vêm em texto simples, não em JSON
    let body = if bytes.is_empty() {
        Value::Null
    } else {
        serde_json::from_slice(&bytes).unwrap_or_else(|_| Value::String(String::from_utf8_lossy(&bytes).into()))
    };
    (status, body)
}

#[tokio::test]
async fn create_then_fetch_a_note() {
    let app = app(InMemoryNotes::default());

    let (status, created) = send(&app, Method::POST, "/notes", Some(json!({ "title": "  Mercado ", "body": "pão, leite" }))).await;
    assert_eq!(status, StatusCode::CREATED);
    assert_eq!(created["title"], "Mercado");
    let id = created["id"].as_i64().unwrap();

    let (status, fetched) = send(&app, Method::GET, &format!("/notes/{id}"), None).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(fetched, created);
}

#[tokio::test]
async fn invalid_input_gives_422_with_field_errors() {
    let app = app(InMemoryNotes::default());
    let (status, body) = send(&app, Method::POST, "/notes", Some(json!({ "title": "" }))).await;
    assert_eq!(status, StatusCode::UNPROCESSABLE_ENTITY);
    assert!(body["errors"]["title"].is_array());
}

#[tokio::test]
async fn missing_note_gives_404_json() {
    let app = app(InMemoryNotes::default());
    let (status, body) = send(&app, Method::GET, "/notes/999", None).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    assert_eq!(body["message"], "A nota 999 não existe.");

    let (status, _) = send(&app, Method::DELETE, "/notes/999", None).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn patch_changes_only_given_fields_and_list_puts_pinned_first() {
    let app = app(InMemoryNotes::default());
    send(&app, Method::POST, "/notes", Some(json!({ "title": "Primeira" }))).await;
    send(&app, Method::POST, "/notes", Some(json!({ "title": "Segunda" }))).await;

    let (status, patched) = send(&app, Method::PATCH, "/notes/1", Some(json!({ "pinned": true }))).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(patched["title"], "Primeira");
    assert_eq!(patched["pinned"], true);

    let (_, list) = send(&app, Method::GET, "/notes", None).await;
    let titles: Vec<&str> = list.as_array().unwrap().iter().map(|n| n["title"].as_str().unwrap()).collect();
    assert_eq!(titles, ["Primeira", "Segunda"]);
}

#[tokio::test]
async fn delete_returns_204_and_the_note_is_gone() {
    let app = app(InMemoryNotes::default());
    send(&app, Method::POST, "/notes", Some(json!({ "title": "Apagar" }))).await;

    let (status, body) = send(&app, Method::DELETE, "/notes/1", None).await;
    assert_eq!(status, StatusCode::NO_CONTENT);
    assert_eq!(body, Value::Null);

    let (status, _) = send(&app, Method::GET, "/notes/1", None).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn bad_path_and_bad_json_are_rejected_by_axum() {
    let app = app(InMemoryNotes::default());
    let (status, _) = send(&app, Method::GET, "/notes/abc", None).await;
    assert_eq!(status, StatusCode::BAD_REQUEST);

    let request = Request::post("/notes")
        .header(header::CONTENT_TYPE, "application/json")
        .body(Body::from("{ isto não é json"))
        .unwrap();
    let response = app.clone().oneshot(request).await.unwrap();
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
}`,
          },
          { type: 'note', text: 'Testar pela aplicação inteira (router + extractors + handlers + erros) apanha coisas que testes aos handlers isolados não apanham: uma rota mal escrita, um extractor na ordem errada ou um status trocado.' },
        ],
      },
      {
        title: 'Opcional: SQLite com sqlx',
        checkpoint: 'cargo test',
        blocks: [
          { type: 'p', text: 'Este passo é opcional e mostra porque é que o trait valeu a pena: acrescentas uma implementação nova e os handlers, o router e os testes existentes ficam iguais. Usamos SQLite porque não precisa de servidor; o `sqlx` também suporta PostgreSQL e MySQL com a mesma API.' },
          {
            type: 'code',
            lang: 'bash',
            title: 'Terminal',
            code: `cargo add sqlx --features runtime-tokio,sqlite`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Cargo.toml',
            code: `[package]
name = "api-notas"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
sqlx = { version = "0.9", features = ["runtime-tokio", "sqlite"] }
tokio = { version = "1", features = ["full"] }
tower-http = { version = "0.7", features = ["trace"] }
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter"] }

[dev-dependencies]
tower = { version = "0.5", features = ["util"] }`,
          },
          { type: 'p', text: '`SqliteNotes` guarda um `SqlitePool`, que já é um `Arc` por dentro, por isso também é barato de clonar. Usamos `sqlx::query_as` com tuplos e `.bind(..)` para os parâmetros: nunca construas SQL com `format!` a partir de input do utilizador. O `From<sqlx::Error>` faz o `?` funcionar e transforma qualquer erro da base de dados num 500 sem detalhes para o cliente.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/sqlite_store.rs',
            code: `use sqlx::SqlitePool;
use sqlx::sqlite::SqlitePoolOptions;

use crate::error::AppError;
use crate::model::{NewNote, Note, NoteChanges};
use crate::store::NoteRepository;

impl From<sqlx::Error> for AppError {
    fn from(e: sqlx::Error) -> Self {
        AppError::Internal(e.to_string())
    }
}

type Row = (i64, String, String, bool);

fn to_note((id, title, body, pinned): Row) -> Note {
    Note { id, title, body, pinned }
}

/// O SqlitePool já é um Arc por dentro: clonar é barato e partilha as ligações.
#[derive(Clone)]
pub struct SqliteNotes {
    pool: SqlitePool,
}

impl SqliteNotes {
    /// Ex.: "sqlite://notas.db?mode=rwc" ou "sqlite::memory:" (testes).
    pub async fn connect(url: &str) -> Result<Self, sqlx::Error> {
        // com ":memory:" cada ligação teria a sua própria BD vazia: usa só uma
        let max = if url.contains(":memory:") { 1 } else { 5 };
        let pool = SqlitePoolOptions::new().max_connections(max).connect(url).await?;
        sqlx::query(
            "CREATE TABLE IF NOT EXISTS notes (
                id     INTEGER PRIMARY KEY AUTOINCREMENT,
                title  TEXT    NOT NULL,
                body   TEXT    NOT NULL DEFAULT '',
                pinned BOOLEAN NOT NULL DEFAULT 0
            )",
        )
        .execute(&pool)
        .await?;
        Ok(Self { pool })
    }
}

impl NoteRepository for SqliteNotes {
    async fn list(&self) -> Result<Vec<Note>, AppError> {
        let rows: Vec<Row> = sqlx::query_as("SELECT id, title, body, pinned FROM notes ORDER BY pinned DESC, id DESC")
            .fetch_all(&self.pool)
            .await?;
        Ok(rows.into_iter().map(to_note).collect())
    }

    async fn get(&self, id: i64) -> Result<Note, AppError> {
        let row: Option<Row> = sqlx::query_as("SELECT id, title, body, pinned FROM notes WHERE id = ?")
            .bind(id)
            .fetch_optional(&self.pool)
            .await?;
        row.map(to_note).ok_or(AppError::NotFound(id))
    }

    async fn create(&self, input: NewNote) -> Result<Note, AppError> {
        let row: Row = sqlx::query_as("INSERT INTO notes (title, body, pinned) VALUES (?, ?, ?) RETURNING id, title, body, pinned")
            .bind(input.title.trim())
            .bind(&input.body)
            .bind(input.pinned)
            .fetch_one(&self.pool)
            .await?;
        Ok(to_note(row))
    }

    async fn update(&self, id: i64, changes: NoteChanges) -> Result<Note, AppError> {
        let mut note = self.get(id).await?;
        changes.apply(&mut note);
        sqlx::query("UPDATE notes SET title = ?, body = ?, pinned = ? WHERE id = ?")
            .bind(&note.title)
            .bind(&note.body)
            .bind(note.pinned)
            .bind(id)
            .execute(&self.pool)
            .await?;
        Ok(note)
    }

    async fn delete(&self, id: i64) -> Result<(), AppError> {
        let result = sqlx::query("DELETE FROM notes WHERE id = ?").bind(id).execute(&self.pool).await?;
        if result.rows_affected() == 0 { Err(AppError::NotFound(id)) } else { Ok(()) }
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod error;
pub mod model;
pub mod routes;
pub mod sqlite_store;
pub mod store;

use axum::Router;
use axum::routing::get;
use tower_http::trace::TraceLayer;

use crate::store::NoteRepository;

/// Constrói a aplicação para qualquer repositório. main.rs e os testes usam isto.
pub fn app<R: NoteRepository>(repo: R) -> Router {
    Router::new()
        .route("/health", get(|| async { "ok" }))
        .route("/notes", get(routes::list::<R>).post(routes::create::<R>))
        .route(
            "/notes/{id}",
            get(routes::show::<R>).patch(routes::update::<R>).delete(routes::destroy::<R>),
        )
        .layer(TraceLayer::new_for_http())
        .with_state(repo)
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/main.rs',
            code: `use api_notas::app;
use api_notas::sqlite_store::SqliteNotes;
use api_notas::store::InMemoryNotes;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("api_notas=debug,tower_http=debug")),
        )
        .init();

    // com DATABASE_URL usa SQLite; sem ela, memória
    let router = match std::env::var("DATABASE_URL") {
        Ok(url) => app(SqliteNotes::connect(&url).await.expect("não consegui abrir a base de dados")),
        Err(_) => app(InMemoryNotes::default()),
    };

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.expect("porto 3000 ocupado?");
    tracing::info!("a escutar em http://{}", listener.local_addr().unwrap());
    axum::serve(listener, router).await.unwrap();
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'tests/sqlite.rs',
            code: `use api_notas::app;
use api_notas::sqlite_store::SqliteNotes;
use axum::body::{Body, to_bytes};
use axum::http::{Request, StatusCode, header};
use serde_json::{Value, json};
use tower::ServiceExt;

#[tokio::test]
async fn the_same_api_works_on_sqlite() {
    let repo = SqliteNotes::connect("sqlite::memory:").await.unwrap();
    let app = app(repo);

    let request = Request::post("/notes")
        .header(header::CONTENT_TYPE, "application/json")
        .body(Body::from(json!({ "title": "Na base de dados", "pinned": true }).to_string()))
        .unwrap();
    let response = app.clone().oneshot(request).await.unwrap();
    assert_eq!(response.status(), StatusCode::CREATED);

    let response = app.clone().oneshot(Request::get("/notes/1").body(Body::empty()).unwrap()).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);
    let note: Value = serde_json::from_slice(&to_bytes(response.into_body(), usize::MAX).await.unwrap()).unwrap();
    assert_eq!(note["title"], "Na base de dados");
    assert_eq!(note["pinned"], true);

    let response = app.oneshot(Request::delete("/notes/2").body(Body::empty()).unwrap()).await.unwrap();
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Experimenta',
            code: `cargo test
DATABASE_URL="sqlite://notas.db?mode=rwc" cargo run   # rwc: cria o ficheiro se não existir`,
          },
          { type: 'note', text: 'Com `sqlite::memory:` cada ligação do pool abre a sua **própria** base de dados vazia; por isso `connect` limita o pool a uma ligação nesse caso. As macros `sqlx::query!`/`query_as!` verificam o SQL contra uma base de dados real durante a compilação, mas precisam de `DATABASE_URL` (ou de `cargo sqlx prepare`) no build. Aqui usamos as funções, que são verificadas só em runtime. Para mudanças de schema a sério, usa `sqlx::migrate!` em vez do `CREATE TABLE IF NOT EXISTS`.' },
        ],
      },
    ],
    extensions: [
      'Acrescenta paginação a `GET /notes` com `Query<Pagination>` (`?page=2&per_page=20`) e devolve um objecto com `data` e `total`.',
      'Escreve um extractor próprio que embrulha `Json<T>` e transforma as rejeições do axum (400/415/422) no teu formato `{"message": ...}`.',
      'Protege as escritas com um token: um middleware `axum::middleware::from_fn` que verifica o cabeçalho `Authorization: Bearer ...` e responde 401.',
      'Torna os testes de `tests/api.rs` genéricos sobre `NoteRepository` e corre-os contra `InMemoryNotes` e `SqliteNotes`.',
    ],
  },
  {
    slug: 'motor-de-rotas',
    track: 'rust',
    level: 'Avançado',
    title: 'Motor de rotas de entrega',
    summary: 'O restaurante precisa de saber o caminho mais rápido até cada cliente. Carregas o mapa da zona de um ficheiro JSON para um grafo em lista de adjacência, calculas rotas com Dijkstra (`BinaryHeap<Reverse<..>>`) e reconstróis o caminho, guardas as respostas numa cache LRU feita com uma arena de índices e medes com `Instant` quanto a cache poupa.',
    objectives: [
      'Carregar um grafo com pesos a partir de JSON com serde, com erros próprios para locais desconhecidos ou repetidos.',
      'Implementar Dijkstra com `BinaryHeap<Reverse<(u64, usize)>>`, entradas obsoletas, paragem antecipada e reconstrução do caminho.',
      'Escrever uma cache LRU genérica O(1) com uma lista duplamente ligada numa arena (`Vec`) e um `HashMap`.',
      'Medir desempenho com `std::time::Instant` em modo release e comparar com e sem cache.',
    ],
    prerequisites: ['dsa-grafos-bfs-dfs', 'dsa-heaps', 'dsa-dijkstra', 'dsa-trie-lru', 'dsa-tabela-dispersao', 'lang-serde'],
    setup: [
      { type: 'p', text: 'Só precisamos de serde para ler o mapa. Tudo o resto (heap, hash map, medição de tempo) vem da biblioteca padrão.' },
      {
        type: 'code',
        lang: 'bash',
        title: 'Terminal',
        code: `cargo new motor-de-rotas
cd motor-de-rotas
cargo add serde --features derive
cargo add serde_json
mkdir data`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Cargo.toml',
        code: `[package]
name = "motor-de-rotas"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Estrutura final',
        code: `motor-de-rotas/
├── Cargo.toml
├── data/
│   └── zona.json    # o mapa: locais e ruas com minutos
├── src/
│   ├── main.rs      # CLI: rota entre dois locais, ou bench
│   ├── lib.rs
│   ├── graph.rs     # Graph (lista de adjacência), from_json, grid
│   ├── dijkstra.rs  # shortest_path -> Option<Route>
│   ├── lru.rs       # LruCache<K, V> com arena
│   └── engine.rs    # RouteEngine: grafo + cache + estatísticas
└── tests/
    └── zona.rs`,
      },
    ],
    steps: [
      {
        title: 'O mapa: grafo a partir de JSON',
        checkpoint: 'cargo test',
        blocks: [
          { type: 'p', text: 'O ficheiro lista os locais e as ruas, com o tempo em minutos. As ruas são de dois sentidos, a não ser que tenham `"one_way": true`. Ao "Bairro Novo" não chega nenhuma rua: é um caso que o motor tem de tratar.' },
          {
            type: 'code',
            lang: 'json',
            title: 'data/zona.json',
            code: `{
  "places": ["Restaurante", "Praça", "Mercado", "Estação", "Escola", "Hospital", "Ribeira", "Bairro Novo"],
  "streets": [
    { "from": "Restaurante", "to": "Praça", "minutes": 4 },
    { "from": "Restaurante", "to": "Mercado", "minutes": 7 },
    { "from": "Praça", "to": "Mercado", "minutes": 2 },
    { "from": "Praça", "to": "Estação", "minutes": 6 },
    { "from": "Mercado", "to": "Escola", "minutes": 5 },
    { "from": "Estação", "to": "Hospital", "minutes": 3 },
    { "from": "Escola", "to": "Hospital", "minutes": 4 },
    { "from": "Hospital", "to": "Ribeira", "minutes": 5 },
    { "from": "Estação", "to": "Ribeira", "minutes": 4, "one_way": true }
  ]
}`,
          },
          { type: 'p', text: 'Internamente, um local é um índice `usize` e `adj[u]` é a lista de `(vizinho, minutos)`, a representação da lição de Dijkstra. O `HashMap<String, usize>` traduz nomes em índices. As structs `Street` e `MapFile` existem só para o serde e ficam privadas: o resto do programa nunca vê o formato do ficheiro. `#[serde(default)]` em `one_way` torna o campo opcional.' },
          { type: 'p', text: '`Graph::grid` gera uma cidade em grelha com pesos pseudo-aleatórios (um gerador congruencial linear com semente fixa, por isso o resultado é sempre igual), que vamos usar no benchmark do último passo.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/graph.rs',
            code: `use std::collections::HashMap;
use std::fmt;

use serde::Deserialize;

#[derive(Deserialize)]
struct Street {
    from: String,
    to: String,
    minutes: u32,
    #[serde(default)]
    one_way: bool,
}

#[derive(Deserialize)]
struct MapFile {
    places: Vec<String>,
    streets: Vec<Street>,
}

#[derive(Debug)]
pub enum GraphError {
    Json(serde_json::Error),
    DuplicatePlace(String),
    UnknownPlace(String),
}

impl fmt::Display for GraphError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            GraphError::Json(e) => write!(f, "mapa inválido: {e}"),
            GraphError::DuplicatePlace(name) => write!(f, "local repetido: {name}"),
            GraphError::UnknownPlace(name) => write!(f, "local desconhecido: {name}"),
        }
    }
}

impl std::error::Error for GraphError {}

impl From<serde_json::Error> for GraphError {
    fn from(e: serde_json::Error) -> Self {
        GraphError::Json(e)
    }
}

/// Grafo com pesos em lista de adjacência: adj[u] = [(v, minutos), ...].
#[derive(Debug)]
pub struct Graph {
    names: Vec<String>,
    index: HashMap<String, usize>,
    adj: Vec<Vec<(usize, u32)>>,
}

impl Graph {
    pub fn with_places(names: Vec<String>) -> Result<Self, GraphError> {
        let mut index = HashMap::with_capacity(names.len());
        for (i, name) in names.iter().enumerate() {
            if index.insert(name.clone(), i).is_some() {
                return Err(GraphError::DuplicatePlace(name.clone()));
            }
        }
        let adj = vec![Vec::new(); names.len()];
        Ok(Self { names, index, adj })
    }

    pub fn from_json(text: &str) -> Result<Self, GraphError> {
        let file: MapFile = serde_json::from_str(text)?;
        let mut graph = Self::with_places(file.places)?;
        for street in file.streets {
            let from = graph.id(&street.from)?;
            let to = graph.id(&street.to)?;
            graph.add_street(from, to, street.minutes, street.one_way);
        }
        Ok(graph)
    }

    pub fn add_street(&mut self, from: usize, to: usize, minutes: u32, one_way: bool) {
        self.adj[from].push((to, minutes));
        if !one_way {
            self.adj[to].push((from, minutes));
        }
    }

    pub fn id(&self, name: &str) -> Result<usize, GraphError> {
        self.index.get(name).copied().ok_or_else(|| GraphError::UnknownPlace(name.to_string()))
    }

    pub fn name(&self, id: usize) -> &str {
        &self.names[id]
    }

    pub fn len(&self) -> usize {
        self.adj.len()
    }

    pub fn is_empty(&self) -> bool {
        self.adj.is_empty()
    }

    pub fn neighbours(&self, u: usize) -> &[(usize, u32)] {
        &self.adj[u]
    }

    /// Cidade em grelha w x h para benchmarks; pesos pseudo-aleatórios 1..=9.
    pub fn grid(w: usize, h: usize) -> Self {
        let names = (0..w * h).map(|i| format!("{},{}", i % w, i / w)).collect();
        let mut graph = Self::with_places(names).expect("nomes únicos");
        let mut seed: u64 = 42;
        let mut weight = move || {
            // LCG simples: determinístico e sem crates
            seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
            (seed >> 33) as u32 % 9 + 1
        };
        for y in 0..h {
            for x in 0..w {
                let u = y * w + x;
                if x + 1 < w {
                    graph.add_street(u, u + 1, weight(), false);
                }
                if y + 1 < h {
                    graph.add_street(u, u + w, weight(), false);
                }
            }
        }
        graph
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn two_way_streets_appear_in_both_lists() {
        let json = r#"{ "places": ["A", "B"], "streets": [{ "from": "A", "to": "B", "minutes": 3 }] }"#;
        let g = Graph::from_json(json).unwrap();
        assert_eq!(g.neighbours(0), &[(1, 3)]);
        assert_eq!(g.neighbours(1), &[(0, 3)]);
    }

    #[test]
    fn one_way_streets_only_go_forward() {
        let json = r#"{ "places": ["A", "B"], "streets": [{ "from": "A", "to": "B", "minutes": 3, "one_way": true }] }"#;
        let g = Graph::from_json(json).unwrap();
        assert_eq!(g.neighbours(0), &[(1, 3)]);
        assert!(g.neighbours(1).is_empty());
    }

    #[test]
    fn unknown_and_duplicate_places_are_errors() {
        let unknown = r#"{ "places": ["A"], "streets": [{ "from": "A", "to": "Z", "minutes": 1 }] }"#;
        assert!(matches!(Graph::from_json(unknown), Err(GraphError::UnknownPlace(name)) if name == "Z"));
        let dup = r#"{ "places": ["A", "A"], "streets": [] }"#;
        assert!(matches!(Graph::from_json(dup), Err(GraphError::DuplicatePlace(_))));
    }

    #[test]
    fn grid_has_the_expected_shape() {
        let g = Graph::grid(3, 2);
        assert_eq!(g.len(), 6);
        assert_eq!(g.neighbours(4).len(), 3); // (1,1): esquerda, direita, cima
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod graph;

pub use graph::{Graph, GraphError};`,
          },
          { type: 'note', text: 'Valida o ficheiro ao carregar, não ao usar: uma rua para um local que não existe deve falhar logo com uma mensagem clara (`local desconhecido: Z`), e não muito depois com um `index out of bounds` a meio de um Dijkstra.' },
        ],
      },
      {
        title: 'Dijkstra com reconstrução do caminho',
        checkpoint: 'cargo test dijkstra',
        blocks: [
          { type: 'p', text: 'É o algoritmo da lição de Dijkstra, com duas diferenças. Guardamos `prev[v] = u` sempre que relaxamos uma aresta, para depois andar do destino para trás e inverter. E paramos quando o **destino** sai da heap: nesse momento a distância dele é final, e não precisamos de explorar o resto da cidade.' },
          { type: 'p', text: 'As distâncias são `Option<u64>` em vez de `u64::MAX`, o que evita o overflow ao somar o peso. `is_some_and` ignora entradas obsoletas e `is_none_or` decide se a nova distância melhora a anterior. `u64::from(w)` converte o peso `u32` sem `as`.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/dijkstra.rs',
            code: `use std::cmp::Reverse;
use std::collections::BinaryHeap;

use crate::graph::Graph;

#[derive(Debug, Clone, PartialEq)]
pub struct Route {
    pub minutes: u64,
    /// Índices dos locais, da origem ao destino (inclusive).
    pub stops: Vec<usize>,
}

/// Caminho mais curto de \`from\` a \`to\`, ou None se não houver caminho.
pub fn shortest_path(graph: &Graph, from: usize, to: usize) -> Option<Route> {
    let mut dist: Vec<Option<u64>> = vec![None; graph.len()];
    let mut prev: Vec<Option<usize>> = vec![None; graph.len()];
    let mut heap = BinaryHeap::new();

    dist[from] = Some(0);
    heap.push(Reverse((0u64, from)));

    while let Some(Reverse((d, u))) = heap.pop() {
        if dist[u].is_some_and(|best| d > best) {
            continue; // entrada obsoleta
        }
        if u == to {
            break; // a distância de \`to\` já é final
        }
        for &(v, w) in graph.neighbours(u) {
            let nd = d + u64::from(w);
            if dist[v].is_none_or(|old| nd < old) {
                dist[v] = Some(nd);
                prev[v] = Some(u);
                heap.push(Reverse((nd, v)));
            }
        }
    }

    let minutes = dist[to]?;
    let mut stops = vec![to];
    let mut cur = to;
    while let Some(p) = prev[cur] {
        stops.push(p);
        cur = p;
    }
    stops.reverse();
    Some(Route { minutes, stops })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn triangle() -> Graph {
        // A -4- B, A -1- C, C -2- B: o caminho A, C, B (3) bate a aresta directa (4)
        let mut g = Graph::with_places(vec!["A".into(), "B".into(), "C".into(), "D".into()]).unwrap();
        g.add_street(0, 1, 4, false);
        g.add_street(0, 2, 1, false);
        g.add_street(2, 1, 2, false);
        g
    }

    #[test]
    fn prefers_cheaper_path_with_more_stops() {
        let route = shortest_path(&triangle(), 0, 1).unwrap();
        assert_eq!(route, Route { minutes: 3, stops: vec![0, 2, 1] });
    }

    #[test]
    fn same_place_is_a_zero_minute_route() {
        assert_eq!(shortest_path(&triangle(), 2, 2), Some(Route { minutes: 0, stops: vec![2] }));
    }

    #[test]
    fn unreachable_is_none() {
        assert_eq!(shortest_path(&triangle(), 0, 3), None);
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod dijkstra;
pub mod graph;

pub use dijkstra::{Route, shortest_path};
pub use graph::{Graph, GraphError};`,
          },
          { type: 'note', text: 'A paragem antecipada só é correcta quando o nó **sai** da heap, não quando entra: no momento em que `v` entra pela primeira vez, ainda pode aparecer um caminho mais curto. No pior caso (destino do outro lado da cidade) o custo continua O((V + E) log V).' },
        ],
      },
      {
        title: 'Cache LRU com arena de índices',
        checkpoint: 'cargo test lru',
        blocks: [
          { type: 'p', text: 'Muitos pedidos repetem-se: os clientes habituais encomendam todas as semanas para a mesma morada. Uma cache LRU guarda as últimas N rotas calculadas e, quando enche, despeja a que foi usada há mais tempo.' },
          { type: 'p', text: 'É a estrutura da lição de Trie e LRU, agora genérica em `K` e `V`: a lista duplamente ligada vive num `Vec<Entry>` e as ligações são índices `Option<usize>`, não ponteiros, por isso não há `Rc<RefCell<..>>` nem `unsafe`. O `HashMap<K, usize>` encontra a entrada em O(1); `detach` e `push_front` reordenam a lista em O(1). Quando está cheia, a casa da cauda é **reutilizada** para a entrada nova.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lru.rs',
            code: `use std::collections::HashMap;
use std::hash::Hash;

struct Entry<K, V> {
    key: K,
    value: V,
    prev: Option<usize>,
    next: Option<usize>,
}

/// LRU com lista duplamente ligada numa arena (Vec) e HashMap chave -> índice.
/// get e put são O(1); a cabeça é a mais recente, a cauda a próxima a sair.
pub struct LruCache<K, V> {
    cap: usize,
    map: HashMap<K, usize>,
    nodes: Vec<Entry<K, V>>,
    head: Option<usize>,
    tail: Option<usize>,
}

impl<K: Hash + Eq + Clone, V> LruCache<K, V> {
    pub fn new(cap: usize) -> Self {
        assert!(cap > 0, "capacidade tem de ser > 0");
        Self { cap, map: HashMap::with_capacity(cap), nodes: Vec::with_capacity(cap), head: None, tail: None }
    }

    pub fn len(&self) -> usize {
        self.map.len()
    }

    pub fn is_empty(&self) -> bool {
        self.map.is_empty()
    }

    pub fn get(&mut self, key: &K) -> Option<&V> {
        let &i = self.map.get(key)?;
        self.detach(i);
        self.push_front(i);
        Some(&self.nodes[i].value)
    }

    pub fn put(&mut self, key: K, value: V) {
        if let Some(&i) = self.map.get(&key) {
            self.nodes[i].value = value;
            self.detach(i);
            self.push_front(i);
            return;
        }
        let i = if self.nodes.len() < self.cap {
            self.nodes.push(Entry { key: key.clone(), value, prev: None, next: None });
            self.nodes.len() - 1
        } else {
            // cheia: reutiliza a casa da cauda (a menos usada)
            let t = self.tail.expect("cheia implica cauda");
            self.detach(t);
            self.map.remove(&self.nodes[t].key);
            self.nodes[t].key = key.clone();
            self.nodes[t].value = value;
            t
        };
        self.map.insert(key, i);
        self.push_front(i);
    }

    fn detach(&mut self, i: usize) {
        let (prev, next) = (self.nodes[i].prev, self.nodes[i].next);
        match prev {
            Some(p) => self.nodes[p].next = next,
            None => self.head = next,
        }
        match next {
            Some(n) => self.nodes[n].prev = prev,
            None => self.tail = prev,
        }
        self.nodes[i].prev = None;
        self.nodes[i].next = None;
    }

    fn push_front(&mut self, i: usize) {
        self.nodes[i].next = self.head;
        if let Some(h) = self.head {
            self.nodes[h].prev = Some(i);
        }
        self.head = Some(i);
        if self.tail.is_none() {
            self.tail = Some(i);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn evicts_the_least_recently_used() {
        let mut c = LruCache::new(2);
        c.put("a", 1);
        c.put("b", 2);
        assert_eq!(c.get(&"a"), Some(&1)); // "a" passa a mais recente
        c.put("c", 3); // sai "b"
        assert_eq!(c.get(&"b"), None);
        assert_eq!(c.get(&"a"), Some(&1));
        assert_eq!(c.get(&"c"), Some(&3));
        assert_eq!(c.len(), 2);
    }

    #[test]
    fn updating_a_key_refreshes_it() {
        let mut c = LruCache::new(2);
        c.put(1, "um");
        c.put(2, "dois");
        c.put(1, "UM"); // actualiza e passa para a cabeça
        c.put(3, "três"); // sai 2, não 1
        assert_eq!(c.get(&1), Some(&"UM"));
        assert_eq!(c.get(&2), None);
    }

    #[test]
    fn capacity_one_works() {
        let mut c = LruCache::new(1);
        c.put(1, 1);
        c.put(2, 2);
        assert_eq!(c.get(&1), None);
        assert_eq!(c.get(&2), Some(&2));
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod dijkstra;
pub mod graph;
pub mod lru;

pub use dijkstra::{Route, shortest_path};
pub use graph::{Graph, GraphError};
pub use lru::LruCache;`,
          },
          { type: 'note', text: 'O `get` recebe `&mut self` porque ler também muda a ordem. Isto significa que a cache não pode ser partilhada entre threads só com `&`; num servidor ficaria atrás de um `Mutex` (não de um `RwLock`, porque todas as leituras escrevem). A chave tem de ser `Clone` porque fica guardada no mapa e na entrada da arena.' },
        ],
      },
      {
        title: 'O motor: grafo + cache',
        checkpoint: 'cargo test',
        blocks: [
          { type: 'p', text: '`RouteEngine` junta as peças. A chave da cache é o par `(origem, destino)` e o valor é `Option<Route>`: também guardamos "não há caminho", senão cada pedido para o Bairro Novo voltava a explorar a cidade inteira. As estatísticas de hits e misses servem para os testes e para o benchmark.' },
          { type: 'p', text: 'Há duas entradas: `route_ids` trabalha com índices (é o que o benchmark usa) e `route` com nomes, distinguindo `Err` (local desconhecido) de `Ok(None)` (local existe mas é inalcançável). São respostas diferentes para o utilizador e por isso tipos diferentes.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/engine.rs',
            code: `use crate::dijkstra::{Route, shortest_path};
use crate::graph::{Graph, GraphError};
use crate::lru::LruCache;

/// Resposta para o cliente: nomes em vez de índices.
#[derive(Debug, Clone, PartialEq)]
pub struct Directions {
    pub minutes: u64,
    pub stops: Vec<String>,
}

#[derive(Debug, Default, Clone, Copy, PartialEq)]
pub struct CacheStats {
    pub hits: u64,
    pub misses: u64,
}

pub struct RouteEngine {
    graph: Graph,
    cache: LruCache<(usize, usize), Option<Route>>,
    stats: CacheStats,
}

impl RouteEngine {
    pub fn new(graph: Graph, cache_capacity: usize) -> Self {
        Self { graph, cache: LruCache::new(cache_capacity), stats: CacheStats::default() }
    }

    pub fn graph(&self) -> &Graph {
        &self.graph
    }

    pub fn stats(&self) -> CacheStats {
        self.stats
    }

    /// Por índices: o que o benchmark usa. Também guarda "sem caminho" na cache.
    pub fn route_ids(&mut self, from: usize, to: usize) -> Option<Route> {
        if let Some(cached) = self.cache.get(&(from, to)) {
            self.stats.hits += 1;
            return cached.clone();
        }
        self.stats.misses += 1;
        let route = shortest_path(&self.graph, from, to);
        self.cache.put((from, to), route.clone());
        route
    }

    /// Por nomes: Err se o local não existe, Ok(None) se não há caminho.
    pub fn route(&mut self, from: &str, to: &str) -> Result<Option<Directions>, GraphError> {
        let (a, b) = (self.graph.id(from)?, self.graph.id(to)?);
        let directions = self.route_ids(a, b).map(|route| Directions {
            minutes: route.minutes,
            stops: route.stops.iter().map(|&i| self.graph.name(i).to_string()).collect(),
        });
        Ok(directions)
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/lib.rs',
            code: `pub mod dijkstra;
pub mod engine;
pub mod graph;
pub mod lru;

pub use dijkstra::{Route, shortest_path};
pub use engine::{CacheStats, Directions, RouteEngine};
pub use graph::{Graph, GraphError};
pub use lru::LruCache;`,
          },
          { type: 'p', text: 'Os testes de integração carregam o mapa verdadeiro com `include_str!`, que embute o ficheiro no binário de teste durante a compilação. O caso da rua de sentido único prova que as rotas não são simétricas: 14 minutos para ir à Ribeira, 18 para voltar.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'tests/zona.rs',
            code: `use motor_de_rotas::{CacheStats, Graph, GraphError, RouteEngine};

fn engine() -> RouteEngine {
    let graph = Graph::from_json(include_str!("../data/zona.json")).expect("mapa válido");
    RouteEngine::new(graph, 16)
}

#[test]
fn restaurant_to_hospital_goes_through_the_station() {
    let d = engine().route("Restaurante", "Hospital").unwrap().unwrap();
    assert_eq!(d.minutes, 13);
    assert_eq!(d.stops, ["Restaurante", "Praça", "Estação", "Hospital"]);
}

#[test]
fn one_way_street_makes_routes_asymmetric() {
    let mut e = engine();
    let ida = e.route("Restaurante", "Ribeira").unwrap().unwrap();
    let volta = e.route("Ribeira", "Restaurante").unwrap().unwrap();
    assert_eq!(ida.minutes, 14); // desce pela rua de sentido único
    assert_eq!(volta.minutes, 18); // tem de voltar pelo Hospital
}

#[test]
fn isolated_place_has_no_route_and_unknown_place_is_an_error() {
    let mut e = engine();
    assert_eq!(e.route("Restaurante", "Bairro Novo").unwrap(), None);
    assert!(matches!(e.route("Restaurante", "Lua"), Err(GraphError::UnknownPlace(_))));
}

#[test]
fn repeated_queries_hit_the_cache() {
    let mut e = engine();
    let first = e.route("Restaurante", "Escola").unwrap();
    let second = e.route("Restaurante", "Escola").unwrap();
    assert_eq!(first, second);
    assert_eq!(e.stats(), CacheStats { hits: 1, misses: 1 });
}`,
          },
          { type: 'note', text: 'Uma cache sem invalidação devolve respostas erradas assim que o mapa muda (uma rua fechada para obras). Se o grafo puder mudar, limpa a cache em cada alteração ou guarda uma versão do mapa na chave.' },
        ],
      },
      {
        title: 'CLI e benchmark: com e sem cache',
        checkpoint: 'cargo run --release -- bench',
        blocks: [
          { type: 'p', text: 'O `main` tem dois modos: `motor-de-rotas <origem> <destino>` imprime a rota no mapa da zona; `motor-de-rotas bench` gera uma grelha de 150 x 150 (22 500 locais) e faz 1000 pedidos a partir do centro para 50 moradas habituais.' },
          { type: 'p', text: 'Medimos com `Instant::now()` e `elapsed()`. `std::hint::black_box` impede o compilador de concluir que o resultado não é usado e apagar o cálculo inteiro, um erro comum em micro-benchmarks caseiros. Corre **sempre** com `--release`: em debug o código é dezenas de vezes mais lento e os números não dizem nada.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/main.rs',
            code: `use std::hint::black_box;
use std::process::ExitCode;
use std::time::Instant;

use motor_de_rotas::{Graph, RouteEngine, shortest_path};

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match args.iter().map(String::as_str).collect::<Vec<_>>().as_slice() {
        ["bench"] => {
            bench();
            ExitCode::SUCCESS
        }
        [from, to] => directions(from, to),
        _ => {
            eprintln!("uso: motor-de-rotas <origem> <destino> | bench");
            ExitCode::from(2)
        }
    }
}

fn directions(from: &str, to: &str) -> ExitCode {
    let text = std::fs::read_to_string("data/zona.json").expect("falta data/zona.json");
    let graph = match Graph::from_json(&text) {
        Ok(graph) => graph,
        Err(e) => {
            eprintln!("erro: {e}");
            return ExitCode::FAILURE;
        }
    };
    let mut engine = RouteEngine::new(graph, 128);
    match engine.route(from, to) {
        Ok(Some(d)) => {
            println!("{} min: {}", d.minutes, d.stops.join(" -> "));
            ExitCode::SUCCESS
        }
        Ok(None) => {
            println!("sem caminho de {from} para {to}");
            ExitCode::FAILURE
        }
        Err(e) => {
            eprintln!("erro: {e}");
            ExitCode::FAILURE
        }
    }
}

fn bench() {
    let (w, h) = (150, 150);
    let graph = Graph::grid(w, h);
    let restaurant = (h / 2) * w + w / 2; // ao centro

    // 1000 pedidos, mas só para 50 moradas diferentes (clientes habituais)
    let mut seed: u64 = 7;
    let hot: Vec<usize> = (0..50)
        .map(|_| {
            seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1);
            (seed >> 33) as usize % graph.len()
        })
        .collect();
    let queries: Vec<usize> = (0..1_000).map(|i| hot[(i * 7919) % hot.len()]).collect();

    let started = Instant::now();
    for &to in &queries {
        black_box(shortest_path(&graph, restaurant, to));
    }
    let without = started.elapsed();

    let mut engine = RouteEngine::new(graph, 64);
    let started = Instant::now();
    for &to in &queries {
        black_box(engine.route_ids(restaurant, to));
    }
    let with = started.elapsed();

    let stats = engine.stats();
    println!("grafo: {} locais; {} pedidos", engine.graph().len(), queries.len());
    println!("sem cache: {without:?} ({:?}/pedido)", without / queries.len() as u32);
    println!("com cache: {with:?} ({} hits, {} misses)", stats.hits, stats.misses);
    println!("aceleração: {:.1}x", without.as_secs_f64() / with.as_secs_f64());
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Experimenta',
            code: `cargo run -- Restaurante Hospital
# 13 min: Restaurante -> Praça -> Estação -> Hospital
cargo run -- Ribeira Restaurante
cargo run -- Restaurante "Bairro Novo"

cargo run --release -- bench
# grafo: 22500 locais; 1000 pedidos
# sem cache: 1.79s (1.79ms/pedido)
# com cache: 103ms (950 hits, 50 misses)
# aceleração: 17.3x`,
          },
          { type: 'p', text: 'Os teus números vão ser diferentes, mas a forma não: 50 misses (um por morada) e o resto são hits que custam um lookup num `HashMap` e um clone do `Vec` de paragens. Com moradas sempre diferentes, a cache só acrescentaria custo; experimenta mudar `hot` para 1000 moradas distintas e vê a aceleração desaparecer.' },
          { type: 'note', text: 'Para medições a sério usa o crate `criterion` (`cargo add --dev criterion` e um ficheiro em `benches/`): repete cada medição muitas vezes, aquece a cache do CPU, calcula intervalos de confiança e diz-te se uma alteração tornou o código mais lento. Um único `Instant` é bom para uma ordem de grandeza, não para comparar 5%.' },
        ],
      },
    ],
    extensions: [
      'Substitui a cache por um mapa de **árvores de caminhos**: um Dijkstra completo a partir do restaurante responde a todos os destinos de uma vez. Compara com a LRU.',
      'Implementa A* com a distância de Manhattan na grelha como heurística e mede quantos nós cada algoritmo tira da heap.',
      'Escreve um benchmark com `criterion` em `benches/rotas.rs` para `shortest_path` e `RouteEngine::route_ids`.',
      'Acrescenta horas de ponta: o peso de cada rua passa a depender da hora, e a hora entra na chave da cache.',
    ],
  },
  {
    slug: 'laravel-avaliacoes',
    track: 'rust',
    level: 'Avançado',
    title: 'Laravel Rust: avaliações de pratos',
    summary: 'Estendes a API de encomendas das lições do projecto com avaliações: uma tabela `reviews`, o modelo e as relações, `POST /api/orders/{order}/reviews` (só o dono, só encomendas `delivered`, uma avaliação por linha, nota de 1 a 5), a média de cada prato no menu e testes de funcionalidade. Só usa APIs do framework que aparecem nas lições; onde a documentação coberta não chega, o lab diz-o.',
    objectives: [
      'Escrever migrações novas para criar `reviews` e alterar `menu_items`, sem tocar nas que já correram.',
      'Declarar o modelo `Review` com três `#[belongs_to]` e um `#[has_many]` em `MenuItem`.',
      'Separar autorização (403, política sem `before`) de validação (422, `unique`, `min_value`/`max_value` e `invalid!`).',
      'Manter contadores agregados consistentes com `db::transaction` e um `UPDATE` atómico em `db::query!`.',
      'Cobrir as regras com testes `#[laravel::test]` usando factories, `acting_as` e `assert_database_has`.',
    ],
    prerequisites: ['api-modelos', 'api-menu', 'api-encomendas', 'api-estados', 'api-testes', 'fw-relacoes'],
    setup: [
      { type: 'p', text: 'Este lab parte do projecto que construíste nas lições "Projecto: API de encomendas" (modelos `User`, `MenuItem`, `Order`, `OrderItem`, guard `ApiTokens`, `ensure_role`, `OrderPolicy` e os testes em `tests/`). Não precisas de crates novos. Confirma primeiro que tudo está verde.' },
      {
        type: 'code',
        lang: 'bash',
        title: 'Terminal',
        code: `cd example-app          # o projecto das lições api-*
cargo test              # o ponto de partida tem de passar
laravel make:migration create_reviews_table
laravel make:migration add_rating_to_menu_items_table`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Ficheiros novos e alterados',
        code: `database/migrations/2026_12_10_090000_create_reviews_table.rs           (novo)
database/migrations/2026_12_10_090100_add_rating_to_menu_items_table.rs  (novo)
src/models/review.rs              (novo)
src/models/menu_item.rs           (alterado: contadores, relação, média)
src/models/mod.rs                 (alterado)
src/policies/review.rs            (novo)
src/policies/mod.rs               (alterado)
src/http/handlers/reviews.rs      (novo)
src/http/handlers/menu.rs         (alterado: GET /api/menu/{menu_item})
src/routes/api.rs                 (alterado)
tests/reviews.rs                  (novo)`,
      },
      {
        type: 'code',
        lang: 'json',
        title: 'O contrato',
        code: `POST /api/orders/17/reviews          autenticado; dono da encomenda; encomenda delivered
{ "order_item_id": 31, "rating": 5, "comment": "Muito boa" }

201 Created
{ "id": 3, "order_item_id": 31, "user_id": 4, "menu_item_id": 1, "rating": 5,
  "comment": "Muito boa", "created_at": "...", "updated_at": "..." }

403  não é o dono, ou a encomenda não está delivered
422  rating fora de 1..5, linha de outra encomenda, linha já avaliada

GET /api/menu/1                      público
{ "id": 1, "name": "Caldo verde", ..., "rating_sum": 9, "rating_count": 2,
  "average_rating": 4.5, "reviews": [ ... até 5, mais recentes primeiro ] }`,
      },
      { type: 'note', text: 'Os nomes das migrações acima são exemplos: usa os que o `laravel make:migration` gerar (a data é a do momento em que corres o comando). A avaliação é por **linha** de encomenda (`order_item_id`) e não por prato: quem pediu o mesmo prato em duas encomendas pode avaliá-lo duas vezes, uma por cada experiência.' },
    ],
    steps: [
      {
        title: 'Migrações: reviews e contadores no menu',
        checkpoint: 'laravel migrate',
        blocks: [
          { type: 'p', text: 'A tabela `reviews` aponta para a linha avaliada, para o autor e para o prato. Guardar `menu_item_id` repete informação que já está em `order_items`, mas permite consultar as avaliações de um prato sem join e é o que o `#[has_many]` em `MenuItem` vai usar. Apagar uma encomenda apaga as linhas (`cascade_on_delete` das lições) e, por arrasto, as avaliações.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'database/migrations/2026_12_10_090000_create_reviews_table.rs',
            code: `use laravel::db::{Transaction, col};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("reviews", |table| {
            table.id();
            table.foreign_id("order_item_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").constrained();
            table.foreign_id("menu_item_id").constrained().restrict_on_delete();
            table.integer("rating");
            table.text("comment").nullable();
            table.timestamps();

            table.index(["menu_item_id", "created_at"]);
            table.check("reviews_rating_check", col("rating").ge(1));
        })
        .await
}`,
          },
          { type: 'p', text: 'Para a média no menu acrescentamos dois contadores a `menu_items` numa migração **nova**, porque as migrações são só para a frente (lição de Migrações). Soma e contagem são inteiros, pela mesma razão que o dinheiro está em cêntimos: a média calcula-se na apresentação, sem acumular erro de vírgula flutuante.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'database/migrations/2026_12_10_090100_add_rating_to_menu_items_table.rs',
            code: `use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("menu_items", |table| {
            table.big_integer("rating_sum").default(0);   // soma das notas
            table.big_integer("rating_count").default(0); // número de avaliações
        })
        .await
}`,
          },
          { type: 'note', text: 'Limites das lições: a check constraint usa `col("rating").ge(1)` porque `ge` e `gt` são os comparadores de `col` que aparecem nos exemplos; o limite superior (5) fica na validação. As lições também não mostram um índice **único** sobre uma `foreign_id` nem um `unique` composto, por isso "uma avaliação por linha" é garantido pela validação e por uma releitura na transacção (passo 4), não pela base de dados. Confirma na página Schema Builder da documentação se podes acrescentar `.unique()` a `order_item_id`; se puderes, é a garantia mais forte.' },
        ],
      },
      {
        title: 'Modelo Review e relações',
        checkpoint: 'cargo build',
        blocks: [
          { type: 'p', text: '`Review` segue as convenções das lições: as colunas `integer` são `i32`, a `text` nullable é `Option<String>`, e cada `#[belongs_to]` lê a coluna `<nome>_id` correspondente. Não há `#[default]` porque nenhuma coluna tem default na base de dados.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/models/review.rs',
            code: `use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{MenuItem, OrderItem, User};

#[model]
pub struct Review {
    pub id: i64,
    pub order_item_id: i64,
    pub user_id: i64,
    pub menu_item_id: i64,
    pub rating: i32,
    pub comment: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub order_item: BelongsTo<OrderItem>,
    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to]
    pub menu_item: BelongsTo<MenuItem>,
}`,
          },
          { type: 'p', text: 'Em `MenuItem` entram os dois contadores com `#[default]` (podem ser omitidos no `create!`, como `available`) e a relação `#[has_many] reviews`, que espera `reviews.menu_item_id`. A média é um método Rust normal sobre o modelo; `then` devolve `None` quando ainda não há avaliações, em vez de dividir por zero. A factory fica igual.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/models/menu_item.rs',
            code: `use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::Review;

#[model]
pub struct MenuItem {
    pub id: i64,
    pub name: String,
    pub description: Option<String>,
    pub category: String,
    pub price_cents: i64,
    #[default]
    pub available: bool,
    #[default]
    pub rating_sum: i64,
    #[default]
    pub rating_count: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub reviews: HasMany<Review>,      // espera reviews.menu_item_id
}

impl MenuItem {
    /// Média de 1 a 5 com uma casa decimal, ou None se ainda ninguém avaliou.
    pub fn average_rating(&self) -> Option<f64> {
        (self.rating_count > 0)
            .then(|| (self.rating_sum as f64 / self.rating_count as f64 * 10.0).round() / 10.0)
    }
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
            title: 'src/models/mod.rs',
            code: `mod menu_item;
mod order;
mod order_item;
mod review;
mod user;

pub use menu_item::{MenuItem, MenuItemFactory};
pub use order::{Order, OrderStatus};
pub use order_item::OrderItem;
pub use review::Review;
pub use user::{Role, User, UserFactory};`,
          },
          { type: 'note', text: 'Os contadores **não** podem entrar em `StoreMenuItem` nem `UpdateMenuItem` (os inputs com `fills = MenuItem`): se entrassem, o staff podia escrever a média que quisesse. Só o handler das avaliações lhes mexe. A relação inversa `OrderItem -> Review` seria um `#[has_one]`, mas as lições não mostram o tipo envolvente correspondente, por isso não a declaramos.' },
        ],
      },
      {
        title: 'Política e rota',
        checkpoint: 'laravel route:list',
        blocks: [
          { type: 'p', text: 'A pergunta "quem pode avaliar esta encomenda?" é autorização e responde 403, como em `OrderPolicy::cancel` na lição de estados: lá, o dono só cancela em `pending`; aqui, o dono só avalia em `delivered`. A diferença importante é **não** ter `before`: a `OrderPolicy` dá tudo ao staff, mas uma avaliação feita pelo staff em nome do cliente seria falsa.' },
          { type: 'p', text: 'Devolver `Access` em vez de `bool` deixa explicar porque foi recusado (lição de autenticação e políticas).' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/policies/review.rs',
            code: `use laravel::auth::{Access, policy};

use crate::models::{Order, OrderStatus, User};

pub struct ReviewPolicy;

#[policy]
impl ReviewPolicy {
    // sem \`before\`: nem o staff avalia encomendas de outra pessoa
    pub fn create(user: &User, order: &Order) -> Access {
        if user.id != order.user_id {
            Access::deny("Only the customer who placed this order can review it.")
        } else if order.status != OrderStatus::Delivered {
            Access::deny("Only delivered orders can be reviewed.")
        } else {
            Access::allow()
        }
    }
}`,
          },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/policies/mod.rs',
            code: `mod order;
mod review;

pub use order::OrderPolicy;
pub use review::ReviewPolicy;`,
          },
          { type: 'p', text: 'A rota de escrita entra no grupo autenticado, ao lado das outras de encomendas; o `{order}` faz route model binding de `Order` como em `orders::show`. A rota de detalhe do menu é pública e fica fora do grupo. Acrescenta também `pub mod reviews;` ao módulo dos handlers (`src/http/handlers`), ao lado de `menu` e `orders`.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/routes/api.rs',
            code: `use laravel::auth::Authenticate;
use laravel::prelude::*;

use crate::http::guards::ApiTokens;
use crate::http::handlers::{menu, orders, reviews};
use crate::http::middleware::ensure_role;
use crate::models::Role;

pub fn routes(route: &mut Router) {
    route.get("/menu", menu::index);
    route.get("/menu/{menu_item}", menu::show);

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
        route.post("/orders/{order}/reviews", reviews::store);
    });
}`,
          },
        ],
      },
      {
        title: 'O handler: validar, autorizar, gravar',
        checkpoint: 'cargo build',
        blocks: [
          { type: 'p', text: 'A ordem segue a lição de estados: primeiro a política (403), depois as regras de negócio (422). As regras estruturais estão no input: `rating` entre 1 e 5 com `min_value`/`max_value`, e `unique(Review::order_item_id)` rejeita uma segunda avaliação da mesma linha antes de o handler correr.' },
          { type: 'p', text: 'A linha tem de pertencer à encomenda do URL. `order.items()` é a relação como query builder (como `user.posts()` na lição de relações), já restrita a `order_items.order_id = order.id`; filtramos pelo id pedido e, se não vier nada, `invalid!` responde 422 no campo `order_item_id`, com o mesmo `let ... else` de `orders::place`.' },
          { type: 'p', text: 'Dentro de `db::transaction` criamos a avaliação e actualizamos os contadores. O `UPDATE ... SET rating_sum = rating_sum + {rating}` é feito pela base de dados numa só instrução, como o exemplo de `db::query!` na lição de transacções. Ler `menu_item.rating_sum`, somar em Rust e gravar com `update!` perderia avaliações quando dois clientes avaliam o mesmo prato ao mesmo tempo. Qualquer `Err` (incluindo o `invalid!` da releitura) faz rollback das duas escritas.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/http/handlers/reviews.rs',
            code: `use laravel::db;
use laravel::http::Created;
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{MenuItem, Order, OrderItem, Review, User};
use crate::policies::ReviewPolicy;

#[laravel::input]
#[validate(authenticated)]
pub struct StoreReview {
    #[validate(required, unique(Review::order_item_id))]   // 1 avaliação por linha
    pub order_item_id: i64,
    #[validate(required, min_value(1), max_value(5))]
    pub rating: i32,
    #[validate(max_length(1000))]
    pub comment: Option<String>,
}

// POST /api/orders/{order}/reviews
pub async fn store(
    Authenticated(user): Authenticated<User>,
    order: Order,
    Valid(input): Valid<StoreReview>,
) -> laravel::Result<Created<Review>> {
    // 403 se não for o dono ou se a encomenda ainda não foi entregue
    user.authorize(ReviewPolicy::create, &order).await?;

    // a linha tem de pertencer a ESTA encomenda
    let lines = order
        .items()
        .filter(OrderItem::id.eq(input.order_item_id))
        .get()
        .await?;
    let Some(line) = lines.into_iter().next() else {
        invalid!(order_item_id => "This item is not part of the order.");
    };
    let menu_item = MenuItem::find_or_fail(line.menu_item_id).await?;

    let review = db::transaction(async |tx| {
        // releitura dentro da transacção, para pedidos quase simultâneos
        let already = Review::query()
            .filter(Review::order_item_id.eq(line.id))
            .exists()
            .await?;
        if already {
            invalid!(order_item_id => "This item has already been reviewed.");
        }

        let review = create!(Review {
            order_item: &line,
            user: &user,
            menu_item: &menu_item,
            rating: input.rating,
            comment: input.comment.clone(),
        })
        .await?;

        // incremento feito pela base de dados: sem ler-somar-escrever em Rust
        let (rating, menu_item_id) = (i64::from(input.rating), menu_item.id);
        db::query!(
            tx,
            "UPDATE menu_items SET rating_sum = rating_sum + {rating}, rating_count = rating_count + 1 WHERE id = {menu_item_id}"
        )
        .update()
        .await?;

        Ok(review)
    })
    .await?;

    tracing::info!(review_id = review.id, menu_item_id = review.menu_item_id, "Review created");
    Ok(Created(review))
}`,
          },
          { type: 'note', text: 'A lição de transacções mostra `db::transaction(async |_| ..)` e, com `db::query!(tx, ..)`, `db::transaction_with_attempts(3, async |tx| ..)`. Aqui juntamos as duas coisas e usamos o argumento `tx` do closure de `db::transaction`. Se preferires repetir em deadlock, troca por `transaction_with_attempts`, sabendo que o closure tem de ser `Clone`. A releitura dentro da transacção reduz a janela de corrida mas não a fecha sem um índice único; ver a nota do passo 1.' },
        ],
      },
      {
        title: 'A média no menu',
        checkpoint: 'cargo build',
        blocks: [
          { type: 'p', text: 'A listagem `GET /api/menu` não muda de código: como `rating_sum` e `rating_count` são colunas, já aparecem em cada item do `Paginator`. Para o detalhe de um prato acrescentamos `GET /api/menu/{menu_item}`, que devolve o prato, a média já calculada e as cinco avaliações mais recentes.' },
          { type: 'p', text: '`MenuItem::reviews.query(|reviews| ..)` filtra e ordena o que o eager loading carrega, o mesmo padrão de `User::posts.query(..)` na lição de relações. A resposta é uma struct nossa com `#[serde(flatten)]`: os campos do modelo ficam ao nível de topo e `average_rating` aparece ao lado. O resto do ficheiro é o da lição do menu.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'src/http/handlers/menu.rs',
            code: `use laravel::http::{Created, NoContent};
use laravel::model::{create, update};
use laravel::pagination::Paginator;
use laravel::prelude::*;
use laravel::validation::Sometimes;
use serde::Serialize;

use crate::models::{MenuItem, OrderItem, Review};

#[laravel::query]
pub struct MenuFilters {
    category: Option<String>,
}

// GET /api/menu?category=mains&page=2 (cada item traz rating_sum e rating_count)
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
}

/// O prato, a média e as 5 avaliações mais recentes.
#[derive(Serialize)]
pub struct MenuItemDetails {
    #[serde(flatten)]
    pub item: MenuItem,
    pub average_rating: Option<f64>,
}

// GET /api/menu/{menu_item}
pub async fn show(Params(id): Params<i64>) -> laravel::Result<Json<MenuItemDetails>> {
    let item = MenuItem::query()
        .with(MenuItem::reviews.query(|reviews| reviews.order_by(Review::created_at.desc()).limit(5)))
        .find_or_fail(id)
        .await?;
    let average_rating = item.average_rating();
    Ok(Json(MenuItemDetails { item, average_rating }))
}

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
          { type: 'note', text: 'Limites das lições: não mostram agregações como `AVG` em queries de modelos, nem forma de transformar os itens de um `Paginator`; é por isso que a média vem de contadores guardados e que só o detalhe traz `average_rating` calculado. As lições usam `Json` com modelos e com `Paginator`; com uma struct tua que deriva `Serialize` (como `MenuItemDetails`) deve funcionar da mesma forma, mas confirma na página Responses. O `Params<i64>` com `find_or_fail` é a alternativa ao binding que a lição do menu descreve.' },
        ],
      },
      {
        title: 'Testes de funcionalidade',
        checkpoint: 'cargo test',
        blocks: [
          { type: 'p', text: 'Cada regra tem um teste: o caso feliz (201, linha em `reviews` e contadores actualizados), a avaliação repetida (422 e contadores intactos), a encomenda ainda não entregue (403), outro cliente e o staff (403), notas 0 e 6 (422), a linha de outra encomenda (422) e a média no detalhe do menu. Como na lição de testes, `acting_as` autentica sem passar pelo guard de tokens e cada teste tem uma base de dados isolada.' },
          { type: 'p', text: 'O helper `order_with_soup` cria o prato, a encomenda no estado pedido e a linha, com os mesmos `create!` das lições (`create!(Order { user, .. })` e `create!(order.items() { .. })`). Comparamos sempre com ids devolvidos pelos modelos criados, nunca com ids fixos.' },
          {
            type: 'code',
            lang: 'rust',
            title: 'tests/reviews.rs',
            code: `use app::models::{MenuItem, Order, OrderItem, OrderStatus, User};
use laravel::model::create;
use laravel::testing::prelude::*;

/// Uma encomenda do \`customer\` no estado indicado, com uma linha de sopa.
async fn order_with_soup(customer: &User, status: OrderStatus) -> laravel::Result<(Order, OrderItem, MenuItem)> {
    let soup = create!(MenuItem::factory() { price_cents: 450 }).await?;
    let order = create!(Order { user: customer, total_cents: 900, status }).await?;
    let line = create!(order.items() { menu_item: &soup, quantity: 2, unit_price_cents: 450 }).await?;
    Ok((order, line, soup))
}

#[laravel::test]
async fn a_customer_reviews_an_item_from_a_delivered_order(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let (order, line, soup) = order_with_soup(&customer, OrderStatus::Delivered).await?;

    app.post(format!("/api/orders/{}/reviews", order.id))
        .acting_as(&customer)
        .json(json!({ "order_item_id": line.id, "rating": 5, "comment": "Muito boa" }))
        .await
        .assert_created()
        .assert_json_path("rating", 5)
        .assert_json_path("menu_item_id", soup.id);

    app.assert_database_has(
        "reviews",
        json!({ "order_item_id": line.id, "user_id": customer.id, "menu_item_id": soup.id, "rating": 5 }),
    )
    .await;
    app.assert_database_has("menu_items", json!({ "id": soup.id, "rating_sum": 5, "rating_count": 1 })).await;
    Ok(())
}

#[laravel::test]
async fn an_item_can_only_be_reviewed_once(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let (order, line, soup) = order_with_soup(&customer, OrderStatus::Delivered).await?;
    let uri = format!("/api/orders/{}/reviews", order.id);

    app.post(uri.clone())
        .acting_as(&customer)
        .json(json!({ "order_item_id": line.id, "rating": 4 }))
        .await
        .assert_created();
    app.post(uri)
        .acting_as(&customer)
        .json(json!({ "order_item_id": line.id, "rating": 1 }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["order_item_id"]);

    app.assert_database_has("menu_items", json!({ "id": soup.id, "rating_sum": 4, "rating_count": 1 })).await;
    Ok(())
}

#[laravel::test]
async fn orders_that_were_not_delivered_cannot_be_reviewed(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let (order, line, _) = order_with_soup(&customer, OrderStatus::Ready).await?;

    app.post(format!("/api/orders/{}/reviews", order.id))
        .acting_as(&customer)
        .json(json!({ "order_item_id": line.id, "rating": 5 }))
        .await
        .assert_forbidden();
    app.assert_database_empty("reviews").await;
    Ok(())
}

#[laravel::test]
async fn only_the_customer_who_ordered_can_review(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let other = User::factory().create().await?;
    let staff = User::factory().staff().create().await?;
    let (order, line, _) = order_with_soup(&owner, OrderStatus::Delivered).await?;
    let uri = format!("/api/orders/{}/reviews", order.id);

    for intruder in [&other, &staff] {
        app.post(uri.clone())
            .acting_as(intruder)
            .json(json!({ "order_item_id": line.id, "rating": 5 }))
            .await
            .assert_forbidden();
    }
    app.assert_database_empty("reviews").await;
    Ok(())
}

#[laravel::test]
async fn rating_must_be_between_1_and_5(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let (order, line, _) = order_with_soup(&customer, OrderStatus::Delivered).await?;
    let uri = format!("/api/orders/{}/reviews", order.id);

    for rating in [0, 6] {
        app.post(uri.clone())
            .acting_as(&customer)
            .json(json!({ "order_item_id": line.id, "rating": rating }))
            .await
            .assert_unprocessable()
            .assert_invalid(&["rating"]);
    }
    Ok(())
}

#[laravel::test]
async fn the_item_must_belong_to_the_order(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let (order, _, _) = order_with_soup(&customer, OrderStatus::Delivered).await?;
    let (_, line_from_another_order, _) = order_with_soup(&customer, OrderStatus::Delivered).await?;

    app.post(format!("/api/orders/{}/reviews", order.id))
        .acting_as(&customer)
        .json(json!({ "order_item_id": line_from_another_order.id, "rating": 5 }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["order_item_id"]);
    Ok(())
}

#[laravel::test]
async fn the_menu_shows_the_average_rating(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let soup = create!(MenuItem::factory() { price_cents: 450 }).await?;

    for rating in [4, 5] {
        let order = create!(Order { user: &customer, total_cents: 450, status: OrderStatus::Delivered }).await?;
        let line = create!(order.items() { menu_item: &soup, quantity: 1, unit_price_cents: 450 }).await?;
        app.post(format!("/api/orders/{}/reviews", order.id))
            .acting_as(&customer)
            .json(json!({ "order_item_id": line.id, "rating": rating }))
            .await
            .assert_created();
    }

    app.get(format!("/api/menu/{}", soup.id))
        .await
        .assert_ok()
        .assert_json_path("rating_count", 2)
        .assert_json_path("average_rating", 4.5)
        .assert_json_count_at("reviews", 2);
    Ok(())
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Correr',
            code: `cargo test --test reviews
cargo test              # os testes antigos de menu e encomendas têm de continuar verdes`,
          },
          { type: 'note', text: 'Os testes antigos de `tests/menu.rs` continuam a passar porque só acrescentámos campos ao JSON do menu. Se algum cliente da API validar o esquema da resposta de forma estrita, campos novos também são uma alteração: documenta-os.' },
        ],
      },
    ],
    extensions: [
      'Permite editar a própria avaliação durante 7 dias com `PATCH /api/reviews/{review}`; lembra-te de corrigir `rating_sum` com a diferença entre a nota antiga e a nova, na mesma transacção.',
      'Acrescenta `?sort=rating` à listagem do menu, ordenando pelos pratos com mais avaliações (`rating_count`) e depois pelo nome.',
      'Quando um prato recebe uma nota 1 ou 2, despacha um evento `LowRatingReceived` e um listener em fila que avisa o staff, como o `OrderReady` da lição de eventos.',
      'Escreve a mesma funcionalidade em Laravel Go e compara as duas versões.',
    ],
  },
]
