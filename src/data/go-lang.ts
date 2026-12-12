import type { Lesson } from './types'

/*
 * Trilha da linguagem Go, do zero ao nível avançado.
 * Três partes de seis lições; a parte avançada prepara o terreno para o Laravel Go
 * (net/http, context, genéricos e database/sql).
 */

const INI = 'Linguagem Go · Iniciante'
const INT = 'Linguagem Go · Intermédio'
const AVA = 'Linguagem Go · Avançado'

const iniciante: Lesson[] = [
  {
    slug: 'lang-toolchain',
    part: INI,
    title: 'Toolchain, módulos e Hello World',
    summary: 'Instalar Go, criar um módulo com go mod init e perceber o ciclo run/build/fmt/vet/test.',
    source: { label: 'Tutorial: Get started with Go', url: 'https://go.dev/doc/tutorial/getting-started' },
    blocks: [
      {
        type: 'p',
        text: 'Go é uma linguagem compilada, com tipos estáticos e garbage collector. A ferramenta `go` é tudo o que precisas: compila, corre, formata, testa e gere dependências. Não há Maven, Gradle nem Composer à parte, e isso é deliberado: um projecto Go tem uma única forma "oficial" de ser construído.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Criar um módulo novo',
        code: `go version                      # confirma a instalação
mkdir hello && cd hello
go mod init example.com/hello   # cria go.mod com o caminho do módulo
go run .                        # compila para um binário temporário e corre
go build -o bin/hello .         # gera um binário estático
go fmt ./...                    # formata todo o código (gofmt)
go vet ./...                    # análise estática de erros comuns
go test ./...                   # corre os testes de todos os pacotes`,
      },
      {
        type: 'p',
        text: 'O `go.mod` declara o **caminho do módulo** (o prefixo de todos os imports internos), a versão mínima da linguagem e as dependências. O `go.sum` guarda os hashes criptográficos dessas dependências para que o build seja reprodutível. Ambos vão para o controlo de versões.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'go.mod',
        code: `module example.com/hello

go 1.23

require github.com/google/uuid v1.6.0`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'main.go',
        code: `package main

import "fmt"

func main() {
    fmt.Println("Olá, Go!")
}`,
      },
      {
        type: 'p',
        text: 'Um programa executável é sempre o pacote `main` com uma função `main()` sem argumentos nem retorno. Os argumentos da linha de comandos lêem-se em `os.Args` e o código de saída define-se com `os.Exit`. Imports não usados e variáveis locais não usadas são **erros de compilação**, não avisos: a linguagem prefere código limpo a código "que talvez venha a ser usado".',
      },
      {
        type: 'note',
        text: 'Erro comum: discutir estilo. Não configures o formatador, corre `go fmt` (ou deixa o editor fazê-lo ao gravar). Toda a comunidade usa o mesmo formato, com tabs para indentação, e as revisões de código deixam de perder tempo com isso.',
      },
    ],
    exercise: {
      prompt: 'Escreve um programa completo: pacote `main`, importa `fmt` e, dentro de `main()`, imprime `"Olá, Go!"` com `fmt.Println`.',
      starter: `package main

// TODO: importa fmt e escreve a função main
`,
      checks: [
        { pattern: 'package\\s+main\\b', hint: 'O ficheiro tem de começar por `package main`.' },
        { pattern: 'import\\s*(\\(\\s*)?"fmt"', hint: 'Importa o pacote `fmt`.' },
        { pattern: 'func\\s+main\\s*\\(\\s*\\)\\s*\\{', hint: 'Declara `func main() { ... }` sem argumentos nem retorno.' },
        { pattern: 'fmt\\.Println\\(\\s*"Olá, Go!"\\s*\\)', hint: 'Chama `fmt.Println("Olá, Go!")`.' },
      ],
      solution: `package main

import "fmt"

func main() {
    fmt.Println("Olá, Go!")
}`,
    },
    quiz: [
      {
        q: 'O que acontece se importares um pacote e não o usares?',
        options: ['Um aviso do compilador', 'Nada', 'Um erro de compilação', 'Um panic em runtime'],
        answer: 2,
        why: 'Em Go, imports e variáveis locais não usados são erros de compilação. Usa `_` ou remove-os.',
      },
      {
        q: 'Para que serve o ficheiro `go.sum`?',
        options: [
          'Lista os ficheiros do projecto',
          'Guarda hashes das dependências para verificar a sua integridade',
          'Configura o formatador',
          'Define os testes a correr',
        ],
        answer: 1,
        why: 'O `go.sum` contém os checksums dos módulos descarregados; o comando `go` recusa versões cujo conteúdo não corresponda.',
      },
    ],
  },
  {
    slug: 'lang-variaveis',
    part: INI,
    title: 'Variáveis, tipos, constantes e zero values',
    summary: 'var vs :=, tipos básicos, conversões explícitas, zero values, constantes e iota.',
    source: { label: 'A Tour of Go: Basics', url: 'https://go.dev/tour/basics/8' },
    blocks: [
      {
        type: 'p',
        text: 'Há duas formas de declarar variáveis. `var` funciona em qualquer sítio (incluindo ao nível do pacote) e permite omitir o valor inicial. A forma curta `:=` só existe dentro de funções e infere o tipo a partir do valor. Na prática usa-se `:=` quase sempre dentro de funções e `var` quando queres o zero value ou um tipo explícito.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Declarações',
        code: `var count int            // zero value: 0
var name = "Ana"         // tipo inferido: string
var ratio float64 = 1    // tipo explícito

func main() {
    total := 42          // int
    price := 9.99        // float64
    ok := true           // bool
    first, last := "Ana", "Silva"
    _ = first            // _ descarta um valor
    fmt.Println(total, price, ok, last)
}`,
      },
      {
        type: 'p',
        text: 'Toda a variável tem sempre um valor: se não lhe deres um, recebe o **zero value** do tipo. `0` para números, `false` para bool, `""` para string e `nil` para ponteiros, slices, maps, channels, funções e interfaces. Isto elimina a classe de erros "variável não inicializada" e permite desenhar tipos cujo zero value já é útil, como `sync.Mutex` ou `bytes.Buffer`, que se usam sem construtor.',
      },
      {
        type: 'p',
        text: 'Tipos básicos: `bool`, `string`, `int`/`int8`..`int64`, `uint`/`uint8`..`uint64`, `float32`/`float64`, `complex128`, `byte` (alias de `uint8`) e `rune` (alias de `int32`, um code point Unicode). Não há conversões implícitas entre tipos numéricos: somar um `int` a um `float64` exige `float64(n)`. Parece burocrático, mas elimina bugs silenciosos de truncagem e overflow.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Conversões, strings e runes',
        code: `n := 3
f := float64(n) * 1.5      // conversão explícita obrigatória
i := int(f)                // trunca para 4

s := "ação"
fmt.Println(len(s))                 // 6: len conta bytes UTF-8, não caracteres
fmt.Println(utf8.RuneCountInString(s)) // 4
for i, r := range s {               // range sobre string devolve runes
    fmt.Println(i, string(r))
}

port, err := strconv.Atoi("8080") // string -> int faz-se com strconv
_ = port
_ = err`,
      },
      {
        type: 'p',
        text: 'Constantes (`const`) são avaliadas em tempo de compilação e podem ser **untyped**: `const Big = 1 << 40` só ganha tipo quando é usada, o que permite usá-la como `int64` ou `float64` sem conversão. O gerador `iota` conta a partir de zero dentro de cada bloco `const` e é a forma idiomática de criar enumerações.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Enumerações com iota',
        code: `type Weekday int

const (
    Sunday Weekday = iota // 0
    Monday                // 1 (repete a expressão anterior)
    Tuesday               // 2
)

type ByteSize int64

const (
    _           = iota             // ignora o 0
    KB ByteSize = 1 << (10 * iota) // 1 << 10
    MB                             // 1 << 20
    GB                             // 1 << 30
)`,
      },
      {
        type: 'note',
        text: 'Armadilha: `:=` dentro de um bloco interior cria uma variável **nova** que faz sombra à de fora. Em `if err := f(); err != nil { ... }` isso é o que queres, mas escrever `x, err := g()` dentro de um `if` quando já tinhas `err` lá fora deixa o `err` exterior intocado. O analisador `shadow` (de golang.org/x/tools) ajuda a detectar estes casos.',
      },
    ],
    exercise: {
      prompt: 'Cria o tipo `Weekday` (baseado em `int`) e um bloco `const` com `Sunday`, `Monday` e `Tuesday` usando `iota`. Depois, em `main`, declara `var d Weekday` (zero value) e imprime-o.',
      starter: `package main

import "fmt"

// TODO: type Weekday e constantes com iota

func main() {
    // TODO: var d Weekday e imprime
    fmt.Println("?")
}`,
      checks: [
        { pattern: 'type\\s+Weekday\\s+int\\b', hint: 'Declara `type Weekday int`.' },
        { pattern: 'const\\s*\\(\\s*Sunday\\s+Weekday\\s*=\\s*iota\\s+Monday\\s+Tuesday\\s*\\)', hint: 'Usa `const ( Sunday Weekday = iota; Monday; Tuesday )`, uma por linha.' },
        { pattern: 'var\\s+d\\s+Weekday\\b', hint: 'Declara `var d Weekday` sem valor para obter o zero value.' },
        { pattern: 'fmt\\.Println\\(\\s*d\\s*\\)', hint: 'Imprime com `fmt.Println(d)`.' },
      ],
      solution: `package main

import "fmt"

type Weekday int

const (
    Sunday Weekday = iota
    Monday
    Tuesday
)

func main() {
    var d Weekday
    fmt.Println(d) // 0, que é Sunday
}`,
    },
    quiz: [
      {
        q: 'Qual é o zero value de um `map[string]int` declarado com `var m map[string]int`?',
        options: ['Um map vazio pronto a usar', 'nil', '0', 'Não compila sem inicialização'],
        answer: 1,
        why: 'Maps, slices, ponteiros, channels, funções e interfaces têm `nil` como zero value. Ler de um map nil funciona; escrever causa panic.',
      },
      {
        q: 'Quanto vale `len("ação")`?',
        options: ['4', '5', '6', '8'],
        answer: 2,
        why: '`len` conta bytes. "ç" e "ã" ocupam 2 bytes cada em UTF-8, logo 6. Para contar caracteres usa `utf8.RuneCountInString`.',
      },
      {
        q: 'O que faz `f := float64(n) * 1.5` quando `n` é `int`?',
        options: [
          'É obrigatório: Go não converte int para float64 implicitamente',
          'É redundante, a conversão seria automática',
          'Não compila',
          'Arredonda n antes de multiplicar',
        ],
        answer: 0,
        why: 'Go nunca converte entre tipos numéricos implicitamente; a conversão `float64(n)` é necessária.',
      },
    ],
  },
  {
    slug: 'lang-controlo',
    part: INI,
    title: 'Controlo de fluxo: if, for, switch e range',
    summary: 'Um único ciclo (for), if com instrução de inicialização, switch sem fallthrough e range.',
    source: { label: 'A Tour of Go: Flow control', url: 'https://go.dev/tour/flowcontrol/1' },
    blocks: [
      {
        type: 'p',
        text: 'Go tem uma só palavra para ciclos: `for`. Com três componentes é o for clássico, só com condição é um while e sem nada é um ciclo infinito. Menos construções significa menos variantes a ler. Não há parênteses à volta da condição, mas as chavetas são obrigatórias, mesmo para uma linha.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'As formas do for',
        code: `for i := 0; i < 3; i++ { fmt.Println(i) }   // clássico

n := 1
for n < 100 { n *= 2 }                        // "while"

for {                                         // infinito
    if done() { break }
}

for i := range 3 { fmt.Println(i) }           // Go 1.22+: 0, 1, 2

names := []string{"ana", "rui"}
for i, name := range names { fmt.Println(i, name) }
for _, name := range names { fmt.Println(name) } // ignora o índice

ages := map[string]int{"ana": 30}
for k, v := range ages { fmt.Println(k, v) }     // ordem aleatória!`,
      },
      {
        type: 'p',
        text: 'O `if` aceita uma instrução de inicialização antes da condição. A variável declarada aí só existe dentro do `if`/`else`, o que mantém o âmbito pequeno. É o padrão que vais ver mil vezes com erros: `if err := save(); err != nil { return err }`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'if com inicialização e switch',
        code: `if v, ok := cache[key]; ok {
    return v
} else if len(key) == 0 {
    return ""
}

switch day {
case "sáb", "dom":                 // vários valores num case
    fmt.Println("fim-de-semana")
default:
    fmt.Println("dia útil")
}                                  // sem break: cada case termina sozinho

switch {                           // switch sem expressão = cadeia de if/else
case temp < 0:
    fmt.Println("gelo")
case temp < 25:
    fmt.Println("ameno")
default:
    fmt.Println("calor")
}`,
      },
      {
        type: 'p',
        text: 'No `switch`, cada `case` termina sozinho, sem precisar de `break`: não há "queda" para o seguinte, ao contrário de C ou Java. Se precisares mesmo disso há `fallthrough`, mas é raro. `break` e `continue` aceitam **labels**, úteis para sair de ciclos aninhados sem flags auxiliares.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Labels',
        code: `outer:
for _, row := range grid {
    for _, cell := range row {
        if cell == target {
            break outer // sai dos dois ciclos
        }
    }
}`,
      },
      {
        type: 'note',
        text: 'Desde Go 1.22 a variável de um `for` é nova em cada iteração. Antes, closures e goroutines criadas no ciclo partilhavam a mesma variável e viam todas o último valor. Se o `go.mod` declara `go 1.21` ou anterior, o comportamento antigo mantém-se: confirma a versão antes de confiar nisto. Outra armadilha: um `break` dentro de `switch` ou `select` sai do switch, não do `for` que o envolve.',
      },
    ],
    exercise: {
      prompt: 'Implementa `fizzBuzz(n int)`: para cada `i` de 1 a `n`, imprime "FizzBuzz" se for múltiplo de 15, "Fizz" se for de 3, "Buzz" se for de 5, e o número caso contrário. Usa um `for` e um `switch` sem expressão.',
      starter: `func fizzBuzz(n int) {
    // TODO
}`,
      checks: [
        { pattern: 'for\\s+i\\s*:=\\s*1\\s*;\\s*i\\s*<=\\s*n\\s*;\\s*i\\+\\+', hint: 'Usa `for i := 1; i <= n; i++`.' },
        { pattern: 'switch\\s*\\{', hint: 'Usa um `switch {` sem expressão.' },
        { pattern: 'case\\s+i\\s*%\\s*15\\s*==\\s*0\\s*:', hint: 'O primeiro caso deve ser `case i%15 == 0:` (a ordem importa).' },
        { pattern: 'case\\s+i\\s*%\\s*3\\s*==\\s*0\\s*:[\\s\\S]*case\\s+i\\s*%\\s*5\\s*==\\s*0\\s*:', hint: 'Faltam os casos `i%3 == 0` e `i%5 == 0`.' },
        { pattern: 'default\\s*:\\s*fmt\\.Println\\(\\s*i\\s*\\)', hint: 'No `default:` imprime o número com `fmt.Println(i)`.' },
      ],
      solution: `func fizzBuzz(n int) {
    for i := 1; i <= n; i++ {
        switch {
        case i%15 == 0:
            fmt.Println("FizzBuzz")
        case i%3 == 0:
            fmt.Println("Fizz")
        case i%5 == 0:
            fmt.Println("Buzz")
        default:
            fmt.Println(i)
        }
    }
}`,
    },
    quiz: [
      {
        q: 'Num `switch`, o que acontece depois de executar um `case` que corresponde?',
        options: ['Continua para o case seguinte', 'Sai do switch', 'Volta a avaliar a expressão', 'Dá erro se faltar break'],
        answer: 1,
        why: 'Em Go cada case termina implicitamente. Para continuar no seguinte é preciso `fallthrough` explícito.',
      },
      {
        q: 'Em que ordem `for k, v := range m` percorre um map?',
        options: ['Ordem de inserção', 'Ordem alfabética das chaves', 'Ordem não especificada, que varia entre execuções', 'Ordem dos hashes, sempre igual'],
        answer: 2,
        why: 'A especificação não define a ordem e o runtime aleatoriza-a de propósito. Se precisas de ordem, ordena as chaves (por exemplo com `slices.Sorted(maps.Keys(m))`).',
      },
    ],
  },
  {
    slug: 'lang-funcoes',
    part: INI,
    title: 'Funções: múltiplos retornos, variádicas, closures e defer',
    summary: 'Funções como valores, retornos múltiplos para erros, closures que capturam estado e defer.',
    source: { label: 'Effective Go: Functions', url: 'https://go.dev/doc/effective_go#functions' },
    blocks: [
      {
        type: 'p',
        text: 'Uma função pode devolver vários valores. É assim que Go trata erros: em vez de excepções, a função devolve o resultado e um `error`, e quem chama decide o que fazer. O fluxo de erro fica visível no código, em vez de saltar pela pilha de forma invisível.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Múltiplos retornos e parâmetros agrupados',
        code: `func divide(a, b int) (int, error) { // a e b partilham o tipo
    if b == 0 {
        return 0, errors.New("divisão por zero")
    }
    return a / b, nil
}

q, err := divide(10, 2)
if err != nil {
    log.Fatal(err)
}
fmt.Println(q)`,
      },
      {
        type: 'p',
        text: 'Funções **variádicas** recebem zero ou mais argumentos do mesmo tipo, vistos dentro da função como um slice. Para passar um slice existente, "espalha-o" com `...`. Os retornos podem ter nome: servem de documentação e são necessários quando um `defer` precisa de alterar o valor devolvido.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Variádicas e retornos com nome',
        code: `func sum(nums ...int) int {
    total := 0
    for _, n := range nums {
        total += n
    }
    return total
}

sum()            // 0
sum(1, 2, 3)     // 6
xs := []int{4, 5}
sum(xs...)       // 9

func minMax(xs []int) (lo, hi int) { // retornos com nome
    lo, hi = xs[0], xs[0]
    for _, x := range xs[1:] {
        lo, hi = min(lo, x), max(hi, x) // min/max são builtins desde Go 1.21
    }
    return lo, hi
}`,
      },
      {
        type: 'p',
        text: 'Funções são valores de primeira classe: podem ser guardadas em variáveis, passadas e devolvidas. Uma **closure** é uma função anónima que captura variáveis do âmbito onde foi criada, e essas variáveis vivem enquanto a closure viver. É a base de middlewares HTTP, opções funcionais e geradores.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Closures',
        code: `func counter() func() int {
    n := 0
    return func() int {
        n++ // captura n por referência
        return n
    }
}

next := counter()
next() // 1
next() // 2

apply := func(xs []int, f func(int) int) {
    for i := range xs {
        xs[i] = f(xs[i])
    }
}
apply(xs, func(x int) int { return x * 2 })`,
      },
      {
        type: 'p',
        text: '`defer` agenda uma chamada para quando a função envolvente terminar, seja por `return` ou por panic. As chamadas adiadas correm em ordem inversa (LIFO). Isto mantém a libertação de um recurso junto da sua aquisição: abres o ficheiro e, na linha seguinte, `defer f.Close()`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'defer',
        code: `func readConfig(path string) (data []byte, err error) {
    f, err := os.Open(path)
    if err != nil {
        return nil, err
    }
    defer f.Close() // corre quando readConfig terminar

    return io.ReadAll(f)
}

for i := range 3 {
    defer fmt.Println(i) // imprime 2, 1, 0
}`,
      },
      {
        type: 'note',
        text: 'Armadilha: os argumentos de uma chamada adiada são avaliados **no momento do defer**, não quando ela corre. `defer fmt.Println(x)` imprime o `x` desse instante. E um `defer` dentro de um ciclo longo só corre no fim da função: abrir mil ficheiros num ciclo com `defer f.Close()` mantém os mil abertos. Extrai o corpo do ciclo para uma função.',
      },
    ],
    exercise: {
      prompt: 'Implementa `divide(a, b int) (int, error)` que devolve um erro com `errors.New` quando `b == 0`, e `sum(nums ...int) int` variádica que soma todos os valores com `range`.',
      starter: `func divide(a, b int) int {
    return a / b
}

func sum(nums []int) int {
    return 0
}`,
      checks: [
        { pattern: 'func\\s+divide\\s*\\(\\s*a\\s*,\\s*b\\s+int\\s*\\)\\s*\\(\\s*int\\s*,\\s*error\\s*\\)', hint: 'A assinatura deve ser `func divide(a, b int) (int, error)`.' },
        { pattern: 'if\\s+b\\s*==\\s*0\\s*\\{\\s*return\\s+0\\s*,\\s*errors\\.New\\(', hint: 'Quando `b == 0`, devolve `0, errors.New(...)`.' },
        { pattern: 'return\\s+a\\s*/\\s*b\\s*,\\s*nil', hint: 'No caso normal devolve `a / b, nil`.' },
        { pattern: 'func\\s+sum\\s*\\(\\s*nums\\s+\\.\\.\\.int\\s*\\)\\s*int', hint: 'A assinatura deve ser `func sum(nums ...int) int`.' },
        { pattern: 'range\\s+nums', hint: 'Percorre `nums` com `range`.' },
      ],
      solution: `func divide(a, b int) (int, error) {
    if b == 0 {
        return 0, errors.New("divisão por zero")
    }
    return a / b, nil
}

func sum(nums ...int) int {
    total := 0
    for _, n := range nums {
        total += n
    }
    return total
}`,
    },
    quiz: [
      {
        q: 'O que imprime `x := 1; defer fmt.Println(x); x = 2` quando a função termina?',
        options: ['1', '2', 'Nada', 'Depende do scheduler'],
        answer: 0,
        why: 'Os argumentos de uma chamada adiada são avaliados no momento em que o `defer` é executado, por isso fica 1.',
      },
      {
        q: 'Como passas um slice `xs` a uma função `f(nums ...int)`?',
        options: ['f(xs)', 'f(*xs)', 'f(xs...)', 'f([]xs)'],
        answer: 2,
        why: 'O sufixo `...` espalha o slice nos parâmetros variádicos.',
      },
    ],
  },
  {
    slug: 'lang-colecoes',
    part: INI,
    title: 'Arrays, slices e maps',
    summary: 'Como funcionam slices por dentro (ponteiro, len, cap), append, aliasing e maps.',
    source: { label: 'Go Blog: Slices intro', url: 'https://go.dev/blog/slices-intro' },
    blocks: [
      {
        type: 'p',
        text: 'Um **array** tem tamanho fixo que faz parte do tipo: `[3]int` e `[4]int` são tipos diferentes. Arrays são valores: atribuir ou passar a uma função copia todos os elementos. Por isso raramente os usas directamente; usas **slices**, que são uma vista sobre um array.',
      },
      {
        type: 'p',
        text: 'Um slice é uma pequena estrutura com três campos: ponteiro para o array subjacente, comprimento (`len`) e capacidade (`cap`). Copiar um slice copia esses três campos, não os dados. Dois slices podem portanto partilhar a mesma memória, e é aí que estão quase todas as surpresas.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Criar e crescer slices',
        code: `var a []int                 // nil, len 0, cap 0: pode receber append
b := []int{1, 2, 3}         // literal
c := make([]int, 3)         // [0 0 0], len 3
d := make([]int, 0, 100)    // len 0, cap 100: reserva espaço

a = append(a, 1, 2)         // append devolve o slice (talvez noutro array)
a = append(a, b...)         // junta outro slice

s := b[1:3]                 // [2 3], partilha o array de b
s[0] = 99                   // b passa a ser [1 99 3]!

e := slices.Clone(b)        // cópia independente (Go 1.21)
n := copy(c, b)             // copia min(len(c), len(b)) elementos
fmt.Println(len(d), cap(d), n, e)`,
      },
      {
        type: 'p',
        text: 'Quando `append` excede a capacidade, aloca um array maior (aproximadamente o dobro para slices pequenos), copia os elementos e devolve um slice que aponta para lá. É por isso que tens sempre de reatribuir: `s = append(s, x)`. Se sabes o tamanho final, `make([]T, 0, n)` evita realocações sucessivas.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Maps',
        code: `ages := map[string]int{"ana": 30}
ages["rui"] = 25

age, ok := ages["eva"]      // "comma ok": ok é false se a chave não existe
if !ok {
    fmt.Println("sem idade, age =", age) // age é o zero value, 0
}

delete(ages, "rui")
fmt.Println(len(ages))

counts := make(map[string]int)
for _, w := range strings.Fields("a b a") {
    counts[w]++              // chave ausente lê 0, por isso ++ funciona
}

clear(counts)                // Go 1.21: esvazia o map`,
      },
      {
        type: 'p',
        text: 'Maps são tabelas de hash com chaves de qualquer tipo **comparável** (números, strings, ponteiros, structs com campos comparáveis; slices não). Como os slices, um map é uma referência: passá-lo a uma função permite que ela o modifique. Maps não são seguros para escrita concorrente; isso fica para a lição de sincronização.',
      },
      {
        type: 'note',
        text: 'Armadilhas clássicas: escrever num map `nil` (`var m map[string]int; m["x"] = 1`) causa panic, por isso inicializa com `make` ou literal. E fazer `append` a um sub-slice com capacidade sobrante escreve por cima do array original: `t := b[:1]; t = append(t, 7)` altera `b[1]`. Usa `slices.Clone` ou a expressão de três índices `b[:1:1]` quando precisas de independência.',
      },
    ],
    exercise: {
      prompt: 'Implementa `wordCount(words []string) map[string]int` que conta quantas vezes cada palavra aparece. Cria o map com `make`, percorre com `range` (ignorando o índice) e incrementa com `++`.',
      starter: `func wordCount(words []string) map[string]int {
    var counts map[string]int
    // TODO
    return counts
}`,
      checks: [
        { pattern: 'make\\(\\s*map\\[string\\]int', hint: 'Cria o map com `make(map[string]int)`: escrever num map nil causa panic.' },
        { pattern: 'for\\s+_\\s*,\\s*(\\w+)\\s*:=\\s*range\\s+words', hint: 'Percorre com `for _, w := range words`.' },
        { pattern: '\\w+\\[\\s*\\w+\\s*\\]\\s*\\+\\+', hint: 'Incrementa com `counts[w]++`.' },
        { pattern: 'return\\s+\\w+', hint: 'Devolve o map.' },
      ],
      solution: `func wordCount(words []string) map[string]int {
    counts := make(map[string]int, len(words))
    for _, w := range words {
        counts[w]++
    }
    return counts
}`,
    },
    quiz: [
      {
        q: 'Porque é que se escreve `s = append(s, x)` e não só `append(s, x)`?',
        options: [
          'É só convenção de estilo',
          'append pode alocar um novo array e devolve o slice actualizado',
          'append não altera nada, só devolve uma cópia sempre',
          'Para evitar um aviso do go vet',
        ],
        answer: 1,
        why: 'Se a capacidade não chega, `append` cria um array novo; o slice devolvido aponta para ele, o antigo não. Aliás, ignorar o resultado de `append` é erro de compilação.',
      },
      {
        q: 'Depois de `b := []int{1, 2, 3}; s := b[0:2]; s[0] = 9`, quanto vale `b[0]`?',
        options: ['1', '9', '0', 'Panic'],
        answer: 1,
        why: '`s` e `b` partilham o mesmo array subjacente; alterar `s[0]` altera `b[0]`.',
      },
    ],
  },
  {
    slug: 'lang-structs',
    part: INI,
    title: 'Structs e métodos',
    summary: 'Agrupar dados com structs, literais, construtores NewX, métodos e composição por embedding.',
    source: { label: 'A Tour of Go: Methods', url: 'https://go.dev/tour/methods/1' },
    blocks: [
      {
        type: 'p',
        text: 'Go não tem classes nem herança. Tem **structs** (dados) e **métodos** (funções associadas a um tipo). Esta separação obriga a pensar no que um tipo guarda e no que faz, e a composição substitui a herança.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Declarar e criar',
        code: `type User struct {
    ID        int64
    Name      string
    Email     string
    CreatedAt time.Time
    admin     bool // minúscula: só visível dentro do pacote
}

u := User{ID: 1, Name: "Ana", Email: "ana@example.com"} // campos omitidos: zero value
u.Name = "Ana Silva"

p := &User{Name: "Rui"} // ponteiro para um User novo
p.Name = "Rui Costa"    // acesso automático, sem (*p).Name

anon := struct{ X, Y int }{1, 2} // struct anónima, útil em testes
_ = anon`,
      },
      {
        type: 'p',
        text: 'Usa sempre literais com nomes de campos (`User{Name: "Ana"}`). A forma posicional (`User{1, "Ana", ...}`) parte assim que alguém acrescenta um campo. Como não há construtores na linguagem, a convenção é uma função `NewX` que valida e devolve o valor pronto, quando o zero value não chega.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Métodos e construtor',
        code: `type Rectangle struct {
    Width, Height float64
}

func NewRectangle(w, h float64) (Rectangle, error) {
    if w <= 0 || h <= 0 {
        return Rectangle{}, errors.New("dimensões têm de ser positivas")
    }
    return Rectangle{Width: w, Height: h}, nil
}

// (r Rectangle) é o receiver: o "this" explícito
func (r Rectangle) Area() float64 {
    return r.Width * r.Height
}

func (r Rectangle) Scale(f float64) Rectangle { // devolve um novo valor
    return Rectangle{Width: r.Width * f, Height: r.Height * f}
}`,
      },
      {
        type: 'p',
        text: 'Com **embedding**, uma struct inclui outro tipo sem dar nome ao campo. Os campos e métodos do tipo incluído são "promovidos" e ficam acessíveis directamente. Não é herança: o tipo exterior não é um subtipo do interior, apenas delega. O Laravel Go usa isto, por exemplo, para incluir campos comuns em modelos.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Embedding e struct tags',
        code: `type Timestamps struct {
    CreatedAt time.Time
    UpdatedAt time.Time
}

func (t Timestamps) Age() time.Duration { return time.Since(t.CreatedAt) }

type Post struct {
    Timestamps                     // embedding
    Title string \`json:"title"\`     // struct tag lida por encoding/json
    Body  string \`json:"body,omitempty"\`
}

var post Post
post.CreatedAt = time.Now() // campo promovido
_ = post.Age()              // método promovido`,
      },
      {
        type: 'note',
        text: 'Armadilha: um método com receiver por valor (`func (r Rectangle) ...`) recebe uma **cópia**. Alterar `r.Width` lá dentro não muda o original. Para métodos que modificam o estado precisas de um receiver ponteiro, assunto da próxima lição. Structs são comparáveis com `==` se todos os campos o forem.',
      },
    ],
    exercise: {
      prompt: 'Define `type Rectangle struct` com os campos `Width` e `Height` do tipo `float64`, e um método `Area() float64` com receiver por valor que devolve a largura vezes a altura.',
      starter: `package shapes

// TODO: struct Rectangle

func Area(w, h float64) float64 {
    return w * h
}`,
      checks: [
        { pattern: 'type\\s+Rectangle\\s+struct\\s*\\{', hint: 'Declara `type Rectangle struct { ... }`.' },
        { pattern: '(Width\\s*,\\s*Height\\s+float64)|(Width\\s+float64[\\s\\S]*Height\\s+float64)', hint: 'Os campos `Width` e `Height` são `float64`.' },
        { pattern: 'func\\s*\\(\\s*\\w+\\s+Rectangle\\s*\\)\\s*Area\\s*\\(\\s*\\)\\s*float64', hint: 'O método deve ser `func (r Rectangle) Area() float64`.' },
        { pattern: 'return\\s+\\w+\\.Width\\s*\\*\\s*\\w+\\.Height', hint: 'Devolve `r.Width * r.Height`.' },
      ],
      solution: `package shapes

type Rectangle struct {
    Width, Height float64
}

func (r Rectangle) Area() float64 {
    return r.Width * r.Height
}`,
    },
    quiz: [
      {
        q: 'Num struct, o que significa um campo com nome em minúscula, como `admin`?',
        options: ['É privado à struct', 'É visível apenas dentro do mesmo pacote', 'É constante', 'É opcional'],
        answer: 1,
        why: 'A visibilidade em Go é por pacote: identificadores em minúscula não são exportados para outros pacotes.',
      },
      {
        q: 'O embedding de `Timestamps` em `Post` faz de `Post` um subtipo de `Timestamps`?',
        options: [
          'Sim, é herança simples',
          'Não: os campos e métodos são promovidos, mas Post não pode ser usado onde se espera Timestamps',
          'Só se Timestamps for uma interface',
          'Sim, mas apenas para métodos',
        ],
        answer: 1,
        why: 'Embedding é composição com delegação automática; não cria relação de subtipo. Uma função que recebe `Timestamps` não aceita um `Post`.',
      },
    ],
  },
]

