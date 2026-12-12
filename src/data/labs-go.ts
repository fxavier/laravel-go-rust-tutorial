import type { Lab } from './types'

/*
 * Laboratório da trilha Go: mini-projectos guiados para fazer localmente.
 * O código de cada passo é completo (copia-se tal como está). Os laboratórios 1 a 4
 * foram compilados e testados com Go 1.24 (go vet, go test e, onde indicado, -race);
 * o 5 usa só APIs do Laravel Go que aparecem nas lições go.ts, go-laravel-extra.ts e go-api.ts.
 */
export const goLabs: Lab[] = [
  {
    slug: 'cli-tarefas',
    track: 'go',
    level: 'Iniciante',
    title: 'CLI de tarefas com persistência em JSON',
    summary: 'Uma ferramenta de linha de comandos para gerir tarefas (`add`, `list`, `done`, `rm`) que guarda tudo num ficheiro JSON, com erros embrulhados e testes table-driven.',
    objectives: [
      'Modelar dados com structs e slices e escrever métodos com receptor ponteiro',
      'Ler argumentos com `os.Args` e `flag.NewFlagSet`, com um subcomando por acção',
      'Persistir estado em JSON com `encoding/json` e `os`, de forma segura contra escritas a meio',
      'Embrulhar erros com `%w` e testá-los com `errors.Is`',
      'Escrever testes table-driven que usam `t.TempDir()` para não sujar o disco',
    ],
    prerequisites: ['lang-toolchain', 'lang-structs', 'lang-colecoes', 'lang-erros', 'lang-pacotes', 'lang-testes'],
    setup: [
      { type: 'p', text: 'Vais criar um módulo novo com dois pacotes: `todo`, com o modelo e a persistência (sem saber nada de terminais), e `main`, na raiz, que só trata dos argumentos e da saída. Esta separação é o que permite testar a lógica sem correr o programa.' },
      {
        type: 'code',
        lang: 'bash',
        title: 'Terminal',
        code: `mkdir tarefas && cd tarefas
go mod init example.com/tarefas
mkdir todo`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Estrutura final',
        code: `tarefas/
├── go.mod
├── main.go            # CLI: argumentos, subcomandos, saída
├── main_test.go
└── todo/
    ├── todo.go        # Task, List, Add/Done/Remove
    ├── todo_test.go
    ├── store.go       # Load/Save em JSON
    └── store_test.go`,
      },
      { type: 'note', text: 'Precisas de Go 1.22 ou mais recente (usamos `for range` sobre inteiros e o pacote `slices`). Confirma com `go version`.' },
    ],
    steps: [
      {
        title: 'O modelo: Task, List e Add',
        blocks: [
          { type: 'p', text: 'Uma `Task` é uma struct com tags JSON (vimos as tags em Structs). A `List` guarda as tarefas e o último id atribuído: assim um id apagado nunca é reutilizado. `Add` tem receptor ponteiro porque altera a lista; com receptor valor alteraria uma cópia e o `append` perdia-se.' },
          {
            type: 'code',
            lang: 'go',
            title: 'todo/todo.go',
            code: `package todo

import (
    "errors"
    "strings"
    "time"
)

// ErrEmptyTitle é devolvido quando se tenta criar uma tarefa sem título.
var ErrEmptyTitle = errors.New("o título não pode estar vazio")

type Task struct {
    ID        int       \`json:"id"\`
    Title     string    \`json:"title"\`
    Done      bool      \`json:"done"\`
    CreatedAt time.Time \`json:"created_at"\`
}

// List é o que vai para o ficheiro: as tarefas e o próximo id a atribuir.
type List struct {
    Tasks  []Task \`json:"tasks"\`
    LastID int    \`json:"last_id"\`
}

// Add acrescenta uma tarefa e devolve-a já com id.
func (l *List) Add(title string) (Task, error) {
    title = strings.TrimSpace(title)
    if title == "" {
        return Task{}, ErrEmptyTitle
    }

    l.LastID++
    task := Task{ID: l.LastID, Title: title, CreatedAt: time.Now()}
    l.Tasks = append(l.Tasks, task)

    return task, nil
}`,
          },
          { type: 'p', text: 'O teste é **table-driven**: uma slice de casos anónimos e um `t.Run` por caso. Repara que `errors.Is(err, nil)` é verdadeiro quando `err` é `nil`, por isso o mesmo `if` serve para casos com e sem erro.' },
          {
            type: 'code',
            lang: 'go',
            title: 'todo/todo_test.go',
            code: `package todo

import (
    "errors"
    "testing"
)

func TestAdd(t *testing.T) {
    tests := []struct {
        name      string
        title     string
        wantTitle string
        wantErr   error
    }{
        {name: "título simples", title: "Comprar pão", wantTitle: "Comprar pão"},
        {name: "remove espaços", title: "  Ligar ao João  ", wantTitle: "Ligar ao João"},
        {name: "vazio", title: "", wantErr: ErrEmptyTitle},
        {name: "só espaços", title: "   ", wantErr: ErrEmptyTitle},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            var l List
            task, err := l.Add(tt.title)

            if !errors.Is(err, tt.wantErr) {
                t.Fatalf("err = %v, queria %v", err, tt.wantErr)
            }
            if tt.wantErr != nil {
                if len(l.Tasks) != 0 {
                    t.Fatalf("não devia ter guardado nada, tem %d tarefas", len(l.Tasks))
                }
                return
            }
            if task.Title != tt.wantTitle || task.ID != 1 || task.Done {
                t.Fatalf("task = %+v", task)
            }
        })
    }
}

func TestAddGivesIncreasingIDs(t *testing.T) {
    var l List
    for want := 1; want <= 3; want++ {
        task, err := l.Add("tarefa")
        if err != nil {
            t.Fatal(err)
        }
        if task.ID != want {
            t.Fatalf("id = %d, queria %d", task.ID, want)
        }
    }
}`,
          },
        ],
        checkpoint: 'go test ./...',
      },
      {
        title: 'Done e Remove com erros embrulhados',
        blocks: [
          { type: 'p', text: '`Done` e `Remove` partilham a procura pelo id. Quando não encontram, devolvem o sentinela `ErrNotFound` embrulhado com `%w`: a mensagem ganha contexto ("tarefa #9: tarefa não encontrada") e quem chama continua a poder perguntar `errors.Is(err, ErrNotFound)`. `slices.IndexFunc` e `slices.Delete` poupam-te os ciclos à mão.' },
          {
            type: 'code',
            lang: 'go',
            title: 'todo/todo.go',
            code: `package todo

import (
    "errors"
    "fmt"
    "slices"
    "strings"
    "time"
)

var (
    // ErrEmptyTitle é devolvido quando se tenta criar uma tarefa sem título.
    ErrEmptyTitle = errors.New("o título não pode estar vazio")
    // ErrNotFound é devolvido (embrulhado) quando o id não existe.
    ErrNotFound = errors.New("tarefa não encontrada")
)

type Task struct {
    ID        int       \`json:"id"\`
    Title     string    \`json:"title"\`
    Done      bool      \`json:"done"\`
    CreatedAt time.Time \`json:"created_at"\`
}

// List é o que vai para o ficheiro: as tarefas e o último id atribuído.
type List struct {
    Tasks  []Task \`json:"tasks"\`
    LastID int    \`json:"last_id"\`
}

// Add acrescenta uma tarefa e devolve-a já com id.
func (l *List) Add(title string) (Task, error) {
    title = strings.TrimSpace(title)
    if title == "" {
        return Task{}, ErrEmptyTitle
    }

    l.LastID++
    task := Task{ID: l.LastID, Title: title, CreatedAt: time.Now()}
    l.Tasks = append(l.Tasks, task)

    return task, nil
}

// Done marca a tarefa como concluída.
func (l *List) Done(id int) error {
    i, err := l.index(id)
    if err != nil {
        return err
    }

    l.Tasks[i].Done = true

    return nil
}

// Remove apaga a tarefa da lista.
func (l *List) Remove(id int) error {
    i, err := l.index(id)
    if err != nil {
        return err
    }

    l.Tasks = slices.Delete(l.Tasks, i, i+1)

    return nil
}

func (l *List) index(id int) (int, error) {
    i := slices.IndexFunc(l.Tasks, func(t Task) bool { return t.ID == id })
    if i < 0 {
        return -1, fmt.Errorf("tarefa #%d: %w", id, ErrNotFound)
    }

    return i, nil
}`,
          },
          { type: 'p', text: 'Os testes novos usam um helper com `t.Helper()` (os erros apontam para a linha do teste e não para o helper) e verificam também que remover não reaproveita ids.' },
          {
            type: 'code',
            lang: 'go',
            title: 'todo/todo_test.go',
            code: `package todo

import (
    "errors"
    "slices"
    "testing"
)

func TestAdd(t *testing.T) {
    tests := []struct {
        name      string
        title     string
        wantTitle string
        wantErr   error
    }{
        {name: "título simples", title: "Comprar pão", wantTitle: "Comprar pão"},
        {name: "remove espaços", title: "  Ligar ao João  ", wantTitle: "Ligar ao João"},
        {name: "vazio", title: "", wantErr: ErrEmptyTitle},
        {name: "só espaços", title: "   ", wantErr: ErrEmptyTitle},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            var l List
            task, err := l.Add(tt.title)

            if !errors.Is(err, tt.wantErr) {
                t.Fatalf("err = %v, queria %v", err, tt.wantErr)
            }
            if tt.wantErr != nil {
                if len(l.Tasks) != 0 {
                    t.Fatalf("não devia ter guardado nada, tem %d tarefas", len(l.Tasks))
                }
                return
            }
            if task.Title != tt.wantTitle || task.ID != 1 || task.Done {
                t.Fatalf("task = %+v", task)
            }
        })
    }
}

func TestAddGivesIncreasingIDs(t *testing.T) {
    var l List
    for want := 1; want <= 3; want++ {
        task, err := l.Add("tarefa")
        if err != nil {
            t.Fatal(err)
        }
        if task.ID != want {
            t.Fatalf("id = %d, queria %d", task.ID, want)
        }
    }
}

// newList cria uma lista com três tarefas (ids 1, 2 e 3).
func newList(t *testing.T) *List {
    t.Helper()
    l := &List{}
    for _, title := range []string{"Comprar pão", "Pagar a luz", "Ler um capítulo"} {
        if _, err := l.Add(title); err != nil {
            t.Fatal(err)
        }
    }
    return l
}

func TestDone(t *testing.T) {
    tests := []struct {
        name    string
        id      int
        wantErr error
    }{
        {name: "existe", id: 2},
        {name: "não existe", id: 42, wantErr: ErrNotFound},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            l := newList(t)
            err := l.Done(tt.id)

            if !errors.Is(err, tt.wantErr) {
                t.Fatalf("err = %v, queria %v", err, tt.wantErr)
            }
            if tt.wantErr == nil && !l.Tasks[1].Done {
                t.Fatal("a tarefa #2 devia estar concluída")
            }
        })
    }
}

func TestRemove(t *testing.T) {
    tests := []struct {
        name    string
        id      int
        wantIDs []int
        wantErr error
    }{
        {name: "primeira", id: 1, wantIDs: []int{2, 3}},
        {name: "do meio", id: 2, wantIDs: []int{1, 3}},
        {name: "não existe", id: 9, wantIDs: []int{1, 2, 3}, wantErr: ErrNotFound},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            l := newList(t)
            err := l.Remove(tt.id)

            if !errors.Is(err, tt.wantErr) {
                t.Fatalf("err = %v, queria %v", err, tt.wantErr)
            }
            var ids []int
            for _, task := range l.Tasks {
                ids = append(ids, task.ID)
            }
            if !slices.Equal(ids, tt.wantIDs) {
                t.Fatalf("ids = %v, queria %v", ids, tt.wantIDs)
            }
        })
    }
}

func TestRemovedIDsAreNotReused(t *testing.T) {
    l := newList(t)
    if err := l.Remove(3); err != nil {
        t.Fatal(err)
    }
    task, _ := l.Add("Nova")
    if task.ID != 4 {
        t.Fatalf("id = %d, queria 4", task.ID)
    }
}`,
          },
          { type: 'note', text: 'Armadilha: `for _, t := range l.Tasks { t.Done = true }` não altera nada, porque `t` é uma cópia do elemento. Por isso `Done` trabalha com o índice: `l.Tasks[i].Done = true`.' },
        ],
        checkpoint: 'go test ./todo -run "Done|Remove" -v',
      },
      {
        title: 'Persistência em JSON',
        blocks: [
          { type: 'p', text: '`Load` trata o ficheiro inexistente como lista vazia (primeira execução) com `errors.Is(err, fs.ErrNotExist)`; qualquer outro erro sobe embrulhado. `Save` usa `json.MarshalIndent` para o ficheiro ser legível e grava primeiro num `.tmp` e depois faz `os.Rename`: num mesmo sistema de ficheiros o rename é atómico, por isso nunca ficas com um JSON cortado a meio.' },
          {
            type: 'code',
            lang: 'go',
            title: 'todo/store.go',
            code: `package todo

import (
    "encoding/json"
    "errors"
    "fmt"
    "io/fs"
    "os"
)

// Load lê a lista do ficheiro. Um ficheiro que ainda não existe é uma lista vazia.
func Load(path string) (*List, error) {
    data, err := os.ReadFile(path)
    if errors.Is(err, fs.ErrNotExist) {
        return &List{}, nil
    }
    if err != nil {
        return nil, fmt.Errorf("ler %s: %w", path, err)
    }

    var l List
    if err := json.Unmarshal(data, &l); err != nil {
        return nil, fmt.Errorf("interpretar %s: %w", path, err)
    }

    return &l, nil
}

// Save grava a lista em JSON. Escreve primeiro num ficheiro temporário e depois
// renomeia: se o programa morrer a meio, o ficheiro antigo fica intacto.
func Save(path string, l *List) error {
    data, err := json.MarshalIndent(l, "", "  ")
    if err != nil {
        return fmt.Errorf("codificar tarefas: %w", err)
    }

    tmp := path + ".tmp"
    if err := os.WriteFile(tmp, data, 0o644); err != nil {
        return fmt.Errorf("gravar %s: %w", tmp, err)
    }
    if err := os.Rename(tmp, path); err != nil {
        return fmt.Errorf("substituir %s: %w", path, err)
    }

    return nil
}`,
          },
          { type: 'p', text: '`t.TempDir()` cria uma pasta temporária única para o teste e apaga-a no fim, mesmo que o teste falhe. Nada de ficheiros esquecidos no projecto nem testes que interferem uns com os outros.' },
          {
            type: 'code',
            lang: 'go',
            title: 'todo/store_test.go',
            code: `package todo

import (
    "os"
    "path/filepath"
    "testing"
)

func TestLoadMissingFileGivesEmptyList(t *testing.T) {
    path := filepath.Join(t.TempDir(), "nao-existe.json")

    l, err := Load(path)
    if err != nil {
        t.Fatal(err)
    }
    if len(l.Tasks) != 0 || l.LastID != 0 {
        t.Fatalf("lista = %+v, queria vazia", l)
    }
}

func TestSaveThenLoad(t *testing.T) {
    path := filepath.Join(t.TempDir(), "tarefas.json")

    original := &List{}
    original.Add("Comprar pão")
    original.Add("Pagar a luz")
    if err := original.Done(2); err != nil {
        t.Fatal(err)
    }
    if err := Save(path, original); err != nil {
        t.Fatal(err)
    }

    loaded, err := Load(path)
    if err != nil {
        t.Fatal(err)
    }
    if len(loaded.Tasks) != 2 || loaded.LastID != 2 {
        t.Fatalf("carregado = %+v", loaded)
    }
    if loaded.Tasks[0].Title != "Comprar pão" || loaded.Tasks[0].Done {
        t.Fatalf("tarefa 1 = %+v", loaded.Tasks[0])
    }
    if !loaded.Tasks[1].Done {
        t.Fatal("tarefa 2 devia estar concluída")
    }
}

func TestLoadInvalidJSON(t *testing.T) {
    path := filepath.Join(t.TempDir(), "estragado.json")
    if err := os.WriteFile(path, []byte("{isto não é json"), 0o644); err != nil {
        t.Fatal(err)
    }

    if _, err := Load(path); err == nil {
        t.Fatal("esperava um erro para JSON inválido")
    }
}`,
          },
        ],
        checkpoint: 'go test ./...',
      },
      {
        title: 'A linha de comandos',
        blocks: [
          { type: 'p', text: '`main` só chama `run` e decide o código de saída. `run` recebe os argumentos e um `io.Writer`, o que a torna testável. A flag global `-file` vem antes do subcomando; o subcomando `list` tem o seu próprio `FlagSet` para `-all`. Usamos `flag.ContinueOnError` para que um erro de flags seja devolvido em vez de terminar o processo.' },
          {
            type: 'code',
            lang: 'go',
            title: 'main.go',
            code: `package main

import (
    "errors"
    "flag"
    "fmt"
    "io"
    "os"
    "strconv"
    "strings"

    "example.com/tarefas/todo"
)

const usage = \`uso: tarefas [-file caminho] <comando> [argumentos]

comandos:
  add <título>   acrescenta uma tarefa
  list [-all]    mostra as tarefas pendentes (com -all, também as concluídas)
  done <id>      marca a tarefa como concluída
  rm <id>        apaga a tarefa\`

func main() {
    if err := run(os.Args[1:], os.Stdout); err != nil {
        fmt.Fprintln(os.Stderr, "erro:", err)
        os.Exit(1)
    }
}

// run tem a lógica toda e recebe os argumentos e o destino da saída:
// assim os testes chamam-na sem processos nem os.Stdout.
func run(args []string, out io.Writer) error {
    flags := flag.NewFlagSet("tarefas", flag.ContinueOnError)
    file := flags.String("file", "tarefas.json", "ficheiro onde as tarefas são guardadas")
    if err := flags.Parse(args); err != nil {
        return err
    }
    if flags.NArg() == 0 {
        return errors.New(usage)
    }

    list, err := todo.Load(*file)
    if err != nil {
        return err
    }

    cmd, rest := flags.Arg(0), flags.Args()[1:]
    switch cmd {
    case "add":
        task, err := list.Add(strings.Join(rest, " "))
        if err != nil {
            return err
        }
        fmt.Fprintf(out, "Adicionada #%d: %s\\n", task.ID, task.Title)

    case "list":
        return printList(list, rest, out) // só lê, não grava

    case "done", "rm":
        id, err := parseID(rest)
        if err != nil {
            return err
        }
        if cmd == "done" {
            err = list.Done(id)
        } else {
            err = list.Remove(id)
        }
        if err != nil {
            return err
        }
        fmt.Fprintf(out, "OK: %s #%d\\n", cmd, id)

    default:
        return fmt.Errorf("comando desconhecido %q\\n\\n%s", cmd, usage)
    }

    return todo.Save(*file, list)
}

func printList(list *todo.List, args []string, out io.Writer) error {
    flags := flag.NewFlagSet("list", flag.ContinueOnError)
    all := flags.Bool("all", false, "mostrar também as concluídas")
    if err := flags.Parse(args); err != nil {
        return err
    }

    shown := 0
    for _, task := range list.Tasks {
        if task.Done && !*all {
            continue
        }
        mark := " "
        if task.Done {
            mark = "x"
        }
        fmt.Fprintf(out, "[%s] %3d  %s\\n", mark, task.ID, task.Title)
        shown++
    }
    if shown == 0 {
        fmt.Fprintln(out, "Nada por fazer.")
    }

    return nil
}

func parseID(args []string) (int, error) {
    if len(args) != 1 {
        return 0, errors.New("indica exactamente um id, por exemplo: tarefas done 3")
    }

    id, err := strconv.Atoi(args[0])
    if err != nil {
        return 0, fmt.Errorf("id inválido %q: %w", args[0], err)
    }

    return id, nil
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Experimentar',
            code: `go run . add "Comprar pão"
go run . add Pagar a luz        # sem aspas também funciona: os argumentos são juntos
go run . list
go run . done 1
go run . list -all
go run . rm 9                   # erro: tarefa #9: tarefa não encontrada
cat tarefas.json`,
          },
          { type: 'note', text: 'As flags têm de vir antes dos argumentos posicionais: `go run . -file casa.json list` funciona, `go run . list -file casa.json` não (o pacote `flag` pára no primeiro argumento que não é flag).' },
        ],
        checkpoint: 'go run . add "Comprar pão" && go run . list',
      },
      {
        title: 'Testar a CLI de ponta a ponta',
        blocks: [
          { type: 'p', text: 'Como `run` não usa `os.Stdout` nem `os.Exit`, o teste chama-a várias vezes seguidas com o mesmo ficheiro temporário e verifica a saída. Cada chamada é como uma execução nova do programa: o estado só passa pelo JSON, que é exactamente o que queremos provar.' },
          {
            type: 'code',
            lang: 'go',
            title: 'main_test.go',
            code: `package main

import (
    "errors"
    "path/filepath"
    "strings"
    "testing"

    "example.com/tarefas/todo"
)

func TestRunScenario(t *testing.T) {
    file := filepath.Join(t.TempDir(), "tarefas.json")

    // Cada passo corre a CLI como se fosse uma nova execução do programa:
    // o estado só passa de um passo para o outro através do ficheiro.
    steps := []struct {
        args    []string
        want    string
        wantErr error
    }{
        {args: []string{"add", "Comprar", "pão"}, want: "Adicionada #1: Comprar pão"},
        {args: []string{"add", "Pagar a luz"}, want: "Adicionada #2: Pagar a luz"},
        {args: []string{"done", "1"}, want: "OK: done #1"},
        {args: []string{"list"}, want: "[ ]   2  Pagar a luz"},
        {args: []string{"list", "-all"}, want: "[x]   1  Comprar pão"},
        {args: []string{"rm", "2"}, want: "OK: rm #2"},
        {args: []string{"rm", "2"}, wantErr: todo.ErrNotFound},
        {args: []string{"list"}, want: "Nada por fazer."},
        {args: []string{"add", "   "}, wantErr: todo.ErrEmptyTitle},
    }

    for _, step := range steps {
        t.Run(strings.Join(step.args, " "), func(t *testing.T) {
            var out strings.Builder
            err := run(append([]string{"-file", file}, step.args...), &out)

            if !errors.Is(err, step.wantErr) {
                t.Fatalf("err = %v, queria %v", err, step.wantErr)
            }
            if !strings.Contains(out.String(), step.want) {
                t.Fatalf("saída = %q, devia conter %q", out.String(), step.want)
            }
        })
    }
}

func TestRunRejectsBadInput(t *testing.T) {
    file := filepath.Join(t.TempDir(), "tarefas.json")

    for _, args := range [][]string{
        {},
        {"voar"},
        {"done"},
        {"done", "abc"},
        {"rm", "1", "2"},
    } {
        t.Run(strings.Join(args, " "), func(t *testing.T) {
            var out strings.Builder
            if err := run(append([]string{"-file", file}, args...), &out); err == nil {
                t.Fatalf("esperava erro para %q", args)
            }
        })
    }
}`,
          },
          { type: 'p', text: 'Corre tudo com `-v` para ver os subtestes pelo nome e com `-cover` para veres que partes ficaram por testar.' },
          {
            type: 'code',
            lang: 'bash',
            title: 'Terminal',
            code: `go vet ./...
go test -v -cover ./...`,
          },
        ],
        checkpoint: 'go test ./...',
      },
    ],
    extensions: [
      'Acrescenta prioridades (`-p alta`) e ordena `list` por prioridade com `slices.SortFunc`',
      'Guarda o ficheiro por omissão em `os.UserConfigDir()` em vez da pasta actual',
      'Um subcomando `edit <id> <título>` e outro `clear` que remove todas as concluídas',
      'Compila com `go build -o tarefas` e instala com `go install` para usares no dia-a-dia',
    ],
  },
  {
    slug: 'verificador-links',
    track: 'go',
    level: 'Intermédio',
    title: 'Verificador de links concorrente',
    summary: 'Lê uma lista de URLs e verifica-os em paralelo com um worker pool, um prazo por pedido e um limite de concorrência, devolvendo os resultados pela ordem original. Testado sem rede com `httptest` e com o race detector.',
    objectives: [
      'Montar um worker pool com goroutines, channels e `sync.WaitGroup`',
      'Limitar a concorrência e manter a ordem dos resultados',
      'Usar `context.WithTimeout` por pedido e propagar o cancelamento (Ctrl+C)',
      'Testar código de rede com `net/http/httptest`, sem tocar na internet',
      'Correr `go test -race` e perceber o que o detector de corridas procura',
    ],
    prerequisites: ['lang-goroutines', 'lang-sync', 'lang-context', 'lang-http', 'lang-testes'],
    setup: [
      { type: 'p', text: 'O pacote `check` faz o trabalho (ler URLs, verificar, orquestrar os workers) e `main` só liga flags, ficheiros e sinais. Os testes arrancam servidores HTTP locais em portas aleatórias: correm offline e em milissegundos.' },
      {
        type: 'code',
        lang: 'bash',
        title: 'Terminal',
        code: `mkdir linkcheck && cd linkcheck
go mod init example.com/linkcheck
mkdir check`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Estrutura final',
        code: `linkcheck/
├── go.mod
├── main.go             # flags, ficheiro/stdin, Ctrl+C, relatório
├── main_test.go
├── urls.txt            # exemplo para experimentar
└── check/
    ├── input.go        # ReadURLs
    ├── input_test.go
    ├── check.go        # Result, Checker.Check (um URL)
    ├── check_test.go
    ├── pool.go         # Checker.Run (worker pool)
    ├── pool_test.go
    └── cancel_test.go`,
      },
    ],
    steps: [
      {
        title: 'Ler a lista de URLs',
        blocks: [
          { type: 'p', text: '`bufio.Scanner` lê linha a linha de qualquer `io.Reader` (ficheiro, stdin, string nos testes). Validamos cada URL à entrada com `net/url`: é melhor falhar logo com o número da linha do que descobrir o erro a meio das verificações.' },
          {
            type: 'code',
            lang: 'go',
            title: 'check/input.go',
            code: `package check

import (
    "bufio"
    "fmt"
    "io"
    "net/url"
    "strings"
)

// ReadURLs lê um URL por linha. Ignora linhas vazias e comentários (#)
// e recusa logo à entrada o que não é um URL http(s) absoluto.
func ReadURLs(r io.Reader) ([]string, error) {
    var urls []string
    scanner := bufio.NewScanner(r)
    line := 0
    for scanner.Scan() {
        line++
        text := strings.TrimSpace(scanner.Text())
        if text == "" || strings.HasPrefix(text, "#") {
            continue
        }

        u, err := url.Parse(text)
        if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
            return nil, fmt.Errorf("linha %d: URL inválido %q", line, text)
        }
        urls = append(urls, text)
    }
    if err := scanner.Err(); err != nil {
        return nil, fmt.Errorf("ler URLs: %w", err)
    }

    return urls, nil
}`,
          },
          {
            type: 'code',
            lang: 'go',
            title: 'check/input_test.go',
            code: `package check

import (
    "slices"
    "strings"
    "testing"
)

func TestReadURLs(t *testing.T) {
    tests := []struct {
        name    string
        input   string
        want    []string
        wantErr bool
    }{
        {
            name:  "ignora vazias e comentários",
            input: "# links do blog\\nhttps://go.dev\\n\\n  http://example.com/a  \\n",
            want:  []string{"https://go.dev", "http://example.com/a"},
        },
        {name: "ficheiro vazio", input: "", want: nil},
        {name: "sem esquema", input: "go.dev\\n", wantErr: true},
        {name: "esquema errado", input: "ftp://example.com\\n", wantErr: true},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            got, err := ReadURLs(strings.NewReader(tt.input))
            if (err != nil) != tt.wantErr {
                t.Fatalf("err = %v, wantErr = %v", err, tt.wantErr)
            }
            if !slices.Equal(got, tt.want) {
                t.Fatalf("got %q, queria %q", got, tt.want)
            }
        })
    }
}`,
          },
        ],
        checkpoint: 'go test ./check',
      },
      {
        title: 'Verificar um URL com prazo',
        blocks: [
          { type: 'p', text: '`Check` deriva um context com prazo a partir do que recebe (vimos em Context que cancelar o pai cancela os filhos) e cria o pedido com `http.NewRequestWithContext`. Se o prazo expirar, `Do` devolve um erro que embrulha `context.DeadlineExceeded`. O corpo é lido e descartado para o cliente poder reutilizar a ligação TCP.' },
          {
            type: 'code',
            lang: 'go',
            title: 'check/check.go',
            code: `package check

import (
    "context"
    "fmt"
    "io"
    "net/http"
    "time"
)

// Result é o resultado de verificar um URL.
type Result struct {
    URL      string
    Status   int // 0 se não houve resposta
    Err      error
    Duration time.Duration
}

// OK diz se o link está vivo: houve resposta e o status é 2xx ou 3xx.
func (r Result) OK() bool {
    return r.Err == nil && r.Status >= 200 && r.Status < 400
}

// Checker verifica links. Os campos a zero têm valores por omissão razoáveis.
type Checker struct {
    Client  *http.Client  // nil usa http.DefaultClient
    Timeout time.Duration // prazo por URL; 0 usa 10s
    Workers int           // pedidos em simultâneo; 0 usa 4 (vamos usá-lo no passo seguinte)
}

func (c *Checker) client() *http.Client {
    if c.Client != nil {
        return c.Client
    }
    return http.DefaultClient
}

func (c *Checker) timeout() time.Duration {
    if c.Timeout > 0 {
        return c.Timeout
    }
    return 10 * time.Second
}

// Check faz um GET ao URL com um prazo próprio, derivado de ctx.
func (c *Checker) Check(ctx context.Context, url string) Result {
    start := time.Now()
    res := Result{URL: url}

    ctx, cancel := context.WithTimeout(ctx, c.timeout())
    defer cancel()

    req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
    if err != nil {
        res.Err = fmt.Errorf("criar pedido: %w", err)
        return res
    }
    req.Header.Set("User-Agent", "linkcheck/1.0")

    resp, err := c.client().Do(req)
    if err != nil {
        res.Err = err // inclui context.DeadlineExceeded quando o prazo expira
        res.Duration = time.Since(start)
        return res
    }
    defer resp.Body.Close()

    // Lemos (no máximo 64 KiB) e descartamos o corpo para a ligação poder ser reutilizada.
    _, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 64<<10))

    res.Status = resp.StatusCode
    res.Duration = time.Since(start)

    return res
}`,
          },
          { type: 'p', text: '`httptest.NewServer` arranca um servidor real em `127.0.0.1` numa porta livre; `srv.Client()` é um cliente configurado para ele. A rota `/slow` respeita `r.Context()`: quando o cliente desiste, o handler termina e `srv.Close()` não fica à espera.' },
          {
            type: 'code',
            lang: 'go',
            title: 'check/check_test.go',
            code: `package check

import (
    "context"
    "errors"
    "net/http"
    "net/http/httptest"
    "testing"
    "time"
)

// newTestServer arranca um servidor HTTP local com três rotas:
// /ok (200), /missing (404) e /slow (só responde ao fim de 2s).
func newTestServer(t *testing.T) *httptest.Server {
    t.Helper()
    mux := http.NewServeMux()
    mux.HandleFunc("/ok", func(w http.ResponseWriter, r *http.Request) {
        w.Write([]byte("olá"))
    })
    mux.HandleFunc("/missing", http.NotFound)
    mux.HandleFunc("/slow", func(w http.ResponseWriter, r *http.Request) {
        select {
        case <-time.After(2 * time.Second):
        case <-r.Context().Done(): // o cliente desistiu: não prendas o servidor
        }
    })

    srv := httptest.NewServer(mux)
    t.Cleanup(srv.Close)
    return srv
}

func TestCheck(t *testing.T) {
    srv := newTestServer(t)
    c := &Checker{Client: srv.Client(), Timeout: 100 * time.Millisecond}

    tests := []struct {
        path       string
        wantStatus int
        wantOK     bool
        wantErr    error
    }{
        {path: "/ok", wantStatus: 200, wantOK: true},
        {path: "/missing", wantStatus: 404},
        {path: "/slow", wantErr: context.DeadlineExceeded},
    }

    for _, tt := range tests {
        t.Run(tt.path, func(t *testing.T) {
            res := c.Check(context.Background(), srv.URL+tt.path)

            if res.Status != tt.wantStatus || res.OK() != tt.wantOK {
                t.Fatalf("res = %+v", res)
            }
            if tt.wantErr != nil && !errors.Is(res.Err, tt.wantErr) {
                t.Fatalf("err = %v, queria %v", res.Err, tt.wantErr)
            }
        })
    }
}

func TestCheckRespectsParentContext(t *testing.T) {
    srv := newTestServer(t)
    c := &Checker{Client: srv.Client(), Timeout: time.Minute}

    ctx, cancel := context.WithCancel(context.Background())
    cancel() // já cancelado: o pedido nem deve chegar a sair

    res := c.Check(ctx, srv.URL+"/slow")
    if !errors.Is(res.Err, context.Canceled) {
        t.Fatalf("err = %v, queria context.Canceled", res.Err)
    }
}`,
          },
          { type: 'note', text: 'Não uses `http.Get` nem um `http.Client{}` sem limites em código a sério: o cliente por omissão não tem timeout e um servidor que nunca responde prende a goroutine para sempre. Aqui o prazo vem sempre do context.' },
        ],
        checkpoint: 'go test ./check -run TestCheck -v',
      },
      {
        title: 'O worker pool',
        blocks: [
          { type: 'p', text: '`Run` tem quatro peças: N workers que lêem de `jobs`; um produtor que envia os trabalhos e fecha `jobs` (é isso que termina o `for range` dos workers); uma goroutine que espera pelo `WaitGroup` e fecha `results`; e o recolector, que põe cada resultado no índice original. O número de workers **é** o limite de concorrência: nunca há mais pedidos em curso do que workers.' },
          {
            type: 'code',
            lang: 'go',
            title: 'check/pool.go',
            code: `package check

import (
    "context"
    "sync"
)

type job struct {
    index int
    url   string
}

type indexed struct {
    index  int
    result Result
}

func (c *Checker) workers() int {
    if c.Workers > 0 {
        return c.Workers
    }
    return 4
}

// Run verifica todos os URLs com no máximo c.Workers pedidos em simultâneo.
// Os resultados vêm pela mesma ordem dos URLs de entrada.
func (c *Checker) Run(ctx context.Context, urls []string) []Result {
    jobs := make(chan job)
    results := make(chan indexed)

    // 1. Os workers: cada um lê trabalho até o canal jobs fechar.
    var wg sync.WaitGroup
    for range min(c.workers(), len(urls)) {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for j := range jobs {
                results <- indexed{j.index, c.Check(ctx, j.url)}
            }
        }()
    }

    // 2. O produtor: envia o trabalho e fecha jobs. Se ctx for cancelado, pára de enviar.
    go func() {
        defer close(jobs)
        for i, u := range urls {
            select {
            case jobs <- job{i, u}:
            case <-ctx.Done():
                return
            }
        }
    }()

    // 3. Quando todos os workers terminarem, ninguém mais escreve em results: fecha-o.
    go func() {
        wg.Wait()
        close(results)
    }()

    // 4. Recolher: cada resultado vai para a posição do URL original.
    out := make([]Result, len(urls))
    for i, u := range urls {
        out[i] = Result{URL: u, Err: context.Canceled} // o que ficar por verificar
    }
    for r := range results {
        out[r.index] = r.result
    }

    return out
}`,
          },
          { type: 'p', text: 'O primeiro teste põe o URL lento à cabeça e confirma que continua em `out[0]`. O segundo conta pedidos simultâneos no servidor com `atomic.Int64` e garante que nunca passam de 5.' },
          {
            type: 'code',
            lang: 'go',
            title: 'check/pool_test.go',
            code: `package check

