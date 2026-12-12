import type { Lesson } from './types'

/*
 * Trilha de estruturas de dados e algoritmos em Go.
 * Três partes de seis lições. Cada lição explica a ideia e a complexidade, implementa a
 * estrutura do zero em Go idiomático e mostra o equivalente da biblioteca padrão.
 */

const INI = 'Estruturas e algoritmos · Iniciante'
const INT = 'Estruturas e algoritmos · Intermédio'
const AVA = 'Estruturas e algoritmos · Avançado'

const iniciante: Lesson[] = [
  {
    slug: 'dsa-complexidade',
    part: INI,
    title: 'Complexidade e notação Big-O',
    summary: 'Contar operações, as classes O(1) a O(n²), tempo vs espaço, custo amortizado e medir com benchmarks.',
    source: { label: 'pkg.go.dev: testing (benchmarks)', url: 'https://pkg.go.dev/testing#hdr-Benchmarks' },
    blocks: [
      {
        type: 'p',
        text: 'Um algoritmo correcto pode ser inútil se não escala: o que corre em 1 ms com 1 000 elementos pode demorar horas com 1 000 000. A notação **Big-O** descreve como o custo cresce em função do tamanho da entrada `n`, ignorando constantes e termos menores. `3n² + 10n + 7` é O(n²) porque, para `n` grande, o termo quadrático domina tudo o resto. Big-O é um limite superior; quando nada se diz, fala-se do **pior caso**.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Contar operações',
        code: `// O(1): não depende de n
func first(xs []int) int { return xs[0] }

// O(n): um passo por elemento
func sum(xs []int) int {
    total := 0
    for _, x := range xs {
        total += x
    }
    return total
}

// O(n²): para cada elemento, percorre todos os outros
func countPairs(xs []int, target int) int {
    count := 0
    for i := range xs {
        for j := i + 1; j < len(xs); j++ {
            if xs[i]+xs[j] == target {
                count++
            }
        }
    }
    return count
}

// O(log n): o problema reduz-se a metade em cada passo
func halvings(n int) int {
    steps := 0
    for n > 1 {
        n /= 2
        steps++
    }
    return steps
}`,
      },
      {
        type: 'p',
        text: 'Para sentir a diferença, pensa em `n` = 1 milhão: log n ≈ 20, n log n ≈ 20 milhões, n² = 10¹². Um computador faz da ordem de 10⁸ a 10⁹ operações simples por segundo, por isso O(n log n) termina em milissegundos e O(n²) demora vários minutos. As classes que vais encontrar, da mais barata para a mais cara: O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ) e O(n!).',
      },
      {
        type: 'p',
        text: 'A complexidade de **espaço** mede a memória extra que o algoritmo precisa, além da entrada. `sum` usa O(1) de espaço; uma função que cria uma cópia ordenada usa O(n). Distingue também melhor, médio e pior caso: a pesquisa linear encontra o alvo à primeira no melhor caso, mas no pior percorre tudo. Por fim, o **custo amortizado** é a média por operação numa sequência longa: `append` às vezes copia o slice inteiro (O(n)), mas tão raramente que, em média, cada `append` custa O(1). A próxima lição mostra porquê.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Medir com benchmarks (dups_test.go)',
        code: `func BenchmarkHasDuplicates(b *testing.B) {
    for _, n := range []int{100, 1_000, 10_000} {
        xs := rand.Perm(n) // sem duplicados: obriga ao pior caso
        b.Run(strconv.Itoa(n), func(b *testing.B) {
            for b.Loop() { // Go 1.24; antes: for range b.N
                hasDuplicates(xs)
            }
        })
    }
}

// go test -bench=HasDuplicates -benchmem
// Se o tempo cresce 10x quando n cresce 10x, é linear;
// se cresce 100x, é quadrático.`,
      },
      {
        type: 'p',
        text: 'Big-O prevê a **tendência**; o benchmark (vimos em Testes) mede a realidade, com caches, alocações e o garbage collector. Usa os dois: a análise diz-te que algoritmo escolher, o benchmark confirma que a implementação não tem surpresas. Mede sempre com vários tamanhos de `n` e compara o crescimento, não só o valor absoluto.',
      },
      {
        type: 'note',
        text: 'Armadilhas: custos escondidos dentro de um ciclo. `slices.Contains`, `strings.Index` ou `s += "x"` são O(n) cada; dentro de um `for` sobre `n` elementos tornam o total O(n²) sem que o código pareça aninhado. E Big-O esconde constantes: para `n` pequeno, um O(n²) simples e sem alocações pode ganhar a um O(n) que aloca um map.',
      },
    ],
    exercise: {
      prompt: 'Reescreve `hasDuplicates(nums []int) bool` em O(n): cria `seen := make(map[int]bool)`, percorre `for _, n := range nums`, devolve `true` se `seen[n]` já estiver marcado e, caso contrário, marca `seen[n] = true`.',
      starter: `// O(n²): compara todos os pares
func hasDuplicates(nums []int) bool {
    for i := range nums {
        for j := i + 1; j < len(nums); j++ {
            if nums[i] == nums[j] {
                return true
            }
        }
    }
    return false
}`,
      checks: [
        { pattern: 'func\\s+hasDuplicates\\s*\\(\\s*nums\\s+\\[\\]int\\s*\\)\\s*bool', hint: 'Mantém a assinatura `func hasDuplicates(nums []int) bool`.' },
        { pattern: 'seen\\s*:=\\s*make\\(\\s*map\\[int\\]bool\\s*\\)', hint: 'Cria o conjunto de vistos com `seen := make(map[int]bool)`.' },
        { pattern: 'for\\s+_\\s*,\\s*n\\s*:=\\s*range\\s+nums', hint: 'Percorre uma única vez: `for _, n := range nums`.' },
        { pattern: 'if\\s+seen\\[\\s*n\\s*\\]\\s*\\{\\s*return\\s+true', hint: 'Se `seen[n]` já é `true`, devolve `true`.' },
        { pattern: 'seen\\[\\s*n\\s*\\]\\s*=\\s*true', hint: 'Marca o elemento: `seen[n] = true`.' },
      ],
      solution: `// O(n) tempo, O(n) espaço: troca memória por velocidade
func hasDuplicates(nums []int) bool {
    seen := make(map[int]bool)
    for _, n := range nums {
        if seen[n] {
            return true
        }
        seen[n] = true
    }
    return false
}`,
    },
    quiz: [
      {
        q: 'Qual é a complexidade de dois ciclos aninhados, ambos sobre os `n` elementos?',
        options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2n)'],
        answer: 2,
        why: 'Para cada um dos `n` elementos o ciclo interior faz até `n` passos: n · n = n². O(2n) é apenas O(n).',
      },
      {
        q: 'Quantas comparações faz, no máximo, uma pesquisa binária sobre 1 milhão de elementos ordenados?',
        options: ['Cerca de 20', 'Cerca de 1 000', 'Cerca de 500 000', '1 milhão'],
        answer: 0,
        why: 'Cada comparação corta o intervalo a metade: log₂(10⁶) ≈ 20.',
      },
      {
        q: 'A versão com map de `hasDuplicates` é O(n) em tempo. E em espaço?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        why: 'No pior caso (sem duplicados) o map guarda todos os `n` elementos. É a troca clássica: mais memória por menos tempo.',
      },
    ],
  },
  {
    slug: 'dsa-arrays-dinamicos',
    part: INI,
    title: 'Arrays dinâmicos: como o append funciona',
    summary: 'Implementar um vector dinâmico com len e cap, duplicar a capacidade e perceber o custo amortizado O(1) do append.',
    source: { label: 'Go blog: Arrays, slices (and strings)', url: 'https://go.dev/blog/slices' },
    blocks: [
      {
        type: 'p',
        text: 'Um array tem tamanho fixo e os elementos ficam **contíguos** em memória. Por isso o acesso `xs[i]` é O(1): o endereço é `base + i * tamanhoDoElemento`, uma conta e um acesso. O problema é crescer: não se pode alargar um bloco de memória no sítio. O **array dinâmico** resolve isto guardando capacidade extra e, quando ela se esgota, alocando um bloco maior e copiando tudo. Como vimos em Arrays, slices e maps, um slice do Go é exactamente isto: ponteiro, `len` e `cap`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Vector[T] feito à mão',
        code: `type Vector[T any] struct {
    data   []T // usamos só len(data) como capacidade, nunca append
    length int
}

func (v *Vector[T]) Push(x T) {
    if v.length == len(v.data) { // cheio: duplica
        newCap := max(1, 2*len(v.data))
        newData := make([]T, newCap)
        copy(newData, v.data) // O(n), mas raro
        v.data = newData
    }
    v.data[v.length] = x
    v.length++
}

func (v *Vector[T]) Get(i int) T {
    if i < 0 || i >= v.length {
        panic("índice fora dos limites")
    }
    return v.data[i]
}

func (v *Vector[T]) Pop() (T, bool) {
    var zero T
    if v.length == 0 {
        return zero, false
    }
    v.length--
    x := v.data[v.length]
    v.data[v.length] = zero // larga a referência para o GC
    return x, true
}

func (v *Vector[T]) Len() int { return v.length }
func (v *Vector[T]) Cap() int { return len(v.data) }`,
      },
      {
        type: 'p',
        text: 'Porquê **duplicar**? Depois de `n` pushes, as cópias feitas nos redimensionamentos somam 1 + 2 + 4 + ... + n/2 < n elementos. O trabalho total é O(n), logo cada push custa O(1) **amortizado**, embora um push isolado possa custar O(n). Se crescesses de 10 em 10, farias n/10 cópias de tamanho crescente: 10 + 20 + 30 + ... ≈ n²/20, ou seja O(n²) no total. O crescimento tem de ser **geométrico**; o factor (2, 1,5, 1,25) só troca memória desperdiçada por número de cópias.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Observar o append real',
        code: `var s []int
prevCap := -1
for i := range 2000 {
    s = append(s, i)
    if cap(s) != prevCap {
        fmt.Println("len", len(s), "cap", cap(s))
        prevCap = cap(s)
    }
}
// cap: 1, 2, 4, 8, ..., 256, 512, 848, 1280, 1792, 2560
// O runtime duplica até 256 e depois cresce cerca de 1,25x
// (arredondado às classes de tamanho do alocador).

// Se sabes o tamanho final, evita as cópias todas:
out := make([]int, 0, len(input))
out = slices.Grow(out, 100) // garante espaço para mais 100`,
      },
      {
        type: 'p',
        text: 'Resumo de custos: acesso por índice O(1); push e pop no fim O(1) amortizado; inserir ou remover no meio O(n), porque é preciso deslocar todos os elementos seguintes (`slices.Insert` e `slices.Delete` fazem isso por ti). Em espaço, o vector desperdiça no máximo metade da capacidade. Na prática, prefere sempre o slice nativo com `append`; implementá-lo serve para perceber porque é que pré-alocar com `make([]T, 0, n)` acelera ciclos quentes.',
      },
      {
        type: 'note',
        text: 'Armadilha de aliasing: `append` só realoca quando falta capacidade. Com `a := []int{1, 2, 3, 4}`, `b := a[:2]` e `b = append(b, 99)`, o 99 é escrito em `a[2]`, porque `b` ainda tinha capacidade no mesmo array. Usa a expressão de slice completa `a[:2:2]` (limita a capacidade) ou `slices.Clone` quando vais fazer append a um sub-slice de dados alheios.',
      },
    ],
    exercise: {
      prompt: 'Completa `Push` do `Vector[T]`: se `v.length == len(v.data)`, calcula `newCap` como o dobro de `len(v.data)` (mínimo 1), cria `newData := make([]T, newCap)`, faz `copy(newData, v.data)` e substitui `v.data`. Depois escreve `v.data[v.length] = x` e incrementa `v.length`. Não uses `append`.',
      starter: `type Vector[T any] struct {
    data   []T
    length int
}

func (v *Vector[T]) Push(x T) {
    // TODO: crescer quando está cheio, depois guardar x
}`,
      checks: [
        { pattern: 'if\\s+v\\.length\\s*==\\s*len\\(\\s*v\\.data\\s*\\)', hint: 'Detecta o vector cheio com `if v.length == len(v.data)`.' },
        { pattern: 'newCap\\s*:=.*2\\s*\\*\\s*len\\(\\s*v\\.data\\s*\\)', hint: 'Duplica: `newCap := max(1, 2*len(v.data))`.' },
        { pattern: 'newData\\s*:=\\s*make\\(\\s*\\[\\]T\\s*,\\s*newCap\\s*\\)', hint: 'Aloca o bloco novo com `newData := make([]T, newCap)`.' },
        { pattern: 'copy\\(\\s*newData\\s*,\\s*v\\.data\\s*\\)', hint: 'Copia os elementos antigos com `copy(newData, v.data)`.' },
        { pattern: 'v\\.data\\[\\s*v\\.length\\s*\\]\\s*=\\s*x[\\s\\S]*v\\.length\\+\\+', hint: 'Guarda com `v.data[v.length] = x` e depois `v.length++`.' },
      ],
      solution: `type Vector[T any] struct {
    data   []T
    length int
}

func (v *Vector[T]) Push(x T) {
    if v.length == len(v.data) {
        newCap := max(1, 2*len(v.data))
        newData := make([]T, newCap)
        copy(newData, v.data)
        v.data = newData
    }
    v.data[v.length] = x
    v.length++
}`,
    },
    quiz: [
      {
        q: 'Porque é que duplicar a capacidade dá append O(1) amortizado?',
        options: [
          'Porque copy é O(1)',
          'Porque o total copiado em n pushes é menor que n, logo O(1) por push em média',
          'Porque o runtime nunca copia',
          'Porque a memória é contígua',
        ],
        answer: 1,
        why: 'As cópias somam 1 + 2 + 4 + ... < n. Dividido por n operações, dá uma constante por operação.',
      },
      {
        q: 'Qual é o custo de inserir um elemento no início de um slice com n elementos?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        why: 'Todos os n elementos têm de se deslocar uma posição para a direita.',
      },
      {
        q: 'Com `a := []int{1, 2, 3, 4}; b := a[:2]; b = append(b, 99)`, quanto vale `a[2]`?',
        options: ['3', '99', '0', 'Dá panic'],
        answer: 1,
        why: '`b` tem capacidade 4 partilhada com `a`, por isso o append escreve no mesmo array, por cima do 3.',
      },
    ],
  },
  {
    slug: 'dsa-listas-ligadas',
    part: INI,
    title: 'Listas ligadas',
    summary: 'Lista simplesmente ligada genérica: push front, find, remove e inverter; quando (raramente) usar container/list.',
    source: { label: 'Wikipedia: Linked list', url: 'https://en.wikipedia.org/wiki/Linked_list' },
    blocks: [
      {
        type: 'p',
        text: 'Numa lista ligada cada elemento vive num **nó** separado que guarda o valor e um ponteiro para o seguinte. Os nós podem estar em qualquer sítio da memória. Isto dá a propriedade oposta à do array: inserir ou remover junto a um nó que já tens é O(1), sem deslocar nada, mas chegar ao i-ésimo elemento obriga a seguir i ponteiros, O(n).',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'List[T] simplesmente ligada',
        code: `type Node[T any] struct {
    Val  T
    Next *Node[T]
}

type List[T comparable] struct {
    head *Node[T]
    size int
}

func (l *List[T]) PushFront(v T) { // O(1)
    l.head = &Node[T]{Val: v, Next: l.head}
    l.size++
}

func (l *List[T]) Find(v T) *Node[T] { // O(n)
    for n := l.head; n != nil; n = n.Next {
        if n.Val == v {
            return n
        }
    }
    return nil
}

func (l *List[T]) Remove(v T) bool { // O(n): é preciso achar o anterior
    for p := &l.head; *p != nil; p = &(*p).Next {
        if (*p).Val == v {
            *p = (*p).Next // o ponteiro que apontava para o nó salta-o
            l.size--
            return true
        }
    }
    return false
}`,
      },
      {
        type: 'p',
        text: 'O truque de `Remove` é percorrer um **ponteiro para ponteiro** (`**Node[T]`): `p` aponta primeiro para `l.head` e depois para o campo `Next` de cada nó. Assim remover a cabeça e remover a meio são o mesmo código, sem caso especial. Os ponteiros foram vistos em Ponteiros e métodos; aqui são a própria estrutura.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Inverter in-place',
        code: `// antes:  1 -> 2 -> 3 -> nil
// depois: 3 -> 2 -> 1 -> nil
func Reverse[T any](head *Node[T]) *Node[T] {
    var prev *Node[T]
    cur := head
    for cur != nil {
        next := cur.Next // guarda o resto antes de cortar a ligação
        cur.Next = prev  // vira a seta
        prev = cur
        cur = next
    }
    return prev // a nova cabeça
}
// O(n) tempo, O(1) espaço extra`,
      },
      {
        type: 'p',
        text: 'Custos: PushFront O(1); Find, Remove por valor e acesso por índice O(n); memória extra de um ponteiro por nó, mais uma alocação por nó. O custo escondido é a **localidade de cache**: percorrer um slice lê memória sequencial que o processador pré-carrega; percorrer uma lista salta para endereços aleatórios. Na prática um slice ganha quase sempre, mesmo com inserções a meio, até milhares de elementos.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'container/list (duplamente ligada)',
        code: `import "container/list"

l := list.New()
e1 := l.PushBack(1)
l.PushBack(2)
l.PushFront(0)
l.InsertAfter(99, e1) // O(1): já temos o *Element
l.MoveToFront(e1)     // O(1)

for e := l.Front(); e != nil; e = e.Next() {
    n := e.Value.(int) // Value é any: type assertion
    fmt.Println(n)
}`,
      },
      {
        type: 'note',
        text: 'Armadilhas: ao inverter, perder o resto da lista por mudar `cur.Next` antes de o guardar. Inverter recursivamente usa O(n) de pilha. E o `container/list` não é genérico: `Value` é `any`, por isso cada leitura precisa de type assertion. Só compensa quando guardas os `*list.Element` para os mover ou remover em O(1), como na cache LRU da última lição.',
      },
    ],
    exercise: {
      prompt: 'Implementa `Reverse[T any](head *Node[T]) *Node[T]` iterativamente: declara `var prev *Node[T]`, começa com `cur := head` e, enquanto `cur != nil`, guarda `next := cur.Next`, faz `cur.Next = prev` e avança `prev` e `cur`. No fim devolve `prev`.',
      starter: `type Node[T any] struct {
    Val  T
    Next *Node[T]
}

func Reverse[T any](head *Node[T]) *Node[T] {
    // TODO
    return head
}`,
      checks: [
        { pattern: 'var\\s+prev\\s+\\*Node\\[T\\]', hint: 'Começa com `var prev *Node[T]` (nil é o fim da lista invertida).' },
        { pattern: 'for\\s+cur\\s*!=\\s*nil', hint: 'Percorre com `for cur != nil`.' },
        { pattern: 'next\\s*:=\\s*cur\\.Next', hint: 'Guarda o resto antes de cortar: `next := cur.Next`.' },
        { pattern: 'cur\\.Next\\s*=\\s*prev', hint: 'Vira a ligação: `cur.Next = prev`.' },
        { pattern: 'return\\s+prev\\b', hint: 'A nova cabeça é `prev`: `return prev`.' },
      ],
      solution: `type Node[T any] struct {
    Val  T
    Next *Node[T]
}

func Reverse[T any](head *Node[T]) *Node[T] {
    var prev *Node[T]
    cur := head
    for cur != nil {
        next := cur.Next
        cur.Next = prev
        prev = cur
        cur = next
    }
    return prev
}`,
    },
    quiz: [
      {
        q: 'Qual é o custo de aceder ao elemento de índice i numa lista ligada?',
        options: ['O(1)', 'O(log n)', 'O(i), ou seja O(n) no pior caso', 'O(n²)'],
        answer: 2,
        why: 'Não há aritmética de endereços: é preciso seguir i ponteiros desde a cabeça.',
      },
      {
        q: 'Porque é que percorrer um slice costuma ser mais rápido do que percorrer uma lista ligada com os mesmos elementos?',
        options: [
          'Porque o slice tem menos elementos',
          'Porque a memória contígua aproveita a cache e o pré-carregamento do processador',
          'Porque as listas usam reflexão',
          'Porque o GC pára as listas',
        ],
        answer: 1,
        why: 'Ambos são O(n), mas a lista salta para endereços dispersos e falha a cache em quase todos os nós.',
      },
    ],
  },
  {
    slug: 'dsa-pilhas-filas',
    part: INI,
    title: 'Pilhas e filas',
    summary: 'Pilha sobre um slice, fila como buffer circular (ring buffer) e o problema clássico dos parênteses equilibrados.',
    source: { label: 'Wikipedia: Circular buffer', url: 'https://en.wikipedia.org/wiki/Circular_buffer' },
    blocks: [
      {
        type: 'p',
        text: 'Pilhas e filas são estruturas de **acesso restrito**: em vez de qualquer posição, só mexes numa ponta. A pilha é LIFO (o último a entrar é o primeiro a sair): pilha de chamadas, undo, avaliação de expressões, DFS. A fila é FIFO (o primeiro a entrar é o primeiro a sair): BFS, filas de trabalho, buffers de rede. Restringir o acesso é o que permite que todas as operações sejam O(1).',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Stack[T] sobre um slice',
        code: `type Stack[T any] struct {
    items []T
}

func (s *Stack[T]) Push(x T) { s.items = append(s.items, x) } // O(1) amortizado

func (s *Stack[T]) Pop() (T, bool) { // O(1)
    var zero T
    if len(s.items) == 0 {
        return zero, false
    }
    n := len(s.items) - 1
    x := s.items[n]
    s.items[n] = zero // não deixes o array a segurar o valor
    s.items = s.items[:n]
    return x, true
}

func (s *Stack[T]) Peek() (T, bool) {
    var zero T
    if len(s.items) == 0 {
        return zero, false
    }
    return s.items[len(s.items)-1], true
}`,
      },
      {
        type: 'p',
        text: 'Uma fila com slice é tentadora: `q = append(q, x)` para entrar e `q = q[1:]` para sair. Funciona, mas o início do array subjacente nunca é reutilizado: a memória só é libertada quando o `append` realoca. O **buffer circular** (ring buffer) usa um array fixo com um índice `head` e um contador `count`; a posição de escrita é `(head + count) % len(buf)` e os índices dão a volta ao chegar ao fim. Enqueue e dequeue são O(1) e o espaço é reutilizado.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Queue[T] como ring buffer',
        code: `type Queue[T any] struct {
    buf   []T
    head  int // índice do primeiro elemento
    count int
}

func (q *Queue[T]) Enqueue(x T) {
    if q.count == len(q.buf) {
        q.grow()
    }
    q.buf[(q.head+q.count)%len(q.buf)] = x
    q.count++
}

func (q *Queue[T]) Dequeue() (T, bool) {
    var zero T
    if q.count == 0 {
        return zero, false
    }
    x := q.buf[q.head]
    q.buf[q.head] = zero
    q.head = (q.head + 1) % len(q.buf)
    q.count--
    return x, true
}

func (q *Queue[T]) grow() { // O(n), amortizado O(1) como no vector
    newBuf := make([]T, max(1, 2*len(q.buf)))
    for i := range q.count { // copia já "desenrolado", a começar em 0
        newBuf[i] = q.buf[(q.head+i)%len(q.buf)]
    }
    q.buf, q.head = newBuf, 0
}`,
      },
      {
        type: 'p',
        text: 'Na biblioteca padrão não há tipos `Stack` nem `Queue`: um slice faz de pilha e, para filas, um slice chega em código simples. Um **channel com buffer** (vimos em Goroutines e channels) é, ele próprio, uma fila FIFO circular segura para várias goroutines; usa-o quando há concorrência, não como estrutura de dados local. O `container/ring` existe mas raramente é a escolha certa.',
      },
      {
        type: 'note',
        text: 'Armadilhas: no ring buffer, `count == 0` e `count == len(buf)` são estados distintos; guardar só `head` e `tail` sem contador torna "cheio" e "vazio" indistinguíveis (a solução clássica sacrifica uma posição). Em `Pop`, esquecer de zerar a posição faz com que ponteiros já retirados continuem vivos para o GC. E aceder a `s[len(s)-1]` numa pilha vazia dá panic: verifica sempre o tamanho primeiro.',
      },
    ],
    exercise: {
      prompt: 'Implementa `Balanced(s string) bool` com uma pilha `stack []rune`: em cada abertura faz `stack = append(stack, r)`; num fecho, se `len(stack) == 0` ou o topo `stack[len(stack)-1]` não for `pairs[r]`, devolve `false`; senão desempilha com `stack = stack[:len(stack)-1]`. No fim, devolve `len(stack) == 0`.',
      starter: `func Balanced(s string) bool {
    pairs := map[rune]rune{')': '(', ']': '[', '}': '{'}
    var stack []rune
    for _, r := range s {
        switch r {
        case '(', '[', '{':
            // TODO: empilhar
        case ')', ']', '}':
            // TODO: verificar e desempilhar
            _ = pairs
        }
    }
    return true
}`,
      checks: [
        { pattern: 'stack\\s*=\\s*append\\(\\s*stack\\s*,\\s*r\\s*\\)', hint: 'Empilha a abertura: `stack = append(stack, r)`.' },
        { pattern: 'len\\(\\s*stack\\s*\\)\\s*==\\s*0\\s*\\|\\|', hint: 'Um fecho com a pilha vazia é inválido: `if len(stack) == 0 || ...`.' },
        { pattern: 'stack\\[\\s*len\\(\\s*stack\\s*\\)\\s*-\\s*1\\s*\\]\\s*!=\\s*pairs\\[\\s*r\\s*\\]', hint: 'Compara o topo com o par esperado: `stack[len(stack)-1] != pairs[r]`.' },
        { pattern: 'stack\\s*=\\s*stack\\[\\s*:\\s*len\\(\\s*stack\\s*\\)\\s*-\\s*1\\s*\\]', hint: 'Desempilha com `stack = stack[:len(stack)-1]`.' },
        { pattern: 'return\\s+len\\(\\s*stack\\s*\\)\\s*==\\s*0', hint: 'No fim, só está equilibrado se a pilha estiver vazia: `return len(stack) == 0`.' },
      ],
      solution: `func Balanced(s string) bool {
    pairs := map[rune]rune{')': '(', ']': '[', '}': '{'}
    var stack []rune
    for _, r := range s {
        switch r {
        case '(', '[', '{':
            stack = append(stack, r)
        case ')', ']', '}':
            if len(stack) == 0 || stack[len(stack)-1] != pairs[r] {
                return false
            }
            stack = stack[:len(stack)-1]
        }
    }
    return len(stack) == 0
}`,
    },
    quiz: [
      {
        q: 'Que estrutura usa a pesquisa em largura (BFS)?',
        options: ['Pilha', 'Fila', 'Heap', 'Árvore binária de pesquisa'],
        answer: 1,
        why: 'BFS processa os nós pela ordem em que os descobre, camada a camada: FIFO.',
      },
      {
        q: 'Num ring buffer com `head` e `count`, onde se escreve o próximo elemento?',
        options: ['buf[head]', 'buf[count]', 'buf[(head + count) % len(buf)]', 'buf[len(buf) - 1]'],
        answer: 2,
        why: 'Os elementos ocupam `count` posições a partir de `head`, dando a volta ao array com o módulo.',
      },
      {
        q: 'Porque é que `Balanced("(]")` deve devolver `false` mesmo com o mesmo número de aberturas e fechos?',
        options: [
          'Porque a string é curta',
          'Porque o fecho tem de corresponder à abertura mais recente, que está no topo da pilha',
          'Porque as runes são diferentes de bytes',
          'Porque a pilha fica com dois elementos',
        ],
        answer: 1,
        why: 'Contar não chega: a ordem importa, e a pilha guarda exactamente a abertura mais recente por fechar.',
      },
    ],
  },
  {
    slug: 'dsa-pesquisa-binaria',
    part: INI,
    title: 'Pesquisa binária',
    summary: 'Pesquisa linear vs binária, invariantes de intervalo, erros off-by-one, lower bound e slices.BinarySearch / sort.Search.',
    source: { label: 'pkg.go.dev: slices.BinarySearch', url: 'https://pkg.go.dev/slices#BinarySearch' },
    blocks: [
      {
        type: 'p',
        text: 'A pesquisa linear olha para cada elemento: O(n), funciona em qualquer ordem e, para slices pequenos, é imbatível. Se os dados estão **ordenados**, a pesquisa binária compara com o elemento do meio e descarta metade do intervalo em cada passo: O(log n) comparações e O(1) de espaço. Um milhão de elementos resolve-se em cerca de 20 passos.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Linear vs binária (intervalo fechado)',
        code: `func LinearSearch(xs []int, target int) int { // O(n)
    for i, x := range xs {
        if x == target {
            return i
        }
    }
    return -1
}

// Invariante: se target existe, está em xs[lo..hi] (inclusivo)
func BinarySearch(xs []int, target int) int { // O(log n)
    lo, hi := 0, len(xs)-1
    for lo <= hi {
        mid := lo + (hi-lo)/2
        switch {
        case xs[mid] == target:
            return mid
        case xs[mid] < target:
            lo = mid + 1 // mid já foi visto: exclui-o
        default:
            hi = mid - 1
        }
    }
    return -1
}`,
      },
      {
        type: 'p',
        text: 'A pesquisa binária é famosa por ser fácil de explicar e difícil de acertar. O segredo é escolher um **invariante** e respeitá-lo em cada linha. Com o intervalo fechado `[lo, hi]` o ciclo continua enquanto `lo <= hi` e ambos os lados excluem `mid`. Com o intervalo **semi-aberto** `[lo, hi)`, o preferido em Go, o ciclo continua enquanto `lo < hi` e o lado direito faz `hi = mid`, porque `hi` já é exclusivo.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Lower bound: primeiro índice com xs[i] >= target',
        code: `// Invariante: xs[:lo] < target e xs[hi:] >= target
func LowerBound(xs []int, target int) int {
    lo, hi := 0, len(xs)
    for lo < hi {
        mid := lo + (hi-lo)/2
        if xs[mid] < target {
            lo = mid + 1
        } else {
            hi = mid
        }
    }
    return lo // ponto de inserção; pode ser len(xs)
}

xs := []int{1, 3, 3, 3, 7}
LowerBound(xs, 3) // 1: primeira ocorrência
LowerBound(xs, 4) // 4: onde o 4 entraria
LowerBound(xs, 9) // 5 == len(xs)`,
      },
      {
        type: 'p',
        text: 'Lower bound é mais útil do que "encontrar um índice qualquer": dá a primeira ocorrência, o ponto de inserção que mantém a ordem e, com `LowerBound(xs, x+1) - LowerBound(xs, x)`, quantas vezes `x` aparece. A biblioteca padrão faz exactamente isto: `slices.BinarySearch` devolve `(posição, encontrado)` com semântica de lower bound, e `sort.Search(n, f)` encontra o primeiro `i` onde o predicado `f(i)` passa a ser verdadeiro.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'slices.BinarySearch e sort.Search',
        code: `xs := []int{1, 3, 3, 3, 7}
i, found := slices.BinarySearch(xs, 3) // 1 true
j, found := slices.BinarySearch(xs, 4) // 4 false: insere com slices.Insert(xs, j, 4)

type User struct{ ID int; Name string }
users := []User{{1, "Ana"}, {4, "Rui"}, {9, "Eva"}} // ordenados por ID
k, ok := slices.BinarySearchFunc(users, 4, func(u User, id int) int {
    return cmp.Compare(u.ID, id)
})

// sort.Search sobre um predicado monótono (false...false, true...true):
// menor capacidade que aguenta a carga, sem slice nenhum
best := sort.Search(1_000_000, func(c int) bool { return canHandle(c) })
_, _, _, _, _, _ = i, j, found, k, ok, best`,
      },
      {
        type: 'note',
        text: 'Armadilhas off-by-one: misturar convenções (`hi = len(xs)` com `hi = mid - 1` perde elementos); fazer `lo = mid` em vez de `lo = mid + 1` cria um ciclo infinito quando `hi - lo == 1`. `(lo + hi) / 2` pode transbordar com inteiros de 32 bits; `lo + (hi-lo)/2` é sempre seguro (o `sort.Search` usa `int(uint(i+j) >> 1)`). E pesquisa binária em dados não ordenados não dá erro, dá respostas erradas em silêncio.',
      },
    ],
    exercise: {
      prompt: 'Implementa `LowerBound(xs []int, target int) int` com intervalo semi-aberto: `lo, hi := 0, len(xs)`, ciclo `for lo < hi`, `mid := lo + (hi-lo)/2`; se `xs[mid] < target` faz `lo = mid + 1`, senão `hi = mid`. Devolve `lo`.',
      starter: `func LowerBound(xs []int, target int) int {
    // TODO: pesquisa binária O(log n)
    for i, x := range xs {
        if x >= target {
            return i
        }
    }
    return len(xs)
}`,
      checks: [
        { pattern: 'lo\\s*,\\s*hi\\s*:=\\s*0\\s*,\\s*len\\(\\s*xs\\s*\\)(?!\\s*-)', hint: 'Intervalo semi-aberto: `lo, hi := 0, len(xs)` (sem `- 1`).' },
        { pattern: 'for\\s+lo\\s*<\\s*hi\\s*\\{', hint: 'Com `[lo, hi)` o ciclo é `for lo < hi`.' },
        { pattern: 'mid\\s*:=\\s*lo\\s*\\+\\s*\\(\\s*hi\\s*-\\s*lo\\s*\\)\\s*/\\s*2', hint: 'Calcula o meio sem overflow: `mid := lo + (hi-lo)/2`.' },
        { pattern: 'lo\\s*=\\s*mid\\s*\\+\\s*1', hint: 'Se `xs[mid] < target`, o meio fica de fora: `lo = mid + 1`.' },
        { pattern: 'hi\\s*=\\s*mid\\b(?!\\s*[-+])', hint: 'Senão, `hi = mid` (o `hi` é exclusivo, não subtraias 1).' },
      ],
      solution: `func LowerBound(xs []int, target int) int {
    lo, hi := 0, len(xs)
    for lo < hi {
        mid := lo + (hi-lo)/2
        if xs[mid] < target {
            lo = mid + 1
        } else {
            hi = mid
        }
    }
    return lo
}`,
    },
    quiz: [
      {
        q: 'O que devolve `slices.BinarySearch([]int{1, 3, 7}, 5)`?',
        options: ['-1, false', '2, false', '1, false', 'panic'],
        answer: 1,
        why: 'Devolve o ponto de inserção (o primeiro índice com valor >= 5, que é o 7 na posição 2) e `false`.',
      },
      {
        q: 'Com o intervalo semi-aberto `[lo, hi)`, porque é que o ramo da direita faz `hi = mid` e não `hi = mid - 1`?',
        options: [
          'Por estilo',
          'Porque `hi` é exclusivo: `hi = mid` já exclui o mid, e `mid - 1` deitaria fora um candidato',
          'Para evitar overflow',
          'Porque mid nunca é candidato',
        ],
        answer: 1,
        why: 'O invariante diz que `xs[hi:]` são >= target. Como `xs[mid] >= target`, o mid pode ser a resposta e tem de ficar como limite exclusivo.',
      },
      {
        q: 'Que propriedade precisa o predicado de `sort.Search`?',
        options: [
          'Ser rápido',
          'Ser monótono: falso para um prefixo e verdadeiro daí em diante',
          'Devolver um int',
          'Nenhuma',
        ],
        answer: 1,
        why: 'A pesquisa binária só funciona se, uma vez verdadeiro, o predicado se mantém verdadeiro para índices maiores.',
      },
    ],
  },
  {
    slug: 'dsa-ordenacao-elementar',
    part: INI,
    title: 'Ordenação elementar: selection, insertion e bubble',
    summary: 'Os três algoritmos O(n²), estabilidade, ordenação adaptativa e porque é que o insertion sort ainda vive dentro do slices.Sort.',
    source: { label: 'Wikipedia: Insertion sort', url: 'https://en.wikipedia.org/wiki/Insertion_sort' },
    blocks: [
      {
        type: 'p',
        text: 'Porquê estudar algoritmos O(n²) se existe `slices.Sort`? Porque são curtos, ordenam no sítio com O(1) de memória e, para `n` pequeno, são mais rápidos do que os algoritmos "bons", tanto que os algoritmos híbridos da biblioteca padrão os usam nos subproblemas pequenos. E introduzem uma propriedade que importa: um algoritmo é **estável** se elementos iguais mantêm a ordem relativa original.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Selection sort e bubble sort',
        code: `// Selection: escolhe o mínimo do resto e põe-no na posição i
func SelectionSort(xs []int) {
    for i := range xs {
        minIdx := i
        for j := i + 1; j < len(xs); j++ {
            if xs[j] < xs[minIdx] {
                minIdx = j
            }
        }
        xs[i], xs[minIdx] = xs[minIdx], xs[i] // troca longa: não é estável
    }
}

// Bubble: troca vizinhos fora de ordem; o maior "sobe" para o fim
func BubbleSort(xs []int) {
    for end := len(xs) - 1; end > 0; end-- {
        swapped := false
        for j := 0; j < end; j++ {
            if xs[j] > xs[j+1] {
                xs[j], xs[j+1] = xs[j+1], xs[j]
                swapped = true
            }
        }
        if !swapped {
            return // já ordenado: melhor caso O(n)
        }
    }
}`,
      },
      {
        type: 'p',
        text: 'Selection sort faz sempre cerca de n²/2 comparações, esteja a entrada como estiver, mas só n trocas, o que interessa quando escrever é caro. Não é estável: a troca pode saltar um elemento por cima de outro igual. Bubble sort é estável e, com a flag `swapped`, detecta um slice já ordenado em O(n); no resto é O(n²) e faz muitas trocas. É o menos útil dos três.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Insertion sort',
        code: `// Como ordenar cartas na mão: xs[:i] já está ordenado;
// abre espaço deslocando os maiores e insere xs[i] no sítio certo.
func InsertionSort(xs []int) {
    for i := 1; i < len(xs); i++ {
        key := xs[i]
        j := i - 1
        for j >= 0 && xs[j] > key { // > estrito: mantém a estabilidade
            xs[j+1] = xs[j]
            j--
        }
        xs[j+1] = key
    }
}`,
      },
      {
        type: 'p',
        text: 'Insertion sort é **adaptativo**: o trabalho é proporcional ao número de inversões (pares fora de ordem). Num slice já ordenado faz n - 1 comparações, O(n); num quase ordenado é quase linear; invertido é O(n²). É estável, O(1) em espaço, e tem um ciclo interior tão simples que ganha a qualquer algoritmo O(n log n) até uma dúzia de elementos. Por isso o pdqsort do `slices.Sort` usa insertion sort abaixo de 12 elementos.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Estabilidade na biblioteca padrão',
        code: `type Employee struct {
    Name string
    Dept string
}

staff := []Employee{{"Rui", "TI"}, {"Ana", "RH"}, {"Eva", "TI"}, {"Bia", "RH"}}

// 1) já estão por nome? ordena por departamento mantendo a ordem anterior
slices.SortFunc(staff, func(a, b Employee) int { return cmp.Compare(a.Name, b.Name) })
slices.SortStableFunc(staff, func(a, b Employee) int { return cmp.Compare(a.Dept, b.Dept) })
// RH: Ana, Bia; TI: Eva, Rui

// 2) ou compara as duas chaves de uma vez (não precisa de estabilidade)
slices.SortFunc(staff, func(a, b Employee) int {
    return cmp.Or(cmp.Compare(a.Dept, b.Dept), cmp.Compare(a.Name, b.Name))
})`,
      },
      {
        type: 'note',
        text: 'Armadilhas: no insertion sort, `xs[j] >= key` em vez de `>` desloca elementos iguais e destrói a estabilidade. A ordem da condição `j >= 0 && xs[j] > key` importa: o `&&` avalia em curto-circuito, por isso trocar os termos dá panic com `j == -1`. E `slices.Sort` não é estável: se a ordem dos iguais importa, usa `slices.SortStableFunc`.',
      },
    ],
    exercise: {
      prompt: 'Implementa `InsertionSort(xs []int)`: para cada `i` a partir de 1 guarda `key := xs[i]` e `j := i - 1`; enquanto `j >= 0 && xs[j] > key`, desloca com `xs[j+1] = xs[j]` e decrementa `j`; no fim coloca `xs[j+1] = key`.',
      starter: `func InsertionSort(xs []int) {
    for i := 1; i < len(xs); i++ {
        // TODO
    }
}`,
      checks: [
        { pattern: 'key\\s*:=\\s*xs\\[\\s*i\\s*\\]', hint: 'Guarda o elemento a inserir: `key := xs[i]`.' },
        { pattern: 'j\\s*:=\\s*i\\s*-\\s*1', hint: 'Começa a comparar no anterior: `j := i - 1`.' },
        { pattern: 'for\\s+j\\s*>=\\s*0\\s*&&\\s*xs\\[\\s*j\\s*\\]\\s*>\\s*key', hint: 'Ciclo interior: `for j >= 0 && xs[j] > key` (com `>` estrito, e `j >= 0` primeiro).' },
        { pattern: 'xs\\[\\s*j\\s*\\+\\s*1\\s*\\]\\s*=\\s*xs\\[\\s*j\\s*\\][\\s\\S]*j--', hint: 'Desloca o maior para a direita com `xs[j+1] = xs[j]` e `j--`.' },
        { pattern: 'xs\\[\\s*j\\s*\\+\\s*1\\s*\\]\\s*=\\s*key', hint: 'Insere no buraco: `xs[j+1] = key`.' },
      ],
      solution: `func InsertionSort(xs []int) {
    for i := 1; i < len(xs); i++ {
        key := xs[i]
        j := i - 1
        for j >= 0 && xs[j] > key {
            xs[j+1] = xs[j]
            j--
        }
        xs[j+1] = key
    }
}`,
    },
    quiz: [
      {
        q: 'Qual é a complexidade do insertion sort sobre um slice já ordenado?',
        options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
        answer: 1,
        why: 'Cada elemento faz uma comparação e fica onde está: n - 1 comparações. O trabalho é proporcional às inversões, que são zero.',
      },
      {
        q: 'O que significa um algoritmo de ordenação ser estável?',
        options: [
          'Nunca dá panic',
          'Tem sempre a mesma complexidade',
          'Elementos com chave igual mantêm a ordem relativa original',
          'Não aloca memória',
        ],
        answer: 2,
        why: 'Estabilidade permite ordenar por várias chaves em passagens sucessivas sem perder a ordem anterior.',
      },
      {
        q: 'Qual dos três algoritmos elementares não é estável na forma clássica?',
        options: ['Insertion sort', 'Bubble sort', 'Selection sort', 'Todos são estáveis'],
        answer: 2,
        why: 'A troca do selection sort pode levar um elemento para trás de outro igual que estava depois dele.',
      },
    ],
  },
]