const intermedio: Lesson[] = [
  {
    slug: 'lang-ponteiros',
    part: INT,
    title: 'Ponteiros e receivers',
    summary: 'Quando partilhar em vez de copiar: &, *, receivers ponteiro vs valor e method sets.',
    source: { label: 'A Tour of Go: Pointers', url: 'https://go.dev/tour/moretypes/1' },
    blocks: [
      {
        type: 'p',
        text: 'Em Go **tudo é passado por valor**: ao chamar uma função, os argumentos são copiados. Para uma função alterar algo do chamador, ou para evitar copiar uma struct grande, passa-se um ponteiro. `&x` dá o endereço de `x`; `*p` lê ou escreve o valor apontado. Não há aritmética de ponteiros, por isso são seguros de usar.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'O básico',
        code: `func reset(n *int) {
    *n = 0 // escreve no valor apontado
}

x := 42
p := &x        // p é *int
fmt.Println(*p) // 42
reset(&x)
fmt.Println(x)  // 0

q := new(int)  // aloca um int a zero e devolve *int
*q = 7

var u *User    // zero value: nil
// u.Name = "x" faria panic: nil pointer dereference`,
      },
      {
        type: 'p',
        text: 'Também podes devolver o endereço de uma variável local: `return &User{...}` é perfeitamente seguro. O compilador faz **escape analysis** e, se o valor sobrevive à função, coloca-o no heap. Não tens de pensar em stack vs heap para a correcção, apenas para a performance.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Receivers ponteiro vs valor',
        code: `type Counter struct {
    n int
}

func (c Counter) Value() int { return c.n } // lê: valor chega
func (c *Counter) Increment() { c.n++ }      // altera: precisa de ponteiro

var c Counter
c.Increment()           // Go faz (&c).Increment() automaticamente
fmt.Println(c.Value())  // 1

func NewCounter() *Counter { return &Counter{} } // não há problema em devolver &local`,
      },
      {
        type: 'p',
        text: 'Regra prática para escolher o receiver: usa **ponteiro** se o método altera o receiver, se a struct é grande, ou se contém algo que não pode ser copiado (como `sync.Mutex`). Usa **valor** para tipos pequenos e imutáveis (`time.Time` é o exemplo canónico). E sê consistente: se um método do tipo precisa de ponteiro, põe todos com ponteiro.',
      },
      {
        type: 'p',
        text: 'A escolha afecta o **method set**, isto é, que interfaces o tipo satisfaz. Os métodos com receiver ponteiro pertencem apenas a `*T`, não a `T`. Se `Increment` tem receiver `*Counter`, então um `Counter` (valor) não satisfaz uma interface que exija `Increment()`; um `*Counter` satisfaz.',
      },
      {
        type: 'note',
        text: 'Armadilha: método com receiver valor que tenta alterar estado. `func (c Counter) Increment() { c.n++ }` compila, corre e não faz nada visível, porque altera uma cópia. Outra: guardar ponteiros para elementos de um slice (`&items[i]`) e depois fazer `append`, que pode mover o array e deixar o ponteiro a apontar para os dados antigos.',
      },
    ],
    exercise: {
      prompt: 'O método `Increment` não está a funcionar porque recebe uma cópia. Corrige-o para usar um receiver ponteiro e incrementar o campo `n`. Mantém `Value` com receiver por valor.',
      starter: `type Counter struct {
    n int
}

func (c Counter) Increment() {
    c.n++
}

func (c Counter) Value() int {
    return c.n
}`,
      checks: [
        { pattern: 'func\\s*\\(\\s*c\\s+\\*Counter\\s*\\)\\s*Increment\\s*\\(\\s*\\)', hint: 'O receiver de `Increment` tem de ser `c *Counter`.' },
        { pattern: 'c\\.n\\s*(\\+\\+|\\+=\\s*1)', hint: 'Incrementa `c.n`.' },
        { pattern: 'func\\s*\\(\\s*c\\s+Counter\\s*\\)\\s*Value\\s*\\(\\s*\\)\\s*int', hint: 'Mantém `func (c Counter) Value() int`.' },
      ],
      solution: `type Counter struct {
    n int
}

func (c *Counter) Increment() {
    c.n++
}

func (c Counter) Value() int {
    return c.n
}`,
    },
    quiz: [
      {
        q: 'É seguro uma função devolver `&User{}` criado localmente?',
        options: [
          'Não, o valor é destruído no fim da função',
          'Sim, o compilador move-o para o heap se escapar',
          'Só se for declarado com new',
          'Só em Go 1.22+',
        ],
        answer: 1,
        why: 'A escape analysis decide onde alocar. Se o endereço sobrevive à função, o valor vai para o heap e o GC trata dele.',
      },
      {
        q: 'Se `Increment` tem receiver `*Counter`, qual destes satisfaz `interface{ Increment() }`?',
        options: ['Counter', '*Counter', 'Ambos', 'Nenhum'],
        answer: 1,
        why: 'O method set de `Counter` inclui só os métodos com receiver valor; o de `*Counter` inclui os dois tipos de receiver.',
      },
    ],
  },
  {
    slug: 'lang-interfaces',
    part: INT,
    title: 'Interfaces',
    summary: 'Satisfação implícita, interfaces pequenas, type assertions, type switch e a armadilha do nil.',
    source: { label: 'Effective Go: Interfaces', url: 'https://go.dev/doc/effective_go#interfaces_and_types' },
    blocks: [
      {
        type: 'p',
        text: 'Uma interface é um conjunto de métodos. Um tipo satisfaz-a **implicitamente**, só por ter esses métodos: não há `implements`. Isto inverte a dependência: quem **consome** define a interface de que precisa, e tipos de outros pacotes, escritos sem saber dela, encaixam automaticamente.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Satisfação implícita',
        code: `type Shape interface {
    Area() float64
}

type Circle struct{ R float64 }

func (c Circle) Area() float64 { return math.Pi * c.R * c.R }

func Total(shapes ...Shape) float64 {
    sum := 0.0
    for _, s := range shapes {
        sum += s.Area()
    }
    return sum
}

Total(Circle{R: 1}, Rectangle{Width: 2, Height: 3})

var _ Shape = Circle{} // verificação em compilação de que Circle satisfaz Shape`,
      },
      {
        type: 'p',
        text: 'As melhores interfaces de Go têm um ou dois métodos: `io.Reader` (`Read(p []byte) (n int, err error)`), `io.Writer`, `fmt.Stringer` (`String() string`), `error` (`Error() string`). Interfaces pequenas são fáceis de satisfazer, de compor (`io.ReadWriter` junta duas) e de substituir por fakes em testes. Lema: "aceita interfaces, devolve structs".',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Type assertion e type switch',
        code: `var v any = "olá" // any é alias de interface{}

s, ok := v.(string) // "comma ok": ok false em vez de panic
if ok {
    fmt.Println(strings.ToUpper(s))
}

func describe(v any) string {
    switch x := v.(type) {
    case nil:
        return "nil"
    case int, int64:
        return fmt.Sprintf("inteiro %v", x)
    case string:
        return "string de " + strconv.Itoa(len(x)) + " bytes"
    case fmt.Stringer:
        return x.String()
    default:
        return fmt.Sprintf("outro: %T", x)
    }
}`,
      },
      {
        type: 'p',
        text: 'Internamente, um valor de interface é um par (tipo dinâmico, valor). Só é `nil` quando **ambos** são nil. Uma interface que guarda um ponteiro nil de um tipo concreto não é nil, porque tem tipo. Isto morde sobretudo com `error`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'A armadilha do nil',
        code: `type MyErr struct{}

func (*MyErr) Error() string { return "falhou" }

func bad() error {
    var e *MyErr = nil
    return e // interface com tipo *MyErr e valor nil
}

fmt.Println(bad() == nil) // false!

func good() error {
    return nil // devolve directamente nil quando não há erro
}`,
      },
      {
        type: 'note',
        text: 'Erro comum vindo de Java: declarar uma interface grande ao lado da implementação "para o caso de". Em Go, define interfaces do lado de quem usa, quando houver mais de uma implementação ou necessidade de testar. E evita `any` quando podes: perdes a verificação de tipos e ganhas type assertions espalhadas pelo código (os genéricos resolvem muitos desses casos).',
      },
    ],
    exercise: {
      prompt: 'Faz `Temperature` satisfazer `fmt.Stringer` com um método `String() string` (usa `fmt.Sprintf("%.1f°C", float64(t))`) e completa `describe` com um type switch `switch x := v.(type)` que trate `fmt.Stringer` (devolve `x.String()`) e `default`.',
      starter: `type Temperature float64

func describe(v any) string {
    return "?"
}`,
      checks: [
        { pattern: 'func\\s*\\(\\s*\\w+\\s+Temperature\\s*\\)\\s*String\\s*\\(\\s*\\)\\s*string', hint: 'Declara `func (t Temperature) String() string`.' },
        { pattern: 'fmt\\.Sprintf\\(\\s*"%\\.1f°C"\\s*,\\s*float64\\(\\s*\\w+\\s*\\)\\s*\\)', hint: 'Usa `fmt.Sprintf("%.1f°C", float64(t))` (converter para `float64` garante que nunca chamas `String()` recursivamente).' },
        { pattern: 'switch\\s+x\\s*:=\\s*v\\.\\(type\\)', hint: 'Usa `switch x := v.(type)`.' },
        { pattern: 'case\\s+fmt\\.Stringer\\s*:\\s*return\\s+x\\.String\\(\\s*\\)', hint: 'No `case fmt.Stringer:` devolve `x.String()`.' },
        { pattern: 'default\\s*:', hint: 'Falta o `default:`.' },
      ],
      solution: `type Temperature float64

func (t Temperature) String() string {
    return fmt.Sprintf("%.1f°C", float64(t))
}

func describe(v any) string {
    switch x := v.(type) {
    case fmt.Stringer:
        return x.String()
    default:
        return fmt.Sprintf("%v", x)
    }
}`,
    },
    quiz: [
      {
        q: 'Como declaras que um tipo implementa uma interface em Go?',
        options: ['Com a palavra implements', 'Com uma anotação', 'Não declaras: basta ter os métodos', 'Registando-o num init()'],
        answer: 2,
        why: 'A satisfação é implícita e estrutural. `var _ I = T{}` é apenas uma verificação opcional em compilação.',
      },
      {
        q: 'Uma função devolve `error` e faz `var p *MyErr; return p`. O resultado é `== nil`?',
        options: ['Sim', 'Não, porque a interface tem tipo dinâmico *MyErr', 'Só se MyErr for struct vazia', 'Não compila'],
        answer: 1,
        why: 'Um valor de interface só é nil se tipo e valor forem nil. Aqui o tipo é `*MyErr`, por isso não é nil.',
      },
    ],
  },
  {
    slug: 'lang-erros',
    part: INT,
    title: 'Erros: wrapping, errors.Is/As e panic',
    summary: 'Erros como valores, sentinelas, wrapping com %w, errors.Is/As/Join e quando (não) usar panic.',
    source: { label: 'Go Blog: Working with Errors in Go 1.13', url: 'https://go.dev/blog/go1.13-errors' },
    blocks: [
      {
        type: 'p',
        text: '`error` é apenas uma interface com o método `Error() string`. Erros são valores normais: devolvem-se, comparam-se, guardam-se. A disciplina é simples: verifica o erro imediatamente, e ou o tratas ou o devolves **com contexto**. Nunca o ignores em silêncio.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Sentinelas e wrapping',
        code: `var ErrNotFound = errors.New("not found") // erro sentinela, exportado

func FindUser(id int64) (*User, error) {
    u, ok := store[id]
    if !ok {
        return nil, ErrNotFound
    }
    return u, nil
}

func LoadProfile(id int64) (*Profile, error) {
    u, err := FindUser(id)
    if err != nil {
        // %w embrulha: a mensagem ganha contexto e o erro original fica acessível
        return nil, fmt.Errorf("load profile %d: %w", id, err)
    }
    return &Profile{User: u}, nil
}`,
      },
      {
        type: 'p',
        text: 'Com wrapping, comparar com `==` deixa de funcionar porque o erro exterior não é o sentinela. `errors.Is(err, ErrNotFound)` percorre a cadeia de erros embrulhados. `errors.As(err, &target)` faz o mesmo mas procura um **tipo**, e preenche `target` para poderes ler os campos. Usa `%v` em vez de `%w` quando não queres expor o erro interno como parte da tua API.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Inspeccionar erros',
        code: `type ValidationError struct {
    Field string
}

func (e *ValidationError) Error() string { return "campo inválido: " + e.Field }

_, err := LoadProfile(7)
switch {
case errors.Is(err, ErrNotFound):
    http.Error(w, "não encontrado", http.StatusNotFound)
case err != nil:
    var ve *ValidationError
    if errors.As(err, &ve) {
        http.Error(w, ve.Field, http.StatusUnprocessableEntity)
        return
    }
    http.Error(w, "erro interno", http.StatusInternalServerError)
}

joined := errors.Join(errA, errB) // Go 1.20: vários erros num só; Is/As vêem ambos`,
      },
      {
        type: 'p',
        text: '`panic` existe para situações que são **bugs** ou estados impossíveis: índice fora dos limites, invariante quebrada, configuração obrigatória ausente no arranque. `recover`, chamado dentro de uma função adiada, apanha o panic e devolve o seu valor. Servidores HTTP usam-no numa camada exterior para não deixar um bug derrubar o processo inteiro; o `net/http` já o faz por pedido.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'recover numa fronteira',
        code: `func safeRun(job func()) (err error) {
    defer func() {
        if r := recover(); r != nil {
            err = fmt.Errorf("panic recuperado: %v", r) // altera o retorno com nome
        }
    }()
    job()
    return nil
}

func MustParse(s string) *url.URL { // prefixo Must: entra em panic, só para arranque
    u, err := url.Parse(s)
    if err != nil {
        panic(err)
    }
    return u
}`,
      },
      {
        type: 'note',
        text: 'Não uses panic/recover como try/catch. Um "utilizador não encontrado" ou "JSON inválido" é um erro esperado e deve ser um `error`. Outras armadilhas: mensagens de erro em minúscula e sem pontuação final (são concatenadas com contexto), não registar em log **e** devolver o mesmo erro (fica duplicado), e `recover` só funciona dentro de uma função chamada por `defer` na mesma goroutine.',
      },
    ],
    exercise: {
      prompt: 'Declara o sentinela `ErrNotFound` com `errors.New`. Em `GetUser`, quando o id não existir, devolve-o embrulhado com `fmt.Errorf("get user %d: %w", id, ErrNotFound)`. Em `IsMissing`, usa `errors.Is` para o detectar.',
      starter: `var users = map[int]string{1: "ana"}

func GetUser(id int) (string, error) {
    name, ok := users[id]
    if !ok {
        return "", fmt.Errorf("not found")
    }
    return name, nil
}

func IsMissing(err error) bool {
    return err != nil
}`,
      checks: [
        { pattern: 'var\\s+ErrNotFound\\s*=\\s*errors\\.New\\(', hint: 'Declara `var ErrNotFound = errors.New("not found")`.' },
        { pattern: 'fmt\\.Errorf\\(\\s*"[^"]*%w[^"]*"\\s*,\\s*id\\s*,\\s*ErrNotFound\\s*\\)', hint: 'Embrulha com `fmt.Errorf("get user %d: %w", id, ErrNotFound)`.' },
        { pattern: 'return\\s+errors\\.Is\\(\\s*err\\s*,\\s*ErrNotFound\\s*\\)', hint: 'Em `IsMissing` devolve `errors.Is(err, ErrNotFound)`.' },
      ],
      solution: `var ErrNotFound = errors.New("not found")

var users = map[int]string{1: "ana"}

func GetUser(id int) (string, error) {
    name, ok := users[id]
    if !ok {
        return "", fmt.Errorf("get user %d: %w", id, ErrNotFound)
    }
    return name, nil
}

func IsMissing(err error) bool {
    return errors.Is(err, ErrNotFound)
}`,
    },
    quiz: [
      {
        q: 'Depois de `err := fmt.Errorf("x: %w", ErrNotFound)`, quanto vale `err == ErrNotFound`?',
        options: ['true', 'false', 'Não compila', 'Depende do Go'],
        answer: 1,
        why: '`err` é um novo valor que embrulha o sentinela. Usa `errors.Is(err, ErrNotFound)`, que percorre a cadeia e devolve true.',
      },
      {
        q: 'Para que serve `errors.As`?',
        options: [
          'Converter um erro em string',
          'Encontrar na cadeia um erro de um tipo concreto e extraí-lo',
          'Criar um erro novo',
          'Recuperar de um panic',
        ],
        answer: 1,
        why: '`errors.As(err, &target)` procura o primeiro erro atribuível ao tipo de `target` e preenche-o.',
      },
      {
        q: 'Quando é aceitável usar panic?',
        options: [
          'Para validar input do utilizador',
          'Para erros de base de dados',
          'Para bugs e estados impossíveis, ou falhas fatais no arranque',
          'Sempre que for mais curto que devolver erro',
        ],
        answer: 2,
        why: 'Erros esperados são valores `error`. Panic é para o que não devia acontecer, como invariantes quebradas, ou funções `Must` no arranque.',
      },
    ],
  },
  {
    slug: 'lang-pacotes',
    part: INT,
    title: 'Pacotes, módulos e visibilidade',
    summary: 'Um pacote por directório, exportação por maiúscula, internal/, dependências e organização.',
    source: { label: 'How to Write Go Code', url: 'https://go.dev/doc/code' },
    blocks: [
      {
        type: 'p',
        text: 'Um **módulo** (definido pelo `go.mod`) é a unidade de versão e distribuição. Um **pacote** é um directório dentro do módulo: todos os ficheiros `.go` desse directório declaram o mesmo `package` e partilham o âmbito, incluindo identificadores não exportados. O caminho de import é o caminho do módulo mais o directório.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Estrutura típica',
        code: `example.com/shop          # go.mod: module example.com/shop
├── go.mod
├── cmd/
│   └── api/main.go       # package main -> binário "api"
├── internal/
│   ├── orders/orders.go  # package orders (só importável dentro de shop)
│   └── platform/db/db.go # package db
└── money/money.go        # package money (importável por qualquer módulo)`,
      },
      {
        type: 'p',
        text: 'Visibilidade decide-se pela primeira letra: `Order`, `Total()` e `Order.ID` são **exportados**; `order`, `total()` e `Order.items` só existem dentro do pacote. Não há `public`/`private`/`protected`. Um directório chamado `internal` acrescenta uma regra: o que está debaixo dele só pode ser importado por código com raiz no pai de `internal`. É a forma de ter APIs partilhadas no teu projecto sem as prometer ao mundo.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Exportar e importar',
        code: `// money/money.go
package money

type Cents int64

func FromEuros(e float64) Cents { return Cents(round(e * 100)) } // exportada

func round(f float64) float64 { return math.Round(f) }          // interna

// cmd/api/main.go
package main

import (
    "fmt"

    "example.com/shop/internal/orders"
    "example.com/shop/money"
)

func main() {
    fmt.Println(money.FromEuros(9.99), orders.Count())
}`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Dependências',
        code: `go get github.com/jackc/pgx/v5@latest  # adiciona/actualiza no go.mod
go mod tidy                            # remove o que não é usado, junta o que falta
go list -m all                         # lista o grafo de módulos
go doc money.FromEuros                 # documentação no terminal`,
      },
      {
        type: 'p',
        text: 'Nomes de pacote: curtos, minúsculos, sem underscores e sem repetir o que o pacote já diz. Quem chama lê `money.FromEuros`, não `money.MoneyFromEuros`. Evita pacotes `util` ou `common`: agrupam coisas sem relação e acabam importados por todos. Organiza por domínio (`orders`, `billing`) e não por camada técnica. No Laravel Go o módulo chama-se `app`, por isso verás imports como `app/models` e `app/handlers/users`.',
      },
      {
        type: 'note',
        text: 'Armadilhas: imports circulares são erro de compilação (se `a` importa `b`, `b` não pode importar `a`; extrai o que partilham para um terceiro pacote ou usa uma interface). E abusar de `func init()`: corre automaticamente ao importar, esconde efeitos laterais e torna os testes imprevisíveis. Prefere inicialização explícita chamada a partir de `main`.',
      },
    ],
    exercise: {
      prompt: 'Escreve o pacote `greet` com uma função exportada `Hello(name string) string` que devolve "Olá, " + o resultado de uma função interna `capitalize(name)` (não exportada, com `strings.ToUpper` na primeira letra).',
      starter: `package greet

func hello(name string) string {
    return "Olá, " + name
}`,
      checks: [
        { pattern: 'package\\s+greet\\b', hint: 'O ficheiro declara `package greet`.' },
        { pattern: 'func\\s+Hello\\s*\\(\\s*name\\s+string\\s*\\)\\s*string', hint: 'A função exportada é `func Hello(name string) string` (H maiúsculo).' },
        { pattern: 'func\\s+capitalize\\s*\\(\\s*\\w+\\s+string\\s*\\)\\s*string', hint: 'Cria a função interna `func capitalize(s string) string`.' },
        { pattern: 'return\\s+"Olá, "\\s*\\+\\s*capitalize\\(\\s*name\\s*\\)', hint: '`Hello` devolve `"Olá, " + capitalize(name)`.' },
        { pattern: 'strings\\.ToUpper\\(', hint: 'Usa `strings.ToUpper` em `capitalize`.' },
      ],
      solution: `package greet

import "strings"

func Hello(name string) string {
    return "Olá, " + capitalize(name)
}

func capitalize(s string) string {
    if s == "" {
        return s
    }
    return strings.ToUpper(s[:1]) + s[1:]
}`,
    },
    quiz: [
      {
        q: 'Quem pode importar `example.com/shop/internal/orders`?',
        options: [
          'Qualquer módulo',
          'Apenas código dentro de `example.com/shop/...`',
          'Apenas o pacote main',
          'Ninguém, internal é ignorado',
        ],
        answer: 1,
        why: 'Pacotes sob `internal/` só podem ser importados por código cuja raiz seja o directório pai de `internal`.',
      },
      {
        q: 'O que torna um identificador visível fora do pacote?',
        options: ['A palavra public', 'Começar por letra maiúscula', 'Estar no ficheiro com o nome do pacote', 'Ser declarado no init()'],
        answer: 1,
        why: 'Identificadores começados por maiúscula são exportados; a regra aplica-se a tipos, funções, campos, métodos e constantes.',
      },
    ],
  },
  {
    slug: 'lang-genericos',
    part: INT,
    title: 'Genéricos',
    summary: 'Parâmetros de tipo, constraints (any, comparable, ~int, cmp.Ordered) e os pacotes slices e maps.',
    source: { label: 'Tutorial: Getting started with generics', url: 'https://go.dev/doc/tutorial/generics' },
    blocks: [
      {
        type: 'p',
        text: 'Desde Go 1.18 as funções e os tipos podem ter **parâmetros de tipo**. Antes, uma função "para qualquer slice" exigia `interface{}` e type assertions, perdendo a verificação em compilação. Com genéricos escreves o algoritmo uma vez e o compilador verifica cada uso.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Funções genéricas',
        code: `func Map[T, U any](s []T, f func(T) U) []U {
    out := make([]U, 0, len(s))
    for _, v := range s {
        out = append(out, f(v))
    }
    return out
}

func Index[T comparable](s []T, x T) int { // comparable: suporta == e !=
    for i, v := range s {
        if v == x {
            return i
        }
    }
    return -1
}

lens := Map([]string{"go", "rust"}, func(s string) int { return len(s) }) // T e U inferidos
i := Index([]int{3, 5}, 5)`,
      },
      {
        type: 'p',
        text: 'Uma **constraint** é uma interface que diz o que o tipo tem de suportar. `any` aceita tudo (mas só permite atribuir e passar). `comparable` permite `==`. Para operadores como `<` ou `+` declaras uma união de tipos; o til em `~int` significa "qualquer tipo cujo tipo subjacente é int", o que inclui `type Cents int`. O pacote `cmp` (Go 1.21) já traz `cmp.Ordered`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Constraints e tipos genéricos',
        code: `type Number interface {
    ~int | ~int64 | ~float64
}

func Sum[T Number](xs []T) T {
    var total T
    for _, x := range xs {
        total += x
    }
    return total
}

func Max[T cmp.Ordered](a, b T) T {
    if a > b {
        return a
    }
    return b
}

type Stack[T any] struct {
    items []T
}

func (s *Stack[T]) Push(v T) { s.items = append(s.items, v) }

func (s *Stack[T]) Pop() (T, bool) {
    var zero T
    if len(s.items) == 0 {
        return zero, false
    }
    v := s.items[len(s.items)-1]
    s.items = s.items[:len(s.items)-1]
    return v, true
}

var st Stack[string]
st.Push("a")`,
      },
      {
        type: 'p',
        text: 'Na maioria dos casos não escreves genéricos, usas os da biblioteca standard. Os pacotes `slices` e `maps` (Go 1.21) cobrem as operações do dia-a-dia, e desde Go 1.23 funções como `maps.Keys` devolvem **iteradores** (`iter.Seq`) que se consomem com `range` ou com `slices.Collect`/`slices.Sorted`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'slices e maps',
        code: `nums := []int{3, 1, 2}
slices.Sort(nums)                     // [1 2 3]
slices.Contains(nums, 2)              // true
slices.Index(nums, 3)                 // 2
i, found := slices.BinarySearch(nums, 2)
slices.SortFunc(users, func(a, b User) int { return cmp.Compare(a.Name, b.Name) })

ages := map[string]int{"rui": 25, "ana": 30}
keys := slices.Sorted(maps.Keys(ages)) // Go 1.23: [ana rui]
for k, v := range maps.All(ages) {      // iterador sobre pares
    fmt.Println(k, v)
}
_, _, _ = i, found, keys`,
      },
      {
        type: 'p',
        text: 'O Laravel Go apoia-se nisto: `model.Query[T]()` usa um parâmetro de tipo para que as queries devolvam `[]T` já tipado, sem casts. Quando lá chegares, a sintaxe `Query[models.Post]()` vai ser só uma instanciação explícita de uma função genérica.',
      },
      {
        type: 'note',
        text: 'Limitações e excessos: métodos não podem declarar parâmetros de tipo próprios (só os do tipo receptor), por isso `func (s *Stack[T]) Map[U any]()` não compila; escreve uma função livre. E não generalizes cedo: se só há um tipo concreto, ou se uma interface com métodos resolve, prefere-a. Genéricos brilham em estruturas de dados e algoritmos sobre colecções.',
      },
    ],
    exercise: {
      prompt: 'Escreve `Filter[T any](s []T, keep func(T) bool) []T`, que devolve um novo slice só com os elementos para os quais `keep` devolve true, e `Sum[T Number](xs []T) T` usando a constraint `Number` (com `~int | ~float64`).',
      starter: `func FilterInts(s []int, keep func(int) bool) []int {
    return nil
}`,
      checks: [
        { pattern: 'func\\s+Filter\\s*\\[\\s*T\\s+any\\s*\\]\\s*\\(\\s*s\\s+\\[\\]T\\s*,\\s*keep\\s+func\\(\\s*T\\s*\\)\\s*bool\\s*\\)\\s*\\[\\]T', hint: 'Assinatura: `func Filter[T any](s []T, keep func(T) bool) []T`.' },
        { pattern: 'if\\s+keep\\(\\s*\\w+\\s*\\)', hint: 'Dentro do ciclo usa `if keep(v) { ... }`.' },
        { pattern: 'type\\s+Number\\s+interface\\s*\\{\\s*~int\\s*\\|\\s*~float64\\s*\\}', hint: 'Declara `type Number interface { ~int | ~float64 }`.' },
        { pattern: 'func\\s+Sum\\s*\\[\\s*T\\s+Number\\s*\\]\\s*\\(\\s*xs\\s+\\[\\]T\\s*\\)\\s*T', hint: 'Assinatura: `func Sum[T Number](xs []T) T`.' },
      ],
      solution: `func Filter[T any](s []T, keep func(T) bool) []T {
    var out []T
    for _, v := range s {
        if keep(v) {
            out = append(out, v)
        }
    }
    return out
}

type Number interface {
    ~int | ~float64
}

func Sum[T Number](xs []T) T {
    var total T
    for _, x := range xs {
        total += x
    }
    return total
}`,
    },
    quiz: [
      {
        q: 'O que significa `~int` numa constraint?',
        options: [
          'Apenas o tipo int',
          'Qualquer tipo cujo tipo subjacente é int, incluindo tipos definidos como `type Cents int`',
          'Qualquer inteiro com sinal',
          'Um int negado',
        ],
        answer: 1,
        why: 'O til inclui todos os tipos com aquele tipo subjacente. Sem ele, `type Cents int` não satisfaria a constraint.',
      },
      {
        q: 'Que constraint permite usar `==` em valores de T?',
        options: ['any', 'comparable', 'cmp.Ordered apenas', 'Nenhuma, == funciona sempre'],
        answer: 1,
        why: '`comparable` garante `==` e `!=`. `any` não, porque inclui slices, maps e funções, que não são comparáveis.',
      },
    ],
  },
  {
    slug: 'lang-testes',
    part: INT,
    title: 'Testes, subtests, benchmarks e fuzzing',
    summary: 'O pacote testing: testes table-driven, t.Run, helpers, benchmarks e fuzzing nativo.',
    source: { label: 'pkg.go.dev: testing', url: 'https://pkg.go.dev/testing' },
    blocks: [
      {
        type: 'p',
        text: 'Testes vivem em ficheiros `_test.go` no mesmo directório do código e correm com `go test`. Não há framework externo nem asserções mágicas: um teste é uma função `TestXxx(t *testing.T)` que chama `t.Errorf` ou `t.Fatalf` quando algo falha. `Errorf` regista e continua; `Fatalf` pára o teste actual.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Teste table-driven com subtests',
        code: `package calc

import "testing"

func TestAdd(t *testing.T) {
    tests := []struct {
        name string
        a, b int
        want int
    }{
        {"positivos", 2, 3, 5},
        {"com zero", 0, 7, 7},
        {"negativos", -2, -3, -5},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            t.Parallel() // seguro desde Go 1.22: tt é nova em cada iteração
            if got := Add(tt.a, tt.b); got != tt.want {
                t.Errorf("Add(%d, %d) = %d, want %d", tt.a, tt.b, got, tt.want)
            }
        })
    }
}`,
      },
      {
        type: 'p',
        text: 'O estilo **table-driven** separa os dados dos casos da lógica de verificação: acrescentar um caso é acrescentar uma linha. `t.Run` cria um subtest com nome próprio, que aparece no output e pode ser seleccionado com `-run`. As mensagens seguem o formato "got X, want Y", para que uma falha se perceba sem abrir o código.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Helpers, cleanup e ficheiros temporários',
        code: `func newTestStore(t *testing.T) *Store {
    t.Helper()                 // falhas apontam para a linha de quem chamou
    dir := t.TempDir()         // apagado automaticamente no fim
    s, err := Open(dir)
    if err != nil {
        t.Fatalf("open: %v", err)
    }
    t.Cleanup(func() { s.Close() })
    return s
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Benchmarks e fuzzing',
        code: `func BenchmarkAdd(b *testing.B) {
    for b.Loop() {   // Go 1.24+; em versões anteriores: for i := 0; i < b.N; i++
        Add(2, 3)
    }
}

func FuzzReverse(f *testing.F) {
    f.Add("hello")           // corpus inicial
    f.Fuzz(func(t *testing.T, s string) {
        if Reverse(Reverse(s)) != s {
            t.Errorf("dupla inversão alterou %q", s)
        }
    })
}`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Correr',
        code: `go test ./...                         # todos os pacotes
go test -run 'TestAdd/negativos' ./calc # um subtest
go test -v -count=1 ./...             # verboso, sem cache
go test -race ./...                   # com detector de data races
go test -cover ./...                  # cobertura
go test -bench=. -benchmem ./calc     # benchmarks com alocações
go test -fuzz=FuzzReverse ./calc      # fuzzing até o parares`,
      },
      {
        type: 'note',
        text: 'Armadilhas: chamar `t.Fatal` a partir de uma goroutine criada pelo teste não pára o teste (só funciona na goroutine do teste; usa `t.Error` e sincroniza). Testes que dependem da ordem dos maps ou do relógio real ficam intermitentes. E o cache de `go test` pode mostrar "(cached)": usa `-count=1` quando o teste depende de algo externo.',
      },
    ],
    exercise: {
      prompt: 'Escreve `TestAdd` em estilo table-driven: um slice de structs com `name`, `a`, `b` e `want`, um ciclo `range` e um `t.Run(tt.name, ...)` que chama `t.Errorf` quando `Add(tt.a, tt.b) != tt.want`.',
      starter: `func TestAdd(t *testing.T) {
    if Add(2, 3) != 5 {
        t.Error("falhou")
    }
}`,
      checks: [
        { pattern: 'tests\\s*:=\\s*\\[\\]struct\\s*\\{', hint: 'Cria a tabela com `tests := []struct{ ... }{ ... }`.' },
        { pattern: 'for\\s+_\\s*,\\s*tt\\s*:=\\s*range\\s+tests', hint: 'Percorre com `for _, tt := range tests`.' },
        { pattern: 't\\.Run\\(\\s*tt\\.name\\s*,\\s*func\\s*\\(\\s*t\\s+\\*testing\\.T\\s*\\)', hint: 'Cria um subtest com `t.Run(tt.name, func(t *testing.T) { ... })`.' },
        { pattern: 'Add\\(\\s*tt\\.a\\s*,\\s*tt\\.b\\s*\\)', hint: 'Chama `Add(tt.a, tt.b)`.' },
        { pattern: 't\\.Errorf\\(', hint: 'Reporta falhas com `t.Errorf("... got %d, want %d", ...)`.' },
      ],
      solution: `func TestAdd(t *testing.T) {
    tests := []struct {
        name string
        a, b int
        want int
    }{
        {"positivos", 2, 3, 5},
        {"negativos", -2, -3, -5},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            if got := Add(tt.a, tt.b); got != tt.want {
                t.Errorf("Add(%d, %d) = %d, want %d", tt.a, tt.b, got, tt.want)
            }
        })
    }
}`,
    },
    quiz: [
      {
        q: 'Qual é a diferença entre `t.Errorf` e `t.Fatalf`?',
        options: [
          'Nenhuma',
          'Errorf marca a falha e continua; Fatalf marca e pára o teste actual',
          'Fatalf termina todo o processo go test',
          'Errorf não marca o teste como falhado',
        ],
        answer: 1,
        why: '`Fatalf` chama `FailNow`, que pára o teste (ou subtest) actual; os restantes testes continuam a correr.',
      },
      {
        q: 'Que flag activa o detector de data races?',
        options: ['-race', '-v', '-cover', '-sync'],
        answer: 0,
        why: '`go test -race` (e também `go run -race`/`go build -race`) instrumenta o código para detectar acessos concorrentes não sincronizados.',
      },
    ],
  },
]