import (
    "context"
    "fmt"
    "net/http"
    "net/http/httptest"
    "sync/atomic"
    "testing"
    "time"
)

func TestRunKeepsInputOrder(t *testing.T) {
    srv := newTestServer(t)
    c := &Checker{Client: srv.Client(), Timeout: 100 * time.Millisecond, Workers: 3}

    // /slow é o primeiro mas termina em último: mesmo assim tem de ficar em out[0].
    urls := []string{srv.URL + "/slow", srv.URL + "/ok", srv.URL + "/missing", srv.URL + "/ok"}
    out := c.Run(context.Background(), urls)

    wantStatus := []int{0, 200, 404, 200}
    for i, res := range out {
        if res.URL != urls[i] || res.Status != wantStatus[i] {
            t.Errorf("out[%d] = %+v, queria URL %s com status %d", i, res, urls[i], wantStatus[i])
        }
    }
}

func TestRunLimitsConcurrency(t *testing.T) {
    var inFlight, maxSeen atomic.Int64
    srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        n := inFlight.Add(1)
        defer inFlight.Add(-1)
        for {
            old := maxSeen.Load()
            if n <= old || maxSeen.CompareAndSwap(old, n) {
                break
            }
        }
        time.Sleep(20 * time.Millisecond)
    }))
    defer srv.Close()

    urls := make([]string, 30)
    for i := range urls {
        urls[i] = fmt.Sprintf("%s/page/%d", srv.URL, i)
    }

    c := &Checker{Client: srv.Client(), Workers: 5}
    out := c.Run(context.Background(), urls)

    for _, res := range out {
        if !res.OK() {
            t.Fatalf("falhou: %+v", res)
        }
    }
    if got := maxSeen.Load(); got > 5 {
        t.Fatalf("chegaram a estar %d pedidos em simultâneo, o limite era 5", got)
    }
}