const intermedio: Lesson[] = [
  {
    slug: 'dsa-recursao-merge-sort',
    part: INT,
    title: 'Recursão e merge sort',
    summary: 'Caso base, pilha de chamadas, dividir e conquistar e o merge sort: O(n log n) garantido, estável, com O(n) de memória.',
    source: { label: 'Wikipedia: Merge sort', url: 'https://en.wikipedia.org/wiki/Merge_sort' },
    blocks: [
      {
        type: 'p',
        text: 'Uma função **recursiva** resolve um problema chamando-se a si própria sobre um problema mais pequeno, até chegar a um **caso base** que se resolve directamente. Cada chamada cria um frame na pilha com os seus parâmetros e variáveis locais; quando retorna, o frame desaparece. A profundidade máxima da recursão é, por isso, a memória extra mínima que o algoritmo usa.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Caso base e pilha de chamadas',
        code: `func Sum(xs []int) int {
    if len(xs) == 0 { // caso base: termina a descida
        return 0
    }
    return xs[0] + Sum(xs[1:]) // problema mais pequeno
}

// Sum([1 2 3])
//   1 + Sum([2 3])
//         2 + Sum([3])
//               3 + Sum([]) -> 0
// profundidade n: O(n) de pilha para um problema que um for faz em O(1)`,
      },
      {
        type: 'p',
        text: 'Recursão linear como esta raramente compensa em Go (não há eliminação de chamadas finais). Brilha em **dividir e conquistar**: partir o problema em partes independentes, resolver cada uma recursivamente e combinar os resultados. O merge sort parte o slice ao meio, ordena cada metade e funde duas metades ordenadas num só passo linear.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Merge sort',
        code: `func MergeSort(xs []int) []int {
    if len(xs) <= 1 {
        return xs
    }
    mid := len(xs) / 2
    left := MergeSort(xs[:mid])
    right := MergeSort(xs[mid:])
    return merge(left, right)
}

// Funde dois slices ordenados num novo slice ordenado: O(len(a)+len(b))
func merge(a, b []int) []int {
    out := make([]int, 0, len(a)+len(b))
    i, j := 0, 0
    for i < len(a) && j < len(b) {
        if a[i] <= b[j] { // <= escolhe o da esquerda nos empates: estável
            out = append(out, a[i])
            i++
        } else {
            out = append(out, b[j])
            j++
        }
    }
    out = append(out, a[i:]...) // só um destes tem sobras
    out = append(out, b[j:]...)
    return out
}`,
      },
      {
        type: 'p',
        text: 'Porquê O(n log n) em **todos** os casos? A árvore de chamadas tem log₂ n níveis (cada nível parte ao meio) e, em cada nível, os merges tocam em todos os n elementos uma vez. n por nível vezes log n níveis. Formalmente, T(n) = 2T(n/2) + O(n). Em espaço precisa de O(n) para os slices fundidos mais O(log n) de pilha. É estável, previsível e acede à memória sequencialmente, o que o torna o algoritmo de eleição para listas ligadas e para ordenar ficheiros maiores do que a RAM (ordenação externa).',
      },
      {
        type: 'p',
        text: 'Na biblioteca padrão, `slices.SortStableFunc` e `sort.Stable` garantem estabilidade sem memória extra: combinam insertion sort em blocos pequenos com um merge **in-place** (SymMerge), à custa de mais trocas, O(n log² n) no pior caso. Se precisas de estabilidade, usa-os; escrever o teu merge sort só compensa em casos especiais, como fundir dados que já chegam ordenados de várias fontes.',
      },
      {
        type: 'note',
        text: 'Armadilhas: sem caso base (ou com `len(xs) == 0` apenas, esquecendo o 1) a recursão nunca termina, e em Go isso acaba em "goroutine stack exceeds 1000000000-byte limit", um erro fatal que não se recupera com `recover`. E cuidado com aliasing: `xs[:mid]` e `xs[mid:]` partilham o array de `xs`; fundir escrevendo directamente em `xs` enquanto ainda lês das metades corrompe os dados. Por isso o `merge` escreve num slice novo.',
      },
    ],
    exercise: {
      prompt: 'Implementa `merge(a, b []int) []int`: cria `out := make([]int, 0, len(a)+len(b))` e `i, j := 0, 0`; enquanto `i < len(a) && j < len(b)`, acrescenta o menor (com `a[i] <= b[j]` para ser estável); no fim junta as sobras com `append(out, a[i:]...)` e `append(out, b[j:]...)`.',
      starter: `func MergeSort(xs []int) []int {
    if len(xs) <= 1 {
        return xs
    }
    mid := len(xs) / 2
    return merge(MergeSort(xs[:mid]), MergeSort(xs[mid:]))
}

func merge(a, b []int) []int {
    // TODO
    return nil
}`,
      checks: [
        { pattern: 'out\\s*:=\\s*make\\(\\s*\\[\\]int\\s*,\\s*0\\s*,\\s*len\\(\\s*a\\s*\\)\\s*\\+\\s*len\\(\\s*b\\s*\\)\\s*\\)', hint: 'Pré-aloca: `out := make([]int, 0, len(a)+len(b))`.' },
        { pattern: 'for\\s+i\\s*<\\s*len\\(\\s*a\\s*\\)\\s*&&\\s*j\\s*<\\s*len\\(\\s*b\\s*\\)', hint: 'Enquanto ambos têm elementos: `for i < len(a) && j < len(b)`.' },
        { pattern: 'if\\s+a\\[\\s*i\\s*\\]\\s*<=\\s*b\\[\\s*j\\s*\\]', hint: 'Compara com `a[i] <= b[j]` (o `<=` mantém a estabilidade).' },
        { pattern: 'append\\(\\s*out\\s*,\\s*a\\[\\s*i\\s*:\\s*\\]\\s*\\.\\.\\.\\s*\\)', hint: 'Junta as sobras de `a` com `append(out, a[i:]...)`.' },
        { pattern: 'append\\(\\s*out\\s*,\\s*b\\[\\s*j\\s*:\\s*\\]\\s*\\.\\.\\.\\s*\\)', hint: 'Junta as sobras de `b` com `append(out, b[j:]...)`.' },
      ],
      solution: `func MergeSort(xs []int) []int {
    if len(xs) <= 1 {
        return xs
    }
    mid := len(xs) / 2
    return merge(MergeSort(xs[:mid]), MergeSort(xs[mid:]))
}

func merge(a, b []int) []int {
    out := make([]int, 0, len(a)+len(b))
    i, j := 0, 0
    for i < len(a) && j < len(b) {
        if a[i] <= b[j] {
            out = append(out, a[i])
            i++
        } else {
            out = append(out, b[j])
            j++
        }
    }
    out = append(out, a[i:]...)
    out = append(out, b[j:]...)
    return out
}`,
    },
    quiz: [
      {
        q: 'Qual é a complexidade do merge sort no pior caso?',
        options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
        answer: 1,
        why: 'log n níveis de divisão, cada um com trabalho O(n) nos merges, independentemente da entrada.',
      },
      {
        q: 'Quanta memória extra usa o merge sort clássico sobre um slice?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        why: 'Os merges precisam de um buffer do tamanho da entrada; a pilha de chamadas acrescenta só O(log n).',
      },
      {
        q: 'Porque é que o merge usa `a[i] <= b[j]` e não `a[i] < b[j]`?',
        options: [
          'Por desempenho',
          'Nos empates escolhe o elemento da metade esquerda, que vinha antes: mantém a estabilidade',
          'Para evitar índices fora dos limites',
          'É indiferente',
        ],
        answer: 1,
        why: 'Com `<`, num empate sairia primeiro o da direita, invertendo a ordem original de elementos iguais.',
      },
    ],
  },
  {
    slug: 'dsa-quicksort',
    part: INT,
    title: 'Quicksort e partição',
    summary: 'Partição de Lomuto e de Hoare, escolha do pivô, o pior caso O(n²), aleatorização e o pdqsort por trás do slices.Sort.',
    source: { label: 'pkg.go.dev: slices.Sort', url: 'https://pkg.go.dev/slices#Sort' },
    blocks: [
      {
        type: 'p',
        text: 'O quicksort também é dividir e conquistar, mas com o trabalho feito **antes** da recursão: escolhe um **pivô**, reorganiza o slice para que os menores fiquem à esquerda e os maiores à direita (a **partição**), e ordena recursivamente cada lado. Não há fase de fusão: depois da partição o pivô já está na posição final. Ordena no sítio, sem buffer auxiliar.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Partição de Lomuto e quicksort',
        code: `// Usa xs[hi] como pivô. Invariante durante o ciclo:
// xs[lo:i] < pivot e xs[i:j] >= pivot
func partition(xs []int, lo, hi int) int {
    pivot := xs[hi]
    i := lo
    for j := lo; j < hi; j++ {
        if xs[j] < pivot {
            xs[i], xs[j] = xs[j], xs[i]
            i++
        }
    }
    xs[i], xs[hi] = xs[hi], xs[i] // pivô para a posição final
    return i
}

func quickSort(xs []int, lo, hi int) {
    if lo >= hi {
        return
    }
    // pivô aleatório: nenhuma entrada fixa provoca o pior caso
    r := lo + rand.IntN(hi-lo+1) // math/rand/v2
    xs[r], xs[hi] = xs[hi], xs[r]
    p := partition(xs, lo, hi)
    quickSort(xs, lo, p-1) // o pivô (p) já está no sítio
    quickSort(xs, p+1, hi)
}

// uso: quickSort(xs, 0, len(xs)-1)`,
      },
      {
        type: 'p',
        text: 'Complexidade: se o pivô parte o slice mais ou menos ao meio, há log n níveis de trabalho O(n): **O(n log n) em média**. Se o pivô é sempre o mínimo ou o máximo, cada partição só tira um elemento: n níveis, **O(n²) no pior caso**. Com o último elemento como pivô, isso acontece precisamente com dados já ordenados, um caso muito comum. Em espaço usa a pilha: O(log n) em média, O(n) no pior caso (recursar primeiro no lado mais pequeno e iterar no maior limita-a a O(log n)). Não é estável.',
      },
      {
        type: 'p',
        text: 'A defesa é escolher bem o pivô: **aleatório** (o pior caso passa a ser astronomicamente improvável para qualquer entrada) ou **mediana de três** (primeiro, meio e último). A partição de **Hoare** usa dois índices que se aproximam das pontas e faz cerca de três vezes menos trocas; com muitos elementos repetidos, a partição em três vias (menores, iguais, maiores) evita que os iguais degenerem em O(n²).',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Partição de Hoare',
        code: `func hoarePartition(xs []int, lo, hi int) int {
    pivot := xs[lo+(hi-lo)/2]
    i, j := lo-1, hi+1
    for {
        for i++; xs[i] < pivot; i++ {
        }
        for j--; xs[j] > pivot; j-- {
        }
        if i >= j {
            return j // fronteira, não a posição do pivô
        }
        xs[i], xs[j] = xs[j], xs[i]
    }
}

func quickSortHoare(xs []int, lo, hi int) {
    if lo >= hi {
        return
    }
    p := hoarePartition(xs, lo, hi)
    quickSortHoare(xs, lo, p) // inclui p: diferente de Lomuto
    quickSortHoare(xs, p+1, hi)
}`,
      },
      {
        type: 'p',
        text: 'Desde Go 1.19, `slices.Sort` e `sort.Slice` usam **pdqsort** (pattern-defeating quicksort): quicksort com pivô por mediana, insertion sort para subproblemas com até 12 elementos, detecção de padrões (já ordenado, invertido) e, se as partições ficarem más demasiadas vezes, troca para heapsort. Resultado: O(n log n) garantido no pior caso e O(n) em entradas já ordenadas. Prefere `slices.Sort`/`slices.SortFunc` a `sort.Slice`: são genéricos e evitam a indirecção da interface e da reflexão.',
      },
      {
        type: 'note',
        text: 'Armadilhas: misturar os esquemas. Com Lomuto recursas em `(lo, p-1)` e `(p+1, hi)`; com Hoare em `(lo, p)` e `(p+1, hi)`. Usar `(lo, p)` com Lomuto pode recursar para sempre no mesmo intervalo. Lomuto com todos os elementos iguais é O(n²), porque nenhum é menor que o pivô. E nunca uses quicksort quando a estabilidade importa.',
      },
    ],
    exercise: {
      prompt: 'Implementa a partição de Lomuto `partition(xs []int, lo, hi int) int`: `pivot := xs[hi]`, `i := lo`; para `j` de `lo` até `hi - 1`, se `xs[j] < pivot` troca `xs[i], xs[j]` e incrementa `i`. No fim troca `xs[i], xs[hi]` e devolve `i`.',
      starter: `func partition(xs []int, lo, hi int) int {
    // TODO: partição de Lomuto
    return lo
}

func quickSort(xs []int, lo, hi int) {
    if lo >= hi {
        return
    }
    r := lo + rand.IntN(hi-lo+1)
    xs[r], xs[hi] = xs[hi], xs[r]
    p := partition(xs, lo, hi)
    quickSort(xs, lo, p-1)
    quickSort(xs, p+1, hi)
}`,
      checks: [
        { pattern: 'pivot\\s*:=\\s*xs\\[\\s*hi\\s*\\]', hint: 'O pivô é o último elemento: `pivot := xs[hi]`.' },
        { pattern: 'for\\s+j\\s*:=\\s*lo\\s*;\\s*j\\s*<\\s*hi\\s*;\\s*j\\+\\+', hint: 'Percorre `for j := lo; j < hi; j++` (o pivô em `hi` fica de fora).' },
        { pattern: 'if\\s+xs\\[\\s*j\\s*\\]\\s*<\\s*pivot', hint: 'Só os menores que o pivô vão para a esquerda: `if xs[j] < pivot`.' },
        { pattern: 'xs\\[\\s*i\\s*\\]\\s*,\\s*xs\\[\\s*j\\s*\\]\\s*=\\s*xs\\[\\s*j\\s*\\]\\s*,\\s*xs\\[\\s*i\\s*\\][\\s\\S]*i\\+\\+', hint: 'Troca `xs[i], xs[j] = xs[j], xs[i]` e depois `i++`.' },
        { pattern: 'xs\\[\\s*i\\s*\\]\\s*,\\s*xs\\[\\s*hi\\s*\\]\\s*=\\s*xs\\[\\s*hi\\s*\\]\\s*,\\s*xs\\[\\s*i\\s*\\][\\s\\S]*return\\s+i\\b', hint: 'Coloca o pivô no sítio com `xs[i], xs[hi] = xs[hi], xs[i]` e devolve `i`.' },
      ],
      solution: `func partition(xs []int, lo, hi int) int {
    pivot := xs[hi]
    i := lo
    for j := lo; j < hi; j++ {
        if xs[j] < pivot {
            xs[i], xs[j] = xs[j], xs[i]
            i++
        }
    }
    xs[i], xs[hi] = xs[hi], xs[i]
    return i
}

func quickSort(xs []int, lo, hi int) {
    if lo >= hi {
        return
    }
    r := lo + rand.IntN(hi-lo+1)
    xs[r], xs[hi] = xs[hi], xs[r]
    p := partition(xs, lo, hi)
    quickSort(xs, lo, p-1)
    quickSort(xs, p+1, hi)
}`,
    },
    quiz: [
      {
        q: 'Quando é que o quicksort com o último elemento como pivô atinge O(n²)?',
        options: ['Com dados aleatórios', 'Com dados já ordenados', 'Nunca', 'Só com n ímpar'],
        answer: 1,
        why: 'Com dados ordenados o último é sempre o máximo: cada partição só separa um elemento e há n níveis.',
      },
      {
        q: 'Porque é que o `slices.Sort` tem pior caso O(n log n) se é baseado em quicksort?',
        options: [
          'Porque usa sempre merge sort',
          'Porque o pdqsort muda para heapsort quando detecta demasiadas partições más',
          'Porque ordena em paralelo',
          'Não tem: é O(n²)',
        ],
        answer: 1,
        why: 'É a ideia do introsort, herdada pelo pdqsort: limitar o número de partições desequilibradas e recorrer a heapsort.',
      },
      {
        q: 'Qual a principal vantagem do quicksort sobre o merge sort em slices?',
        options: [
          'É estável',
          'Tem melhor pior caso',
          'Ordena no sítio, sem buffer O(n), e tem óptima localidade de cache',
          'É recursivo',
        ],
        answer: 2,
        why: 'Ambos são O(n log n) em média, mas o quicksort não precisa de memória auxiliar e as constantes são menores.',
      },
    ],
  },
  {
    slug: 'dsa-tabela-dispersao',
    part: INT,
    title: 'Tabelas de dispersão (hash maps)',
    summary: 'Hash map do zero com encadeamento: função de hash, buckets, factor de carga e redimensionamento; como funciona o map do Go.',
    source: { label: 'Go blog: Faster Go maps with Swiss Tables', url: 'https://go.dev/blog/swisstable' },
    blocks: [
      {
        type: 'p',
        text: 'Uma tabela de dispersão guarda pares chave-valor num array de **buckets**. Uma **função de hash** transforma a chave num número grande e pseudo-aleatório; `hash % len(buckets)` dá o índice. Se o hash espalhar bem as chaves, cada bucket tem poucos elementos e procurar, inserir e remover custam O(1) em média, sem ordem nenhuma. **Colisões** (chaves diferentes no mesmo bucket) são inevitáveis; com **encadeamento** cada bucket é uma pequena lista.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'HashMap[V] com encadeamento',
        code: `type entry[V any] struct {
    key   string
    value V
}

type HashMap[V any] struct {
    buckets [][]entry[V]
    size    int
}

func NewHashMap[V any]() *HashMap[V] {
    return &HashMap[V]{buckets: make([][]entry[V], 8)}
}

func index(key string, n int) int {
    h := fnv.New64a() // hash/fnv: rápido e bem distribuído
    h.Write([]byte(key))
    return int(h.Sum64() % uint64(n))
}

func (m *HashMap[V]) Get(key string) (V, bool) {
    for _, e := range m.buckets[index(key, len(m.buckets))] {
        if e.key == key {
            return e.value, true
        }
    }
    var zero V
    return zero, false
}

func (m *HashMap[V]) Put(key string, value V) {
    i := index(key, len(m.buckets))
    for k := range m.buckets[i] {
        if m.buckets[i][k].key == key {
            m.buckets[i][k].value = value // actualiza no sítio
            return
        }
    }
    m.buckets[i] = append(m.buckets[i], entry[V]{key, value})
    m.size++
    if float64(m.size)/float64(len(m.buckets)) > 0.75 {
        m.resize()
    }
}`,
      },
      {
        type: 'p',
        text: 'O **factor de carga** α = n / número de buckets é o tamanho médio de cada cadeia, logo uma operação custa O(1 + α). Mantendo α abaixo de um limite (0,75 aqui) através de **redimensionamento**, o custo fica constante. Redimensionar é O(n), porque cada chave muda de bucket (o índice depende de `len(buckets)`), mas como duplicamos o número de buckets o custo é O(1) amortizado, exactamente o mesmo argumento do vector dinâmico.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Redimensionar (rehash)',
        code: `func (m *HashMap[V]) resize() {
    newBuckets := make([][]entry[V], 2*len(m.buckets))
    for _, b := range m.buckets {
        for _, e := range b {
            i := index(e.key, len(newBuckets)) // novo índice
            newBuckets[i] = append(newBuckets[i], e)
        }
    }
    m.buckets = newBuckets
}`,
      },
      {
        type: 'p',
        text: 'O pior caso é O(n): se todas as chaves caírem no mesmo bucket, a tabela vira uma lista. Isso acontece com uma função de hash má ou com um atacante que escolhe chaves que colidem (**hash flooding**). O map do Go defende-se com uma semente aleatória por map. Desde Go 1.24 o map usa **Swiss Tables**: endereçamento aberto (sem listas; as colisões ocupam outras posições do mesmo array) em grupos de 8 posições com bytes de controlo que se comparam todos de uma vez. Antes usava buckets de 8 entradas com buckets de overflow.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'O map nativo e o pacote maps',
        code: `type Point struct{ X, Y int }
seen := map[Point]bool{} // qualquer tipo comparable serve de chave
seen[Point{1, 2}] = true

counts := map[string]int{"b": 2, "a": 1, "c": 3}
for _, k := range slices.Sorted(maps.Keys(counts)) { // ordem determinística
    fmt.Println(k, counts[k])
}

clone := maps.Clone(counts)
maps.DeleteFunc(clone, func(k string, v int) bool { return v < 2 })
clear(counts) // esvazia, mantém a memória alocada
m := make(map[string]int, 10_000) // dica de tamanho: evita rehashes`,
      },
      {
        type: 'note',
        text: 'Armadilhas: a ordem de iteração de um map é deliberadamente aleatória; se precisas de ordem, ordena as chaves. Escrever num map `nil` dá panic (ler não). Maps não suportam escrita concorrente (vimos em select, sync e o race detector). E `m[k].Campo = 1` não compila com valores struct: os valores de um map não são endereçáveis porque podem mudar de sítio num rehash.',
      },
    ],
    exercise: {
      prompt: 'Implementa `resize()`: cria `newBuckets := make([][]entry[V], 2*len(m.buckets))`, percorre `range m.buckets` e cada entrada `e` de cada bucket, calcula `i := index(e.key, len(newBuckets))`, faz `newBuckets[i] = append(newBuckets[i], e)` e no fim `m.buckets = newBuckets`.',
      starter: `type entry[V any] struct {
    key   string
    value V
}

type HashMap[V any] struct {
    buckets [][]entry[V]
    size    int
}

func index(key string, n int) int {
    h := fnv.New64a()
    h.Write([]byte(key))
    return int(h.Sum64() % uint64(n))
}

func (m *HashMap[V]) resize() {
    // TODO: duplicar os buckets e redistribuir todas as entradas
}`,
      checks: [
        { pattern: 'newBuckets\\s*:=\\s*make\\(\\s*\\[\\]\\[\\]entry\\[V\\]\\s*,\\s*2\\s*\\*\\s*len\\(\\s*m\\.buckets\\s*\\)\\s*\\)', hint: 'Duplica: `newBuckets := make([][]entry[V], 2*len(m.buckets))`.' },
        { pattern: 'range\\s+m\\.buckets', hint: 'Percorre todos os buckets antigos com `range m.buckets`.' },
        { pattern: 'index\\(\\s*e\\.key\\s*,\\s*len\\(\\s*newBuckets\\s*\\)\\s*\\)', hint: 'O índice muda: calcula-o com `index(e.key, len(newBuckets))`.' },
        { pattern: 'newBuckets\\[\\s*i\\s*\\]\\s*=\\s*append\\(\\s*newBuckets\\[\\s*i\\s*\\]\\s*,\\s*e\\s*\\)', hint: 'Coloca a entrada no bucket novo: `newBuckets[i] = append(newBuckets[i], e)`.' },
        { pattern: 'm\\.buckets\\s*=\\s*newBuckets', hint: 'Substitui no fim: `m.buckets = newBuckets`.' },
      ],
      solution: `type entry[V any] struct {
    key   string
    value V
}

type HashMap[V any] struct {
    buckets [][]entry[V]
    size    int
}

func index(key string, n int) int {
    h := fnv.New64a()
    h.Write([]byte(key))
    return int(h.Sum64() % uint64(n))
}

func (m *HashMap[V]) resize() {
    newBuckets := make([][]entry[V], 2*len(m.buckets))
    for _, b := range m.buckets {
        for _, e := range b {
            i := index(e.key, len(newBuckets))
            newBuckets[i] = append(newBuckets[i], e)
        }
    }
    m.buckets = newBuckets
}`,
    },
    quiz: [
      {
        q: 'Porque é que é preciso recalcular o bucket de cada chave ao redimensionar?',
        options: [
          'Porque o hash da chave muda',
          'Porque o índice é `hash % len(buckets)` e o número de buckets mudou',
          'Para ordenar as chaves',
          'Não é preciso',
        ],
        answer: 1,
        why: 'O hash é o mesmo, mas o módulo por um tamanho diferente dá outro índice.',
      },
      {
        q: 'Qual é o custo de uma pesquisa numa tabela de dispersão no pior caso?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        why: 'Se todas as chaves colidem, ficam no mesmo bucket e a pesquisa percorre-as todas. O O(1) é médio.',
      },
      {
        q: 'Que tipos podem ser chave de um map em Go?',
        options: [
          'Qualquer tipo',
          'Só string e int',
          'Tipos comparáveis com ==: números, strings, ponteiros, structs e arrays de comparáveis',
          'Qualquer tipo com método Hash()',
        ],
        answer: 2,
        why: 'Slices, maps e funções não são comparáveis e não podem ser chave.',
      },
    ],
  },
  {
    slug: 'dsa-arvores-bst',
    part: INT,
    title: 'Árvores binárias de pesquisa',
    summary: 'BST genérica: inserir, procurar, percursos in/pre/post-order, altura, porque desequilibra e o que fazem AVL e red-black.',
    source: { label: 'Wikipedia: Binary search tree', url: 'https://en.wikipedia.org/wiki/Binary_search_tree' },
    blocks: [
      {
        type: 'p',
        text: 'Uma árvore binária é um conjunto de nós, cada um com no máximo dois filhos. Uma **árvore binária de pesquisa** (BST) acrescenta um invariante: para cada nó, todas as chaves da subárvore esquerda são menores e todas as da direita são maiores. Procurar é como a pesquisa binária, mas sobre ponteiros: em cada nó desces para um só lado. O custo é O(h), onde h é a **altura** da árvore.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Inserir e procurar',
        code: `type Node[K cmp.Ordered] struct {
    Key         K
    Left, Right *Node[K]
}

// Devolve a (sub)árvore com key inserida: n.Left = Insert(n.Left, key)
func Insert[K cmp.Ordered](n *Node[K], key K) *Node[K] {
    if n == nil {
        return &Node[K]{Key: key}
    }
    if key < n.Key {
        n.Left = Insert(n.Left, key)
    } else if key > n.Key {
        n.Right = Insert(n.Right, key)
    } // igual: já existe, nada a fazer
    return n
}

func Contains[K cmp.Ordered](n *Node[K], key K) bool {
    for n != nil { // iterativo: sem custo de pilha
        switch {
        case key < n.Key:
            n = n.Left
        case key > n.Key:
            n = n.Right
        default:
            return true
        }
    }
    return false
}`,
      },
      {
        type: 'p',
        text: 'Percorrer uma árvore tem três ordens clássicas, todas O(n). **In-order** (esquerda, nó, direita) visita as chaves por ordem crescente, a propriedade que torna a BST útil. **Pre-order** (nó, esquerda, direita) visita o pai antes dos filhos: serve para copiar ou serializar a árvore. **Post-order** (esquerda, direita, nó) visita os filhos primeiro: serve para libertar nós ou calcular algo que depende dos filhos, como a altura.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Percursos, altura e iterador',
        code: `func InOrder[K cmp.Ordered](n *Node[K], visit func(K)) {
    if n == nil {
        return
    }
    InOrder(n.Left, visit)
    visit(n.Key)
    InOrder(n.Right, visit)
}

func Height[K cmp.Ordered](n *Node[K]) int { // post-order
    if n == nil {
        return 0
    }
    return 1 + max(Height(n.Left), Height(n.Right))
}

// Go 1.23: iter.Seq permite "for k := range All(root)" com paragem antecipada
func All[K cmp.Ordered](root *Node[K]) iter.Seq[K] {
    var walk func(n *Node[K], yield func(K) bool) bool
    walk = func(n *Node[K], yield func(K) bool) bool {
        return n == nil ||
            (walk(n.Left, yield) && yield(n.Key) && walk(n.Right, yield))
    }
    return func(yield func(K) bool) { walk(root, yield) }
}`,
      },
      {
        type: 'p',
        text: 'A altura depende da ordem de inserção. Chaves aleatórias dão h ≈ 2 log n em média; chaves **já ordenadas** dão uma árvore em que cada nó só tem filho direito, ou seja uma lista ligada: h = n e todas as operações passam a O(n). As árvores **auto-equilibradas** corrigem isto com rotações após cada inserção ou remoção, garantindo h = O(log n): as **AVL** mantêm a diferença de alturas entre irmãos em no máximo 1 (pesquisas mais rápidas); as **red-black** aceitam um desequilíbrio maior e fazem menos rotações (TreeMap do Java, std::map do C++, o escalonador do Linux). As bases de dados usam **B-trees**, com muitos filhos por nó para minimizar leituras de disco.',
      },
      {
        type: 'p',
        text: 'A biblioteca padrão do Go não tem árvore ordenada. Para dados que mudam pouco, um slice ordenado com `slices.BinarySearch` e `slices.Insert` é mais rápido e mais simples (inserção O(n), mas com cópias sequenciais muito baratas). Para muitas inserções com consultas ordenadas ou por intervalo, usa um pacote como `github.com/google/btree`.',
      },
      {
        type: 'note',
        text: 'Armadilhas: validar uma BST comparando só cada nó com os filhos directos está errado; um neto pode violar o invariante de um avô. Valida passando o intervalo permitido `(min, max)` na recursão, ou verifica se o in-order sai crescente. E os algoritmos recursivos têm profundidade h: numa árvore degenerada com milhões de nós isso são milhões de frames. Remover um nó com dois filhos exige substituí-lo pelo sucessor in-order (o mínimo da subárvore direita).',
      },
    ],
    exercise: {
      prompt: 'Implementa `Insert[K cmp.Ordered](n *Node[K], key K) *Node[K]` recursivamente (se `n == nil` devolve `&Node[K]{Key: key}`; se `key < n.Key` faz `n.Left = Insert(n.Left, key)`; se maior, `n.Right = Insert(n.Right, key)`; devolve `n`) e `InOrder(n *Node[K], visit func(K))` com a ordem esquerda, `visit(n.Key)`, direita.',
      starter: `type Node[K cmp.Ordered] struct {
    Key         K
    Left, Right *Node[K]
}

func Insert[K cmp.Ordered](n *Node[K], key K) *Node[K] {
    // TODO
    return n
}

func InOrder[K cmp.Ordered](n *Node[K], visit func(K)) {
    // TODO
}`,
      checks: [
        { pattern: 'if\\s+n\\s*==\\s*nil\\s*\\{\\s*return\\s+&Node\\[K\\]\\{\\s*Key\\s*:\\s*key\\s*\\}', hint: 'Caso base: `if n == nil { return &Node[K]{Key: key} }`.' },
        { pattern: 'n\\.Left\\s*=\\s*Insert\\(\\s*n\\.Left\\s*,\\s*key\\s*\\)', hint: 'Chave menor: `n.Left = Insert(n.Left, key)`.' },
        { pattern: 'n\\.Right\\s*=\\s*Insert\\(\\s*n\\.Right\\s*,\\s*key\\s*\\)', hint: 'Chave maior: `n.Right = Insert(n.Right, key)`.' },
        { pattern: 'if\\s+n\\s*==\\s*nil\\s*\\{\\s*return\\s*\\}', hint: 'Em `InOrder`, pára numa subárvore vazia: `if n == nil { return }`.' },
        { pattern: 'InOrder\\(\\s*n\\.Left\\s*,\\s*visit\\s*\\)\\s*visit\\(\\s*n\\.Key\\s*\\)\\s*InOrder\\(\\s*n\\.Right\\s*,\\s*visit\\s*\\)', hint: 'Ordem in-order: `InOrder(n.Left, visit)`, `visit(n.Key)`, `InOrder(n.Right, visit)`.' },
      ],
      solution: `type Node[K cmp.Ordered] struct {
    Key         K
    Left, Right *Node[K]
}

func Insert[K cmp.Ordered](n *Node[K], key K) *Node[K] {
    if n == nil {
        return &Node[K]{Key: key}
    }
    if key < n.Key {
        n.Left = Insert(n.Left, key)
    } else if key > n.Key {
        n.Right = Insert(n.Right, key)
    }
    return n
}

func InOrder[K cmp.Ordered](n *Node[K], visit func(K)) {
    if n == nil {
        return
    }
    InOrder(n.Left, visit)
    visit(n.Key)
    InOrder(n.Right, visit)
}`,
    },
    quiz: [
      {
        q: 'Que forma tem uma BST simples depois de inserir 1, 2, 3, ..., n por esta ordem?',
        options: [
          'Perfeitamente equilibrada',
          'Uma "lista" em que cada nó só tem filho direito, com altura n',
          'Uma árvore com altura log n',
          'Dá erro ao inserir chaves ordenadas',
        ],
        answer: 1,
        why: 'Cada chave nova é maior do que todas as anteriores e vai sempre para a direita: as operações degradam para O(n).',
      },
      {
        q: 'Que percurso visita as chaves de uma BST por ordem crescente?',
        options: ['Pre-order', 'In-order', 'Post-order', 'Por níveis (BFS)'],
        answer: 1,
        why: 'Esquerda (menores), nó, direita (maiores), aplicado recursivamente, dá a ordem crescente.',
      },
      {
        q: 'Porque é que as red-black trees são populares em bibliotecas padrão apesar de serem menos equilibradas do que as AVL?',
        options: [
          'Porque usam menos memória por nó que um slice',
          'Porque fazem menos rotações por inserção e remoção, mantendo altura O(log n)',
          'Porque são estáveis',
          'Porque não precisam de comparações',
        ],
        answer: 1,
        why: 'Ambas garantem O(log n); as red-black trocam um pouco de velocidade de pesquisa por actualizações mais baratas.',
      },
    ],
  },
  {
    slug: 'dsa-heaps',
    part: INT,
    title: 'Heaps e filas de prioridade',
    summary: 'Heap binária num slice com sift up e sift down, heapify em O(n), heapsort e o pacote container/heap.',
    source: { label: 'pkg.go.dev: container/heap', url: 'https://pkg.go.dev/container/heap' },
    blocks: [
      {
        type: 'p',
        text: 'Uma **fila de prioridade** devolve sempre o elemento mais prioritário (o menor, numa min-heap), não o mais antigo. A implementação clássica é a **heap binária**: uma árvore completa (todos os níveis cheios excepto o último, preenchido da esquerda para a direita) em que cada pai é menor ou igual aos filhos. Como é completa, vive num slice sem ponteiros: o pai de `i` está em `(i-1)/2` e os filhos em `2i+1` e `2i+2`.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'MinHeap[T]: push com sift up, pop com sift down',
        code: `type MinHeap[T cmp.Ordered] struct {
    data []T
}

func (h *MinHeap[T]) Push(x T) { // O(log n)
    h.data = append(h.data, x)
    h.siftUp(len(h.data) - 1)
}

func (h *MinHeap[T]) Pop() (T, bool) { // O(log n)
    var zero T
    if len(h.data) == 0 {
        return zero, false
    }
    top := h.data[0]
    last := len(h.data) - 1
    h.data[0] = h.data[last] // o último tapa o buraco da raiz
    h.data = h.data[:last]
    h.siftDown(0)
    return top, true
}

func (h *MinHeap[T]) siftUp(i int) {
    for i > 0 {
        parent := (i - 1) / 2
        if h.data[parent] <= h.data[i] {
            return
        }
        h.data[parent], h.data[i] = h.data[i], h.data[parent]
        i = parent
    }
}

func (h *MinHeap[T]) siftDown(i int) {
    n := len(h.data)
    for {
        smallest := i
        left, right := 2*i+1, 2*i+2
        if left < n && h.data[left] < h.data[smallest] {
            smallest = left
        }
        if right < n && h.data[right] < h.data[smallest] {
            smallest = right
        }
        if smallest == i {
            return // já é menor que os dois filhos
        }
        h.data[i], h.data[smallest] = h.data[smallest], h.data[i]
        i = smallest
    }
}`,
      },
      {
        type: 'p',
        text: 'A heap não está ordenada: só garante que a raiz é o mínimo. Isso chega para Peek em O(1) e Push/Pop em O(log n), porque o sift percorre no máximo a altura de uma árvore completa, log₂ n. Construir uma heap a partir de n elementos com n pushes custaria O(n log n), mas o **heapify** bottom-up faz sift down de cada nó interno, do último para a raiz, em O(n): metade dos nós são folhas (custo 0), um quarto desce no máximo 1 nível, um oitavo 2 níveis... e a soma converge para menos de 2n.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Heapify O(n) e heapsort',
        code: `func Heapify[T cmp.Ordered](xs []T) *MinHeap[T] {
    h := &MinHeap[T]{data: xs} // reutiliza o slice, sem copiar
    for i := len(xs)/2 - 1; i >= 0; i-- { // só nós com filhos
        h.siftDown(i)
    }
    return h
}

// Heapsort: O(n log n) sempre, O(1) extra se feito no sítio
// (versão simples, que devolve um slice novo)
func HeapSort[T cmp.Ordered](xs []T) []T {
    h := Heapify(slices.Clone(xs))
    out := make([]T, 0, len(xs))
    for {
        x, ok := h.Pop()
        if !ok {
            return out
        }
        out = append(out, x)
    }
}`,
      },
      {
        type: 'p',
        text: 'O heapsort tem pior caso O(n log n) e pode ordenar no sítio, mas salta pela memória (pai e filhos estão longe uns dos outros), não é estável e, na prática, perde para o quicksort; por isso é o plano B do pdqsort. As filas de prioridade aparecem em escalonadores, simulação de eventos, Dijkstra (lição 16) e **top-k**: para os k maiores de n elementos mantém uma min-heap de tamanho k e descarta a raiz sempre que passa de k, O(n log k).',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'container/heap',
        code: `// O teu tipo implementa sort.Interface + Push + Pop;
// o pacote heap faz o sift up/down.
type IntHeap []int

func (h IntHeap) Len() int           { return len(h) }
func (h IntHeap) Less(i, j int) bool { return h[i] < h[j] } // > para max-heap
func (h IntHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *IntHeap) Push(x any)        { *h = append(*h, x.(int)) }
func (h *IntHeap) Pop() any {        // remove o ÚLTIMO; heap.Pop já trocou
    old := *h
    n := len(old)
    x := old[n-1]
    *h = old[:n-1]
    return x
}

h := &IntHeap{5, 2, 8}
heap.Init(h)          // heapify O(n)
heap.Push(h, 1)       // O(log n)
fmt.Println(heap.Pop(h).(int)) // 1
// heap.Fix(h, i) depois de mudar a prioridade do elemento i`,
      },
      {
        type: 'note',
        text: 'Armadilhas do `container/heap`: chamar `h.Push(x)` em vez de `heap.Push(h, x)` só faz append e quebra o invariante. O teu método `Pop` deve remover o **último** elemento (o pacote já trocou a raiz para o fim). E para top-k dos maiores usa uma **min**-heap: a raiz é o menor dos k melhores, o candidato a sair.',
      },
    ],
    exercise: {
      prompt: 'Implementa `siftDown(i int)` da `MinHeap[T]`: com `n := len(h.data)`, num ciclo calcula `smallest := i` e `left, right := 2*i+1, 2*i+2`; actualiza `smallest` se `left < n && h.data[left] < h.data[smallest]` (e o mesmo para `right`); se `smallest == i` termina; senão troca `h.data[i]` com `h.data[smallest]` e continua com `i = smallest`.',
      starter: `type MinHeap[T cmp.Ordered] struct {
    data []T
}

func (h *MinHeap[T]) Pop() (T, bool) {
    var zero T
    if len(h.data) == 0 {
        return zero, false
    }
    top := h.data[0]
    last := len(h.data) - 1
    h.data[0] = h.data[last]
    h.data = h.data[:last]
    h.siftDown(0)
    return top, true
}

func (h *MinHeap[T]) siftDown(i int) {
    // TODO
}`,
      checks: [
        { pattern: 'left\\s*,\\s*right\\s*:=\\s*2\\s*\\*\\s*i\\s*\\+\\s*1\\s*,\\s*2\\s*\\*\\s*i\\s*\\+\\s*2', hint: 'Índices dos filhos: `left, right := 2*i+1, 2*i+2`.' },
        { pattern: 'if\\s+left\\s*<\\s*n\\s*&&\\s*h\\.data\\[\\s*left\\s*\\]\\s*<\\s*h\\.data\\[\\s*smallest\\s*\\]', hint: 'Verifica o limite antes de comparar: `if left < n && h.data[left] < h.data[smallest]`.' },
        { pattern: 'if\\s+right\\s*<\\s*n\\s*&&\\s*h\\.data\\[\\s*right\\s*\\]\\s*<\\s*h\\.data\\[\\s*smallest\\s*\\]', hint: 'O mesmo para o filho direito: `if right < n && h.data[right] < h.data[smallest]`.' },
        { pattern: 'if\\s+smallest\\s*==\\s*i\\s*\\{\\s*return', hint: 'Se nenhum filho é menor, o invariante está reposto: `if smallest == i { return }`.' },
        { pattern: 'h\\.data\\[\\s*i\\s*\\]\\s*,\\s*h\\.data\\[\\s*smallest\\s*\\]\\s*=\\s*h\\.data\\[\\s*smallest\\s*\\]\\s*,\\s*h\\.data\\[\\s*i\\s*\\][\\s\\S]*i\\s*=\\s*smallest', hint: 'Troca com o menor filho e desce: `h.data[i], h.data[smallest] = h.data[smallest], h.data[i]` e `i = smallest`.' },
      ],
      solution: `type MinHeap[T cmp.Ordered] struct {
    data []T
}

func (h *MinHeap[T]) Pop() (T, bool) {
    var zero T
    if len(h.data) == 0 {
        return zero, false
    }
    top := h.data[0]
    last := len(h.data) - 1
    h.data[0] = h.data[last]
    h.data = h.data[:last]
    h.siftDown(0)
    return top, true
}

func (h *MinHeap[T]) siftDown(i int) {
    n := len(h.data)
    for {
        smallest := i
        left, right := 2*i+1, 2*i+2
        if left < n && h.data[left] < h.data[smallest] {
            smallest = left
        }
        if right < n && h.data[right] < h.data[smallest] {
            smallest = right
        }
        if smallest == i {
            return
        }
        h.data[i], h.data[smallest] = h.data[smallest], h.data[i]
        i = smallest
    }
}`,
    },
    quiz: [
      {
        q: 'Numa heap guardada num slice, onde estão os filhos do nó de índice i?',
        options: ['i+1 e i+2', '2i e 2i+1', '2i+1 e 2i+2', 'i/2 e i/2+1'],
        answer: 2,
        why: 'Com índices a começar em 0, os filhos são 2i+1 e 2i+2 e o pai é (i-1)/2.',
      },
      {
        q: 'Porque é que o heapify bottom-up é O(n) e não O(n log n)?',
        options: [
          'Porque não compara elementos',
          'Porque a maioria dos nós está perto das folhas e desce muito pouco',
          'Porque usa ordenação por contagem',
          'Não é: é O(n log n)',
        ],
        answer: 1,
        why: 'Só a raiz pode descer log n níveis; metade dos nós são folhas e não descem. A soma ponderada é menor que 2n.',
      },
      {
        q: 'Para obter os 10 maiores de 1 milhão de números, que estrutura é mais eficiente?',
        options: [
          'Ordenar tudo e tirar os 10 últimos',
          'Uma min-heap de tamanho 10',
          'Uma max-heap com todos os elementos',
          'Uma lista ligada',
        ],
        answer: 1,
        why: 'O(n log k) com k = 10, contra O(n log n) de ordenar; e só usa O(k) de memória.',
      },
    ],
  },
  {
    slug: 'dsa-grafos-bfs-dfs',
    part: INT,
    title: 'Grafos: BFS e DFS',
    summary: 'Lista de adjacência vs matriz, pesquisa em largura (fila, distâncias), em profundidade (recursiva e iterativa) e componentes ligados.',
    source: { label: 'Wikipedia: Breadth-first search', url: 'https://en.wikipedia.org/wiki/Breadth-first_search' },
    blocks: [
      {
        type: 'p',
        text: 'Um **grafo** é um conjunto de vértices (V) ligados por arestas (E), dirigidas ou não, com ou sem peso: redes sociais, mapas, dependências entre pacotes, páginas web. Há duas representações principais. A **matriz de adjacência** V×V responde a "há aresta u-v?" em O(1), mas ocupa O(V²) mesmo com poucas arestas. A **lista de adjacência** guarda, para cada vértice, os seus vizinhos: O(V + E) de espaço e percorrer os vizinhos custa só o seu número. Como a maioria dos grafos reais é esparsa, a lista é a escolha por omissão.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Representações',
        code: `// vértices 0..n-1: lista de adjacência como [][]int
n := 5
adj := make([][]int, n)
addEdge := func(u, v int) { // não dirigido: duas entradas
    adj[u] = append(adj[u], v)
    adj[v] = append(adj[v], u)
}
addEdge(0, 1)
addEdge(0, 2)
addEdge(1, 3)

// matriz: bom para grafos densos ou testes de aresta frequentes
matrix := make([][]bool, n)
for i := range matrix {
    matrix[i] = make([]bool, n)
}
matrix[0][1], matrix[1][0] = true, true

// vértices com nome: map
deps := map[string][]string{"api": {"db", "cache"}, "cache": {"db"}}`,
      },
      {
        type: 'p',
        text: 'A **pesquisa em largura** (BFS) explora o grafo por camadas: primeiro os vizinhos da origem, depois os vizinhos desses, e assim por diante, usando uma **fila**. Como cada camada está a uma aresta de distância da anterior, a BFS calcula o **caminho mais curto em número de arestas** num grafo sem pesos. Cada vértice entra na fila uma vez e cada aresta é examinada uma vez (duas se não dirigida): O(V + E) em tempo, O(V) em espaço.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'BFS com distâncias',
        code: `func BFS(adj [][]int, src int) []int {
    dist := make([]int, len(adj))
    for i := range dist {
        dist[i] = -1 // -1: ainda não visitado
    }
    dist[src] = 0
    queue := []int{src}
    for len(queue) > 0 {
        u := queue[0]
        queue = queue[1:]
        for _, v := range adj[u] {
            if dist[v] == -1 { // marca ao ENFILEIRAR
                dist[v] = dist[u] + 1
                queue = append(queue, v)
            }
        }
    }
    return dist
}`,
      },
      {
        type: 'p',
        text: 'A **pesquisa em profundidade** (DFS) segue um caminho até ao fim antes de recuar. A forma natural é recursiva (a pilha de chamadas faz de pilha); a iterativa usa uma pilha explícita. Também é O(V + E). Serve para encontrar **componentes ligados** (cada DFS lançada a partir de um vértice não visitado descobre um componente inteiro), detectar ciclos, ordenação topológica (lição 17) e resolver labirintos.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'DFS recursiva, iterativa e componentes',
        code: `func dfs(adj [][]int, u int, visited []bool) {
    visited[u] = true
    for _, v := range adj[u] {
        if !visited[v] {
            dfs(adj, v, visited)
        }
    }
}

func dfsIterative(adj [][]int, src int, visited []bool) {
    stack := []int{src}
    for len(stack) > 0 {
        u := stack[len(stack)-1]
        stack = stack[:len(stack)-1]
        if visited[u] {
            continue // pode ter sido empilhado mais de uma vez
        }
        visited[u] = true
        for _, v := range adj[u] {
            if !visited[v] {
                stack = append(stack, v)
            }
        }
    }
}

func CountComponents(adj [][]int) int {
    visited := make([]bool, len(adj))
    count := 0
    for u := range adj {
        if !visited[u] {
            dfs(adj, u, visited) // descobre o componente inteiro
            count++
        }
    }
    return count
}`,
      },
      {
        type: 'note',
        text: 'Armadilhas: na BFS, marcar como visitado ao **retirar** da fila em vez de ao **inserir** deixa o mesmo vértice entrar várias vezes; em grafos densos a fila explode. A DFS recursiva tem profundidade até V: as stacks das goroutines crescem, mas há o limite de 1 GB, por isso para grafos enormes prefere a versão iterativa. E a DFS iterativa visita os vizinhos por ordem inversa da recursiva; ambas estão correctas, só a ordem muda.',
      },
    ],
    exercise: {
      prompt: 'Completa `BFS(adj [][]int, src int) []int`: cria `queue := []int{src}`; enquanto `len(queue) > 0`, retira `u := queue[0]` com `queue = queue[1:]`; para cada vizinho `v` de `adj[u]`, se `dist[v] == -1` define `dist[v] = dist[u] + 1` e enfileira `v`.',
      starter: `func BFS(adj [][]int, src int) []int {
    dist := make([]int, len(adj))
    for i := range dist {
        dist[i] = -1
    }
    dist[src] = 0
    // TODO: fila e ciclo principal
    return dist
}`,
      checks: [
        { pattern: 'queue\\s*:=\\s*\\[\\]int\\{\\s*src\\s*\\}', hint: 'Começa a fila com a origem: `queue := []int{src}`.' },
        { pattern: 'for\\s+len\\(\\s*queue\\s*\\)\\s*>\\s*0', hint: 'Processa enquanto houver vértices: `for len(queue) > 0`.' },
        { pattern: 'u\\s*:=\\s*queue\\[\\s*0\\s*\\][\\s\\S]*queue\\s*=\\s*queue\\[\\s*1\\s*:\\s*\\]', hint: 'Retira da frente: `u := queue[0]` e `queue = queue[1:]`.' },
        { pattern: 'if\\s+dist\\[\\s*v\\s*\\]\\s*==\\s*-1', hint: 'Só visita vértices novos: `if dist[v] == -1`.' },
        { pattern: 'dist\\[\\s*v\\s*\\]\\s*=\\s*dist\\[\\s*u\\s*\\]\\s*\\+\\s*1[\\s\\S]*queue\\s*=\\s*append\\(\\s*queue\\s*,\\s*v\\s*\\)', hint: 'Marca ao enfileirar: `dist[v] = dist[u] + 1` e `queue = append(queue, v)`.' },
      ],
      solution: `func BFS(adj [][]int, src int) []int {
    dist := make([]int, len(adj))
    for i := range dist {
        dist[i] = -1
    }
    dist[src] = 0
    queue := []int{src}
    for len(queue) > 0 {
        u := queue[0]
        queue = queue[1:]
        for _, v := range adj[u] {
            if dist[v] == -1 {
                dist[v] = dist[u] + 1
                queue = append(queue, v)
            }
        }
    }
    return dist
}`,
    },
    quiz: [
      {
        q: 'Qual é a complexidade da BFS com lista de adjacência?',
        options: ['O(V)', 'O(E)', 'O(V + E)', 'O(V²)'],
        answer: 2,
        why: 'Cada vértice é enfileirado uma vez e cada lista de vizinhos é percorrida uma vez. Com matriz seria O(V²).',
      },
      {
        q: 'Porque é que a BFS encontra o caminho mais curto num grafo sem pesos e a DFS não?',
        options: [
          'Porque a BFS usa recursão',
          'Porque a BFS visita os vértices por ordem crescente de distância, camada a camada',
          'Porque a DFS só funciona em árvores',
          'Ambas encontram',
        ],
        answer: 1,
        why: 'Quando a BFS descobre um vértice pela primeira vez, foi pelo caminho com menos arestas. A DFS pode chegar lá por um caminho longo.',
      },
      {
        q: 'Um grafo social tem 1 milhão de utilizadores e cada um tem cerca de 200 amigos. Que representação usar?',
        options: [
          'Matriz de adjacência',
          'Lista de adjacência',
          'Um único slice de arestas ordenado',
          'Tanto faz',
        ],
        answer: 1,
        why: 'A matriz teria 10¹² células, quase todas vazias. A lista ocupa O(V + E), cerca de 2 × 10⁸ entradas.',
      },
    ],
  },
]