const avancado: Lesson[] = [
  {
    slug: 'lang-goroutines',
    part: AVA,
    title: 'Goroutines e channels',
    summary: 'Concorrência com goroutines, channels com e sem buffer, close, range e pipelines.',
    source: { label: 'A Tour of Go: Concurrency', url: 'https://go.dev/tour/concurrency/1' },
    blocks: [
      {
        type: 'p',
        text: 'Uma **goroutine** é uma função a correr concorrentemente, gerida pelo runtime de Go e não pelo sistema operativo. Começa com poucos KB de stack que crescem conforme preciso, por isso lançar dezenas de milhares é normal. Basta o prefixo `go` numa chamada. O `net/http` cria uma goroutine por pedido, e é por isso que o teu handler (e o do Laravel Go) corre concorrentemente com outros.',
      },
      {
        type: 'p',
        text: 'Goroutines comunicam por **channels**: condutas tipadas onde uma envia (`ch <- v`) e outra recebe (`v := <-ch`). O lema é "não comuniques partilhando memória; partilha memória comunicando". Num channel **sem buffer**, o envio bloqueia até alguém receber: é um ponto de sincronização. Com **buffer**, o envio só bloqueia quando o buffer está cheio.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Primeiros passos',
        code: `func main() {
    ch := make(chan string) // sem buffer

    go func() {
        time.Sleep(100 * time.Millisecond)
        ch <- "pronto" // bloqueia até main receber
    }()

    msg := <-ch // bloqueia até chegar um valor
    fmt.Println(msg)

    jobs := make(chan int, 3) // buffer de 3
    jobs <- 1
    jobs <- 2                 // não bloqueia: há espaço
    fmt.Println(len(jobs), cap(jobs))
}`,
      },
      {
        type: 'p',
        text: '`close(ch)` sinaliza que não vêm mais valores. Quem recebe continua a obter os valores em buffer e depois o zero value, com `v, ok := <-ch` a devolver `ok == false`. `for v := range ch` termina sozinho quando o channel é fechado. Tipos direccionais (`chan<- int` só envia, `<-chan int` só recebe) documentam e garantem em compilação quem faz o quê.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Pipeline gerador → quadrado → consumidor',
        code: `func generate(n int) <-chan int {
    out := make(chan int)
    go func() {
        defer close(out) // quem envia é quem fecha
        for i := range n {
            out <- i
        }
    }()
    return out
}

func square(in <-chan int) <-chan int {
    out := make(chan int)
    go func() {
        defer close(out)
        for v := range in {
            out <- v * v
        }
    }()
    return out
}

for v := range square(generate(5)) {
    fmt.Println(v) // 0 1 4 9 16
}`,
      },
      {
        type: 'p',
        text: 'Um padrão muito comum é o **worker pool**: N goroutines a ler do mesmo channel de trabalhos limitam a concorrência (por exemplo, no máximo 10 pedidos simultâneos a uma API externa). Antes de lançares uma goroutine, pergunta sempre: como e quando é que ela termina?',
      },
      {
        type: 'note',
        text: 'Armadilhas: enviar para um channel fechado ou fechá-lo duas vezes causa panic, por isso só quem envia fecha. Enviar ou receber num channel `nil` bloqueia para sempre. Se todas as goroutines ficam bloqueadas, o runtime aborta com "all goroutines are asleep - deadlock!". E a mais traiçoeira, a **goroutine leak**: uma goroutine bloqueada num envio que ninguém vai receber fica viva até o processo morrer. `main` também não espera pelas goroutines: quando `main` retorna, o programa termina.',
      },
    ],
    exercise: {
      prompt: 'Implementa `generate(n int) <-chan int`: cria um channel de `int`, lança uma goroutine que envia `0..n-1` e fecha o channel com `defer close(...)`, e devolve-o. Depois, em `sumAll`, consome-o com `for v := range ...`.',
      starter: `func generate(n int) []int {
    out := []int{}
    for i := 0; i < n; i++ {
        out = append(out, i)
    }
    return out
}

func sumAll(n int) int {
    total := 0
    for _, v := range generate(n) {
        total += v
    }
    return total
}`,
      checks: [
        { pattern: 'func\\s+generate\\s*\\(\\s*n\\s+int\\s*\\)\\s*<-chan\\s+int', hint: 'A assinatura é `func generate(n int) <-chan int`.' },
        { pattern: 'make\\(\\s*chan\\s+int', hint: 'Cria o channel com `make(chan int)`.' },
        { pattern: 'go\\s+func\\s*\\(\\s*\\)\\s*\\{', hint: 'Lança a produção numa goroutine: `go func() { ... }()`.' },
        { pattern: 'defer\\s+close\\(\\s*\\w+\\s*\\)', hint: 'Fecha o channel na goroutine que envia, com `defer close(out)`.' },
        { pattern: 'for\\s+\\w+\\s*:=\\s*range\\s+generate\\(\\s*n\\s*\\)', hint: 'Em `sumAll`, consome com `for v := range generate(n)`.' },
      ],
      solution: `func generate(n int) <-chan int {
    out := make(chan int)
    go func() {
        defer close(out)
        for i := range n {
            out <- i
        }
    }()
    return out
}

func sumAll(n int) int {
    total := 0
    for v := range generate(n) {
        total += v
    }
    return total
}`,
    },
    quiz: [
      {
        q: 'Num channel sem buffer, quando é que `ch <- v` retorna?',
        options: [
          'Imediatamente',
          'Quando outra goroutine recebe o valor',
          'Quando o channel é fechado',
          'Depois de um timeout por omissão',
        ],
        answer: 1,
        why: 'Sem buffer, envio e recepção sincronizam: o emissor espera pelo receptor (e vice-versa).',
      },
      {
        q: 'Quem deve fechar um channel?',
        options: ['O receptor', 'O emissor', 'Qualquer um', 'O garbage collector'],
        answer: 1,
        why: 'Só o emissor sabe que não há mais valores. Fechar do lado do receptor arrisca um panic quando o emissor enviar a seguir.',
      },
      {
        q: 'O que acontece a uma goroutine bloqueada para sempre a enviar para um channel que ninguém lê?',
        options: ['O GC elimina-a', 'Dá panic após 30s', 'Fica viva e ocupa memória: é uma goroutine leak', 'O runtime fecha o channel'],
        answer: 2,
        why: 'Goroutines bloqueadas não são recolhidas. Se o resto do programa continua a correr, não há deadlock detectado, apenas uma fuga.',
      },
    ],
  },
  {
    slug: 'lang-sync',
    part: AVA,
    title: 'select, sync e o race detector',
    summary: 'Multiplexar channels com select, coordenar com WaitGroup, proteger estado com Mutex e Once.',
    source: { label: 'pkg.go.dev: sync', url: 'https://pkg.go.dev/sync' },
    blocks: [
      {
        type: 'p',
        text: '`select` espera em vários channels ao mesmo tempo e executa o primeiro caso que estiver pronto (se vários estiverem, escolhe um ao acaso). Com `default` torna-se não-bloqueante. Combinado com `time.After` dá timeouts; combinado com um channel de "parar" dá cancelamento, que na próxima lição vem do `context`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'select',
        code: `select {
case msg := <-results:
    fmt.Println("resultado:", msg)
case err := <-errs:
    fmt.Println("erro:", err)
case <-time.After(2 * time.Second):
    fmt.Println("timeout")
}

select {
case queue <- job:
    // enfileirado
default:
    // fila cheia: rejeita em vez de bloquear
}`,
      },
      {
        type: 'p',
        text: 'Channels são óptimos para passar dados e sinais. Para proteger estado partilhado (um contador, uma cache), o pacote `sync` é mais simples e mais rápido. `sync.WaitGroup` espera que um grupo de goroutines termine. `sync.Mutex` garante exclusão mútua; `sync.RWMutex` permite muitos leitores ou um escritor. `sync.Once` executa algo uma única vez, mesmo com chamadas concorrentes.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'WaitGroup e Mutex',
        code: `type SafeCounter struct {
    mu sync.Mutex
    m  map[string]int
}

func (c *SafeCounter) Inc(key string) {
    c.mu.Lock()
    defer c.mu.Unlock()
    c.m[key]++
}

func main() {
    c := SafeCounter{m: make(map[string]int)}
    var wg sync.WaitGroup
    for range 100 {
        wg.Add(1) // antes de lançar a goroutine
        go func() {
            defer wg.Done()
            c.Inc("hits")
        }()
    }
    wg.Wait()
    fmt.Println(c.m["hits"]) // sempre 100
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Once, OnceValue e atomic',
        code: `var (
    cfgOnce sync.Once
    cfg     *Config
)

func GetConfig() *Config {
    cfgOnce.Do(func() { cfg = loadConfig() })
    return cfg
}

var getDB = sync.OnceValue(func() *sql.DB { return mustOpen() }) // Go 1.21

var requests atomic.Int64 // sync/atomic, para contadores simples
requests.Add(1)`,
      },
      {
        type: 'p',
        text: 'Uma **data race** acontece quando duas goroutines acedem à mesma variável, pelo menos uma escreve, e não há sincronização. O resultado é indefinido, e pode correr bem mil vezes antes de falhar em produção. O **race detector** instrumenta o binário e reporta a race com as duas stacks. Corre os testes com `-race` no CI, sempre.',
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Race detector',
        code: `go test -race ./...
go run -race .
# WARNING: DATA RACE
# Write at 0x00c000... by goroutine 7: ...
# Previous read at 0x00c000... by goroutine 6: ...`,
      },
      {
        type: 'note',
        text: 'Armadilhas: copiar uma struct que contém `sync.Mutex` (receiver por valor, por exemplo) copia o lock e quebra a exclusão; o `go vet` avisa (copylocks). Chamar `wg.Add` dentro da goroutine é uma race com `wg.Wait`. Maps normais não suportam escrita concorrente: o runtime pode abortar com "concurrent map writes". Em Go 1.25+ existe também `wg.Go(func() { ... })`, que faz o `Add`/`Done` por ti.',
      },
    ],
    exercise: {
      prompt: 'Completa `SafeCounter`: adiciona um campo `mu sync.Mutex`, protege `Inc` com `Lock` e `defer Unlock`, e em `CountTo` usa um `sync.WaitGroup` (`Add(1)` antes de cada `go`, `defer wg.Done()` dentro, `wg.Wait()` no fim).',
      starter: `type SafeCounter struct {
    n int
}

func (c *SafeCounter) Inc() {
    c.n++
}

func CountTo(total int) int {
    c := &SafeCounter{}
    for range total {
        go c.Inc()
    }
    return c.n
}`,
      checks: [
        { pattern: 'mu\\s+sync\\.(RW)?Mutex', hint: 'Adiciona o campo `mu sync.Mutex` à struct.' },
        { pattern: 'c\\.mu\\.Lock\\(\\s*\\)\\s*defer\\s+c\\.mu\\.Unlock\\(\\s*\\)', hint: 'Em `Inc`: `c.mu.Lock()` seguido de `defer c.mu.Unlock()`.' },
        { pattern: 'var\\s+wg\\s+sync\\.WaitGroup', hint: 'Declara `var wg sync.WaitGroup`.' },
        { pattern: 'wg\\.Add\\(\\s*1\\s*\\)\\s*go\\s+func', hint: 'Chama `wg.Add(1)` imediatamente antes de `go func() { ... }()`.' },
        { pattern: 'defer\\s+wg\\.Done\\(\\s*\\)[\\s\\S]*wg\\.Wait\\(\\s*\\)', hint: 'Usa `defer wg.Done()` na goroutine e `wg.Wait()` antes de devolver.' },
      ],
      solution: `type SafeCounter struct {
    mu sync.Mutex
    n  int
}

func (c *SafeCounter) Inc() {
    c.mu.Lock()
    defer c.mu.Unlock()
    c.n++
}

func CountTo(total int) int {
    c := &SafeCounter{}
    var wg sync.WaitGroup
    for range total {
        wg.Add(1)
        go func() {
            defer wg.Done()
            c.Inc()
        }()
    }
    wg.Wait()
    return c.n
}`,
    },
    quiz: [
      {
        q: 'O que faz um `select` com `default` quando nenhum channel está pronto?',
        options: ['Bloqueia', 'Executa o default imediatamente', 'Dá panic', 'Escolhe um channel ao acaso e bloqueia nele'],
        answer: 1,
        why: 'Com `default`, o select nunca bloqueia: se nenhum caso está pronto, corre o default.',
      },
      {
        q: 'Porque é que `wg.Add(1)` deve ser chamado antes do `go` e não dentro da goroutine?',
        options: [
          'Por estilo',
          'Porque `wg.Wait()` pode correr antes de a goroutine chamar Add e retornar cedo demais',
          'Porque Add não é thread-safe',
          'Porque Done tem de vir antes de Add',
        ],
        answer: 1,
        why: 'Se o Add estiver na goroutine, o Wait pode ver o contador a zero e retornar antes de as goroutines começarem.',
      },
    ],
  },
  {
    slug: 'lang-context',
    part: AVA,
    title: 'context: cancelamento, timeouts e propagação',
    summary: 'Propagar prazos e cancelamento por toda a cadeia de chamadas com context.Context.',
    source: { label: 'Go Blog: Go Concurrency Patterns: Context', url: 'https://go.dev/blog/context' },
    blocks: [
      {
        type: 'p',
        text: 'Um pedido HTTP chega, consulta a base de dados e chama outra API. Se o cliente desiste a meio, ou se o prazo de 2 segundos se esgota, todo esse trabalho devia parar. `context.Context` é o mecanismo standard para isso: transporta um **sinal de cancelamento**, um **prazo** opcional e valores com âmbito de pedido, ao longo de toda a cadeia de chamadas e entre goroutines.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Criar contexts',
        code: `ctx := context.Background() // raiz: em main, testes, inicialização

ctx, cancel := context.WithCancel(ctx)
defer cancel() // liberta recursos; chamar várias vezes é seguro

ctx, cancel = context.WithTimeout(ctx, 2*time.Second)
defer cancel()

deadline, ok := ctx.Deadline()
_ = deadline
_ = ok

// num servidor HTTP o context já vem no pedido e é cancelado
// quando o cliente fecha a ligação
func handler(w http.ResponseWriter, r *http.Request) {
    ctx := r.Context()
    _ = ctx
}`,
      },
      {
        type: 'p',
        text: 'Contexts formam uma árvore: cada `With...` cria um filho. Cancelar um pai cancela todos os filhos, mas nunca o contrário. Por convenção o context é sempre o **primeiro parâmetro**, chamado `ctx`, e passa-se explicitamente; não se guarda dentro de structs. As APIs standard já o aceitam: `db.QueryContext`, `http.NewRequestWithContext`, `exec.CommandContext`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Respeitar o cancelamento',
        code: `func slowWork(ctx context.Context) (string, error) {
    select {
    case <-time.After(3 * time.Second): // simula trabalho demorado
        return "feito", nil
    case <-ctx.Done(): // fechado quando o ctx é cancelado ou expira
        return "", ctx.Err() // context.Canceled ou context.DeadlineExceeded
    }
}

func fetch(ctx context.Context, url string) (*http.Response, error) {
    req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
    if err != nil {
        return nil, err
    }
    return http.DefaultClient.Do(req) // aborta se ctx for cancelado
}

ctx, cancel := context.WithTimeout(context.Background(), time.Second)
defer cancel()
_, err := slowWork(ctx)
fmt.Println(errors.Is(err, context.DeadlineExceeded)) // true`,
      },
      {
        type: 'p',
        text: '`context.WithValue` transporta dados com âmbito de pedido (ID do pedido, utilizador autenticado, trace). Usa uma chave de um tipo não exportado para evitar colisões entre pacotes, e não o uses para passar dependências ou parâmetros opcionais: isso esconde-os da assinatura. Quando chegares ao Laravel Go, repara que as operações do ORM recebem o pedido (`r`): é a forma de levar o âmbito do pedido até à base de dados, e por baixo continua a estar o `net/http` com o seu `r.Context()`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Valores com chave privada',
        code: `type ctxKey int

const requestIDKey ctxKey = 0

func WithRequestID(ctx context.Context, id string) context.Context {
    return context.WithValue(ctx, requestIDKey, id)
}

func RequestID(ctx context.Context) (string, bool) {
    id, ok := ctx.Value(requestIDKey).(string)
    return id, ok
}`,
      },
      {
        type: 'note',
        text: 'Armadilhas: esquecer o `defer cancel()` deixa timers e goroutines vivos até o pai ser cancelado (o `go vet` avisa: lostcancel). Usar `context.Background()` no meio de um handler corta a propagação: o trabalho continua mesmo depois de o cliente desistir. E para trabalho que deve sobreviver ao pedido (enviar um email depois de responder) usa `context.WithoutCancel(ctx)` (Go 1.21), que mantém os valores mas ignora o cancelamento do pai.',
      },
    ],
    exercise: {
      prompt: 'Completa `slowWork(ctx context.Context) error` com um `select` que espera `time.After(3 * time.Second)` ou `<-ctx.Done()` (devolvendo `ctx.Err()`). Em `run`, cria um context com `context.WithTimeout` de 1 segundo e faz `defer cancel()`.',
      starter: `func slowWork() error {
    time.Sleep(3 * time.Second)
    return nil
}

func run() error {
    return slowWork()
}`,
      checks: [
        { pattern: 'func\\s+slowWork\\s*\\(\\s*ctx\\s+context\\.Context\\s*\\)\\s*error', hint: 'O context é o primeiro parâmetro: `func slowWork(ctx context.Context) error`.' },
        { pattern: 'case\\s*<-\\s*ctx\\.Done\\(\\s*\\)\\s*:\\s*return\\s+ctx\\.Err\\(\\s*\\)', hint: 'Trata `case <-ctx.Done(): return ctx.Err()`.' },
        { pattern: 'case\\s*<-\\s*time\\.After\\(', hint: 'O outro caso é `case <-time.After(3 * time.Second):`.' },
        { pattern: 'ctx\\s*,\\s*cancel\\s*:=\\s*context\\.WithTimeout\\(\\s*context\\.Background\\(\\s*\\)\\s*,\\s*(1\\s*\\*\\s*)?time\\.Second\\s*\\)', hint: 'Cria `ctx, cancel := context.WithTimeout(context.Background(), time.Second)`.' },
        { pattern: 'defer\\s+cancel\\(\\s*\\)', hint: 'Não te esqueças de `defer cancel()`.' },
      ],
      solution: `func slowWork(ctx context.Context) error {
    select {
    case <-time.After(3 * time.Second):
        return nil
    case <-ctx.Done():
        return ctx.Err()
    }
}

func run() error {
    ctx, cancel := context.WithTimeout(context.Background(), time.Second)
    defer cancel()
    return slowWork(ctx)
}`,
    },
    quiz: [
      {
        q: 'Cancelar um context filho cancela o pai?',
        options: ['Sim', 'Não, o cancelamento só se propaga do pai para os filhos', 'Só se for WithTimeout', 'Só em servidores HTTP'],
        answer: 1,
        why: 'A árvore de contexts propaga cancelamento para baixo. Um filho cancelado não afecta o pai nem os irmãos.',
      },
      {
        q: 'O que devolve `ctx.Err()` depois de um `WithTimeout` expirar?',
        options: ['nil', 'context.Canceled', 'context.DeadlineExceeded', 'io.EOF'],
        answer: 2,
        why: 'Quando o prazo passa, `Err()` devolve `context.DeadlineExceeded`; com `cancel()` explícito seria `context.Canceled`.',
      },
      {
        q: 'Onde deve ficar o context numa função?',
        options: ['Num campo da struct', 'Numa variável global', 'Como primeiro parâmetro, `ctx context.Context`', 'Como último parâmetro opcional'],
        answer: 2,
        why: 'A convenção (seguida pela biblioteca standard) é passá-lo explicitamente como primeiro parâmetro.',
      },
    ],
  },
  {
    slug: 'lang-http',
    part: AVA,
    title: 'net/http: servidor, routing, JSON e middleware',
    summary: 'ServeMux com padrões de método e {param} (Go 1.22), encoding/json, middleware e um servidor robusto.',
    source: { label: 'Go Blog: Routing Enhancements for Go 1.22', url: 'https://go.dev/blog/routing-enhancements' },
    blocks: [
      {
        type: 'p',
        text: 'A biblioteca standard tem um servidor HTTP de produção. Tudo gira à volta de uma interface com um método: `http.Handler`, com `ServeHTTP(w http.ResponseWriter, r *http.Request)`. `http.HandlerFunc` adapta uma função normal a essa interface. O Laravel Go está construído por cima disto, por isso perceber `net/http` é perceber o que acontece debaixo dos teus handlers.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Routing com ServeMux (Go 1.22+)',
        code: `mux := http.NewServeMux()

mux.HandleFunc("GET /users", listUsers)
mux.HandleFunc("GET /users/{id}", showUser)        // wildcard de um segmento
mux.HandleFunc("POST /users", createUser)
mux.HandleFunc("GET /files/{path...}", serveFile)  // resto do caminho
mux.HandleFunc("GET /{$}", home)                   // só "/" exacto

func showUser(w http.ResponseWriter, r *http.Request) {
    id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
    if err != nil {
        http.Error(w, "id inválido", http.StatusBadRequest)
        return
    }
    fmt.Fprintf(w, "user %d", id)
}`,
      },
      {
        type: 'p',
        text: 'Desde Go 1.22, um padrão pode começar pelo método e ter wildcards `{nome}`, lidos com `r.PathValue`. Quando dois padrões coincidem, ganha o **mais específico** (`/users/new` vence `/users/{id}`), independentemente da ordem de registo. Um pedido com método errado recebe `405 Method Not Allowed` automaticamente. Antes disto, era preciso um router externo para quase tudo.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'JSON de entrada e saída',
        code: `type CreateUserInput struct {
    Name  string \`json:"name"\`
    Email string \`json:"email"\`
}

type UserDTO struct {
    ID    int64  \`json:"id"\`
    Name  string \`json:"name"\`
    Email string \`json:"email,omitempty"\`
}

func createUser(w http.ResponseWriter, r *http.Request) {
    r.Body = http.MaxBytesReader(w, r.Body, 1<<20) // limita o corpo a 1 MB
    var in CreateUserInput
    dec := json.NewDecoder(r.Body)
    dec.DisallowUnknownFields()
    if err := dec.Decode(&in); err != nil {
        http.Error(w, "JSON inválido", http.StatusBadRequest)
        return
    }

    out := UserDTO{ID: 1, Name: in.Name, Email: in.Email}
    w.Header().Set("Content-Type", "application/json") // headers antes de escrever
    w.WriteHeader(http.StatusCreated)
    json.NewEncoder(w).Encode(out)
}`,
      },
      {
        type: 'p',
        text: 'Middleware em Go é apenas uma função `func(http.Handler) http.Handler`: recebe o próximo handler e devolve outro que faz algo antes e/ou depois de o chamar. Como são funções, compõem-se por embrulho: `logging(auth(mux))`. O Laravel Go diz usar o middleware padrão de Go, e até no handler vais reencontrar `r.PathValue("post")`: o que aprendes aqui transfere-se directamente.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Middleware e servidor com timeouts',
        code: `func logging(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        start := time.Now()
        next.ServeHTTP(w, r)
        slog.Info("request", "method", r.Method, "path", r.URL.Path, "took", time.Since(start))
    })
}

func main() {
    mux := http.NewServeMux()
    mux.HandleFunc("GET /users/{id}", showUser)

    srv := &http.Server{
        Addr:              ":8080",
        Handler:           logging(mux),
        ReadHeaderTimeout: 5 * time.Second,
        WriteTimeout:      10 * time.Second,
        IdleTimeout:       60 * time.Second,
    }

    go func() {
        if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
            log.Fatal(err)
        }
    }()

    stop := make(chan os.Signal, 1)
    signal.Notify(stop, os.Interrupt)
    <-stop

    ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
    defer cancel()
    srv.Shutdown(ctx) // termina os pedidos em curso antes de sair
}`,
      },
      {
        type: 'note',
        text: 'Armadilhas: esquecer o `return` depois de `http.Error` faz o handler continuar e escrever lixo na resposta. Definir headers depois de `WriteHeader` ou do primeiro `Write` não tem efeito. Usar `http.ListenAndServe` directamente em produção deixa o servidor sem timeouts, vulnerável a clientes lentos. E não registes o mesmo padrão duas vezes: o `ServeMux` entra em panic ao detectar conflitos.',
      },
    ],
    exercise: {
      prompt: 'Regista `GET /users/{id}` num `http.NewServeMux()` com `mux.HandleFunc`, lê o id com `r.PathValue("id")` no handler, e escreve um middleware `logging(next http.Handler) http.Handler` que chama `next.ServeHTTP(w, r)`.',
      starter: `func showUser(w http.ResponseWriter, r *http.Request) {
    id := strings.TrimPrefix(r.URL.Path, "/users/")
    fmt.Fprintln(w, id)
}

func routes() http.Handler {
    mux := http.NewServeMux()
    mux.HandleFunc("/users/", showUser)
    return mux
}`,
      checks: [
        { pattern: 'mux\\.HandleFunc\\(\\s*"GET /users/\\{id\\}"\\s*,\\s*showUser\\s*\\)', hint: 'Regista com `mux.HandleFunc("GET /users/{id}", showUser)`.' },
        { pattern: 'r\\.PathValue\\(\\s*"id"\\s*\\)', hint: 'Lê o parâmetro com `r.PathValue("id")`.' },
        { pattern: 'func\\s+logging\\s*\\(\\s*next\\s+http\\.Handler\\s*\\)\\s*http\\.Handler', hint: 'O middleware é `func logging(next http.Handler) http.Handler`.' },
        { pattern: 'http\\.HandlerFunc\\(\\s*func\\s*\\(\\s*w\\s+http\\.ResponseWriter\\s*,\\s*r\\s+\\*http\\.Request\\s*\\)', hint: 'Devolve `http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { ... })`.' },
        { pattern: 'next\\.ServeHTTP\\(\\s*w\\s*,\\s*r\\s*\\)', hint: 'Dentro do middleware chama `next.ServeHTTP(w, r)`.' },
      ],
      solution: `func showUser(w http.ResponseWriter, r *http.Request) {
    id := r.PathValue("id")
    fmt.Fprintln(w, id)
}

func logging(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        start := time.Now()
        next.ServeHTTP(w, r)
        log.Printf("%s %s %v", r.Method, r.URL.Path, time.Since(start))
    })
}

func routes() http.Handler {
    mux := http.NewServeMux()
    mux.HandleFunc("GET /users/{id}", showUser)
    return logging(mux)
}`,
    },
    quiz: [
      {
        q: 'Com `GET /users/{id}` e `GET /users/new` registados, que handler recebe `GET /users/new`?',
        options: [
          'O que foi registado primeiro',
          'O de `/users/new`, por ser mais específico',
          'O de `/users/{id}` com id="new"',
          'Nenhum: o registo entra em panic por conflito',
        ],
        answer: 1,
        why: 'O ServeMux do Go 1.22 escolhe o padrão mais específico, independentemente da ordem de registo.',
      },
      {
        q: 'Qual é a forma de um middleware em net/http?',
        options: [
          'func(w http.ResponseWriter, r *http.Request) error',
          'func(http.Handler) http.Handler',
          'interface{ Before(); After() }',
          'func(ctx context.Context) http.Handler',
        ],
        answer: 1,
        why: 'Um middleware recebe o próximo handler e devolve um novo handler que o embrulha.',
      },
    ],
  },
  {
    slug: 'lang-database-sql',
    part: AVA,
    title: 'database/sql: queries, transacções e pooling',
    summary: 'O pool sql.DB, QueryContext/Scan, erros de linhas, transacções, prepared statements e limites do pool.',
    source: { label: 'Tutorial: Accessing a relational database', url: 'https://go.dev/doc/tutorial/database-access' },
    blocks: [
      {
        type: 'p',
        text: '`database/sql` define uma API comum; o **driver** de cada base de dados regista-se com um import de efeito lateral. `sql.Open` não abre ligações: valida argumentos e devolve um `*sql.DB`, que é um **pool** de ligações seguro para uso concorrente. Cria-o uma vez no arranque e partilha-o; nunca o abras por pedido.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Abrir e configurar o pool',
        code: `import (
    "database/sql"

    _ "github.com/jackc/pgx/v5/stdlib" // regista o driver "pgx"
)

func openDB(ctx context.Context, dsn string) (*sql.DB, error) {
    db, err := sql.Open("pgx", dsn)
    if err != nil {
        return nil, err
    }
    db.SetMaxOpenConns(25)                  // limite total de ligações
    db.SetMaxIdleConns(25)                  // ligações mantidas em espera
    db.SetConnMaxLifetime(30 * time.Minute) // recicla ligações antigas

    if err := db.PingContext(ctx); err != nil { // aqui sim, liga-se
        db.Close()
        return nil, err
    }
    return db, nil
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Uma linha e várias linhas',
        code: `func GetUser(ctx context.Context, db *sql.DB, id int64) (User, error) {
    var u User
    err := db.QueryRowContext(ctx,
        "SELECT id, name, email FROM users WHERE id = $1", id, // placeholder, nunca concatenação
    ).Scan(&u.ID, &u.Name, &u.Email)
    if errors.Is(err, sql.ErrNoRows) {
        return User{}, ErrNotFound
    }
    return u, err
}

func ListUsers(ctx context.Context, db *sql.DB) ([]User, error) {
    rows, err := db.QueryContext(ctx, "SELECT id, name, email FROM users ORDER BY id")
    if err != nil {
        return nil, err
    }
    defer rows.Close() // devolve a ligação ao pool

    var users []User
    for rows.Next() {
        var u User
        if err := rows.Scan(&u.ID, &u.Name, &u.Email); err != nil {
            return nil, err
        }
        users = append(users, u)
    }
    return users, rows.Err() // erros que interromperam a iteração
}`,
      },
      {
        type: 'p',
        text: 'Os argumentos passam-se separados do SQL e o driver envia-os como parâmetros: é isto que te protege de SQL injection. A sintaxe dos placeholders depende do driver (`$1` em PostgreSQL, `?` em MySQL e SQLite). Colunas que podem ser `NULL` precisam de `sql.NullString`, `sql.Null[T]` (Go 1.22) ou de um ponteiro, senão o `Scan` falha.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Transacções e prepared statements',
        code: `func Transfer(ctx context.Context, db *sql.DB, from, to, cents int64) error {
    tx, err := db.BeginTx(ctx, nil)
    if err != nil {
        return err
    }
    defer tx.Rollback() // sem efeito se o Commit já tiver acontecido

    if _, err := tx.ExecContext(ctx,
        "UPDATE accounts SET balance = balance - $1 WHERE id = $2", cents, from); err != nil {
        return err
    }
    if _, err := tx.ExecContext(ctx,
        "UPDATE accounts SET balance = balance + $1 WHERE id = $2", cents, to); err != nil {
        return err
    }
    return tx.Commit()
}

stmt, err := db.PrepareContext(ctx, "INSERT INTO events (name) VALUES ($1)")
if err != nil {
    return err
}
defer stmt.Close()
for _, name := range names {
    if _, err := stmt.ExecContext(ctx, name); err != nil {
        return err
    }
}`,
      },
      {
        type: 'p',
        text: 'Repara que tudo recebe `ctx`: se o pedido HTTP for cancelado, a query é cancelada na base de dados. O ORM do Laravel Go esconde este código repetitivo, mas por baixo há um pool como este, e os mesmos conceitos (transacções, `ErrNoRows`, limites de ligações) continuam a aplicar-se.',
      },
      {
        type: 'note',
        text: 'Armadilhas: esquecer `rows.Close()` (ou sair do ciclo cedo sem ele) prende a ligação e esgota o pool, e a aplicação fica pendurada à espera de ligações. Não verificar `rows.Err()` esconde erros a meio da leitura. Dentro de uma transacção, usa sempre `tx` e não `db`: uma query feita com `db` corre noutra ligação, fora da transacção.',
      },
    ],
    exercise: {
      prompt: 'Implementa `ListNames(ctx, db)`: usa `db.QueryContext` com o context, faz `defer rows.Close()`, percorre com `rows.Next()` lendo cada nome com `rows.Scan(&name)`, e devolve `names, rows.Err()`.',
      starter: `func ListNames(ctx context.Context, db *sql.DB) ([]string, error) {
    rows, _ := db.Query("SELECT name FROM users")
    var names []string
    _ = rows
    return names, nil
}`,
      checks: [
        { pattern: 'rows\\s*,\\s*err\\s*:=\\s*db\\.QueryContext\\(\\s*ctx\\s*,', hint: 'Usa `rows, err := db.QueryContext(ctx, ...)` e verifica o erro.' },
        { pattern: 'defer\\s+rows\\.Close\\(\\s*\\)', hint: 'Falta `defer rows.Close()` para devolver a ligação ao pool.' },
        { pattern: 'for\\s+rows\\.Next\\(\\s*\\)\\s*\\{', hint: 'Itera com `for rows.Next() { ... }`.' },
        { pattern: 'rows\\.Scan\\(\\s*&name\\s*\\)', hint: 'Lê cada linha com `rows.Scan(&name)`.' },
        { pattern: 'return\\s+names\\s*,\\s*rows\\.Err\\(\\s*\\)', hint: 'No fim devolve `names, rows.Err()`.' },
      ],
      solution: `func ListNames(ctx context.Context, db *sql.DB) ([]string, error) {
    rows, err := db.QueryContext(ctx, "SELECT name FROM users ORDER BY name")
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var names []string
    for rows.Next() {
        var name string
        if err := rows.Scan(&name); err != nil {
            return nil, err
        }
        names = append(names, name)
    }
    return names, rows.Err()
}`,
    },
    quiz: [
      {
        q: 'O que faz `sql.Open`?',
        options: [
          'Abre uma ligação e testa-a',
          'Prepara um pool sem necessariamente abrir ligações; use PingContext para testar',
          'Cria a base de dados',
          'Abre uma ligação por cada chamada',
        ],
        answer: 1,
        why: '`sql.Open` só valida os argumentos e devolve o `*sql.DB`. As ligações abrem-se sob demanda; `PingContext` força uma.',
      },
      {
        q: 'O que devolve `QueryRowContext(...).Scan(...)` quando não há linhas?',
        options: ['nil', 'sql.ErrNoRows', 'io.EOF', 'Um User vazio sem erro'],
        answer: 1,
        why: 'O `Scan` de um `*sql.Row` sem resultados devolve `sql.ErrNoRows`, que se verifica com `errors.Is`.',
      },
      {
        q: 'Porque se faz `defer tx.Rollback()` logo a seguir a `BeginTx`?',
        options: [
          'Para anular sempre a transacção',
          'Para garantir rollback em qualquer saída por erro; depois do Commit não tem efeito',
          'É obrigatório pelo driver',
          'Para libertar o pool inteiro',
        ],
        answer: 1,
        why: 'Qualquer `return` antecipado desfaz a transacção. Após um `Commit` bem-sucedido, o Rollback devolve `sql.ErrTxDone` e não faz nada.',
      },
    ],
  },
  {
    slug: 'lang-performance',
    part: AVA,
    title: 'Performance: benchmarks, pprof e alocações',
    summary: 'Medir antes de optimizar: benchmarks com -benchmem, pprof, escape analysis e redução de alocações.',
    source: { label: 'Go Diagnostics', url: 'https://go.dev/doc/diagnostics' },
    blocks: [
      {
        type: 'p',
        text: 'Go já é rápido por omissão, e a maioria dos problemas de performance numa API está na base de dados ou na rede, não no código Go. A regra é **medir primeiro**: um benchmark diz se há problema, um profile diz onde está, e só depois se altera código, voltando a medir para confirmar.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Benchmark com alocações',
        code: `func BenchmarkJoin(b *testing.B) {
    parts := make([]string, 100)
    for i := range parts {
        parts[i] = "item"
    }
    b.ReportAllocs()
    for b.Loop() { // Go 1.24+: o setup acima fica fora da medição
        _ = Join(parts)
    }
}`,
      },
      {
        type: 'code',
        lang: 'bash',
        title: 'Medir e comparar',
        code: `go test -bench=Join -benchmem -count=10 ./... > old.txt
# ... alteras o código ...
go test -bench=Join -benchmem -count=10 ./... > new.txt
go run golang.org/x/perf/cmd/benchstat@latest old.txt new.txt

go test -bench=. -cpuprofile=cpu.out -memprofile=mem.out
go tool pprof -http=:8081 cpu.out   # flame graph no browser

go build -gcflags=-m ./...          # escape analysis: "moved to heap: x"`,
      },
      {
        type: 'p',
        text: 'Num serviço em execução, importar `net/http/pprof` regista endpoints em `/debug/pprof/` no `http.DefaultServeMux`, de onde tiras profiles de CPU, heap, goroutines e bloqueios em produção. Expõe-nos apenas numa porta interna. Com **PGO** (Go 1.21+), um profile de CPU guardado como `default.pgo` no pacote main é usado pelo compilador para optimizar os caminhos mais quentes.',
      },
      {
        type: 'p',
        text: 'Alocações no heap custam duas vezes: no momento da alocação e mais tarde no garbage collector. As fontes habituais são slices que crescem aos poucos, concatenação de strings em ciclos, conversões `[]byte`/`string` repetidas e valores que escapam para o heap por serem guardados em interfaces ou devolvidos por ponteiro. Pré-alocar quando sabes o tamanho é a optimização mais barata que existe.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Menos alocações',
        code: `// antes: realoca à medida que cresce
func JoinSlow(parts []string) string {
    s := ""
    for _, p := range parts {
        s += p + "," // cria uma string nova em cada iteração
    }
    return s
}

// depois: uma única alocação de buffer
func Join(parts []string) string {
    var sb strings.Builder
    n := 0
    for _, p := range parts {
        n += len(p) + 1
    }
    sb.Grow(n)
    for _, p := range parts {
        sb.WriteString(p)
        sb.WriteByte(',')
    }
    return sb.String()
}

ids := make([]int64, 0, len(users)) // capacidade conhecida
for _, u := range users {
    ids = append(ids, u.ID)
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'sync.Pool, com cautela',
        code: `var bufPool = sync.Pool{
    New: func() any { return new(bytes.Buffer) },
}

func render(v any) ([]byte, error) {
    buf := bufPool.Get().(*bytes.Buffer)
    buf.Reset()             // obrigatório: pode vir com dados antigos
    defer bufPool.Put(buf)

    if err := json.NewEncoder(buf).Encode(v); err != nil {
        return nil, err
    }
    return bytes.Clone(buf.Bytes()), nil // não devolvas memória que volta para o pool
}`,
      },
      {
        type: 'note',
        text: 'Cautela com `sync.Pool`: o GC pode esvaziá-lo a qualquer momento, por isso serve apenas para objectos temporários e reutilizáveis, nunca para guardar estado ou ligações. Esquecer o `Reset`, ou continuar a usar o objecto depois do `Put`, gera bugs difíceis de encontrar. Só o introduzas se um benchmark mostrar ganho real. Optimizar sem medir costuma piorar a legibilidade sem melhorar nada.',
      },
    ],
    exercise: {
      prompt: 'Optimiza `IDs(users []User) []int64`: pré-aloca o slice com `make([]int64, 0, len(users))` antes do ciclo. Escreve também `BenchmarkIDs(b *testing.B)` que chama `b.ReportAllocs()` e corre `IDs` num ciclo `for b.Loop()`.',
      starter: `func IDs(users []User) []int64 {
    var ids []int64
    for _, u := range users {
        ids = append(ids, u.ID)
    }
    return ids
}`,
      checks: [
        { pattern: 'ids\\s*:=\\s*make\\(\\s*\\[\\]int64\\s*,\\s*0\\s*,\\s*len\\(\\s*users\\s*\\)\\s*\\)', hint: 'Pré-aloca com `ids := make([]int64, 0, len(users))`.' },
        { pattern: 'func\\s+BenchmarkIDs\\s*\\(\\s*b\\s+\\*testing\\.B\\s*\\)', hint: 'Declara `func BenchmarkIDs(b *testing.B)`.' },
        { pattern: 'b\\.ReportAllocs\\(\\s*\\)', hint: 'Chama `b.ReportAllocs()` para ver as alocações por operação.' },
        { pattern: 'for\\s+b\\.Loop\\(\\s*\\)\\s*\\{[^}]*IDs\\(', hint: 'Dentro de `for b.Loop() { ... }` chama `IDs(...)`.' },
      ],
      solution: `func IDs(users []User) []int64 {
    ids := make([]int64, 0, len(users))
    for _, u := range users {
        ids = append(ids, u.ID)
    }
    return ids
}

func BenchmarkIDs(b *testing.B) {
    users := make([]User, 1000)
    b.ReportAllocs()
    for b.Loop() {
        _ = IDs(users)
    }
}`,
    },
    quiz: [
      {
        q: 'Que flag mostra alocações por operação num benchmark?',
        options: ['-cover', '-benchmem', '-race', '-v'],
        answer: 1,
        why: '`-benchmem` (ou `b.ReportAllocs()` no código) acrescenta as colunas B/op e allocs/op.',
      },
      {
        q: 'Como vês que variáveis escapam para o heap?',
        options: ['go vet', 'go build -gcflags=-m', 'go test -race', 'go mod why'],
        answer: 1,
        why: 'O compilador imprime as decisões de escape analysis com `-gcflags=-m`, por exemplo "moved to heap: x".',
      },
      {
        q: 'Qual destes usos de `sync.Pool` é adequado?',
        options: [
          'Guardar ligações à base de dados',
          'Reutilizar buffers temporários em código quente, depois de um benchmark mostrar ganho',
          'Fazer cache de utilizadores',
          'Guardar estado entre pedidos',
        ],
        answer: 1,
        why: 'O pool pode ser esvaziado pelo GC a qualquer momento; só serve para objectos temporários sem estado relevante.',
      },
    ],
  },
]

export const goLangLessons: Lesson[] = [...iniciante, ...intermedio, ...avancado]