func TestRunWithNoURLs(t *testing.T) {
    c := &Checker{}
    if out := c.Run(context.Background(), nil); len(out) != 0 {
        t.Fatalf("out = %v", out)
    }
}`,
          },
          { type: 'note', text: 'Armadilha clássica: fechar `results` dentro de um worker, ou no recolector, dá `panic: send on closed channel`. Só quem sabe que todos os escritores terminaram pode fechar o canal, e é para isso que serve a goroutine com `wg.Wait()`. Fechar `jobs` é responsabilidade do único escritor: o produtor.' },
        ],
        checkpoint: 'go test ./check -run TestRun -v',
      },
      {
        title: 'A linha de comandos',
        blocks: [
          { type: 'p', text: '`signal.NotifyContext` devolve um context que é cancelado com Ctrl+C: passa por `Run` até cada pedido, e o programa termina de forma ordenada. O código de saída segue a convenção das ferramentas Unix: 0 tudo bem, 1 há links partidos, 2 erro de utilização. Assim podes usá-lo num script ou na CI.' },
          {
            type: 'code',
            lang: 'go',
            title: 'main.go',
            code: `package main

import (
    "context"
    "flag"
    "fmt"
    "io"
    "os"
    "os/signal"
    "time"

    "example.com/linkcheck/check"
)

func main() {
    code, err := run(os.Args[1:], os.Stdin, os.Stdout)
    if err != nil {
        fmt.Fprintln(os.Stderr, "erro:", err)
    }
    os.Exit(code)
}