const avancado: Lesson[] = [
  {
    slug: 'dsa-two-pointers-sliding-window',
    part: AVA,
    title: 'Two pointers e janela deslizante',
    summary: 'Transformar O(n²) em O(n) com dois índices que só avançam: pares em arrays ordenados e a maior substring sem repetidos.',
    source: { label: 'Go blog: Strings, bytes, runes and characters', url: 'https://go.dev/blog/strings' },
    blocks: [
      {
        type: 'p',
        text: 'Muitos problemas "testa todos os pares" ou "testa todos os subarrays" são O(n²) na forma ingénua. Quando os dados têm **ordem** ou a condição é **monótona** (alargar um intervalo só piora, ou só melhora), dá para usar dois índices que avançam sempre no mesmo sentido. Como cada índice percorre no máximo n posições, o total é O(n), com O(1) de espaço.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Two pointers: soma alvo num slice ordenado',
        code: `// Devolve índices i < j com xs[i] + xs[j] == target
func TwoSumSorted(xs []int, target int) (int, int, bool) {
    lo, hi := 0, len(xs)-1
    for lo < hi {
        switch sum := xs[lo] + xs[hi]; {
        case sum == target:
            return lo, hi, true
        case sum < target:
            lo++ // precisa de mais: só a esquerda pode crescer
        default:
            hi-- // precisa de menos: só a direita pode diminuir
        }
    }
    return 0, 0, false
}

// Leitor/escritor no mesmo slice: remove duplicados consecutivos in-place
func Dedup(xs []int) []int {
    if len(xs) == 0 {
        return xs
    }
    w := 1 // próxima posição de escrita
    for r := 1; r < len(xs); r++ {
        if xs[r] != xs[w-1] {
            xs[w] = xs[r]
            w++
        }
    }
    return xs[:w] // o mesmo que slices.Compact(xs)
}`,
      },
      {
        type: 'p',
        text: 'Porque é que `TwoSumSorted` não perde nenhuma solução? Se `xs[lo] + xs[hi] < target`, então `xs[lo]` somado com qualquer elemento à esquerda de `hi` (todos menores ou iguais) também fica abaixo do alvo: `lo` pode ser descartado para sempre. O argumento simétrico vale para `hi`. É este **invariante** que justifica o algoritmo; sem ele, two pointers é só um palpite.',
      },
      {
        type: 'p',
        text: 'A **janela deslizante** mantém um intervalo `[left, right]` sobre o slice: `right` avança para incluir um elemento novo e `left` avança enquanto a janela violar a condição. Cada elemento entra uma vez e sai no máximo uma vez, logo o total é O(n) amortizado, apesar do ciclo interior. O estado da janela (uma soma, um map de contagens) actualiza-se incrementalmente em O(1) em vez de se recalcular.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Janela fixa e janela variável',
        code: `// Janela fixa: maior soma de k elementos consecutivos
func MaxSumK(xs []int, k int) int {
    sum := 0
    for i := range k {
        sum += xs[i]
    }
    best := sum
    for i := k; i < len(xs); i++ {
        sum += xs[i] - xs[i-k] // entra um, sai outro: O(1)
        best = max(best, sum)
    }
    return best
}

// Janela variável: menor subarray (positivos) com soma >= target
func MinLenAtLeast(xs []int, target int) int {
    best := math.MaxInt
    sum, left := 0, 0
    for right, x := range xs {
        sum += x
        for sum >= target { // encolhe enquanto continua válida
            best = min(best, right-left+1)
            sum -= xs[left]
            left++
        }
    }
    if best == math.MaxInt {
        return 0
    }
    return best
}`,
      },
      {
        type: 'p',
        text: 'Para a **maior substring sem caracteres repetidos**, guarda num map a última posição de cada carácter. Quando `right` encontra um carácter já visto dentro da janela, `left` salta para a posição a seguir à ocorrência anterior. A janela nunca encolhe mais do que o necessário e nunca anda para trás: O(n) em tempo e O(k) em espaço, com k o tamanho do alfabeto.',
      },
      {
        type: 'note',
        text: 'Armadilhas: `s[i]` é um **byte**, não um carácter; com texto UTF-8 como "ação", indexar bytes parte o "ç" em dois. Para texto genérico converte primeiro com `[]rune(s)` (ou percorre com `for i, r := range s`, que devolve runes e o índice do byte). E na janela variável, `left` nunca pode recuar: uma ocorrência anterior a `left` já está fora da janela e tem de ser ignorada, daí a condição `i >= left`.',
      },
    ],
    exercise: {
      prompt: 'Implementa `LongestUnique(s string) int` (texto ASCII) com `last := make(map[byte]int)` e `best, left := 0, 0`. No ciclo `for right := 0; right < len(s); right++`, com `c := s[right]`: se `i, ok := last[c]; ok && i >= left`, faz `left = i + 1`; depois `last[c] = right` e `best = max(best, right-left+1)`.',
      starter: `func LongestUnique(s string) int {
    last := make(map[byte]int)
    best, left := 0, 0
    // TODO: janela deslizante
    _, _ = last, left
    return best
}`,
      checks: [
        { pattern: 'for\\s+right\\s*:=\\s*0\\s*;\\s*right\\s*<\\s*len\\(\\s*s\\s*\\)\\s*;\\s*right\\+\\+', hint: 'Avança a ponta direita: `for right := 0; right < len(s); right++`.' },
        { pattern: 'ok\\s*&&\\s*i\\s*>=\\s*left', hint: 'Só conta ocorrências dentro da janela: `if i, ok := last[c]; ok && i >= left`.' },
        { pattern: 'left\\s*=\\s*i\\s*\\+\\s*1', hint: 'Salta para depois da ocorrência anterior: `left = i + 1`.' },
        { pattern: 'last\\[\\s*c\\s*\\]\\s*=\\s*right', hint: 'Regista a posição actual: `last[c] = right`.' },
        { pattern: 'best\\s*=\\s*max\\(\\s*best\\s*,\\s*right\\s*-\\s*left\\s*\\+\\s*1\\s*\\)', hint: 'O tamanho da janela é `right-left+1`: `best = max(best, right-left+1)`.' },
      ],
      solution: `func LongestUnique(s string) int {
    last := make(map[byte]int)
    best, left := 0, 0
    for right := 0; right < len(s); right++ {
        c := s[right]
        if i, ok := last[c]; ok && i >= left {
            left = i + 1
        }
        last[c] = right
        best = max(best, right-left+1)
    }
    return best
}`,
    },
    quiz: [
      {
        q: 'Porque é que a janela deslizante é O(n) apesar de ter um ciclo dentro de outro?',
        options: [
          'Porque o ciclo interior corre no máximo uma vez',
          'Porque `left` só avança e nunca passa de n, logo o total de iterações interiores é no máximo n',
          'Porque usa um map',
          'Não é: é O(n²)',
        ],
        answer: 1,
        why: 'Análise amortizada: somando todas as iterações, `left` avança no máximo n vezes no total, não n vezes por cada `right`.',
      },
      {
        q: 'Que pré-condição tem o `TwoSumSorted` com dois ponteiros nas pontas?',
        options: ['Nenhuma', 'O slice tem de estar ordenado', 'Os números têm de ser positivos', 'O slice tem de ter tamanho par'],
        answer: 1,
        why: 'Sem ordem, mover `lo` para a direita não garante aumentar a soma e o invariante deixa de valer.',
      },
      {
        q: 'Em `LongestUnique("abba")`, porque é preciso a condição `i >= left`?',
        options: [
          'Para evitar um panic',
          'Para que, no último "a", a ocorrência na posição 0 (já fora da janela) não faça `left` recuar',
          'Para contar os "b"',
          'Não é preciso',
        ],
        answer: 1,
        why: 'Depois do segundo "b", left = 2. O "a" na posição 0 já não está na janela; sem a condição, left voltaria a 1 e a janela teria "b" repetido.',
      },
    ],
  },
  {
    slug: 'dsa-backtracking',
    part: AVA,
    title: 'Backtracking',
    summary: 'Explorar a árvore de decisões com escolher, explorar, desfazer: permutações, subconjuntos, N-rainhas e a arte de podar.',
    source: { label: 'Wikipedia: Backtracking', url: 'https://en.wikipedia.org/wiki/Backtracking' },
    blocks: [
      {
        type: 'p',
        text: '**Backtracking** é uma DFS sobre o espaço de soluções parciais. Em cada passo fazes uma escolha, exploras recursivamente o que dela decorre e depois **desfazes** a escolha para tentar a seguinte. O padrão é sempre o mesmo: escolher, explorar, desfazer. Resolve problemas em que é preciso enumerar ou procurar combinações: permutações, subconjuntos, sudoku, colocação de peças.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Permutações',
        code: `func Permutations(nums []int) [][]int {
    var res [][]int
    cur := make([]int, 0, len(nums))
    used := make([]bool, len(nums))
    var backtrack func()
    backtrack = func() {
        if len(cur) == len(nums) {
            res = append(res, slices.Clone(cur)) // cópia!
            return
        }
        for i, x := range nums {
            if used[i] {
                continue
            }
            used[i] = true          // escolher
            cur = append(cur, x)
            backtrack()             // explorar
            cur = cur[:len(cur)-1]  // desfazer
            used[i] = false
        }
    }
    backtrack()
    return res
}`,
      },
      {
        type: 'p',
        text: 'A complexidade é exponencial por natureza, porque o próprio resultado é exponencial: há n! permutações e 2ⁿ subconjuntos, e copiar cada um custa O(n). Permutações são O(n · n!), subconjuntos O(n · 2ⁿ). O espaço extra, além do resultado, é a profundidade da recursão e o estado actual: O(n). Para n = 10 há 3,6 milhões de permutações; para n = 20, 2,4 × 10¹⁸. O backtracking não fica rápido, fica viável quando se **poda**.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'N-rainhas com poda O(1)',
        code: `// Conta formas de pôr n rainhas sem que se ataquem
func NQueens(n int) int {
    cols := make([]bool, n)
    diag1 := make([]bool, 2*n-1) // row + col constante
    diag2 := make([]bool, 2*n-1) // row - col + n - 1 constante
    count := 0
    var place func(row int)
    place = func(row int) {
        if row == n {
            count++
            return
        }
        for col := range n {
            d1, d2 := row+col, row-col+n-1
            if cols[col] || diag1[d1] || diag2[d2] {
                continue // poda: esta casa já é atacada
            }
            cols[col], diag1[d1], diag2[d2] = true, true, true
            place(row + 1)
            cols[col], diag1[d1], diag2[d2] = false, false, false
        }
    }
    place(0)
    return count // NQueens(8) == 92
}`,
      },
      {
        type: 'p',
        text: '**Podar** é abandonar um ramo assim que se sabe que não leva a nenhuma solução. Nas N-rainhas, uma rainha por linha e os conjuntos de colunas e diagonais reduzem 64⁸ colocações possíveis no tabuleiro 8×8 a cerca de 2 000 nós visitados. Outras podas típicas: ordenar os candidatos e parar (`break`) quando a soma passa do alvo; saltar duplicados com `i > start && nums[i] == nums[i-1]`; verificar restrições logo ao escolher, não só no fim.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Combinações com soma alvo, com poda',
        code: `// Cada número usado no máximo uma vez; nums pode ter repetidos
func CombinationSum(nums []int, target int) [][]int {
    slices.Sort(nums)
    var res [][]int
    var cur []int
    var backtrack func(start, remaining int)
    backtrack = func(start, remaining int) {
        if remaining == 0 {
            res = append(res, slices.Clone(cur))
            return
        }
        for i := start; i < len(nums); i++ {
            if i > start && nums[i] == nums[i-1] {
                continue // mesmo valor na mesma posição: duplicado
            }
            if nums[i] > remaining {
                break // ordenado: os seguintes também são grandes
            }
            cur = append(cur, nums[i])
            backtrack(i+1, remaining-nums[i])
            cur = cur[:len(cur)-1]
        }
    }
    backtrack(0, target)
    return res
}`,
      },
      {
        type: 'note',
        text: 'A armadilha clássica em Go: `res = append(res, cur)` guarda o **mesmo** array subjacente em todas as entradas. Quando `cur` é modificado a seguir, todos os resultados mudam com ele e no fim tens várias cópias da última combinação (ou lixo). É aliasing de slices, como vimos nos arrays dinâmicos: guarda sempre `slices.Clone(cur)`.',
      },
    ],
    exercise: {
      prompt: 'Completa `Subsets(nums []int) [][]int`: dentro de `backtrack(start int)`, primeiro guarda uma cópia de `cur` em `res` (com `slices.Clone(cur)`); depois, para `i := start; i < len(nums); i++`, faz `cur = append(cur, nums[i])`, chama `backtrack(i + 1)` e desfaz com `cur = cur[:len(cur)-1]`.',
      starter: `func Subsets(nums []int) [][]int {
    var res [][]int
    var cur []int
    var backtrack func(start int)
    backtrack = func(start int) {
        // TODO: guardar, escolher, explorar, desfazer
    }
    backtrack(0)
    return res
}`,
      checks: [
        { pattern: 'res\\s*=\\s*append\\(\\s*res\\s*,\\s*(slices\\.Clone\\(\\s*cur\\s*\\)|append\\(\\s*\\[\\]int\\s*(\\(\\s*nil\\s*\\)|\\{\\s*\\})\\s*,\\s*cur\\s*\\.\\.\\.\\s*\\))\\s*\\)', hint: 'Guarda uma cópia, não o próprio `cur`: `res = append(res, slices.Clone(cur))`.' },
        { pattern: 'for\\s+i\\s*:=\\s*start\\s*;\\s*i\\s*<\\s*len\\(\\s*nums\\s*\\)\\s*;\\s*i\\+\\+', hint: 'Só considera elementos a partir de `start`: `for i := start; i < len(nums); i++`.' },
        { pattern: 'cur\\s*=\\s*append\\(\\s*cur\\s*,\\s*nums\\[\\s*i\\s*\\]\\s*\\)', hint: 'Escolher: `cur = append(cur, nums[i])`.' },
        { pattern: 'backtrack\\(\\s*i\\s*\\+\\s*1\\s*\\)', hint: 'Explorar a partir do seguinte: `backtrack(i + 1)`.' },
        { pattern: 'cur\\s*=\\s*cur\\[\\s*:\\s*len\\(\\s*cur\\s*\\)\\s*-\\s*1\\s*\\]', hint: 'Desfazer: `cur = cur[:len(cur)-1]`.' },
      ],
      solution: `func Subsets(nums []int) [][]int {
    var res [][]int
    var cur []int
    var backtrack func(start int)
    backtrack = func(start int) {
        res = append(res, slices.Clone(cur))
        for i := start; i < len(nums); i++ {
            cur = append(cur, nums[i])
            backtrack(i + 1)
            cur = cur[:len(cur)-1]
        }
    }
    backtrack(0)
    return res
}`,
    },
    quiz: [
      {
        q: 'Quantos subconjuntos tem um conjunto de n elementos?',
        options: ['n', 'n²', '2ⁿ', 'n!'],
        answer: 2,
        why: 'Cada elemento está ou não está: duas escolhas independentes por elemento, 2ⁿ no total (incluindo o vazio).',
      },
      {
        q: 'O que acontece se fizeres `res = append(res, cur)` sem copiar?',
        options: [
          'Nada de especial',
          'Erro de compilação',
          'Todas as entradas de `res` partilham o array de `cur` e mudam quando ele muda',
          'O Go copia automaticamente',
        ],
        answer: 2,
        why: 'Um slice é um cabeçalho com ponteiro; guardar o cabeçalho não copia os elementos.',
      },
      {
        q: 'O que é podar, em backtracking?',
        options: [
          'Remover duplicados do resultado no fim',
          'Abandonar um ramo da árvore de decisões assim que se sabe que não leva a solução',
          'Limitar a profundidade da recursão a log n',
          'Ordenar o resultado',
        ],
        answer: 1,
        why: 'Cortar cedo evita explorar subárvores inteiras: é a diferença entre impossível e instantâneo nas N-rainhas.',
      },
    ],
  },
  {
    slug: 'dsa-programacao-dinamica',
    part: AVA,
    title: 'Programação dinâmica',
    summary: 'Subproblemas sobrepostos, memoização vs tabulação, mochila 0/1, maior subsequência comum e como reduzir a memória.',
    source: { label: 'Wikipedia: Knapsack problem', url: 'https://en.wikipedia.org/wiki/Knapsack_problem' },
    blocks: [
      {
        type: 'p',
        text: '**Programação dinâmica** (DP) aplica-se quando um problema se decompõe em subproblemas que se **repetem** e a solução óptima se constrói a partir das soluções óptimas dos subproblemas. A recursão ingénua resolve o mesmo subproblema vezes sem conta; a DP resolve cada um uma vez e guarda o resultado. Há duas formas: **memoização** (top-down: a recursão de sempre com uma cache) e **tabulação** (bottom-up: preencher uma tabela dos casos pequenos para os grandes).',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Fibonacci: O(2ⁿ), memoização e tabulação',
        code: `func FibNaive(n int) int { // O(2ⁿ): fib(n-2) é calculado duas vezes, etc.
    if n < 2 {
        return n
    }
    return FibNaive(n-1) + FibNaive(n-2)
}

func FibMemo(n int, memo map[int]int) int { // O(n) tempo e espaço
    if n < 2 {
        return n
    }
    if v, ok := memo[n]; ok {
        return v
    }
    memo[n] = FibMemo(n-1, memo) + FibMemo(n-2, memo)
    return memo[n]
}

func FibTab(n int) int { // O(n) tempo, O(1) espaço
    prev, cur := 0, 1
    for range n {
        prev, cur = cur, prev+cur
    }
    return prev
}`,
      },
      {
        type: 'p',
        text: 'Uma receita para qualquer DP: define o **estado** (o que identifica um subproblema), a **recorrência** (como se calcula a partir de estados menores), os **casos base**, a **ordem** de cálculo (para que as dependências já estejam prontas) e onde está a **resposta**. A complexidade é o número de estados vezes o trabalho por estado. A memoização é mais fácil de escrever e só visita os estados necessários; a tabulação evita a recursão e permite reduzir memória.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Mochila 0/1 com tabela 2D',
        code: `// dp[i][w]: melhor valor usando os primeiros i itens com capacidade w
func Knapsack2D(weights, values []int, capacity int) int {
    n := len(weights)
    dp := make([][]int, n+1)
    for i := range dp {
        dp[i] = make([]int, capacity+1) // linha 0: sem itens, valor 0
    }
    for i := 1; i <= n; i++ {
        wi, vi := weights[i-1], values[i-1]
        for w := 0; w <= capacity; w++ {
            dp[i][w] = dp[i-1][w] // não levar o item i
            if wi <= w {
                dp[i][w] = max(dp[i][w], dp[i-1][w-wi]+vi) // levar
            }
        }
    }
    return dp[n][capacity]
}
// O(n·W) tempo e espaço: pseudo-polinomial (depende do VALOR de W)`,
      },
      {
        type: 'p',
        text: 'Cada linha da tabela só depende da linha anterior, por isso basta **um** array de tamanho W + 1, reduzindo o espaço de O(n·W) para O(W). O detalhe crucial: percorre `w` de **trás para a frente**. Assim, quando calculas `dp[w]`, a posição `dp[w-wi]` ainda tem o valor da linha anterior (sem o item i). Se percorresses para a frente, `dp[w-wi]` já incluiria o item i e estarias a usá-lo várias vezes: isso é a mochila **ilimitada**, outro problema.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Maior subsequência comum (LCS)',
        code: `// dp[i][j]: LCS de a[:i] e b[:j]
func LCS(a, b string) int {
    dp := make([][]int, len(a)+1)
    for i := range dp {
        dp[i] = make([]int, len(b)+1)
    }
    for i := 1; i <= len(a); i++ {
        for j := 1; j <= len(b); j++ {
            if a[i-1] == b[j-1] {
                dp[i][j] = dp[i-1][j-1] + 1
            } else {
                dp[i][j] = max(dp[i-1][j], dp[i][j-1])
            }
        }
    }
    return dp[len(a)][len(b)]
}
// LCS("ABCBDAB", "BDCABA") == 4 ("BCBA"); é a base do diff`,
      },
      {
        type: 'note',
        text: 'Armadilhas: off-by-one entre tabela e dados (a linha `i` da tabela corresponde a `weights[i-1]`; o `+1` no tamanho é para o caso base vazio). Na versão 1D da mochila 0/1, iterar `w` para a frente usa cada item várias vezes sem dar erro nenhum. E a memoização recursiva herda a profundidade da recursão: para n na casa dos milhões, prefere tabulação.',
      },
    ],
    exercise: {
      prompt: 'Implementa `Knapsack(weights, values []int, capacity int) int` com um só array: `dp := make([]int, capacity+1)`; para cada item `i`, percorre `for w := capacity; w >= weights[i]; w--` e faz `dp[w] = max(dp[w], dp[w-weights[i]]+values[i])`. Devolve `dp[capacity]`.',
      starter: `func Knapsack(weights, values []int, capacity int) int {
    // TODO: mochila 0/1 em O(capacity) de memória
    return 0
}`,
      checks: [
        { pattern: 'dp\\s*:=\\s*make\\(\\s*\\[\\]int\\s*,\\s*capacity\\s*\\+\\s*1\\s*\\)', hint: 'Um array com uma posição por capacidade, incluindo 0: `dp := make([]int, capacity+1)`.' },
        { pattern: 'for\\s+i\\s*:=\\s*range\\s+weights', hint: 'Percorre os itens: `for i := range weights`.' },
        { pattern: 'for\\s+w\\s*:=\\s*capacity\\s*;\\s*w\\s*>=\\s*weights\\[\\s*i\\s*\\]\\s*;\\s*w--', hint: 'De trás para a frente, para não reutilizar o item: `for w := capacity; w >= weights[i]; w--`.' },
        { pattern: 'dp\\[\\s*w\\s*\\]\\s*=\\s*max\\(\\s*dp\\[\\s*w\\s*\\]\\s*,\\s*dp\\[\\s*w\\s*-\\s*weights\\[\\s*i\\s*\\]\\s*\\]\\s*\\+\\s*values\\[\\s*i\\s*\\]\\s*\\)', hint: 'Recorrência: `dp[w] = max(dp[w], dp[w-weights[i]]+values[i])`.' },
        { pattern: 'return\\s+dp\\[\\s*capacity\\s*\\]', hint: 'A resposta está em `dp[capacity]`.' },
      ],
      solution: `func Knapsack(weights, values []int, capacity int) int {
    dp := make([]int, capacity+1)
    for i := range weights {
        for w := capacity; w >= weights[i]; w-- {
            dp[w] = max(dp[w], dp[w-weights[i]]+values[i])
        }
    }
    return dp[capacity]
}`,
    },
    quiz: [
      {
        q: 'Qual é a diferença entre memoização e tabulação?',
        options: [
          'Memoização é mais rápida sempre',
          'Memoização é recursiva com cache (top-down); tabulação preenche uma tabela dos casos pequenos para os grandes (bottom-up)',
          'Tabulação não guarda resultados',
          'São a mesma coisa',
        ],
        answer: 1,
        why: 'Ambas calculam cada subproblema uma vez; mudam a ordem e o mecanismo (recursão vs ciclos).',
      },
      {
        q: 'Na mochila 0/1 com um array 1D, porque é que `w` vai de `capacity` para baixo?',
        options: [
          'Por desempenho de cache',
          'Para que `dp[w-wi]` ainda tenha o valor sem o item actual, usando cada item no máximo uma vez',
          'Para evitar índices negativos',
          'É indiferente',
        ],
        answer: 1,
        why: 'Para a frente, `dp[w-wi]` já foi actualizado com o mesmo item, que seria contado várias vezes.',
      },
      {
        q: 'A mochila em O(n·W) é polinomial?',
        options: [
          'Sim, é sempre polinomial',
          'Não: é pseudo-polinomial, porque W é um valor e o seu tamanho em bits é log W',
          'Não, é exponencial em n',
          'Depende da linguagem',
        ],
        answer: 1,
        why: 'Se W cresce para 10¹⁸, a tabela torna-se impraticável, embora o número de itens seja pequeno.',
      },
    ],
  },
  {
    slug: 'dsa-dijkstra',
    part: AVA,
    title: 'Caminho mais curto: Dijkstra',
    summary: 'Dijkstra com heap e remoção preguiçosa, complexidade, reconstrução do caminho e porque falha com pesos negativos (Bellman-Ford).',
    source: { label: 'Wikipedia: Dijkstra algorithm', url: 'https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm' },
    blocks: [
      {
        type: 'p',
        text: 'Num grafo com **pesos**, a BFS deixa de servir: o caminho com menos arestas pode ser o mais caro. O algoritmo de **Dijkstra** resolve o caminho mais curto a partir de uma origem quando todos os pesos são **não negativos**. É guloso: retira sempre o vértice ainda por fixar com a menor distância conhecida e **relaxa** as suas arestas (se chegar a `v` através de `u` é mais barato, actualiza `dist[v]`). Uma fila de prioridade (lição 11) dá o próximo vértice em O(log n).',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Fila de prioridade com container/heap',
        code: `type Edge struct{ To, W int }

type item struct{ node, dist int }

type pq []item

func (q pq) Len() int           { return len(q) }
func (q pq) Less(i, j int) bool { return q[i].dist < q[j].dist }
func (q pq) Swap(i, j int)      { q[i], q[j] = q[j], q[i] }
func (q *pq) Push(x any)        { *q = append(*q, x.(item)) }
func (q *pq) Pop() any {
    old := *q
    x := old[len(old)-1]
    *q = old[:len(old)-1]
    return x
}`,
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Dijkstra com reconstrução do caminho',
        code: `func ShortestPath(adj [][]Edge, src, dst int) (int, []int) {
    dist := make([]int, len(adj))
    prev := make([]int, len(adj))
    for i := range dist {
        dist[i], prev[i] = math.MaxInt, -1
    }
    dist[src] = 0
    h := &pq{{src, 0}}
    for h.Len() > 0 {
        cur := heap.Pop(h).(item)
        if cur.dist > dist[cur.node] {
            continue // entrada obsoleta: já encontrámos melhor
        }
        if cur.node == dst {
            break // fixado: não vai melhorar
        }
        for _, e := range adj[cur.node] {
            if nd := cur.dist + e.W; nd < dist[e.To] {
                dist[e.To], prev[e.To] = nd, cur.node
                heap.Push(h, item{e.To, nd})
            }
        }
    }
    if dist[dst] == math.MaxInt {
        return -1, nil // inalcançável
    }
    var path []int
    for v := dst; v != -1; v = prev[v] {
        path = append(path, v)
    }
    slices.Reverse(path)
    return dist[dst], path
}`,
      },
      {
        type: 'p',
        text: 'O `container/heap` não tem "diminuir prioridade" de forma simples, por isso usamos **remoção preguiçosa**: em vez de actualizar a entrada de `v`, inserimos outra com a distância nova e ignoramos as obsoletas quando saem (`cur.dist > dist[cur.node]`). A heap chega a ter até E entradas, e cada aresta causa no máximo um push: **O((V + E) log V)** em tempo, O(V + E) em espaço. Para grafos muito densos (E ≈ V²), a versão com um simples array e procura linear do mínimo, O(V²), pode ser melhor.',
      },
      {
        type: 'p',
        text: 'Porque é que pesos negativos quebram o algoritmo? A correcção assenta numa promessa: quando um vértice sai da heap com a menor distância, nenhum caminho por vértices ainda por processar o pode melhorar, porque esses caminhos já custam pelo menos o mesmo e as arestas só **somam**. Com uma aresta negativa, um caminho mais longo pode ficar mais barato depois de `v` já ter sido fixado. Para pesos negativos usa **Bellman-Ford**: relaxa todas as arestas V - 1 vezes, O(V·E), e uma V-ésima ronda que ainda melhore algo revela um **ciclo negativo**.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Bellman-Ford',
        code: `type WEdge struct{ From, To, W int }

func BellmanFord(n int, edges []WEdge, src int) ([]int, bool) {
    dist := make([]int, n)
    for i := range dist {
        dist[i] = math.MaxInt
    }
    dist[src] = 0
    for range n - 1 {
        for _, e := range edges {
            if dist[e.From] != math.MaxInt && dist[e.From]+e.W < dist[e.To] {
                dist[e.To] = dist[e.From] + e.W
            }
        }
    }
    for _, e := range edges { // ainda melhora? ciclo negativo
        if dist[e.From] != math.MaxInt && dist[e.From]+e.W < dist[e.To] {
            return nil, false
        }
    }
    return dist, true
}`,
      },
      {
        type: 'note',
        text: 'Armadilhas: `math.MaxInt + w` transborda para um número negativo e passa a parecer o caminho mais curto; verifica sempre que a distância de origem é finita antes de somar (em Dijkstra isso está garantido porque só entram na heap vértices alcançados). Esquecer o `continue` das entradas obsoletas não dá resultados errados, mas reprocessa vértices e pode ficar muito mais lento. E se todos os pesos são iguais, não uses Dijkstra: a BFS é O(V + E).',
      },
    ],
    exercise: {
      prompt: 'Completa o ciclo principal de `Dijkstra`: enquanto `h.Len() > 0`, faz `cur := heap.Pop(h).(item)`; se `cur.dist > dist[cur.node]` faz `continue`; para cada `e` de `adj[cur.node]`, calcula `nd := cur.dist + e.W` e, se `nd < dist[e.To]`, actualiza `dist[e.To] = nd` e faz `heap.Push(h, item{e.To, nd})`.',
      starter: `type Edge struct{ To, W int }

type item struct{ node, dist int }

type pq []item

func (q pq) Len() int           { return len(q) }
func (q pq) Less(i, j int) bool { return q[i].dist < q[j].dist }
func (q pq) Swap(i, j int)      { q[i], q[j] = q[j], q[i] }
func (q *pq) Push(x any)        { *q = append(*q, x.(item)) }
func (q *pq) Pop() any {
    old := *q
    x := old[len(old)-1]
    *q = old[:len(old)-1]
    return x
}

func Dijkstra(adj [][]Edge, src int) []int {
    dist := make([]int, len(adj))
    for i := range dist {
        dist[i] = math.MaxInt
    }
    dist[src] = 0
    h := &pq{}
    heap.Push(h, item{src, 0})
    // TODO: ciclo principal
    return dist
}`,
      checks: [
        { pattern: 'for\\s+h\\.Len\\(\\s*\\)\\s*>\\s*0', hint: 'Processa enquanto a heap não estiver vazia: `for h.Len() > 0`.' },
        { pattern: 'cur\\s*:=\\s*heap\\.Pop\\(\\s*h\\s*\\)\\.\\(\\s*item\\s*\\)', hint: 'Retira o mais próximo com `cur := heap.Pop(h).(item)` (não `h.Pop()`).' },
        { pattern: 'if\\s+cur\\.dist\\s*>\\s*dist\\[\\s*cur\\.node\\s*\\]\\s*\\{\\s*continue', hint: 'Ignora entradas obsoletas: `if cur.dist > dist[cur.node] { continue }`.' },
        { pattern: 'nd\\s*:=\\s*cur\\.dist\\s*\\+\\s*e\\.W[\\s\\S]*if\\s+nd\\s*<\\s*dist\\[\\s*e\\.To\\s*\\]', hint: 'Relaxa: `nd := cur.dist + e.W` e `if nd < dist[e.To]`.' },
        { pattern: 'dist\\[\\s*e\\.To\\s*\\]\\s*=\\s*nd[\\s\\S]*heap\\.Push\\(\\s*h\\s*,\\s*item\\{\\s*e\\.To\\s*,\\s*nd\\s*\\}\\s*\\)', hint: 'Actualiza `dist[e.To] = nd` e insere `heap.Push(h, item{e.To, nd})`.' },
      ],
      solution: `type Edge struct{ To, W int }

type item struct{ node, dist int }

type pq []item

func (q pq) Len() int           { return len(q) }
func (q pq) Less(i, j int) bool { return q[i].dist < q[j].dist }
func (q pq) Swap(i, j int)      { q[i], q[j] = q[j], q[i] }
func (q *pq) Push(x any)        { *q = append(*q, x.(item)) }
func (q *pq) Pop() any {
    old := *q
    x := old[len(old)-1]
    *q = old[:len(old)-1]
    return x
}

func Dijkstra(adj [][]Edge, src int) []int {
    dist := make([]int, len(adj))
    for i := range dist {
        dist[i] = math.MaxInt
    }
    dist[src] = 0
    h := &pq{}
    heap.Push(h, item{src, 0})
    for h.Len() > 0 {
        cur := heap.Pop(h).(item)
        if cur.dist > dist[cur.node] {
            continue
        }
        for _, e := range adj[cur.node] {
            nd := cur.dist + e.W
            if nd < dist[e.To] {
                dist[e.To] = nd
                heap.Push(h, item{e.To, nd})
            }
        }
    }
    return dist
}`,
    },
    quiz: [
      {
        q: 'Qual é a complexidade de Dijkstra com heap binária e remoção preguiçosa?',
        options: ['O(V + E)', 'O((V + E) log V)', 'O(V · E)', 'O(V³)'],
        answer: 1,
        why: 'Cada aresta pode gerar um push O(log V) e cada entrada sai uma vez da heap.',
      },
      {
        q: 'Porque é que Dijkstra não funciona com pesos negativos?',
        options: [
          'Porque a heap não aceita negativos',
          'Porque assume que um vértice retirado da heap já tem a distância final, e uma aresta negativa posterior pode melhorá-la',
          'Porque entra em ciclo infinito sempre',
          'Funciona, só é mais lento',
        ],
        answer: 1,
        why: 'A escolha gulosa só é segura se estender um caminho nunca o torna mais barato.',
      },
      {
        q: 'Que algoritmo usar se o grafo tiver arestas com peso negativo (mas sem ciclos negativos)?',
        options: ['BFS', 'Dijkstra com mais iterações', 'Bellman-Ford', 'DFS'],
        answer: 2,
        why: 'Bellman-Ford relaxa todas as arestas V - 1 vezes, O(V·E), e ainda detecta ciclos negativos.',
      },
    ],
  },
  {
    slug: 'dsa-topologica-union-find',
    part: AVA,
    title: 'Ordenação topológica e union-find',
    summary: 'Ordenar dependências com o algoritmo de Kahn e detectar ciclos; union-find com compressão de caminho e união por rank.',
    source: { label: 'Wikipedia: Disjoint-set data structure', url: 'https://en.wikipedia.org/wiki/Disjoint-set_data_structure' },
    blocks: [
      {
        type: 'p',
        text: 'Uma **ordenação topológica** de um grafo dirigido é uma ordem dos vértices em que, para cada aresta u → v, u aparece antes de v. É o problema de qualquer sistema com dependências: ordem de compilação, migrações de base de dados, tarefas de um pipeline, a ordem de inicialização dos pacotes Go. Só existe se o grafo for **acíclico** (um DAG): num ciclo, ninguém pode ser o primeiro.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Algoritmo de Kahn',
        code: `// adj[u] contém v se u tem de vir antes de v
func TopoSort(adj [][]int) ([]int, bool) {
    indeg := make([]int, len(adj))
    for _, vs := range adj {
        for _, v := range vs {
            indeg[v]++
        }
    }
    var queue []int
    for u, d := range indeg {
        if d == 0 { // sem dependências: pode começar já
            queue = append(queue, u)
        }
    }
    order := make([]int, 0, len(adj))
    for len(queue) > 0 {
        u := queue[0]
        queue = queue[1:]
        order = append(order, u)
        for _, v := range adj[u] {
            indeg[v]--
            if indeg[v] == 0 { // todas as dependências de v estão feitas
                queue = append(queue, v)
            }
        }
    }
    return order, len(order) == len(adj) // false: há um ciclo
}`,
      },
      {
        type: 'p',
        text: 'Kahn é uma BFS sobre o **grau de entrada**: começa pelos vértices sem dependências e, ao "concluir" cada um, retira as suas arestas; quem fica com grau zero entra na fila. Cada vértice e cada aresta são processados uma vez: O(V + E). Se sobrarem vértices por processar, todos têm grau de entrada positivo, o que só acontece num **ciclo**. A alternativa por DFS é inverter a ordem de saída (post-order) e detectar ciclos com três cores: branco (por visitar), cinzento (na pilha actual) e preto (terminado); uma aresta para um cinzento é um ciclo.',
      },
      {
        type: 'p',
        text: 'O **union-find** (disjoint set union, DSU) mantém uma partição de n elementos em conjuntos disjuntos com duas operações: `Find(x)` devolve o representante (a raiz) do conjunto de x, e `Union(a, b)` junta os dois conjuntos. Cada conjunto é uma árvore guardada num slice `parent`. Responde a "a e b estão ligados?" num grafo que só ganha arestas, muito mais depressa do que repetir uma BFS.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'DSU com compressão de caminho e união por rank',
        code: `type DSU struct {
    parent, rank []int
}

func NewDSU(n int) *DSU {
    d := &DSU{parent: make([]int, n), rank: make([]int, n)}
    for i := range d.parent {
        d.parent[i] = i // cada um é o seu próprio conjunto
    }
    return d
}

func (d *DSU) Find(x int) int {
    if d.parent[x] != x {
        d.parent[x] = d.Find(d.parent[x]) // compressão: aponta à raiz
    }
    return d.parent[x]
}

func (d *DSU) Union(a, b int) bool {
    ra, rb := d.Find(a), d.Find(b)
    if ra == rb {
        return false // já estavam juntos
    }
    if d.rank[ra] < d.rank[rb] {
        ra, rb = rb, ra // a árvore mais baixa fica por baixo
    }
    d.parent[rb] = ra
    if d.rank[ra] == d.rank[rb] {
        d.rank[ra]++
    }
    return true
}`,
      },
      {
        type: 'p',
        text: 'Sem optimizações, as árvores podem degenerar em listas e `Find` custa O(n). A **união por rank** pendura sempre a árvore mais baixa na mais alta, limitando a altura a O(log n). A **compressão de caminho** faz cada nó visitado por `Find` apontar directamente para a raiz. Juntas dão um custo amortizado de O(α(n)) por operação, onde α é a inversa da função de Ackermann: menor que 5 para qualquer n que caiba no universo. Na prática, constante. É o coração do algoritmo de **Kruskal** para a árvore geradora mínima: ordena as arestas por peso e aceita cada uma se `Union` devolver `true`, em O(E log E).',
      },
      {
        type: 'note',
        text: 'Armadilhas: em `Union`, ligar `parent[a] = b` em vez de ligar as **raízes** corta `a` do seu conjunto antigo e corrompe a partição. No Kahn, esquecer os vértices sem arestas (grau zero desde o início) faz parecer que há um ciclo. E sem união por rank, a primeira chamada a `Find` numa cadeia longa recursa até O(n) de profundidade antes de comprimir.',
      },
    ],
    exercise: {
      prompt: 'Corrige o `DSU`: em `Find`, se `d.parent[x] != x`, faz `d.parent[x] = d.Find(d.parent[x])` e devolve `d.parent[x]`. Em `Union`, calcula `ra, rb := d.Find(a), d.Find(b)`; se `ra == rb` devolve `false`; se `d.rank[ra] < d.rank[rb]` troca-os; faz `d.parent[rb] = ra`, incrementa `d.rank[ra]` se as ranks eram iguais e devolve `true`.',
      starter: `type DSU struct {
    parent, rank []int
}

// Sem compressão: O(n) numa cadeia longa
func (d *DSU) Find(x int) int {
    for d.parent[x] != x {
        x = d.parent[x]
    }
    return x
}

// Sem união por rank: as árvores degeneram
func (d *DSU) Union(a, b int) bool {
    d.parent[d.Find(a)] = d.Find(b)
    return true
}`,
      checks: [
        { pattern: 'd\\.parent\\[\\s*x\\s*\\]\\s*=\\s*d\\.Find\\(\\s*d\\.parent\\[\\s*x\\s*\\]\\s*\\)', hint: 'Compressão de caminho: `d.parent[x] = d.Find(d.parent[x])`.' },
        { pattern: 'ra\\s*,\\s*rb\\s*:=\\s*d\\.Find\\(\\s*a\\s*\\)\\s*,\\s*d\\.Find\\(\\s*b\\s*\\)', hint: 'Trabalha com as raízes: `ra, rb := d.Find(a), d.Find(b)`.' },
        { pattern: 'if\\s+ra\\s*==\\s*rb\\s*\\{\\s*return\\s+false', hint: 'Se já estão no mesmo conjunto: `if ra == rb { return false }`.' },
        { pattern: 'if\\s+d\\.rank\\[\\s*ra\\s*\\]\\s*<\\s*d\\.rank\\[\\s*rb\\s*\\]', hint: 'Compara as ranks: `if d.rank[ra] < d.rank[rb]` e troca `ra, rb = rb, ra`.' },
        { pattern: 'd\\.parent\\[\\s*rb\\s*\\]\\s*=\\s*ra[\\s\\S]*d\\.rank\\[\\s*ra\\s*\\]\\+\\+', hint: 'Pendura a mais baixa: `d.parent[rb] = ra`; com ranks iguais, `d.rank[ra]++`.' },
      ],
      solution: `type DSU struct {
    parent, rank []int
}

func (d *DSU) Find(x int) int {
    if d.parent[x] != x {
        d.parent[x] = d.Find(d.parent[x])
    }
    return d.parent[x]
}

func (d *DSU) Union(a, b int) bool {
    ra, rb := d.Find(a), d.Find(b)
    if ra == rb {
        return false
    }
    if d.rank[ra] < d.rank[rb] {
        ra, rb = rb, ra
    }
    d.parent[rb] = ra
    if d.rank[ra] == d.rank[rb] {
        d.rank[ra]++
    }
    return true
}`,
    },
    quiz: [
      {
        q: 'Como é que o algoritmo de Kahn detecta um ciclo?',
        options: [
          'Dá panic',
          'A ordem resultante tem menos vértices do que o grafo',
          'Um vértice entra duas vezes na fila',
          'Não detecta',
        ],
        answer: 1,
        why: 'Os vértices de um ciclo nunca chegam a grau de entrada zero, por isso nunca entram na fila nem na ordem.',
      },
      {
        q: 'Qual é o custo amortizado de Find com compressão de caminho e união por rank?',
        options: ['O(n)', 'O(log n)', 'O(α(n)), na prática constante', 'O(1) no pior caso de cada operação'],
        answer: 2,
        why: 'α(n) é a inversa da função de Ackermann, menor que 5 para qualquer entrada realista. Uma operação isolada pode custar mais; a média não.',
      },
      {
        q: 'Para que serve o union-find no algoritmo de Kruskal?',
        options: [
          'Ordenar as arestas',
          'Saber em O(α(n)) se uma aresta liga dois componentes diferentes (e portanto não cria ciclo)',
          'Calcular distâncias',
          'Guardar o resultado',
        ],
        answer: 1,
        why: 'Uma aresta entre vértices do mesmo conjunto fecharia um ciclo; `Union` devolve `false` nesse caso.',
      },
    ],
  },
  {
    slug: 'dsa-trie-lru',
    part: AVA,
    title: 'Trie e cache LRU',
    summary: 'Trie para pesquisa por prefixo e cache LRU com map e lista duplamente ligada, todas as operações em O(1).',
    source: { label: 'pkg.go.dev: container/list', url: 'https://pkg.go.dev/container/list' },
    blocks: [
      {
        type: 'p',
        text: 'Uma **trie** (árvore de prefixos) guarda strings carácter a carácter: cada aresta é um carácter e cada caminho desde a raiz é um prefixo. Palavras com o mesmo início partilham nós. Procurar uma palavra ou um prefixo custa O(L), com L o comprimento da string, **independentemente** de quantas palavras existem. Um map dá-te "existe esta palavra?" em O(L) também (é preciso calcular o hash), mas não responde a "que palavras começam por `pro`?" sem percorrer tudo.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'Trie com insert, search e prefixo',
        code: `type trieNode struct {
    children map[rune]*trieNode
    end      bool // termina aqui uma palavra
}

type Trie struct{ root *trieNode }

func NewTrie() *Trie {
    return &Trie{root: &trieNode{children: map[rune]*trieNode{}}}
}

func (t *Trie) Insert(word string) { // O(L)
    n := t.root
    for _, r := range word {
        child, ok := n.children[r]
        if !ok {
            child = &trieNode{children: map[rune]*trieNode{}}
            n.children[r] = child
        }
        n = child
    }
    n.end = true
}

func (t *Trie) walk(s string) *trieNode {
    n := t.root
    for _, r := range s {
        if n = n.children[r]; n == nil {
            return nil
        }
    }
    return n
}

func (t *Trie) Search(word string) bool {
    n := t.walk(word)
    return n != nil && n.end // "pro" pode ser prefixo sem ser palavra
}

func (t *Trie) StartsWith(prefix string) bool { return t.walk(prefix) != nil }`,
      },
      {
        type: 'p',
        text: 'O preço é memória: um nó por carácter distinto de cada prefixo. Com um alfabeto pequeno e fixo, `[26]*trieNode` em vez de um map é mais rápido e mais compacto por nó, mas desperdiça espaço em nós esparsos. A **radix tree** comprime cadeias de nós com um só filho numa aresta com vários caracteres; é o que muitos routers HTTP usam para fazer corresponder caminhos como `/users/:id`. Usos típicos: autocompletar, dicionários, encaminhamento por prefixo de IP.',
      },
      {
        type: 'p',
        text: 'Uma **cache LRU** (least recently used) tem capacidade fixa e, quando enche, expulsa o elemento usado há mais tempo. Precisa de duas coisas em O(1): encontrar uma chave (um **map**) e manter a ordem de uso, movendo um elemento para a frente e retirando o mais antigo (uma **lista duplamente ligada**, onde remover um nó conhecido é O(1)). O truque é o map apontar directamente para os nós da lista. Nenhuma das duas estruturas chega sozinha.',
      },
      {
        type: 'code',
        lang: 'go',
        title: 'LRU do zero com sentinela',
        code: `type lruNode struct {
    key, value int
    prev, next *lruNode
}

type LRUCache struct {
    capacity int
    items    map[int]*lruNode
    head     lruNode // sentinela: head.next é o mais recente, head.prev o mais antigo
}

func NewLRUCache(capacity int) *LRUCache {
    c := &LRUCache{capacity: capacity, items: make(map[int]*lruNode)}
    c.head.next, c.head.prev = &c.head, &c.head // lista circular vazia
    return c
}

func (c *LRUCache) unlink(n *lruNode) { n.prev.next, n.next.prev = n.next, n.prev }

func (c *LRUCache) pushFront(n *lruNode) {
    n.prev, n.next = &c.head, c.head.next
    c.head.next.prev = n
    c.head.next = n
}

func (c *LRUCache) Get(key int) (int, bool) {
    n, ok := c.items[key]
    if !ok {
        return 0, false
    }
    c.unlink(n) // usar = passar a mais recente
    c.pushFront(n)
    return n.value, true
}

func (c *LRUCache) Put(key, value int) {
    if n, ok := c.items[key]; ok {
        n.value = value
        c.unlink(n)
        c.pushFront(n)
        return
    }
    n := &lruNode{key: key, value: value}
    c.items[key] = n
    c.pushFront(n)
    if len(c.items) > c.capacity {
        oldest := c.head.prev
        c.unlink(oldest)
        delete(c.items, oldest.key) // por isso o nó guarda a chave
    }
}`,
      },
      {
        type: 'p',
        text: 'O nó **sentinela** elimina os casos especiais de lista vazia e de remover o primeiro ou o último: há sempre um `prev` e um `next`. Na biblioteca padrão, `container/list` é exactamente esta lista circular com sentinela, com `PushFront`, `MoveToFront`, `Back` e `Remove` em O(1). Em produção usa-a (ou um pacote como `github.com/hashicorp/golang-lru`), que é o que fazes no exercício.',
      },
      {
        type: 'note',
        text: 'Armadilhas: esquecer o `delete` do map ao expulsar deixa a cache a crescer sem limite e a devolver nós já fora da lista. `Get` também conta como uso e tem de mover o elemento para a frente; caso contrário tens uma FIFO, não uma LRU. E nenhuma destas estruturas é segura para várias goroutines: protege-a com um `sync.Mutex` (não `RWMutex`, porque até `Get` escreve na lista).',
      },
    ],
    exercise: {
      prompt: 'Implementa a `LRU` com `container/list`. Em `Get`: procura `el, ok := c.items[key]`, chama `c.ll.MoveToFront(el)` e devolve `el.Value.(*entry).value`. Em `Put`: se a chave existe, actualiza o valor e move para a frente; senão faz `c.items[key] = c.ll.PushFront(&entry{key, value})` e, se `c.ll.Len() > c.capacity`, retira `oldest := c.ll.Back()` da lista e faz `delete(c.items, oldest.Value.(*entry).key)`.',
      starter: `type entry struct {
    key   string
    value int
}

type LRU struct {
    capacity int
    ll       *list.List
    items    map[string]*list.Element
}

func NewLRU(capacity int) *LRU {
    return &LRU{capacity: capacity, ll: list.New(), items: make(map[string]*list.Element)}
}

func (c *LRU) Get(key string) (int, bool) {
    // TODO
    return 0, false
}

func (c *LRU) Put(key string, value int) {
    // TODO
}`,
      checks: [
        { pattern: 'el\\s*,\\s*ok\\s*:=\\s*c\\.items\\[\\s*key\\s*\\]', hint: 'Procura no map: `el, ok := c.items[key]`.' },
        { pattern: 'c\\.ll\\.MoveToFront\\(\\s*el\\s*\\)', hint: 'Usar é tornar o mais recente: `c.ll.MoveToFront(el)`.' },
        { pattern: 'c\\.items\\[\\s*key\\s*\\]\\s*=\\s*c\\.ll\\.PushFront\\(\\s*&entry\\{', hint: 'Insere à frente e guarda o elemento: `c.items[key] = c.ll.PushFront(&entry{key, value})`.' },
        { pattern: 'if\\s+c\\.ll\\.Len\\(\\s*\\)\\s*>\\s*c\\.capacity', hint: 'Expulsa quando passa da capacidade: `if c.ll.Len() > c.capacity`.' },
        { pattern: 'oldest\\s*:=\\s*c\\.ll\\.Back\\(\\s*\\)[\\s\\S]*c\\.ll\\.Remove\\(\\s*oldest\\s*\\)[\\s\\S]*delete\\(\\s*c\\.items\\s*,\\s*oldest\\.Value\\.\\(\\s*\\*entry\\s*\\)\\.key\\s*\\)', hint: 'O mais antigo está no fim: `oldest := c.ll.Back()`, `c.ll.Remove(oldest)` e `delete(c.items, oldest.Value.(*entry).key)`.' },
      ],
      solution: `type entry struct {
    key   string
    value int
}

type LRU struct {
    capacity int
    ll       *list.List
    items    map[string]*list.Element
}

func NewLRU(capacity int) *LRU {
    return &LRU{capacity: capacity, ll: list.New(), items: make(map[string]*list.Element)}
}

func (c *LRU) Get(key string) (int, bool) {
    el, ok := c.items[key]
    if !ok {
        return 0, false
    }
    c.ll.MoveToFront(el)
    return el.Value.(*entry).value, true
}

func (c *LRU) Put(key string, value int) {
    if el, ok := c.items[key]; ok {
        el.Value.(*entry).value = value
        c.ll.MoveToFront(el)
        return
    }
    c.items[key] = c.ll.PushFront(&entry{key, value})
    if c.ll.Len() > c.capacity {
        oldest := c.ll.Back()
        c.ll.Remove(oldest)
        delete(c.items, oldest.Value.(*entry).key)
    }
}`,
    },
    quiz: [
      {
        q: 'Qual é o custo de verificar se existe alguma palavra com o prefixo p numa trie?',
        options: ['O(número de palavras)', 'O(len(p))', 'O(log n)', 'O(1)'],
        answer: 1,
        why: 'Desce um nó por carácter do prefixo; o número de palavras guardadas não entra na conta.',
      },
      {
        q: 'Porque é que uma cache LRU precisa de uma lista duplamente ligada e não simplesmente ligada?',
        options: [
          'Para iterar em ambos os sentidos por estética',
          'Para remover um nó conhecido do meio em O(1), o que exige acesso ao anterior',
          'Porque o container/list só existe nessa forma',
          'Para poupar memória',
        ],
        answer: 1,
        why: 'Mover para a frente implica desligar o nó do sítio actual; numa lista simples seria preciso procurar o anterior, O(n).',
      },
      {
        q: 'Porque é que cada entrada da lista guarda também a chave?',
        options: [
          'Para ordenar',
          'Para, ao expulsar o mais antigo (que se obtém pela lista), conseguir apagá-lo do map',
          'Por causa do GC',
          'Não é necessário',
        ],
        answer: 1,
        why: 'A expulsão parte da lista (`Back`); sem a chave no nó não haveria forma O(1) de encontrar a entrada do map.',
      },
    ],
  },
]

export const goDsaLessons: Lesson[] = [...iniciante, ...intermedio, ...avancado]