// run devolve o código de saída: 0 se todos os links estão vivos, 1 se algum falhou, 2 em erro de uso.
func run(args []string, stdin io.Reader, out io.Writer) (int, error) {
    flags := flag.NewFlagSet("linkcheck", flag.ContinueOnError)
    workers := flags.Int("workers", 8, "pedidos em simultâneo")
    timeout := flags.Duration("timeout", 5*time.Second, "prazo por URL")
    if err := flags.Parse(args); err != nil {
        return 2, err
    }

    // Lê do ficheiro indicado ou, sem argumentos, do stdin (cat urls.txt | linkcheck).
    input := stdin
    if flags.NArg() > 0 {
        f, err := os.Open(flags.Arg(0))
        if err != nil {
            return 2, err
        }
        defer f.Close()
        input = f
    }

    urls, err := check.ReadURLs(input)
    if err != nil {
        return 2, err
    }

    // Ctrl+C cancela o ctx: os pedidos em curso param e os restantes nem começam.
    ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
    defer stop()

    c := &check.Checker{Workers: *workers, Timeout: *timeout}
    results := c.Run(ctx, urls)

    failed := 0
    for _, r := range results {
        switch {
        case r.Err != nil:
            failed++
            fmt.Fprintf(out, "ERRO  %-50s %v\\n", r.URL, r.Err)
        case !r.OK():
            failed++
            fmt.Fprintf(out, "%d   %-50s %s\\n", r.Status, r.URL, r.Duration.Round(time.Millisecond))
        default:
            fmt.Fprintf(out, "%d   %-50s %s\\n", r.Status, r.URL, r.Duration.Round(time.Millisecond))
        }
    }
    fmt.Fprintf(out, "\\n%d URLs, %d com problemas\\n", len(results), failed)

    if failed > 0 {
        return 1, nil
    }
    return 0, nil
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'urls.txt',
            code: `# Links para verificar
https://go.dev
https://pkg.go.dev/net/http
https://go.dev/esta-pagina-nao-existe
https://laravel.com/go/docs`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Experimentar (este passo usa a rede)',
            code: `go run . urls.txt
go run . -workers 2 -timeout 2s urls.txt
cat urls.txt | go run .
echo $?                         # 1: há um link partido`,
          },
        ],
        checkpoint: 'go run . -workers 4 urls.txt',
      },
      {
        title: 'Cancelamento e o race detector',
        blocks: [
          { type: 'p', text: 'Falta provar que um context cancelado pára tudo depressa, mesmo com dez pedidos de 2 segundos em fila. Os workers terminam os pedidos em curso (que falham logo) e o produtor deixa de enviar; o que ficou por enviar mantém o `context.Canceled` com que o recolector pré-preencheu o resultado.' },
          {
            type: 'code',
            lang: 'go',
            title: 'check/cancel_test.go',
            code: `package check

import (
    "context"
    "errors"
    "testing"
    "time"
)

func TestRunStopsWhenCancelled(t *testing.T) {
    srv := newTestServer(t)
    c := &Checker{Client: srv.Client(), Timeout: time.Minute, Workers: 2}

    urls := make([]string, 10)
    for i := range urls {
        urls[i] = srv.URL + "/slow" // cada um demoraria 2s
    }

    ctx, cancel := context.WithTimeout(context.Background(), 100*time.Millisecond)
    defer cancel()

    start := time.Now()
    out := c.Run(ctx, urls)
    if elapsed := time.Since(start); elapsed > time.Second {
        t.Fatalf("Run demorou %s: não respeitou o cancelamento", elapsed)
    }
    for i, res := range out {
        if res.Err == nil {
            t.Fatalf("out[%d] devia ter erro de cancelamento", i)
        }
        if !errors.Is(res.Err, context.DeadlineExceeded) && !errors.Is(res.Err, context.Canceled) {
            t.Fatalf("out[%d].Err = %v", i, res.Err)
        }
    }
}`,
          },
          { type: 'p', text: 'E um teste para `run`, com um servidor local a fazer de internet:' },
          {
            type: 'code',
            lang: 'go',
            title: 'main_test.go',
            code: `package main

import (
    "net/http"
    "net/http/httptest"
    "strings"
    "testing"
)

func TestRunReportsBrokenLinks(t *testing.T) {
    mux := http.NewServeMux()
    mux.HandleFunc("/ok", func(w http.ResponseWriter, r *http.Request) {})
    mux.HandleFunc("/missing", http.NotFound)
    srv := httptest.NewServer(mux)
    defer srv.Close()

    input := strings.NewReader(srv.URL + "/ok\\n" + srv.URL + "/missing\\n")
    var out strings.Builder
    code, err := run([]string{"-workers", "2"}, input, &out)

    if err != nil {
        t.Fatal(err)
    }
    if code != 1 {
        t.Fatalf("código = %d, queria 1 (há um link partido)", code)
    }
    if !strings.Contains(out.String(), "2 URLs, 1 com problemas") {
        t.Fatalf("saída inesperada:\\n%s", out.String())
    }
}

func TestRunRejectsInvalidInput(t *testing.T) {
    var out strings.Builder
    code, err := run(nil, strings.NewReader("isto não é um url\\n"), &out)
    if err == nil || code != 2 {
        t.Fatalf("code = %d, err = %v", code, err)
    }
}`,
          },
          { type: 'p', text: 'O race detector instrumenta cada acesso à memória e falha se duas goroutines tocarem no mesmo valor sem sincronização. Experimenta estragar o código de propósito: acrescenta a `Checker` um campo `checked int` e faz `c.checked++` no início de `Check`. Os testes normais passam, mas `go test -race ./check` falha com `WARNING: DATA RACE` e mostra as duas goroutines que escreveram no mesmo campo. Desfaz a alteração (ou usa `atomic.Int64`) e volta a correr.' },
          {
            type: 'code',
            lang: 'bash',
            title: 'Terminal',
            code: `go vet ./...
go test -race ./...
go test -race -count=5 ./check   # repetir ajuda a apanhar problemas intermitentes`,
          },
        ],
        checkpoint: 'go test -race ./...',
      },
    ],
    extensions: [
      'Repetir com backoff exponencial os pedidos que falham com erro de rede ou 5xx',
      'Tentar `HEAD` primeiro e só fazer `GET` se o servidor responder 405',
      'Limitar também por host (no máximo 2 pedidos em simultâneo ao mesmo domínio) com um `map[string]chan struct{}` como semáforo',
      'Extrair os links de uma página HTML (pacote `golang.org/x/net/html`) e verificar um site inteiro até uma profundidade',
    ],
  },
  {
    slug: 'api-notas',
    track: 'go',
    level: 'Avançado',
    title: 'API REST de notas só com a biblioteca standard',
    summary: 'Uma API JSON completa com `net/http`: rotas com método e `{id}`, validação, erros consistentes, middleware de logging e de recuperação de panics, um store em memória atrás de uma interface e, no fim, SQLite com `database/sql`.',
    objectives: [
      'Usar os padrões do `http.ServeMux` do Go 1.22+ (`GET /notes/{id}`) e `r.PathValue`',
      'Esconder o armazenamento atrás de uma interface e protegê-lo com `sync.RWMutex`',
      'Escrever middleware que regista pedidos e transforma panics em 500',
      'Testar handlers com `httptest.NewRecorder` sem abrir portas',
      'Trocar a memória por `database/sql` sem tocar nos handlers',
    ],
    prerequisites: ['lang-interfaces', 'lang-sync', 'lang-http', 'lang-database-sql', 'lang-genericos', 'lang-testes'],
    setup: [
      { type: 'p', text: 'Sem frameworks: tudo o que precisas para uma API pequena está em `net/http`, `encoding/json` e `log/slog`. Vais ver de perto aquilo que o Laravel Go faz por ti nas lições do framework (rotas, 422 com erros por campo, middleware).' },
      {
        type: 'code',
        lang: 'bash',
        title: 'Terminal',
        code: `mkdir notas && cd notas
go mod init example.com/notas
mkdir notes`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Estrutura final',
        code: `notas/
├── go.mod
├── main.go              # flags, store, middleware, http.Server
└── notes/
    ├── note.go          # Note, Input, Validate, interface Store
    ├── memory.go        # MemoryStore (map + RWMutex)
    ├── memory_test.go
    ├── server.go        # rotas, handlers, JSON
    ├── server_test.go
    ├── middleware.go    # Chain, Logging, Recover
    ├── middleware_test.go
    ├── sqlstore.go      # passo opcional: SQLite
    └── sqlstore_test.go`,
      },
      { type: 'note', text: 'Os padrões com método (`"GET /notes/{id}"`) exigem Go 1.22 ou mais recente e `go 1.22` (ou superior) no `go.mod`. Com uma versão anterior no `go.mod`, o padrão é tratado como um caminho literal e nada funciona.' },
    ],
    steps: [
      {
        title: 'Domínio, interface e store em memória',
        blocks: [
          { type: 'p', text: 'A interface `Store` é pequena e é tudo o que os handlers vão conhecer. `Input.Validate` devolve um map campo → mensagem, no mesmo formato que o Laravel usa nos 422.' },
          {
            type: 'code',
            lang: 'go',
            title: 'notes/note.go',
            code: `package notes

import (
    "context"
    "errors"
    "strings"
    "time"
)

// ErrNotFound é devolvido por qualquer Store quando a nota não existe.
var ErrNotFound = errors.New("note not found")

type Note struct {
    ID        int64     \`json:"id"\`
    Title     string    \`json:"title"\`
    Body      string    \`json:"body"\`
    CreatedAt time.Time \`json:"created_at"\`
    UpdatedAt time.Time \`json:"updated_at"\`
}

// Store é o contrato do armazenamento. Os handlers só conhecem esta interface,
// por isso trocar a memória por uma base de dados não lhes toca.
type Store interface {
    List(ctx context.Context) ([]Note, error)
    Get(ctx context.Context, id int64) (Note, error)
    Create(ctx context.Context, in Input) (Note, error)
    Update(ctx context.Context, id int64, in Input) (Note, error)
    Delete(ctx context.Context, id int64) error
}

// Input é o corpo JSON aceite em POST e PUT.
type Input struct {
    Title string \`json:"title"\`
    Body  string \`json:"body"\`
}

// Validate devolve os erros por campo; um map vazio significa válido.
func (in *Input) Validate() map[string]string {
    in.Title = strings.TrimSpace(in.Title)
    errs := map[string]string{}
    switch {
    case in.Title == "":
        errs["title"] = "The title field is required."
    case len([]rune(in.Title)) > 120:
        errs["title"] = "The title may not be greater than 120 characters."
    }
    if len(in.Body) > 10_000 {
        errs["body"] = "The body may not be greater than 10000 characters."
    }
    return errs
}`,
          },
          { type: 'p', text: '`MemoryStore` usa `RLock` nas leituras (podem correr várias em paralelo) e `Lock` nas escritas. A linha `var _ Store = (*MemoryStore)(nil)` não faz nada em runtime: só obriga o compilador a confirmar que o tipo implementa a interface.' },
          {
            type: 'code',
            lang: 'go',
            title: 'notes/memory.go',
            code: `package notes

import (
    "cmp"
    "context"
    "slices"
    "sync"
    "time"
)

// MemoryStore guarda as notas num map protegido por um RWMutex:
// muitas leituras em paralelo, uma escrita de cada vez.
type MemoryStore struct {
    mu     sync.RWMutex
    notes  map[int64]Note
    lastID int64
}

// Garante em tempo de compilação que *MemoryStore implementa Store.
var _ Store = (*MemoryStore)(nil)

func NewMemoryStore() *MemoryStore {
    return &MemoryStore{notes: make(map[int64]Note)}
}

func (s *MemoryStore) List(_ context.Context) ([]Note, error) {
    s.mu.RLock()
    defer s.mu.RUnlock()

    out := make([]Note, 0, len(s.notes))
    for _, n := range s.notes {
        out = append(out, n)
    }
    // A ordem de um map é aleatória: ordena por id para respostas estáveis.
    slices.SortFunc(out, func(a, b Note) int { return cmp.Compare(a.ID, b.ID) })

    return out, nil
}

func (s *MemoryStore) Get(_ context.Context, id int64) (Note, error) {
    s.mu.RLock()
    defer s.mu.RUnlock()

    n, ok := s.notes[id]
    if !ok {
        return Note{}, ErrNotFound
    }
    return n, nil
}

func (s *MemoryStore) Create(_ context.Context, in Input) (Note, error) {
    s.mu.Lock()
    defer s.mu.Unlock()

    s.lastID++
    now := time.Now().UTC()
    n := Note{ID: s.lastID, Title: in.Title, Body: in.Body, CreatedAt: now, UpdatedAt: now}
    s.notes[n.ID] = n

    return n, nil
}

func (s *MemoryStore) Update(_ context.Context, id int64, in Input) (Note, error) {
    s.mu.Lock()
    defer s.mu.Unlock()

    n, ok := s.notes[id]
    if !ok {
        return Note{}, ErrNotFound
    }
    n.Title, n.Body, n.UpdatedAt = in.Title, in.Body, time.Now().UTC()
    s.notes[id] = n // n é uma cópia: é preciso voltar a guardá-la

    return n, nil
}

func (s *MemoryStore) Delete(_ context.Context, id int64) error {
    s.mu.Lock()
    defer s.mu.Unlock()

    if _, ok := s.notes[id]; !ok {
        return ErrNotFound
    }
    delete(s.notes, id)

    return nil
}`,
          },
          {
            type: 'code',
            lang: 'go',
            title: 'notes/memory_test.go',
            code: `package notes

import (
    "context"
    "errors"
    "strings"
    "sync"
    "testing"
)

func TestMemoryStoreCRUD(t *testing.T) {
    ctx := context.Background()
    s := NewMemoryStore()

    created, err := s.Create(ctx, Input{Title: "Compras", Body: "pão, leite"})
    if err != nil || created.ID != 1 {
        t.Fatalf("Create = %+v, %v", created, err)
    }

    updated, err := s.Update(ctx, created.ID, Input{Title: "Compras", Body: "pão"})
    if err != nil || updated.Body != "pão" {
        t.Fatalf("Update = %+v, %v", updated, err)
    }

    got, err := s.Get(ctx, created.ID)
    if err != nil || got.Body != "pão" {
        t.Fatalf("Get = %+v, %v", got, err)
    }

    if err := s.Delete(ctx, created.ID); err != nil {
        t.Fatal(err)
    }
    if _, err := s.Get(ctx, created.ID); !errors.Is(err, ErrNotFound) {
        t.Fatalf("depois de apagar, Get err = %v", err)
    }
    if err := s.Delete(ctx, created.ID); !errors.Is(err, ErrNotFound) {
        t.Fatalf("apagar duas vezes, err = %v", err)
    }
}

func TestInputValidate(t *testing.T) {
    tests := []struct {
        name     string
        in       Input
        wantKeys []string
    }{
        {name: "válido", in: Input{Title: "Ideias"}},
        {name: "título vazio", in: Input{Title: "   "}, wantKeys: []string{"title"}},
        {name: "título longo", in: Input{Title: strings.Repeat("a", 121)}, wantKeys: []string{"title"}},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            errs := tt.in.Validate()
            if len(errs) != len(tt.wantKeys) {
                t.Fatalf("errs = %v, queria chaves %v", errs, tt.wantKeys)
            }
            for _, k := range tt.wantKeys {
                if _, ok := errs[k]; !ok {
                    t.Fatalf("falta o erro em %q: %v", k, errs)
                }
            }
        })
    }
}

// Corre com go test -race: sem o mutex, o detector de corridas apanha isto.
func TestMemoryStoreConcurrentAccess(t *testing.T) {
    ctx := context.Background()
    s := NewMemoryStore()

    var wg sync.WaitGroup
    for range 50 {
        wg.Add(2)
        go func() {
            defer wg.Done()
            s.Create(ctx, Input{Title: "nota"})
        }()
        go func() {
            defer wg.Done()
            s.List(ctx)
        }()
    }
    wg.Wait()

    list, _ := s.List(ctx)
    if len(list) != 50 {
        t.Fatalf("len = %d, queria 50", len(list))
    }
}`,
          },
          { type: 'note', text: 'Armadilha: devolver o map interno (ou um slice que aponte para ele) a quem chama deixa-o ler e escrever sem lock. `List` constrói sempre uma slice nova; como `Note` só tem valores, cada elemento é uma cópia.' },
        ],
        checkpoint: 'go test -race ./...',
      },
      {
        title: 'Rotas, JSON e validação',
        blocks: [
          { type: 'p', text: 'Desde o Go 1.22 o `ServeMux` aceita o método no padrão e wildcards como `{id}`, lidos com `r.PathValue("id")`. Um pedido para um caminho que existe com outro método recebe `405 Method Not Allowed` sem escreveres nada. Os erros têm sempre o mesmo formato: `{"message": ..., "errors": {...}}`.' },
          {
            type: 'code',
            lang: 'go',
            title: 'notes/server.go',
            code: `package notes

import (
    "encoding/json"
    "errors"
    "fmt"
    "log/slog"
    "net/http"
    "strconv"
)

// Server liga as rotas HTTP ao Store.
type Server struct {
    store Store
    mux   *http.ServeMux
}

func NewServer(store Store) *Server {
    s := &Server{store: store, mux: http.NewServeMux()}

    // Go 1.22+: método e wildcards no padrão. Um método errado dá 405 automaticamente.
    s.mux.HandleFunc("GET /notes", s.list)
    s.mux.HandleFunc("POST /notes", s.create)
    s.mux.HandleFunc("GET /notes/{id}", s.show)
    s.mux.HandleFunc("PUT /notes/{id}", s.update)
    s.mux.HandleFunc("DELETE /notes/{id}", s.delete)
    s.mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
        writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
    })

    return s
}

func (s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
    s.mux.ServeHTTP(w, r)
}

func (s *Server) list(w http.ResponseWriter, r *http.Request) {
    notes, err := s.store.List(r.Context())
    if err != nil {
        s.fail(w, err)
        return
    }
    writeJSON(w, http.StatusOK, map[string]any{"data": notes})
}

func (s *Server) show(w http.ResponseWriter, r *http.Request) {
    id, ok := pathID(w, r)
    if !ok {
        return
    }
    note, err := s.store.Get(r.Context(), id)
    if err != nil {
        s.fail(w, err)
        return
    }
    writeJSON(w, http.StatusOK, note)
}

func (s *Server) create(w http.ResponseWriter, r *http.Request) {
    in, ok := decodeInput(w, r)
    if !ok {
        return
    }
    note, err := s.store.Create(r.Context(), in)
    if err != nil {
        s.fail(w, err)
        return
    }
    w.Header().Set("Location", fmt.Sprintf("/notes/%d", note.ID))
    writeJSON(w, http.StatusCreated, note)
}

func (s *Server) update(w http.ResponseWriter, r *http.Request) {
    id, ok := pathID(w, r)
    if !ok {
        return
    }
    in, ok := decodeInput(w, r)
    if !ok {
        return
    }
    note, err := s.store.Update(r.Context(), id, in)
    if err != nil {
        s.fail(w, err)
        return
    }
    writeJSON(w, http.StatusOK, note)
}

func (s *Server) delete(w http.ResponseWriter, r *http.Request) {
    id, ok := pathID(w, r)
    if !ok {
        return
    }
    if err := s.store.Delete(r.Context(), id); err != nil {
        s.fail(w, err)
        return
    }
    w.WriteHeader(http.StatusNoContent)
}

// fail traduz erros do Store em respostas: ErrNotFound é 404, o resto é 500
// (e o detalhe vai para o log, não para o cliente).
func (s *Server) fail(w http.ResponseWriter, err error) {
    if errors.Is(err, ErrNotFound) {
        writeError(w, http.StatusNotFound, "Note not found.", nil)
        return
    }
    slog.Error("store failure", "err", err)
    writeError(w, http.StatusInternalServerError, "Internal server error.", nil)
}

func pathID(w http.ResponseWriter, r *http.Request) (int64, bool) {
    id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
    if err != nil || id < 1 {
        writeError(w, http.StatusNotFound, "Note not found.", nil)
        return 0, false
    }
    return id, true
}

func decodeInput(w http.ResponseWriter, r *http.Request) (Input, bool) {
    var in Input
    r.Body = http.MaxBytesReader(w, r.Body, 1<<20) // 1 MiB no máximo
    dec := json.NewDecoder(r.Body)
    dec.DisallowUnknownFields()
    if err := dec.Decode(&in); err != nil {
        writeError(w, http.StatusBadRequest, "Malformed JSON: "+err.Error(), nil)
        return Input{}, false
    }
    if errs := in.Validate(); len(errs) > 0 {
        writeError(w, http.StatusUnprocessableEntity, "The given data was invalid.", errs)
        return Input{}, false
    }
    return in, true
}

func writeJSON(w http.ResponseWriter, status int, v any) {
    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(status)
    if err := json.NewEncoder(w).Encode(v); err != nil {
        slog.Error("encode response", "err", err)
    }
}

func writeError(w http.ResponseWriter, status int, message string, fields map[string]string) {
    body := map[string]any{"message": message}
    if len(fields) > 0 {
        body["errors"] = fields
    }
    writeJSON(w, status, body)
}`,
          },
          { type: 'p', text: '`decodeInput` limita o corpo a 1 MiB com `http.MaxBytesReader` e recusa campos desconhecidos com `DisallowUnknownFields`: um cliente que envia `"titel"` recebe um 400 claro em vez de uma nota sem título.' },
          {
            type: 'code',
            lang: 'go',
            title: 'main.go',
            code: `package main

import (
    "flag"
    "log/slog"
    "net/http"
    "os"
    "time"

    "example.com/notas/notes"
)

func main() {
    addr := flag.String("addr", ":8080", "endereço onde escutar")
    flag.Parse()

    srv := &http.Server{
        Addr:              *addr,
        Handler:           notes.NewServer(notes.NewMemoryStore()),
        ReadHeaderTimeout: 5 * time.Second,
    }

    slog.Info("a escutar", "addr", *addr)
    if err := srv.ListenAndServe(); err != nil {
        slog.Error("servidor terminou", "err", err)
        os.Exit(1)
    }
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Experimentar (noutro terminal)',
            code: `go run .

curl -i -X POST localhost:8080/notes -d '{"title":"Primeira nota","body":"olá"}'
curl localhost:8080/notes
curl -i localhost:8080/notes/1
curl -i -X PUT localhost:8080/notes/1 -d '{"title":"Editada"}'
curl -i -X POST localhost:8080/notes -d '{"title":""}'     # 422
curl -i -X PATCH localhost:8080/notes/1                    # 405
curl -i -X DELETE localhost:8080/notes/1                   # 204`,
          },
          { type: 'note', text: '`ReadHeaderTimeout` no `http.Server` protege contra clientes que abrem a ligação e enviam os headers muito devagar (ataque slowloris). `http.ListenAndServe` sem um `http.Server` não tem nenhum timeout.' },
        ],
        checkpoint: 'go run .   # e noutro terminal: curl -i localhost:8080/notes',
      },
      {
        title: 'Testes dos handlers com httptest',
        blocks: [
          { type: 'p', text: '`httptest.NewRecorder` faz de `ResponseWriter` e `httptest.NewRequest` constrói o pedido: chamas `ServeHTTP` directamente, sem portas nem rede. O helper genérico `decode[T]` (vimos em Genéricos) evita repetir o `json.NewDecoder` em cada teste.' },
          {
            type: 'code',
            lang: 'go',
            title: 'notes/server_test.go',
            code: `package notes

import (
    "encoding/json"
    "net/http"
    "net/http/httptest"
    "strings"
    "testing"
)

// do faz um pedido ao handler sem abrir nenhuma porta: httptest.NewRecorder
// faz de http.ResponseWriter e guarda o status, os headers e o corpo.
func do(t *testing.T, h http.Handler, method, path, body string) *httptest.ResponseRecorder {
    t.Helper()
    req := httptest.NewRequest(method, path, strings.NewReader(body))
    req.Header.Set("Content-Type", "application/json")
    rec := httptest.NewRecorder()
    h.ServeHTTP(rec, req)
    return rec
}

func decode[T any](t *testing.T, rec *httptest.ResponseRecorder) T {
    t.Helper()
    var v T
    if err := json.NewDecoder(rec.Body).Decode(&v); err != nil {
        t.Fatalf("corpo não é JSON válido: %v", err)
    }
    return v
}

func TestCreateAndShowNote(t *testing.T) {
    srv := NewServer(NewMemoryStore())

    rec := do(t, srv, "POST", "/notes", \`{"title":"Ideias","body":"Um lab por semana"}\`)
    if rec.Code != http.StatusCreated {
        t.Fatalf("POST status = %d, corpo %s", rec.Code, rec.Body)
    }
    if loc := rec.Header().Get("Location"); loc != "/notes/1" {
        t.Fatalf("Location = %q", loc)
    }

    rec = do(t, srv, "GET", "/notes/1", "")
    note := decode[Note](t, rec)
    if rec.Code != http.StatusOK || note.Title != "Ideias" || note.Body != "Um lab por semana" {
        t.Fatalf("GET = %d %+v", rec.Code, note)
    }
}

func TestStatusCodes(t *testing.T) {
    tests := []struct {
        name   string
        method string
        path   string
        body   string
        want   int
    }{
        {"lista vazia", "GET", "/notes", "", http.StatusOK},
        {"não existe", "GET", "/notes/99", "", http.StatusNotFound},
        {"id não numérico", "GET", "/notes/abc", "", http.StatusNotFound},
        {"método errado", "PATCH", "/notes/1", "", http.StatusMethodNotAllowed},
        {"JSON partido", "POST", "/notes", \`{"title":\`, http.StatusBadRequest},
        {"campo desconhecido", "POST", "/notes", \`{"title":"a","tags":[]}\`, http.StatusBadRequest},
        {"título em falta", "POST", "/notes", \`{"body":"sem título"}\`, http.StatusUnprocessableEntity},
        {"actualizar inexistente", "PUT", "/notes/7", \`{"title":"x"}\`, http.StatusNotFound},
        {"apagar inexistente", "DELETE", "/notes/7", "", http.StatusNotFound},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            srv := NewServer(NewMemoryStore())
            rec := do(t, srv, tt.method, tt.path, tt.body)
            if rec.Code != tt.want {
                t.Fatalf("status = %d, queria %d (corpo %s)", rec.Code, tt.want, rec.Body)
            }
        })
    }
}

func TestValidationErrorsAreJSON(t *testing.T) {
    srv := NewServer(NewMemoryStore())

    rec := do(t, srv, "POST", "/notes", \`{"title":"   "}\`)
    body := decode[struct {
        Message string            \`json:"message"\`
        Errors  map[string]string \`json:"errors"\`
    }](t, rec)

    if rec.Code != http.StatusUnprocessableEntity || body.Errors["title"] == "" {
        t.Fatalf("status = %d, corpo = %+v", rec.Code, body)
    }
}

func TestUpdateThenDelete(t *testing.T) {
    srv := NewServer(NewMemoryStore())
    do(t, srv, "POST", "/notes", \`{"title":"Rascunho"}\`)

    rec := do(t, srv, "PUT", "/notes/1", \`{"title":"Final","body":"pronto"}\`)
    if note := decode[Note](t, rec); rec.Code != http.StatusOK || note.Title != "Final" {
        t.Fatalf("PUT = %d %+v", rec.Code, note)
    }

    if rec := do(t, srv, "DELETE", "/notes/1", ""); rec.Code != http.StatusNoContent {
        t.Fatalf("DELETE status = %d", rec.Code)
    }

    rec = do(t, srv, "GET", "/notes", "")
    list := decode[struct{ Data []Note }](t, rec)
    if len(list.Data) != 0 {
        t.Fatalf("a lista devia estar vazia: %+v", list.Data)
    }
}`,
          },
        ],
        checkpoint: 'go test ./notes -v -run "Create|Status|Validation|Update"',
      },
      {
        title: 'Middleware: logging e recuperação de panics',
        blocks: [
          { type: 'p', text: 'Um middleware é uma função `http.Handler → http.Handler`. `Logging` precisa de saber o status que o handler escreveu, por isso embrulha o `ResponseWriter` numa struct que intercepta `WriteHeader`. `Recover` usa `defer` + `recover()` (vimos em Erros) e responde 500 em JSON, com a stack trace no log.' },
          {
            type: 'code',
            lang: 'go',
            title: 'notes/middleware.go',
            code: `package notes

import (
    "log/slog"
    "net/http"
    "runtime/debug"
    "time"
)

// Middleware é qualquer função que embrulha um handler noutro.
type Middleware func(http.Handler) http.Handler

// Chain aplica os middlewares pela ordem em que aparecem: o primeiro é o mais exterior.
func Chain(h http.Handler, mws ...Middleware) http.Handler {
    for i := len(mws) - 1; i >= 0; i-- {
        h = mws[i](h)
    }
    return h
}

// statusRecorder guarda o status que o handler escreveu, para o log.
type statusRecorder struct {
    http.ResponseWriter
    status int
}

func (r *statusRecorder) WriteHeader(code int) {
    r.status = code
    r.ResponseWriter.WriteHeader(code)
}

// Logging regista método, caminho, status e duração de cada pedido.
func Logging(logger *slog.Logger) Middleware {
    return func(next http.Handler) http.Handler {
        return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
            start := time.Now()
            rec := &statusRecorder{ResponseWriter: w, status: http.StatusOK}

            next.ServeHTTP(rec, r)

            logger.Info("request",
                "method", r.Method,
                "path", r.URL.Path,
                "status", rec.status,
                "duration", time.Since(start),
            )
        })
    }
}

// Recover transforma um panic num 500 em JSON em vez de derrubar a ligação,
// e regista a stack trace para se poder investigar.
func Recover(logger *slog.Logger) Middleware {
    return func(next http.Handler) http.Handler {
        return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
            defer func() {
                if v := recover(); v != nil {
                    if v == http.ErrAbortHandler { // pânico "de propósito" do net/http: deixa passar
                        panic(v)
                    }
                    logger.Error("panic", "value", v, "stack", string(debug.Stack()))
                    writeError(w, http.StatusInternalServerError, "Internal server error.", nil)
                }
            }()
            next.ServeHTTP(w, r)
        })
    }
}`,
          },
          { type: 'p', text: 'A ordem importa: com `Logging` por fora, o log vê o 500 que o `Recover` escreveu. Ao contrário, um panic saltaria por cima do `Logging` e o pedido nem apareceria no log.' },
          {
            type: 'code',
            lang: 'go',
            title: 'notes/middleware_test.go',
            code: `package notes

import (
    "bytes"
    "log/slog"
    "net/http"
    "net/http/httptest"
    "strings"
    "testing"
)

func TestRecoverTurnsPanicInto500(t *testing.T) {
    var logs bytes.Buffer
    logger := slog.New(slog.NewTextHandler(&logs, nil))

    boom := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        var m map[string]int
        m["x"] = 1 // panic: escrever num map nil
    })
    h := Chain(boom, Logging(logger), Recover(logger))

    rec := httptest.NewRecorder()
    h.ServeHTTP(rec, httptest.NewRequest("GET", "/boom", nil))

    if rec.Code != http.StatusInternalServerError {
        t.Fatalf("status = %d, queria 500", rec.Code)
    }
    if !strings.Contains(rec.Body.String(), "Internal server error.") {
        t.Fatalf("corpo = %s", rec.Body)
    }
    // Logging é o mais exterior: vê o 500 que o Recover escreveu.
    if !strings.Contains(logs.String(), "level=ERROR msg=panic") || !strings.Contains(logs.String(), "status=500") {
        t.Fatalf("logs:\\n%s", logs.String())
    }
}

func TestLoggingRecordsStatus(t *testing.T) {
    var logs bytes.Buffer
    logger := slog.New(slog.NewTextHandler(&logs, nil))
    h := Chain(NewServer(NewMemoryStore()), Logging(logger), Recover(logger))

    rec := httptest.NewRecorder()
    h.ServeHTTP(rec, httptest.NewRequest("GET", "/notes/42", nil))

    if !strings.Contains(logs.String(), "path=/notes/42 status=404") {
        t.Fatalf("logs:\\n%s", logs.String())
    }
}`,
          },
          {
            type: 'code',
            lang: 'go',
            title: 'main.go',
            code: `package main

import (
    "flag"
    "log/slog"
    "net/http"
    "os"
    "time"

    "example.com/notas/notes"
)

func main() {
    addr := flag.String("addr", ":8080", "endereço onde escutar")
    flag.Parse()

    logger := slog.New(slog.NewTextHandler(os.Stdout, nil))
    handler := notes.Chain(notes.NewServer(notes.NewMemoryStore()),
        notes.Logging(logger), // exterior: vê o status final, incluindo o 500 de um panic
        notes.Recover(logger),
    )

    srv := &http.Server{
        Addr:              *addr,
        Handler:           handler,
        ReadHeaderTimeout: 5 * time.Second,
    }

    logger.Info("a escutar", "addr", *addr)
    if err := srv.ListenAndServe(); err != nil {
        logger.Error("servidor terminou", "err", err)
        os.Exit(1)
    }
}`,
          },
          { type: 'note', text: 'Sem `Recover`, o `net/http` também apanha o panic, mas só fecha a ligação: o cliente recebe um erro de rede em vez de um 500, e a stack trace vai para o stderr sem contexto do pedido. O `http.ErrAbortHandler` é a excepção: é o panic que o próprio `net/http` usa para abortar uma resposta de propósito, por isso deixamo-lo passar.' },
        ],
        checkpoint: 'go test -race ./...',
      },
      {
        title: 'Opcional: SQLite com database/sql',
        blocks: [
          { type: 'p', text: '`database/sql` é só a interface: precisas de um driver. Usamos `modernc.org/sqlite`, uma tradução de SQLite para Go puro (sem cgo, compila em qualquer lado), que se regista com o nome `"sqlite"`. O pacote `notes` não importa o driver; quem cria o `*sql.DB` (`main` e o teste) é que escolhe.' },
          {
            type: 'code',
            lang: 'bash',
            title: 'Terminal',
            code: `go get modernc.org/sqlite@latest`,
          },
          {
            type: 'code',
            lang: 'go',
            title: 'notes/sqlstore.go',
            code: `package notes

import (
    "context"
    "database/sql"
    "errors"
    "fmt"
    "time"
)

// SQLStore implementa Store sobre database/sql. Não importa nenhum driver:
// quem o cria (main ou os testes) escolhe o driver e passa o *sql.DB.
type SQLStore struct {
    db *sql.DB
}

var _ Store = (*SQLStore)(nil)

const schema = \`CREATE TABLE IF NOT EXISTS notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT NOT NULL,
    body       TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
)\`

// NewSQLStore cria a tabela se ainda não existir.
func NewSQLStore(ctx context.Context, db *sql.DB) (*SQLStore, error) {
    if _, err := db.ExecContext(ctx, schema); err != nil {
        return nil, fmt.Errorf("criar tabela notes: %w", err)
    }
    return &SQLStore{db: db}, nil
}

const columns = "id, title, body, created_at, updated_at"

type scanner interface{ Scan(dest ...any) error }

func scanNote(row scanner) (Note, error) {
    var n Note
    err := row.Scan(&n.ID, &n.Title, &n.Body, &n.CreatedAt, &n.UpdatedAt)
    if errors.Is(err, sql.ErrNoRows) {
        return Note{}, ErrNotFound
    }
    return n, err
}

func (s *SQLStore) List(ctx context.Context) ([]Note, error) {
    rows, err := s.db.QueryContext(ctx, "SELECT "+columns+" FROM notes ORDER BY id")
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    out := []Note{}
    for rows.Next() {
        n, err := scanNote(rows)
        if err != nil {
            return nil, err
        }
        out = append(out, n)
    }
    return out, rows.Err() // erros a meio da iteração só aparecem aqui
}

func (s *SQLStore) Get(ctx context.Context, id int64) (Note, error) {
    row := s.db.QueryRowContext(ctx, "SELECT "+columns+" FROM notes WHERE id = ?", id)
    return scanNote(row)
}

func (s *SQLStore) Create(ctx context.Context, in Input) (Note, error) {
    now := time.Now().UTC()
    row := s.db.QueryRowContext(ctx,
        "INSERT INTO notes (title, body, created_at, updated_at) VALUES (?, ?, ?, ?) RETURNING "+columns,
        in.Title, in.Body, now, now)
    return scanNote(row)
}

func (s *SQLStore) Update(ctx context.Context, id int64, in Input) (Note, error) {
    row := s.db.QueryRowContext(ctx,
        "UPDATE notes SET title = ?, body = ?, updated_at = ? WHERE id = ? RETURNING "+columns,
        in.Title, in.Body, time.Now().UTC(), id)
    return scanNote(row) // nenhuma linha alterada -> sql.ErrNoRows -> ErrNotFound
}

func (s *SQLStore) Delete(ctx context.Context, id int64) error {
    res, err := s.db.ExecContext(ctx, "DELETE FROM notes WHERE id = ?", id)
    if err != nil {
        return err
    }
    n, err := res.RowsAffected()
    if err != nil {
        return err
    }
    if n == 0 {
        return ErrNotFound
    }
    return nil
}`,
          },
          { type: 'p', text: '`RETURNING` (SQLite 3.35+ e PostgreSQL) devolve a linha inserida ou alterada na mesma query. Um `UPDATE ... RETURNING` que não encontra nada dá `sql.ErrNoRows`, que `scanNote` traduz em `ErrNotFound`: o handler responde 404 sem saber que há uma base de dados.' },
          {
            type: 'code',
            lang: 'go',
            title: 'notes/sqlstore_test.go',
            code: `package notes

import (
    "context"
    "database/sql"
    "errors"
    "net/http"
    "path/filepath"
    "testing"

    _ "modernc.org/sqlite" // regista o driver "sqlite"
)

func newSQLStore(t *testing.T) *SQLStore {
    t.Helper()
    db, err := sql.Open("sqlite", filepath.Join(t.TempDir(), "notas.db"))
    if err != nil {
        t.Fatal(err)
    }
    t.Cleanup(func() { db.Close() })

    s, err := NewSQLStore(context.Background(), db)
    if err != nil {
        t.Fatal(err)
    }
    return s
}

func TestSQLStoreCRUD(t *testing.T) {
    ctx := context.Background()
    s := newSQLStore(t)

    created, err := s.Create(ctx, Input{Title: "Compras", Body: "pão, leite"})
    if err != nil || created.ID != 1 || created.CreatedAt.IsZero() {
        t.Fatalf("Create = %+v, %v", created, err)
    }

    updated, err := s.Update(ctx, created.ID, Input{Title: "Compras", Body: "pão"})
    if err != nil || updated.Body != "pão" {
        t.Fatalf("Update = %+v, %v", updated, err)
    }

    list, err := s.List(ctx)
    if err != nil || len(list) != 1 || list[0].Body != "pão" {
        t.Fatalf("List = %+v, %v", list, err)
    }

    if err := s.Delete(ctx, created.ID); err != nil {
        t.Fatal(err)
    }
    if _, err := s.Get(ctx, created.ID); !errors.Is(err, ErrNotFound) {
        t.Fatalf("Get depois de apagar: %v", err)
    }
    if _, err := s.Update(ctx, created.ID, Input{Title: "x"}); !errors.Is(err, ErrNotFound) {
        t.Fatalf("Update inexistente: %v", err)
    }
    if err := s.Delete(ctx, created.ID); !errors.Is(err, ErrNotFound) {
        t.Fatalf("Delete inexistente: %v", err)
    }
}

// Os mesmos handlers, agora com a base de dados por trás.
func TestServerWithSQLStore(t *testing.T) {
    srv := NewServer(newSQLStore(t))

    if rec := do(t, srv, "POST", "/notes", \`{"title":"Persistente"}\`); rec.Code != http.StatusCreated {
        t.Fatalf("POST = %d %s", rec.Code, rec.Body)
    }
    rec := do(t, srv, "GET", "/notes/1", "")
    if note := decode[Note](t, rec); note.Title != "Persistente" {
        t.Fatalf("GET = %d %+v", rec.Code, note)
    }
}`,
          },
          {
            type: 'code',
            lang: 'go',
            title: 'main.go',
            code: `package main

import (
    "context"
    "database/sql"
    "flag"
    "log/slog"
    "net/http"
    "os"
    "time"

    _ "modernc.org/sqlite" // driver SQLite em Go puro (sem cgo)

    "example.com/notas/notes"
)

func main() {
    addr := flag.String("addr", ":8080", "endereço onde escutar")
    dbPath := flag.String("db", "", "ficheiro SQLite (vazio = memória)")
    flag.Parse()

    logger := slog.New(slog.NewTextHandler(os.Stdout, nil))

    store, closeStore, err := openStore(*dbPath)
    if err != nil {
        logger.Error("abrir store", "err", err)
        os.Exit(1)
    }
    defer closeStore()

    handler := notes.Chain(notes.NewServer(store),
        notes.Logging(logger), // exterior: vê o status final, incluindo o 500 de um panic
        notes.Recover(logger),
    )

    srv := &http.Server{
        Addr:              *addr,
        Handler:           handler,
        ReadHeaderTimeout: 5 * time.Second,
    }

    logger.Info("a escutar", "addr", *addr, "db", *dbPath)
    if err := srv.ListenAndServe(); err != nil {
        logger.Error("servidor terminou", "err", err)
        os.Exit(1)
    }
}

func openStore(path string) (notes.Store, func(), error) {
    if path == "" {
        return notes.NewMemoryStore(), func() {}, nil
    }

    db, err := sql.Open("sqlite", path)
    if err != nil {
        return nil, nil, err
    }
    store, err := notes.NewSQLStore(context.Background(), db)
    if err != nil {
        db.Close()
        return nil, nil, err
    }
    return store, func() { db.Close() }, nil
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Experimentar',
            code: `go run . -db notas.db
# pára e volta a arrancar: as notas continuam lá
sqlite3 notas.db 'select * from notes'   # se tiveres o cliente sqlite3`,
          },
          { type: 'note', text: 'PostgreSQL com `pgx`: `go get github.com/jackc/pgx/v5`, importa `_ "github.com/jackc/pgx/v5/stdlib"` e abre com `sql.Open("pgx", os.Getenv("DATABASE_URL"))`. Muda duas coisas no SQL: os placeholders passam de `?` para `$1, $2, ...` e a chave primária para `id BIGSERIAL PRIMARY KEY`. O resto do `SQLStore`, os handlers e os testes HTTP ficam iguais.' },
          { type: 'note', text: 'As versões mais recentes de `modernc.org/sqlite` podem exigir uma versão de Go mais nova do que a tua; nesse caso o `go get` muda o `toolchain` no `go.mod` ou falha. Se preferires não actualizar o Go, fixa uma versão: `go get modernc.org/sqlite@v1.40.0` funciona com Go 1.24.' },
        ],
        checkpoint: 'go test -race ./...',
      },
    ],
    extensions: [
      'Paginação em `GET /notes?page=2&per_page=20` com `r.URL.Query()` e o mesmo formato de resposta do Laravel (`data`, `current_page`, `total`)',
      'Encerramento ordenado com `signal.NotifyContext` e `srv.Shutdown(ctx)`',
      'Autenticação por bearer token num middleware e notas por utilizador',
      'Um teste de contrato `testStore(t, s Store)` corrido contra `MemoryStore` e `SQLStore`',
    ],
  },
  {
    slug: 'motor-de-rotas',
    track: 'go',
    level: 'Avançado',
    title: 'Motor de rotas de entrega',
    summary: 'O restaurante precisa de saber o caminho mais rápido até cada cliente. Carregas o mapa de JSON para um grafo em lista de adjacência, implementas Dijkstra com `container/heap`, pões uma cache LRU à frente e medes a diferença com benchmarks.',
    objectives: [
      'Representar um grafo pesado e dirigido com lista de adjacência a partir de JSON',
      'Implementar Dijkstra com `container/heap` e reconstruir o caminho',
      'Escrever uma cache LRU genérica com `container/list` e um map',
      'Proteger estado partilhado num serviço concorrente com `sync.Mutex`',
      'Escrever benchmarks com `b.Loop()` e comparar resultados com e sem cache',
    ],
    prerequisites: ['dsa-grafos-bfs-dfs', 'dsa-heaps', 'dsa-dijkstra', 'dsa-trie-lru', 'lang-genericos', 'lang-performance'],
    setup: [
      { type: 'p', text: 'Os algoritmos já os viste nas lições de grafos, heaps, Dijkstra e LRU; aqui juntas tudo num pacote `routing` com testes e benchmarks, e um `main` que responde a pedidos de rota a partir de um mapa de Lisboa simplificado.' },
      {
        type: 'code',
        lang: 'bash',
        title: 'Terminal',
        code: `mkdir rotas && cd rotas
go mod init example.com/rotas
mkdir routing data`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Estrutura final',
        code: `rotas/
├── go.mod
├── main.go
├── data/
│   └── lisboa.json       # estradas e tempos em minutos
└── routing/
    ├── graph.go          # Graph, AddRoad, Load
    ├── graph_test.go
    ├── dijkstra.go       # ShortestPath com container/heap
    ├── dijkstra_test.go
    ├── lru.go            # LRU[K, V] genérica
    ├── lru_test.go
    ├── planner.go        # Planner = Dijkstra + cache + mutex
    ├── planner_test.go
    └── bench_test.go`,
      },
      { type: 'note', text: '`b.Loop()` existe desde o Go 1.24. Com uma versão anterior usa `for range b.N` e chama `b.ResetTimer()` depois de preparar os dados.' },
    ],
    steps: [
      {
        title: 'O grafo e o mapa em JSON',
        blocks: [
          { type: 'p', text: 'Cada estrada vira uma ou duas arestas: as ruas de sentido único (`one_way`) só existem num sentido. O destino de uma rua de sentido único também passa a existir no map, mesmo sem arestas a sair, para que `Has` o reconheça. `Load` recusa minutos a zero ou negativos: Dijkstra só é correcto com pesos não negativos.' },
          {
            type: 'code',
            lang: 'json',
            title: 'data/lisboa.json',
            code: `{
  "roads": [
    { "from": "Restaurante", "to": "Rossio", "minutes": 4 },
    { "from": "Restaurante", "to": "Chiado", "minutes": 7 },
    { "from": "Rossio", "to": "Baixa", "minutes": 3 },
    { "from": "Rossio", "to": "Graça", "minutes": 9 },
    { "from": "Chiado", "to": "Bairro Alto", "minutes": 3 },
    { "from": "Chiado", "to": "Cais do Sodré", "minutes": 5 },
    { "from": "Baixa", "to": "Cais do Sodré", "minutes": 6 },
    { "from": "Baixa", "to": "Sé", "minutes": 4 },
    { "from": "Sé", "to": "Alfama", "minutes": 3 },
    { "from": "Graça", "to": "Alfama", "minutes": 4, "one_way": true },
    { "from": "Alfama", "to": "Santa Apolónia", "minutes": 5 }
  ]
}`,
          },
          {
            type: 'code',
            lang: 'go',
            title: 'routing/graph.go',
            code: `package routing

import (
    "encoding/json"
    "fmt"
    "io"
)

// Edge é uma estrada a partir de um local: destino e tempo em minutos.
type Edge struct {
    To      string
    Minutes int
}

// Graph é um grafo pesado e dirigido em lista de adjacência.
type Graph struct {
    adj map[string][]Edge
}

func NewGraph() *Graph {
    return &Graph{adj: make(map[string][]Edge)}
}

// AddRoad acrescenta uma estrada. Por omissão é nos dois sentidos.
func (g *Graph) AddRoad(from, to string, minutes int, oneWay bool) {
    g.adj[from] = append(g.adj[from], Edge{To: to, Minutes: minutes})
    if oneWay {
        if _, ok := g.adj[to]; !ok {
            g.adj[to] = nil // o destino existe como local, mesmo sem estradas a sair
        }
        return
    }
    g.adj[to] = append(g.adj[to], Edge{To: from, Minutes: minutes})
}

func (g *Graph) Has(place string) bool {
    _, ok := g.adj[place]
    return ok
}

func (g *Graph) Neighbors(place string) []Edge {
    return g.adj[place]
}

// Len devolve o número de locais.
func (g *Graph) Len() int {
    return len(g.adj)
}

type mapFile struct {
    Roads []struct {
        From    string \`json:"from"\`
        To      string \`json:"to"\`
        Minutes int    \`json:"minutes"\`
        OneWay  bool   \`json:"one_way"\`
    } \`json:"roads"\`
}

// Load lê o mapa em JSON e valida cada estrada.
func Load(r io.Reader) (*Graph, error) {
    var f mapFile
    if err := json.NewDecoder(r).Decode(&f); err != nil {
        return nil, fmt.Errorf("ler mapa: %w", err)
    }

    g := NewGraph()
    for i, road := range f.Roads {
        if road.From == "" || road.To == "" {
            return nil, fmt.Errorf("estrada %d: origem e destino são obrigatórios", i)
        }
        if road.Minutes <= 0 {
            // Dijkstra só é correcto com pesos não negativos; zero também não faz sentido aqui.
            return nil, fmt.Errorf("estrada %d (%s -> %s): minutos têm de ser > 0", i, road.From, road.To)
        }
        g.AddRoad(road.From, road.To, road.Minutes, road.OneWay)
    }

    return g, nil
}`,
          },
          {
            type: 'code',
            lang: 'go',
            title: 'routing/graph_test.go',
            code: `package routing

import (
    "os"
    "strings"
    "testing"
)

func TestLoadSampleMap(t *testing.T) {
    f, err := os.Open("../data/lisboa.json")
    if err != nil {
        t.Fatal(err)
    }
    defer f.Close()

    g, err := Load(f)
    if err != nil {
        t.Fatal(err)
    }
    if g.Len() != 10 {
        t.Fatalf("Len = %d, queria 10 locais", g.Len())
    }
    if len(g.Neighbors("Rossio")) != 3 {
        t.Fatalf("Rossio devia ter 3 vizinhos: %v", g.Neighbors("Rossio"))
    }
}

func TestOneWayRoads(t *testing.T) {
    g := NewGraph()
    g.AddRoad("Graça", "Alfama", 4, true)

    if len(g.Neighbors("Graça")) != 1 {
        t.Fatal("Graça -> Alfama devia existir")
    }
    if !g.Has("Alfama") || len(g.Neighbors("Alfama")) != 0 {
        t.Fatal("Alfama existe mas não tem estrada de volta")
    }
}

func TestLoadRejectsBadRoads(t *testing.T) {
    tests := map[string]string{
        "JSON inválido":   \`{"roads": [\`,
        "sem destino":     \`{"roads": [{"from": "A", "minutes": 3}]}\`,
        "minutos a zero":  \`{"roads": [{"from": "A", "to": "B", "minutes": 0}]}\`,
        "minutos negativos": \`{"roads": [{"from": "A", "to": "B", "minutes": -2}]}\`,
    }

    for name, input := range tests {
        t.Run(name, func(t *testing.T) {
            if _, err := Load(strings.NewReader(input)); err == nil {
                t.Fatal("esperava erro")
            }
        })
    }
}`,
          },
        ],
        checkpoint: 'go test ./routing',
      },
      {
        title: 'Dijkstra com container/heap',
        blocks: [
          { type: 'p', text: '`container/heap` não é uma estrutura pronta: implementas `heap.Interface` (`Len`, `Less`, `Swap`, `Push`, `Pop`) num tipo teu e usas `heap.Push`/`heap.Pop`. Como não há "decrease key", inserimos uma nova entrada sempre que encontramos um caminho melhor e ignoramos as obsoletas quando saem (`cur.minutes > dist[cur.place]`). O mapa `prev` guarda de onde viemos, e o caminho reconstrói-se do destino para trás.' },
          {
            type: 'code',
            lang: 'go',
            title: 'routing/dijkstra.go',
            code: `package routing

import (
    "container/heap"
    "errors"
    "fmt"
    "slices"
)

var (
    ErrUnknownPlace = errors.New("unknown place")
    ErrNoRoute      = errors.New("no route")
)

// Route é um caminho e o tempo total.
type Route struct {
    Path    []string
    Minutes int
}

// item é uma entrada da fila de prioridade: um local e a distância com que lá chegámos.
type item struct {
    place   string
    minutes int
}

// queue implementa heap.Interface como min-heap por minutos.
type queue []item

func (q queue) Len() int           { return len(q) }
func (q queue) Less(i, j int) bool { return q[i].minutes < q[j].minutes }
func (q queue) Swap(i, j int)      { q[i], q[j] = q[j], q[i] }
func (q *queue) Push(x any)        { *q = append(*q, x.(item)) }
func (q *queue) Pop() any {
    old := *q
    last := old[len(old)-1]
    *q = old[:len(old)-1]
    return last
}

// ShortestPath devolve o caminho mais rápido de from até to (Dijkstra).
func (g *Graph) ShortestPath(from, to string) (Route, error) {
    for _, p := range []string{from, to} {
        if !g.Has(p) {
            return Route{}, fmt.Errorf("%q: %w", p, ErrUnknownPlace)
        }
    }

    dist := map[string]int{from: 0}
    prev := map[string]string{} // prev[x] = local de onde viemos para chegar a x
    q := &queue{{place: from, minutes: 0}}

    for q.Len() > 0 {
        cur := heap.Pop(q).(item)
        if cur.minutes > dist[cur.place] {
            continue // entrada obsoleta: já encontrámos um caminho melhor para este local
        }
        if cur.place == to {
            break // o primeiro a sair da fila já tem a distância final
        }

        for _, e := range g.Neighbors(cur.place) {
            next := cur.minutes + e.Minutes
            if best, seen := dist[e.To]; !seen || next < best {
                dist[e.To] = next
                prev[e.To] = cur.place
                heap.Push(q, item{place: e.To, minutes: next})
            }
        }
    }

    total, ok := dist[to]
    if !ok {
        return Route{}, fmt.Errorf("%s -> %s: %w", from, to, ErrNoRoute)
    }

    // Reconstruir: andar para trás com prev desde o destino e inverter.
    path := []string{to}
    for p := to; p != from; {
        p = prev[p]
        path = append(path, p)
    }
    slices.Reverse(path)

    return Route{Path: path, Minutes: total}, nil
}`,
          },
          { type: 'p', text: 'Os casos de teste estão escolhidos para apanhar erros típicos: o caminho com menos saltos não é o mais rápido, e a rua de sentido único obriga a dar a volta.' },
          {
            type: 'code',
            lang: 'go',
            title: 'routing/dijkstra_test.go',
            code: `package routing

import (
    "errors"
    "os"
    "slices"
    "testing"
)

func loadSample(t testing.TB) *Graph {
    t.Helper()
    f, err := os.Open("../data/lisboa.json")
    if err != nil {
        t.Fatal(err)
    }
    defer f.Close()

    g, err := Load(f)
    if err != nil {
        t.Fatal(err)
    }
    return g
}

func TestShortestPath(t *testing.T) {
    g := loadSample(t)

    tests := []struct {
        name        string
        from, to    string
        wantPath    []string
        wantMinutes int
        wantErr     error
    }{
        {
            name: "mesmo local", from: "Restaurante", to: "Restaurante",
            wantPath: []string{"Restaurante"}, wantMinutes: 0,
        },
        {
            name: "vizinho directo", from: "Restaurante", to: "Rossio",
            wantPath: []string{"Restaurante", "Rossio"}, wantMinutes: 4,
        },
        {
            // Pelo Chiado seriam 7+5 = 12; pela Baixa são 4+3+6 = 13. Ganha o Chiado.
            name: "escolhe o mais rápido", from: "Restaurante", to: "Cais do Sodré",
            wantPath: []string{"Restaurante", "Chiado", "Cais do Sodré"}, wantMinutes: 12,
        },
        {
            // Graça -> Alfama tem 4 min mas Rossio -> Graça custa 9: pela Baixa e Sé é melhor.
            name: "vários saltos", from: "Restaurante", to: "Santa Apolónia",
            wantPath: []string{"Restaurante", "Rossio", "Baixa", "Sé", "Alfama", "Santa Apolónia"}, wantMinutes: 19,
        },
        {
            // Alfama -> Graça não existe (sentido único): tem de dar a volta pelo Rossio.
            name: "respeita sentido único", from: "Alfama", to: "Graça",
            wantPath: []string{"Alfama", "Sé", "Baixa", "Rossio", "Graça"}, wantMinutes: 19,
        },
        {name: "local desconhecido", from: "Restaurante", to: "Porto", wantErr: ErrUnknownPlace},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            route, err := g.ShortestPath(tt.from, tt.to)
            if !errors.Is(err, tt.wantErr) {
                t.Fatalf("err = %v, queria %v", err, tt.wantErr)
            }
            if !slices.Equal(route.Path, tt.wantPath) || route.Minutes != tt.wantMinutes {
                t.Fatalf("route = %v (%d min), queria %v (%d min)", route.Path, route.Minutes, tt.wantPath, tt.wantMinutes)
            }
        })
    }
}

func TestNoRoute(t *testing.T) {
    g := NewGraph()
    g.AddRoad("A", "B", 1, true) // só A -> B
    g.AddRoad("C", "D", 1, false)

    for _, pair := range [][2]string{{"B", "A"}, {"A", "C"}} {
        if _, err := g.ShortestPath(pair[0], pair[1]); !errors.Is(err, ErrNoRoute) {
            t.Fatalf("%v: err = %v, queria ErrNoRoute", pair, err)
        }
    }
}`,
          },
          { type: 'note', text: 'Armadilha: chamar `q.Pop()` em vez de `heap.Pop(q)`. O teu `Pop` só tira o último elemento da slice; é `heap.Pop` que troca a raiz com o último e repõe a propriedade do heap. O código compila e corre, mas devolve rotas erradas.' },
        ],
        checkpoint: 'go test ./routing -run TestShortestPath -v',
      },
      {
        title: 'Uma cache LRU genérica',
        blocks: [
          { type: 'p', text: 'Um map dá acesso O(1) pela chave; uma lista duplamente ligada (`container/list`) mantém a ordem de uso e permite mover ou remover um nó em O(1). Cada elemento da lista guarda a chave, para que ao descartar o mais antigo saibamos o que apagar do map. Com genéricos, a mesma LRU serve para qualquer par chave/valor.' },
          {
            type: 'code',
            lang: 'go',
            title: 'routing/lru.go',
            code: `package routing

import "container/list"

// LRU é uma cache de capacidade fixa que, quando está cheia, descarta
// o elemento usado há mais tempo. Get e Put são O(1): o map encontra o nó
// e a lista duplamente ligada mantém a ordem de uso (frente = mais recente).
// Não é segura para uso concorrente; quem a usa trata do lock.
type LRU[K comparable, V any] struct {
    capacity int
    order    *list.List
    items    map[K]*list.Element
}

type entry[K comparable, V any] struct {
    key   K
    value V
}

func NewLRU[K comparable, V any](capacity int) *LRU[K, V] {
    return &LRU[K, V]{
        capacity: max(capacity, 1),
        order:    list.New(),
        items:    make(map[K]*list.Element),
    }
}

func (c *LRU[K, V]) Get(key K) (V, bool) {
    el, ok := c.items[key]
    if !ok {
        var zero V
        return zero, false
    }
    c.order.MoveToFront(el)
    return el.Value.(*entry[K, V]).value, true
}

func (c *LRU[K, V]) Put(key K, value V) {
    if el, ok := c.items[key]; ok {
        el.Value.(*entry[K, V]).value = value
        c.order.MoveToFront(el)
        return
    }

    c.items[key] = c.order.PushFront(&entry[K, V]{key, value})
    if c.order.Len() > c.capacity {
        oldest := c.order.Back()
        c.order.Remove(oldest)
        delete(c.items, oldest.Value.(*entry[K, V]).key)
    }
}

func (c *LRU[K, V]) Len() int {
    return c.order.Len()
}`,
          },
          {
            type: 'code',
            lang: 'go',
            title: 'routing/lru_test.go',
            code: `package routing

import "testing"

func TestLRUEvictsLeastRecentlyUsed(t *testing.T) {
    c := NewLRU[string, int](2)
    c.Put("a", 1)
    c.Put("b", 2)
    c.Get("a")    // agora "b" é o menos usado
    c.Put("c", 3) // cheia: sai "b"

    if _, ok := c.Get("b"); ok {
        t.Fatal(\`"b" devia ter sido descartado\`)
    }
    for key, want := range map[string]int{"a": 1, "c": 3} {
        if got, ok := c.Get(key); !ok || got != want {
            t.Fatalf("Get(%q) = %d, %v; queria %d", key, got, ok, want)
        }
    }
    if c.Len() != 2 {
        t.Fatalf("Len = %d", c.Len())
    }
}

func TestLRUPutUpdatesExisting(t *testing.T) {
    c := NewLRU[string, int](2)
    c.Put("a", 1)
    c.Put("b", 2)
    c.Put("a", 10) // actualiza e passa para a frente
    c.Put("c", 3)  // sai "b", não "a"

    if got, ok := c.Get("a"); !ok || got != 10 {
        t.Fatalf("Get(a) = %d, %v", got, ok)
    }
    if _, ok := c.Get("b"); ok {
        t.Fatal(\`"b" devia ter sido descartado\`)
    }
}`,
          },
        ],
        checkpoint: 'go test ./routing -run LRU -v',
      },
      {
        title: 'O Planner: cache, concorrência e main',
        blocks: [
          { type: 'p', text: 'O `Planner` vai ser usado por vários pedidos HTTP em simultâneo, mas a `LRU` não é segura para isso (até um `Get` altera a lista). O mutex protege só a cache e os contadores; o Dijkstra corre fora do lock, porque o grafo nunca é alterado depois de carregado. Dois pedidos iguais em simultâneo podem calcular a mesma rota duas vezes, e isso é aceitável.' },
          {
            type: 'code',
            lang: 'go',
            title: 'routing/planner.go',
            code: `package routing

import (
    "slices"
    "sync"
)

type pair struct{ from, to string }

// Planner responde a pedidos de rota com uma cache LRU à frente do Dijkstra.
// O grafo só é lido, por isso o cálculo corre fora do lock; o lock protege a cache.
type Planner struct {
    graph *Graph

    mu     sync.Mutex
    cache  *LRU[pair, Route]
    hits   int
    misses int
}

func NewPlanner(g *Graph, cacheSize int) *Planner {
    return &Planner{graph: g, cache: NewLRU[pair, Route](cacheSize)}
}

func (p *Planner) Route(from, to string) (Route, error) {
    key := pair{from, to}

    p.mu.Lock()
    if r, ok := p.cache.Get(key); ok {
        p.hits++
        p.mu.Unlock()
        return clone(r), nil
    }
    p.misses++
    p.mu.Unlock()

    r, err := p.graph.ShortestPath(from, to)
    if err != nil {
        return Route{}, err // erros não vão para a cache
    }

    p.mu.Lock()
    p.cache.Put(key, r)
    p.mu.Unlock()

    return clone(r), nil
}

// Stats devolve quantos pedidos vieram da cache e quantos foram calculados.
func (p *Planner) Stats() (hits, misses int) {
    p.mu.Lock()
    defer p.mu.Unlock()
    return p.hits, p.misses
}

// clone evita que quem recebe a rota altere o slice guardado na cache.
func clone(r Route) Route {
    r.Path = slices.Clone(r.Path)
    return r
}`,
          },
          {
            type: 'code',
            lang: 'go',
            title: 'routing/planner_test.go',
            code: `package routing

import (
    "sync"
    "testing"
)

func TestPlannerCachesRoutes(t *testing.T) {
    p := NewPlanner(loadSample(t), 10)

    first, err := p.Route("Restaurante", "Alfama")
    if err != nil {
        t.Fatal(err)
    }
    first.Path[0] = "estragado" // não pode afectar a cópia em cache

    second, err := p.Route("Restaurante", "Alfama")
    if err != nil {
        t.Fatal(err)
    }
    if second.Path[0] != "Restaurante" || second.Minutes != 14 {
        t.Fatalf("second = %+v", second)
    }

    if hits, misses := p.Stats(); hits != 1 || misses != 1 {
        t.Fatalf("hits = %d, misses = %d; queria 1 e 1", hits, misses)
    }
}

func TestPlannerConcurrentUse(t *testing.T) {
    p := NewPlanner(loadSample(t), 2) // cache pequena: obriga a descartar
    places := []string{"Alfama", "Chiado", "Graça", "Santa Apolónia"}

    var wg sync.WaitGroup
    for i := range 40 {
        wg.Add(1)
        go func() {
            defer wg.Done()
            if _, err := p.Route("Restaurante", places[i%len(places)]); err != nil {
                t.Error(err)
            }
        }()
    }
    wg.Wait()

    if hits, misses := p.Stats(); hits+misses != 40 {
        t.Fatalf("hits + misses = %d, queria 40", hits+misses)
    }
}`,
          },
          { type: 'note', text: 'Armadilha: devolver a `Route` em cache tal como está. `Path` é um slice, por isso quem a recebe partilha o array com a cache e um `route.Path[0] = ...` estragaria todas as respostas futuras. `clone` copia o slice à saída; o teste prova-o.' },
          {
            type: 'code',
            lang: 'go',
            title: 'main.go',
            code: `package main

import (
    "flag"
    "fmt"
    "os"
    "strings"

    "example.com/rotas/routing"
)

func main() {
    mapPath := flag.String("map", "data/lisboa.json", "ficheiro JSON com as estradas")
    from := flag.String("from", "Restaurante", "local de partida")
    flag.Parse()

    if flag.NArg() == 0 {
        fmt.Fprintln(os.Stderr, \`uso: rotas [-map ficheiro] [-from origem] destino [destino...]\`)
        os.Exit(2)
    }

    f, err := os.Open(*mapPath)
    if err != nil {
        fmt.Fprintln(os.Stderr, "erro:", err)
        os.Exit(1)
    }
    g, err := routing.Load(f)
    f.Close()
    if err != nil {
        fmt.Fprintln(os.Stderr, "erro:", err)
        os.Exit(1)
    }

    planner := routing.NewPlanner(g, 128)
    for _, to := range flag.Args() {
        route, err := planner.Route(*from, to)
        if err != nil {
            fmt.Printf("%-16s erro: %v\\n", to, err)
            continue
        }
        fmt.Printf("%-16s %3d min  %s\\n", to, route.Minutes, strings.Join(route.Path, " -> "))
    }

    hits, misses := planner.Stats()
    fmt.Printf("\\ncache: %d hits, %d misses\\n", hits, misses)
}`,
          },
        ],
        checkpoint: 'go run . Alfama "Cais do Sodré" Alfama',
      },
      {
        title: 'Benchmarks: com e sem cache',
        blocks: [
          { type: 'p', text: 'Para medir a sério, o grafo de Lisboa é pequeno demais: os benchmarks geram uma grelha de 60×60 com tempos pseudo-aleatórios de semente fixa (o grafo é sempre o mesmo). Os pedidos repetem 20 destinos, o padrão de um restaurante que entrega quase sempre nos mesmos bairros. `b.ReportMetric` acrescenta a taxa de acertos da cache à saída.' },
          {
            type: 'code',
            lang: 'go',
            title: 'routing/bench_test.go',
            code: `package routing

import (
    "fmt"
    "math/rand/v2"
    "testing"
)

// gridGraph cria uma cidade em grelha n×n com tempos pseudo-aleatórios (1–9 min).
// A semente é fixa: todas as execuções medem exactamente o mesmo grafo.
func gridGraph(n int) *Graph {
    rng := rand.New(rand.NewPCG(1, 2))
    g := NewGraph()
    name := func(r, c int) string { return fmt.Sprintf("%d,%d", r, c) }
    for r := range n {
        for c := range n {
            if c+1 < n {
                g.AddRoad(name(r, c), name(r, c+1), 1+rng.IntN(9), false)
            }
            if r+1 < n {
                g.AddRoad(name(r, c), name(r+1, c), 1+rng.IntN(9), false)
            }
        }
    }
    return g
}

// Os mesmos 20 destinos repetidos: é o padrão de um restaurante que entrega
// quase sempre nos mesmos bairros.
func destinations(n int) []string {
    rng := rand.New(rand.NewPCG(3, 4))
    out := make([]string, 20)
    for i := range out {
        out[i] = fmt.Sprintf("%d,%d", rng.IntN(n), rng.IntN(n))
    }
    return out
}

const gridSize = 60 // 3600 locais, ~7000 estradas

func BenchmarkShortestPath(b *testing.B) {
    g := gridGraph(gridSize)
    dests := destinations(gridSize)
    i := 0
    for b.Loop() { // Go 1.24; em versões anteriores: for range b.N (e b.ResetTimer() depois do setup)
        if _, err := g.ShortestPath("0,0", dests[i%len(dests)]); err != nil {
            b.Fatal(err)
        }
        i++
    }
}

func BenchmarkPlannerCached(b *testing.B) {
    for _, size := range []int{8, 32} { // cache mais pequena e maior que os 20 destinos
        b.Run(fmt.Sprintf("cache=%d", size), func(b *testing.B) {
            p := NewPlanner(gridGraph(gridSize), size)
            dests := destinations(gridSize)
            i := 0
            for b.Loop() {
                if _, err := p.Route("0,0", dests[i%len(dests)]); err != nil {
                    b.Fatal(err)
                }
                i++
            }
            hits, misses := p.Stats()
            b.ReportMetric(float64(hits)/float64(hits+misses)*100, "%hits")
        })
    }
}

// Confirma que a grelha está ligada e que cache e Dijkstra dão a mesma resposta.
func TestPlannerMatchesDijkstraOnGrid(t *testing.T) {
    g := gridGraph(20)
    p := NewPlanner(g, 4)
    for _, to := range destinations(20) {
        want, err := g.ShortestPath("0,0", to)
        if err != nil {
            t.Fatal(err)
        }
        for range 2 { // a segunda vez vem (ou pode vir) da cache
            got, err := p.Route("0,0", to)
            if err != nil || got.Minutes != want.Minutes {
                t.Fatalf("%s: got %d min, queria %d (%v)", to, got.Minutes, want.Minutes, err)
            }
        }
    }
}`,
          },
          {
            type: 'code',
            lang: 'bash',
            title: 'Terminal',
            code: `go test -run '^$' -bench . -benchmem ./routing
# para comparar duas versões com significância estatística:
go test -run '^$' -bench . -count 10 ./routing > antes.txt
go install golang.org/x/perf/cmd/benchstat@latest && benchstat antes.txt`,
          },
          { type: 'p', text: 'Os números exactos dependem da máquina, mas o padrão é claro: o Dijkstra na grelha custa da ordem do milissegundo e milhares de alocações por rota; com `cache=32` cada pedido é um acerto de centenas de nanossegundos e uma única alocação (a cópia do caminho). Com `cache=8` a taxa de acertos é **0%**, e não é um erro: com 20 destinos pedidos em ciclo e só 8 lugares, cada destino é descartado mesmo antes de voltar a ser pedido. É o pior caso conhecido da LRU, e a razão para dimensionar a cache pelo conjunto de dados que se repete.' },
          { type: 'note', text: '`-run \'^$\'` não corre nenhum teste, só benchmarks. Sem isso, os testes correm primeiro e atrasam tudo; com `-race` os números deixam de significar alguma coisa, por isso nunca medes desempenho com o race detector ligado.' },
        ],
        checkpoint: 'go test -run \'^$\' -bench . -benchmem ./routing',
      },
    ],
    extensions: [
      'Expor o planner numa API (`GET /route?from=...&to=...`) com o `ServeMux` do laboratório de notas',
      'Trocar Dijkstra por A* com uma heurística (distância em linha recta, se acrescentares coordenadas ao JSON)',
      'Invalidar a cache quando uma estrada fecha (obras): recarregar o grafo e criar um `Planner` novo de forma atómica com `atomic.Pointer`',
      'Calcular a rota para várias entregas seguidas (o restaurante → cliente A → cliente B) e comparar a ordem das paragens',
    ],
  },
  {
    slug: 'laravel-avaliacoes',
    track: 'go',
    level: 'Avançado',
    title: 'Avaliações de pratos na API de encomendas',
    summary: 'Estende a API de encomendas Laravel Go do projecto com avaliações: só o dono, só encomendas entregues, uma avaliação por linha, rating de 1 a 5, a média visível no menu e testes de funcionalidade para cada regra.',
    objectives: [
      'Acrescentar uma tabela e colunas com migrações novas, sem editar as que já correram',
      'Definir o modelo `Review` e as suas relações com `model:"belongs_to"` e `model:"has_many"`',
      'Separar autorização (policy, 403), regra de domínio (422) e validação por campo (422)',
      'Escrever a avaliação e actualizar a média numa única transacção',
      'Cobrir cada regra com um teste de funcionalidade',
    ],
    prerequisites: ['api-migracoes', 'api-modelos', 'api-encomendas', 'api-estados', 'api-testes', 'fw-transaccoes'],
    setup: [
      { type: 'p', text: 'Parte do projecto que construíste nas lições do projecto de encomendas (`api-desenho` a `api-testes`): as tabelas `menu_items`, `orders` e `order_items`, o guard de API, as policies e o helper `tests.New`. Confirma primeiro que os testes existentes passam, e trabalha num ramo novo.' },
      {
        type: 'code',
        lang: 'bash',
        title: 'Terminal',
        code: `cd restaurante              # a aplicação das lições api-*
git switch -c reviews
go test ./...`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Ficheiros novos e alterados',
        code: `database/migrations/
    2026_12_10_100000_create_reviews_table.go          # novo
    2026_12_10_100100_add_rating_to_menu_items_table.go # novo
    migrations.go                                     # registar as duas
models/review.go                                      # novo
models/menu_item.go                                   # contadores, relação, average_rating
policies/review.go                                    # novo
handlers/reviews/reviews.go                           # novo
routes/api.go                                         # nova rota
database/factories/reviews.go                         # OrderItem e estado Delivered
tests/feature/reviews_test.go                         # novo`,
      },
      {
        type: 'code',
        lang: 'json',
        title: 'O contrato: POST /api/orders/{order}/reviews',
        code: `{
    "order_item_id": 12,
    "rating": 5,
    "comment": "O bacalhau estava perfeito."
}`,
      },
      { type: 'note', text: 'Este laboratório usa apenas APIs do framework que aparecem nas lições de Laravel Go. Os imports dos ficheiros de handlers, policies, modelos e testes são os mesmos dos ficheiros vizinhos do mesmo pacote (copia-os de `handlers/orders`, `policies/order.go`, etc., ou deixa o `goimports` do teu editor tratar disso).' },
    ],
    steps: [
      {
        title: 'Migrações: reviews e contadores no menu',
        blocks: [
          { type: 'p', text: 'Duas migrações novas, uma alteração de tabela cada (lembra-te da nota sobre MySQL em Migrações). `reviews` guarda a linha avaliada (`order_item_id`), o autor e o prato (`menu_item_id`, copiado da linha para a média não precisar de JOIN). O `CHECK` garante o intervalo 1–5 mesmo que algum código se esqueça da validação.' },
          {
            type: 'code',
            lang: 'bash',
            title: 'Terminal',
            code: `laravel make:migration create_reviews_table
laravel make:migration add_rating_to_menu_items_table`,
          },
          {
            type: 'code',
            lang: 'go',
            title: 'database/migrations/2026_12_10_100000_create_reviews_table.go',
            code: `package migrations

import (
    "context"

    "go.laravel.com/schema"
)

func createReviewsTable(ctx context.Context) error {
    return schema.Create(ctx, "reviews", func(table *schema.Blueprint) {
        table.ID()
        table.ForeignID("order_item_id").Constrained().CascadeOnDelete()
        table.ForeignID("user_id").Constrained().RestrictOnDelete()
        table.ForeignID("menu_item_id").Constrained().RestrictOnDelete()
        table.Integer("rating")
        table.Text("comment").Nullable()
        table.Timestamps()

        table.Index("menu_item_id")
        table.Check("reviews_rating_check", "rating between 1 and 5")
    })
}`,
          },
          { type: 'p', text: 'Para a média no menu guardamos dois contadores em `menu_items`. Assim a listagem do menu (pública e a página mais vista) não faz nenhuma query extra.' },
          {
            type: 'code',
            lang: 'go',
            title: 'database/migrations/2026_12_10_100100_add_rating_to_menu_items_table.go',
            code: `package migrations

import (
    "context"

    "go.laravel.com/schema"
)

// Contadores desnormalizados: a média é rating_sum / rating_count,
// sem percorrer as avaliações sempre que alguém abre o menu.
func addRatingToMenuItemsTable(ctx context.Context) error {
    return schema.Alter(ctx, "menu_items", func(table *schema.Blueprint) {
        table.Integer("rating_count").Default(0)
        table.Integer("rating_sum").Default(0)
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
    {Name: "2026_12_10_100000_create_reviews_table", Run: createReviewsTable},
    {Name: "2026_12_10_100100_add_rating_to_menu_items_table", Run: addRatingToMenuItemsTable},
}`,
          },
          { type: 'note', text: 'Uma avaliação por linha devia ser também garantida pela base de dados com um índice único em `order_item_id`. As lições só mostram `.Unique()` em colunas `String` e `Index(...)` sem unicidade, por isso não o usamos aqui: a regra fica na validação (passo 3). Consulta a página Schema Builder da documentação para um índice único numa chave estrangeira; com ele, trata a corrida rara de dois pedidos simultâneos com `db.IsUniqueViolation(err)` (vimos em Transacções).' },
        ],
        checkpoint: 'laravel migrate && laravel migrate:status',
      },
      {
        title: 'Modelo Review e relações',
        blocks: [
          { type: 'p', text: '`Review` segue as convenções que vimos em Modelos e relações: o tipo mapeia para `reviews`, `User` lê `user_id` e `MenuItem` lê `menu_item_id`. Em `MenuItem` acrescentas os dois contadores e a relação inversa `Reviews` (procura `menu_item_id` em `reviews`).' },
          {
            type: 'code',
            lang: 'go',
            title: 'models/review.go',
            code: `type Review struct {
    ID          int64     \`json:"id"\`
    OrderItemID int64     \`json:"order_item_id"\`
    UserID      int64     \`json:"user_id"\`
    MenuItemID  int64     \`json:"menu_item_id"\`
    Rating      int       \`json:"rating"\`
    Comment     *string   \`json:"comment"\`
    CreatedAt   time.Time \`json:"created_at"\`
    UpdatedAt   time.Time \`json:"updated_at"\`

    User     *User     \`json:"user,omitzero" model:"belongs_to"\`
    MenuItem *MenuItem \`json:"menu_item,omitzero" model:"belongs_to"\`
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
    RatingCount int       \`json:"rating_count"\`
    RatingSum   int       \`json:"-" db:"rating_sum"\`
    CreatedAt   time.Time \`json:"created_at"\`
    UpdatedAt   time.Time \`json:"updated_at"\`

    Reviews []Review \`json:"reviews,omitzero" model:"has_many"\`
}`,
          },
          { type: 'p', text: '`RatingSum` não vai para o JSON (`json:"-"`), por isso leva o nome da coluna em `db:"rating_sum"`, como o `APIToken` do modelo `User`. Os contadores não precisam de `db:",default"`: quando o staff cria um prato, o `model.Create` escreve `0`, que é o mesmo que o default.' },
        ],
        checkpoint: 'go build ./...',
      },
      {
        title: 'Validação, policy e handler',
        blocks: [
          { type: 'p', text: 'Há três perguntas diferentes, como em Estados e regras de autorização: **quem** pode avaliar (a policy: só o dono, 403), **se a encomenda está num estado que o permite** (só `delivered`, 422 com `message`), e **se os dados são válidos** (validação, 422 com erros por campo).' },
          {
            type: 'code',
            lang: 'go',
            title: 'policies/review.go',
            code: `package policies

// Só o dono da encomenda a pode avaliar; o staff também não.
func ReviewOrder(order *models.Order) auth.Ability[models.User] {
    return func(_ context.Context, user *models.User) error {
        if user.ID == order.UserID {
            return nil
        }

        return auth.Deny("You can only review your own orders.")
    }
}`,
          },
          { type: 'p', text: 'As regras precisam da encomenda da rota, por isso usam a forma `Rules(r *web.Request) (validation.Rules, error)` que vimos em `UpdateMenuItem`. `model.Exists[models.OrderItem]().Where("order_id", order.ID)` garante que a linha pertence a esta encomenda, e `model.Unique[models.Review]()` que ainda não tem avaliação.' },
          {
            type: 'code',
            lang: 'go',
            title: 'handlers/reviews/reviews.go',
            code: `package reviews

type StoreReview struct {
    OrderItemID int64   \`json:"order_item_id"\`
    Rating      int     \`json:"rating"\`
    Comment     *string \`json:"comment"\`
}

// As regras dependem da encomenda da rota, por isso usam a forma Rules(r).
func (f *StoreReview) Rules(r *web.Request) (validation.Rules, error) {
    order, err := model.FromRoute[models.Order](r, "order")
    if err != nil {
        return nil, err
    }

    return validation.For(f,
        rule.Field(&f.OrderItemID, rule.Required,
            model.Exists[models.OrderItem]().Where("order_id", order.ID), // a linha é desta encomenda
            model.Unique[models.Review](),                                 // e ainda não foi avaliada
        ),
        rule.Field(&f.Rating, rule.Required, rule.Between(1, 5)),
        rule.Field(&f.Comment, rule.Max(1000)),
    ), nil
}

func Store(r *web.Request) *web.Response {
    order, err := model.FromRoute[models.Order](r, "order")
    if err != nil {
        return web.Fail(err) // 404
    }

    if err := auth.Authorize(r, policies.ReviewOrder(&order)); err != nil {
        return web.Fail(err) // 403
    }

    if order.Status != models.StatusDelivered {
        return web.Abortf(http.StatusUnprocessableEntity, "Only delivered orders can be reviewed.")
    }

    form, err := r.Validate[StoreReview]()
    if err != nil {
        return web.Fail(err) // 422 em order_item_id, rating ou comment
    }

    review, err := db.TransactionValue(r, func(ctx context.Context) (models.Review, error) {
        return createReview(ctx, &order, form.OrderItemID, form.Rating, form.Comment)
    })
    if err != nil {
        return web.Fail(err)
    }

    return web.Created(review) // 201
}

func createReview(ctx context.Context, order *models.Order, orderItemID int64, rating int, comment *string) (models.Review, error) {
    item, err := model.Query[models.OrderItem]().
        With("menu_item").
        WhereEq("order_id", order.ID).
        Find(ctx, orderItemID)
    if err != nil {
        return models.Review{}, err
    }

    review := models.Review{
        OrderItemID: item.ID,
        UserID:      order.UserID,
        MenuItemID:  item.MenuItemID,
        Rating:      rating,
        Comment:     comment,
    }
    if err := model.Create(ctx, &review); err != nil {
        return models.Review{}, err // rollback
    }

    // Os dois contadores sobem na mesma transacção que a avaliação.
    if err := model.Increment(ctx, item.MenuItem, "rating_count", 1); err != nil {
        return models.Review{}, err
    }
    if err := model.Increment(ctx, item.MenuItem, "rating_sum", rating); err != nil {
        return models.Review{}, err
    }

    return review, nil
}`,
          },
          { type: 'p', text: 'Dentro da transacção relemos a linha com `With("menu_item")` (só com `ctx`, nunca `r`), criamos a avaliação e incrementamos os dois contadores. Se algum passo falhar, `db.TransactionValue` desfaz tudo: nunca fica uma avaliação sem contar nem um contador sem avaliação.' },
          { type: 'note', text: 'As lições só mostram `model.Increment` com um literal (`1`). Se o compilador recusar o `rating` (um `int`) por causa do tipo do parâmetro, converte-o para o tipo que a assinatura pedir.' },
        ],
        checkpoint: 'go vet ./...',
      },
      {
        title: 'A rota',
        blocks: [
          { type: 'p', text: 'A rota fica no grupo autenticado (`auth.Via(apitokens.User)`), com a mesma restrição numérica em `{order}` que as outras rotas de encomendas. Não leva `roles.Staff{}`: quem avalia é o cliente.' },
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
    "app/handlers/reviews"
    "app/roles"
)

func API(route *routing.Router, cfg *config.Config) {
    route.Get("/menu", menu.Index)

    route.Middleware(auth.Via(apitokens.User), middleware.ThrottlePerMinute(60)).Group(func(route *routing.Router) {
        route.Post("/orders", orders.Store)
        route.Get("/orders", orders.Index)
        route.Get("/orders/{order}", orders.Show).Where("order", routing.Number)
        route.Patch("/orders/{order}/status", orders.UpdateStatus).Where("order", routing.Number)
        route.Post("/orders/{order}/reviews", reviews.Store).Where("order", routing.Number)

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
            lang: 'bash',
            title: 'Experimentar (com um token emitido por apitokens.Issue)',
            code: `laravel route:list             # a nova rota aparece no grupo /api
laravel dev                    # APP_URL = o endereço que o servidor mostrar

curl -i -X POST "$APP_URL/api/orders/7/reviews" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"order_item_id": 12, "rating": 5, "comment": "O bacalhau estava perfeito."}'`,
          },
        ],
        checkpoint: 'go build ./... && laravel route:list',
      },
      {
        title: 'A média no menu',
        blocks: [
          { type: 'p', text: 'O `GET /api/menu` devolve um paginator de `MenuItem` e não queremos mexer nesse handler. A solução é Go puro: `MenuItem` implementa `json.Marshaler` e acrescenta `average_rating` calculado a partir dos contadores (uma casa decimal, `null` sem avaliações). O truque do `type plain MenuItem` cria um tipo com os mesmos campos e tags mas sem o método, para o `json.Marshal` interno não se chamar a si próprio em recursão infinita.' },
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
    RatingCount int       \`json:"rating_count"\`
    RatingSum   int       \`json:"-" db:"rating_sum"\`
    CreatedAt   time.Time \`json:"created_at"\`
    UpdatedAt   time.Time \`json:"updated_at"\`

    Reviews []Review \`json:"reviews,omitzero" model:"has_many"\`
}

// MarshalJSON acrescenta average_rating (uma casa decimal, null sem avaliações)
// a todas as respostas que incluem um MenuItem: o menu, as encomendas com itens...
func (m MenuItem) MarshalJSON() ([]byte, error) {
    type plain MenuItem // mesmos campos e tags, sem o método: evita recursão infinita

    var average *float64
    if m.RatingCount > 0 {
        v := math.Round(float64(m.RatingSum)/float64(m.RatingCount)*10) / 10
        average = &v
    }

    return json.Marshal(struct {
        plain
        AverageRating *float64 \`json:"average_rating"\`
    }{plain(m), average})
}`,
          },
          { type: 'p', text: 'Acrescenta `encoding/json` e `math` aos imports de `models/menu_item.go`. A resposta do menu passa a ser assim:' },
          {
            type: 'code',
            lang: 'json',
            title: 'GET /api/menu',
            code: `{
    "current_page": 1,
    "data": [
        {
            "id": 1,
            "name": "Bacalhau à Brás",
            "description": null,
            "category": "mains",
            "price_cents": 1250,
            "available": true,
            "rating_count": 2,
            "created_at": "2026-12-01T10:00:00Z",
            "updated_at": "2026-12-10T21:15:00Z",
            "average_rating": 4.5
        }
    ],
    "per_page": 20,
    "total": 1
}`,
          },
          { type: 'note', text: 'Porque não um `AVG(rating)` com JOIN? As lições de Laravel Go não mostram funções de agregação no query builder, e os contadores têm outra vantagem: o custo da média é zero na leitura, que é muito mais frequente do que a escrita de avaliações. O preço é manter os contadores certos, e é por isso que sobem na mesma transacção que a avaliação.' },
        ],
        checkpoint: 'curl -s "$APP_URL/api/menu"',
      },
      {
        title: 'Testes de funcionalidade',
        blocks: [
          { type: 'p', text: 'Precisas de uma factory para `OrderItem` e de um estado `Delivered`, como o `Preparing` que já tens. A factory de `OrderItem` cria o prato com `For("menu_item", MenuItem)`, mas não a encomenda: o teste diz sempre a que encomenda pertence a linha.' },
          {
            type: 'code',
            lang: 'go',
            title: 'database/factories/reviews.go',
            code: `// OrderItem não tem For("order", ...): o teste diz sempre a que encomenda pertence a linha.
var OrderItem = factory.New(func(fake *factory.Faker) models.OrderItem {
    return models.OrderItem{Quantity: 1, UnitPriceCents: int64(fake.Number(300, 2500))}
}).For("menu_item", MenuItem)

func Delivered(_ *factory.Faker, order *models.Order) {
    order.Status = models.StatusDelivered
}`,
          },
          { type: 'p', text: '`client.Create(factories.Order...)` cria também o dono (pelo `For("user", User)` da factory de `Order`), por isso `order.User` já é o cliente que pode avaliar. Um teste por regra: sucesso e efeitos na base de dados, estranho (403), estado errado (422), rating fora do intervalo, segunda avaliação da mesma linha e linha de outra encomenda.' },
          {
            type: 'code',
            lang: 'go',
            title: 'tests/feature/reviews_test.go',
            code: `func reviewURL(order models.Order) string {
    return fmt.Sprintf("/api/orders/%d/reviews", order.ID)
}

func TestOwnerReviewsADeliveredItem(t *testing.T) {
    client := tests.New(t)
    order := client.Create(factories.Order.State(factories.Delivered))
    item := client.Create(factories.OrderItem, func(i *models.OrderItem) { i.OrderID = order.ID })

    client.ActingAs(order.User).
        PostJSON(reviewURL(order), map[string]any{
            "order_item_id": item.ID, "rating": 5, "comment": "Excelente.",
        }).
        AssertCreated().
        AssertJSONPathWhere("rating", func(rating int64) bool { return rating == 5 })

    client.AssertDatabaseHas("reviews", db.Values{"order_item_id": item.ID, "user_id": order.UserID, "rating": 5})
    client.AssertDatabaseHas("menu_items", db.Values{"id": item.MenuItemID, "rating_count": 1, "rating_sum": 5})
}

func TestStrangersCannotReview(t *testing.T) {
    client := tests.New(t)
    order := client.Create(factories.Order.State(factories.Delivered))
    item := client.Create(factories.OrderItem, func(i *models.OrderItem) { i.OrderID = order.ID })
    stranger := client.Create(factories.User)

    client.ActingAs(&stranger).
        PostJSON(reviewURL(order), map[string]any{"order_item_id": item.ID, "rating": 1}).
        AssertForbidden()
}

func TestOnlyDeliveredOrdersCanBeReviewed(t *testing.T) {
    client := tests.New(t)
    order := client.Create(factories.Order.State(factories.Preparing))
    item := client.Create(factories.OrderItem, func(i *models.OrderItem) { i.OrderID = order.ID })

    client.ActingAs(order.User).
        PostJSON(reviewURL(order), map[string]any{"order_item_id": item.ID, "rating": 4}).
        AssertUnprocessable()
}

func TestRatingMustBeBetween1And5(t *testing.T) {
    for _, rating := range []int{0, 6} {
        t.Run(fmt.Sprint(rating), func(t *testing.T) {
            client := tests.New(t)
            order := client.Create(factories.Order.State(factories.Delivered))
            item := client.Create(factories.OrderItem, func(i *models.OrderItem) { i.OrderID = order.ID })

            client.ActingAs(order.User).
                PostJSON(reviewURL(order), map[string]any{"order_item_id": item.ID, "rating": rating}).
                AssertUnprocessable().
                AssertInvalid("rating")
        })
    }
}

func TestItemCanOnlyBeReviewedOnce(t *testing.T) {
    client := tests.New(t)
    order := client.Create(factories.Order.State(factories.Delivered))
    item := client.Create(factories.OrderItem, func(i *models.OrderItem) { i.OrderID = order.ID })
    body := map[string]any{"order_item_id": item.ID, "rating": 4}

    client.ActingAs(order.User).PostJSON(reviewURL(order), body).AssertCreated()

    client.ActingAs(order.User).
        PostJSON(reviewURL(order), body).
        AssertUnprocessable().
        AssertInvalid("order_item_id")
}

func TestItemFromAnotherOrderIsRejected(t *testing.T) {
    client := tests.New(t)
    order := client.Create(factories.Order.State(factories.Delivered))
    other := client.Create(factories.Order.State(factories.Delivered))
    foreign := client.Create(factories.OrderItem, func(i *models.OrderItem) { i.OrderID = other.ID })

    client.ActingAs(order.User).
        PostJSON(reviewURL(order), map[string]any{"order_item_id": foreign.ID, "rating": 5}).
        AssertUnprocessable().
        AssertInvalid("order_item_id")
}

func TestMenuShowsAverageRating(t *testing.T) {
    client := tests.New(t)
    client.Create(factories.MenuItem, func(m *models.MenuItem) {
        m.Name = "Bacalhau"
        m.RatingCount = 2
        m.RatingSum = 9
    })

    client.GetJSON("/api/menu").
        AssertOK().
        AssertJSONPath("data.0.name", "Bacalhau").
        AssertJSONPathWhere("data.0.rating_count", func(n int64) bool { return n == 2 }).
        AssertJSONPathWhere("data.0.average_rating", func(avg float64) bool { return avg == 4.5 })
}`,
          },
          { type: 'note', text: 'Armadilha: `client.Create(factories.OrderItem)` sem a função que define `OrderID` tenta inserir `order_id = 0` e falha com violação de chave estrangeira. Se preferires, cria uma variante da factory com `.For("order", Order)` (precisa de `Order *Order` com `model:"belongs_to"` em `OrderItem`).' },
          {
            type: 'code',
            lang: 'bash',
            title: 'Terminal',
            code: `go test ./tests/feature -run Review -v
go test ./tests/feature -run Menu
go test -race ./...`,
          },
        ],
        checkpoint: 'go test ./tests/feature -run "Review|Menu"',
      },
    ],
    extensions: [
      '`GET /api/menu/{item}/reviews` público e paginado, com `model.Related[models.Review](item, "reviews")` e `With("user")`',
      'Permitir editar a avaliação durante 24 horas (`PUT`), ajustando `rating_sum` pela diferença na mesma transacção',
      'Um listener que avisa o staff quando um prato recebe uma avaliação de 1 estrela (vimos em Filas, eventos e notificações)',
      'Ordenar o menu por média com `?sort=rating`, guardando também a média numa coluna para poder ordenar na base de dados',
    ],
  },
]
