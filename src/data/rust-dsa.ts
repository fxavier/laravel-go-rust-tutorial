import type { Lesson } from './types'

const STD = 'https://doc.rust-lang.org/std'
const WIKI = 'https://en.wikipedia.org/wiki'

/** Parte 'Estruturas e algoritmos · Iniciante'. */
const iniciante: Omit<Lesson, 'part'>[] = [
  {
    slug: 'dsa-complexidade',
    title: 'Complexidade e notação Big-O',
    summary: 'Contar operações, O(1) a O(n²), tempo e espaço, custo amortizado e como medir com Instant.',
    source: { label: 'Wikipedia · Big O notation', url: `${WIKI}/Big_O_notation` },
    blocks: [
      {
        type: 'p',
        text: 'Antes de implementar estruturas precisamos de uma forma de as comparar que não dependa da máquina. A notação Big-O descreve como o custo cresce quando o tamanho da entrada `n` cresce, ignorando constantes e termos menores. `3n + 20` e `n` são ambos **O(n)**: se duplicas a entrada, duplicas o trabalho. O que interessa é a forma da curva, não o número exacto de nanossegundos.',
      },
      {
        type: 'p',
        text: 'As classes que vais encontrar sempre: **O(1)** (indexar um `Vec`), **O(log n)** (pesquisa binária: cada passo corta metade), **O(n)** (percorrer uma vez), **O(n log n)** (boas ordenações), **O(n²)** (dois ciclos encaixados sobre os mesmos dados). Para n = 1 000 000, O(n log n) são cerca de 20 milhões de passos; O(n²) é um bilião. É a diferença entre milissegundos e horas.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Contar operações',
        code: `// O(1): uma operação, independente de v.len()
fn first<T>(v: &[T]) -> Option<&T> {
    v.first()
}

// O(n) tempo, O(1) espaço extra: cada elemento é visitado uma vez
fn sum(v: &[i64]) -> i64 {
    let mut total = 0;
    for x in v {
        total += x;
    }
    total
}

// O(n²) tempo: para cada i, percorre todos os j > i  ->  n(n-1)/2 comparações
fn has_duplicate_slow(v: &[i32]) -> bool {
    for i in 0..v.len() {
        for j in i + 1..v.len() {
            if v[i] == v[j] {
                return true;
            }
        }
    }
    false
}`,
      },
      {
        type: 'p',
        text: 'Complexidade tem duas dimensões: **tempo** e **espaço** (memória extra além da entrada). Muitas vezes trocas uma pela outra: com um `HashSet` a detecção de duplicados passa a O(n) tempo, mas gasta O(n) espaço. E há três cenários: melhor caso, caso médio e pior caso. Quando alguém diz só "O(n)" normalmente fala do pior caso, a garantia que podes prometer.',
      },
      {
        type: 'p',
        text: '**Custo amortizado** é a média por operação numa sequência longa. `Vec::push` às vezes realoca e copia tudo (O(n)), mas como a capacidade duplica, isso acontece tão raramente que o custo total de n pushes é O(n), ou seja O(1) amortizado por push. Vamos implementar isto na próxima lição.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Medir com std::time::Instant',
        code: `use std::hint::black_box;
use std::time::Instant;

fn main() {
    let v: Vec<i32> = (0..20_000).collect();

    let start = Instant::now();
    let found = has_duplicate_slow(black_box(&v));   // black_box impede o optimizador de apagar a chamada
    println!("O(n²): {found} em {:?}", start.elapsed());
}

fn has_duplicate_slow(v: &[i32]) -> bool {
    for i in 0..v.len() {
        for j in i + 1..v.len() {
            if v[i] == v[j] {
                return true;
            }
        }
    }
    false
}

// Para medições sérias usa a crate criterion: aquece, repete e faz estatística.
// cargo add --dev criterion  e  cargo bench`,
      },
      {
        type: 'note',
        text: 'Armadilha: medir em debug (`cargo run` sem `--release`) ou com uma só execução. Os números de debug não têm relação com produção, e uma medição isolada mistura cache fria, frequência do CPU e ruído do sistema. Big-O diz como escala; só uma medição em release, repetida, diz quanto custa.',
      },
    ],
    exercise: {
      prompt: 'Reescreve `has_duplicate(v: &[i32]) -> bool` em O(n) usando um `HashSet` (importa `std::collections::HashSet`). Cria `let mut seen = HashSet::new();`, percorre `for &x in v` e devolve `true` assim que `!seen.insert(x)` (insert devolve `false` se o valor já lá estava). No fim devolve `false`.',
      starter: `fn has_duplicate(v: &[i32]) -> bool {
    // O(n²): substitui por uma versão O(n)
    for i in 0..v.len() {
        for j in i + 1..v.len() {
            if v[i] == v[j] {
                return true;
            }
        }
    }
    false
}`,
      checks: [
        { pattern: 'use\\s+std::collections::HashSet\\s*;', hint: 'Importa `use std::collections::HashSet;`.' },
        { pattern: 'let\\s+mut\\s+seen\\s*=\\s*HashSet::new\\(\\s*\\)', hint: 'Cria `let mut seen = HashSet::new();`.' },
        { pattern: 'for\\s+&x\\s+in\\s+v', hint: 'Percorre uma só vez com `for &x in v`.' },
        { pattern: 'if\\s+!seen\\.insert\\(\\s*x\\s*\\)\\s*\\{\\s*return\\s+true', hint: 'Usa `if !seen.insert(x) { return true; }`.' },
      ],
      solution: `use std::collections::HashSet;

fn has_duplicate(v: &[i32]) -> bool {
    let mut seen = HashSet::new();
    for &x in v {
        if !seen.insert(x) {
            return true;
        }
    }
    false
}`,
    },
    quiz: [
      {
        q: 'Qual é a complexidade de dois ciclos encaixados, ambos sobre os n elementos?',
        options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2n)'],
        answer: 2,
        why: 'Para cada um dos n elementos fazes até n passos: n·n. Mesmo com `j` a começar em `i + 1` são n(n-1)/2, que continua a ser O(n²).',
      },
      {
        q: 'O que significa "push é O(1) amortizado"?',
        options: [
          'Cada push custa sempre O(1)',
          'Alguns pushes custam O(n), mas o total de n pushes é O(n)',
          'Push nunca realoca',
          'Push é O(log n)',
        ],
        answer: 1,
        why: 'As realocações são raras porque a capacidade duplica; somadas, custam no máximo ~2n cópias para n pushes.',
      },
      {
        q: 'A versão com HashSet de has_duplicate é O(n) em tempo. E em espaço?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        why: 'No pior caso (sem duplicados) o conjunto guarda todos os n valores: trocaste tempo por memória.',
      },
    ],
  },
  {
    slug: 'dsa-arrays-dinamicos',
    title: 'Arrays dinâmicos: implementar um Vec',
    summary: 'len vs capacity, duplicar a capacidade, custo amortizado de push e como Vec cresce.',
    source: { label: 'std · Vec (capacity and reallocation)', url: `${STD}/vec/struct.Vec.html#capacity-and-reallocation` },
    blocks: [
      {
        type: 'p',
        text: 'Um array dinâmico guarda os elementos num bloco contíguo de memória. Contíguo é o que torna `v[i]` O(1): o endereço é `início + i * tamanho_do_elemento`, uma conta só. E é também amigo da cache do CPU, que carrega vizinhos de uma vez. O problema é crescer: um bloco não pode simplesmente esticar, é preciso alocar outro maior e mover tudo.',
      },
      {
        type: 'p',
        text: 'Por isso separamos **len** (quantos elementos existem) de **capacity** (quantos cabem sem realocar). Quando `len == capacity` e chega mais um, alocamos o dobro. Porquê o dobro e não +10? Com +10, n pushes fazem n/10 realocações, cada uma a copiar até n elementos: O(n²) no total. Com duplicação, as cópias somam 1 + 2 + 4 + ... + n < 2n: O(n) no total, **O(1) amortizado** por push.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'DynArray<T> sobre Box<[Option<T>]>',
        code: `pub struct DynArray<T> {
    buf: Box<[Option<T>]>,   // capacity = buf.len(); casas vazias são None
    len: usize,
}

impl<T> DynArray<T> {
    pub fn new() -> Self {
        Self { buf: Box::new([]), len: 0 }
    }

    pub fn len(&self) -> usize { self.len }
    pub fn capacity(&self) -> usize { self.buf.len() }

    pub fn get(&self, i: usize) -> Option<&T> {
        if i < self.len { self.buf[i].as_ref() } else { None }
    }

    pub fn pop(&mut self) -> Option<T> {
        if self.len == 0 {
            return None;
        }
        self.len -= 1;
        self.buf[self.len].take()   // tira o valor e deixa None no lugar
    }
}`,
      },
      {
        type: 'p',
        text: 'Usamos `Option<T>` em cada casa para ficar em Rust seguro: o `Vec` real guarda memória não inicializada com `MaybeUninit` e `unsafe`, mas aqui cada casa vazia é simplesmente `None`. O custo é um byte (ou mais, com alinhamento) por casa. O truque central é `Option::take()`, que vimos em Ownership: move o valor para fora de uma referência `&mut`, deixando `None`, sem precisar de clonar.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'push e grow',
        code: `impl<T> DynArray<T> {
    pub fn push(&mut self, value: T) {
        if self.len == self.buf.len() {
            self.grow();
        }
        self.buf[self.len] = Some(value);
        self.len += 1;
    }

    fn grow(&mut self) {
        let new_cap = if self.buf.is_empty() { 4 } else { self.buf.len() * 2 };
        let mut new_buf: Box<[Option<T>]> = (0..new_cap).map(|_| None).collect();
        for i in 0..self.len {
            new_buf[i] = self.buf[i].take();   // move, não copia
        }
        self.buf = new_buf;                     // o bloco antigo é libertado aqui
    }
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'O Vec da biblioteca padrão',
        code: `let mut v: Vec<u32> = Vec::with_capacity(1000);  // reserva já: zero realocações até 1000
for i in 0..1000 {
    v.push(i);
}
println!("{} {}", v.len(), v.capacity());   // 1000 1000

v.reserve(500);          // garante espaço para mais 500
v.truncate(10);          // len = 10, a capacidade mantém-se
v.shrink_to_fit();       // devolve a memória em excesso
let last = v.pop();      // O(1)
v.insert(0, 99);         // O(n): desloca todos os elementos
v.swap_remove(3);        // O(1): troca com o último, mas não preserva a ordem`,
      },
      {
        type: 'note',
        text: 'Armadilha: guardar uma referência para um elemento e depois fazer push. Num push que realoca, o bloco antigo é libertado e a referência ficaria pendurada. Em C++ é comportamento indefinido; em Rust o borrow checker recusa (`cannot borrow v as mutable because it is also borrowed as immutable`). Guarda o índice em vez da referência.',
      },
    ],
    exercise: {
      prompt: 'Completa `push` e `grow` em `DynArray<T>`. `push` chama `self.grow()` quando `self.len == self.buf.len()`, escreve `Some(value)` em `self.buf[self.len]` e faz `self.len += 1`. `grow` calcula a nova capacidade (4 se vazio, senão `self.buf.len() * 2`), cria um buffer de `None` e move os elementos com `.take()`.',
      starter: `pub struct DynArray<T> {
    buf: Box<[Option<T>]>,
    len: usize,
}

impl<T> DynArray<T> {
    pub fn new() -> Self {
        Self { buf: Box::new([]), len: 0 }
    }

    pub fn get(&self, i: usize) -> Option<&T> {
        if i < self.len { self.buf[i].as_ref() } else { None }
    }

    pub fn push(&mut self, value: T) {
        todo!()
    }

    fn grow(&mut self) {
        todo!()
    }
}`,
      checks: [
        { pattern: 'if\\s+self\\.len\\s*==\\s*self\\.buf\\.len\\(\\s*\\)\\s*\\{\\s*self\\.grow\\(\\s*\\)', hint: 'Em `push`, chama `self.grow()` quando `self.len == self.buf.len()`.' },
        { pattern: 'self\\.buf\\[\\s*self\\.len\\s*\\]\\s*=\\s*Some\\(\\s*value\\s*\\)', hint: 'Escreve `self.buf[self.len] = Some(value);`.' },
        { pattern: 'self\\.len\\s*\\+=\\s*1', hint: 'Incrementa `self.len += 1;`.' },
        { pattern: 'self\\.buf\\.len\\(\\s*\\)\\s*\\*\\s*2', hint: 'A nova capacidade é `self.buf.len() * 2` (duplicar dá O(1) amortizado).' },
        { pattern: 'self\\.buf\\[\\s*i\\s*\\]\\.take\\(\\s*\\)', hint: 'Move cada elemento com `self.buf[i].take()`.' },
      ],
      solution: `pub struct DynArray<T> {
    buf: Box<[Option<T>]>,
    len: usize,
}

impl<T> DynArray<T> {
    pub fn new() -> Self {
        Self { buf: Box::new([]), len: 0 }
    }

    pub fn get(&self, i: usize) -> Option<&T> {
        if i < self.len { self.buf[i].as_ref() } else { None }
    }

    pub fn push(&mut self, value: T) {
        if self.len == self.buf.len() {
            self.grow();
        }
        self.buf[self.len] = Some(value);
        self.len += 1;
    }

    fn grow(&mut self) {
        let new_cap = if self.buf.is_empty() { 4 } else { self.buf.len() * 2 };
        let mut new_buf: Box<[Option<T>]> = (0..new_cap).map(|_| None).collect();
        for i in 0..self.len {
            new_buf[i] = self.buf[i].take();
        }
        self.buf = new_buf;
    }
}`,
    },
    quiz: [
      {
        q: 'Porque é que o array dinâmico duplica a capacidade em vez de somar uma constante?',
        options: [
          'Para gastar menos memória',
          'Porque assim o custo total de n pushes é O(n), ou seja O(1) amortizado',
          'Porque o alocador só aceita potências de 2',
          'Para evitar overflow',
        ],
        answer: 1,
        why: 'As cópias somam 1 + 2 + 4 + ... < 2n. Com crescimento constante seriam O(n²) no total.',
      },
      {
        q: 'Qual é o custo de `v.insert(0, x)` num Vec com n elementos?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(1) amortizado'],
        answer: 2,
        why: 'Todos os elementos têm de ser deslocados uma posição para a direita. Se inseres muito à frente, usa `VecDeque`.',
      },
    ],
  },
  {
    slug: 'dsa-listas-ligadas',
    title: 'Listas ligadas com Option<Box<Node<T>>>',
    summary: 'Lista simplesmente ligada genérica: push, pop, peek, inverter com take(), e porque LinkedList raramente compensa.',
    source: { label: 'Learning Rust With Entirely Too Many Linked Lists', url: 'https://rust-unofficial.github.io/too-many-lists/' },
    blocks: [
      {
        type: 'p',
        text: 'Uma lista ligada guarda cada elemento num nó próprio, alocado separadamente, que aponta para o seguinte. Inserir ou remover à cabeça é O(1) sem mover nada; em troca, aceder ao i-ésimo é O(n) porque tens de seguir os ponteiros um a um. Em Rust, listas ligadas são o exemplo clássico de estrutura que luta contra o ownership: cada nó tem de ter exactamente um dono.',
      },
      {
        type: 'p',
        text: 'Numa lista simplesmente ligada isso encaixa bem: a lista é dona da cabeça, cada nó é dono do seguinte. `Box<Node<T>>` dá ownership único no heap (vimos em Smart pointers) e `Option` representa o fim da lista sem ponteiros nulos. O tipo `Option<Box<Node<T>>>` tem o mesmo tamanho que um ponteiro: o compilador usa o valor 0 para `None`.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Estrutura, push, pop e peek',
        code: `type Link<T> = Option<Box<Node<T>>>;

struct Node<T> {
    value: T,
    next: Link<T>,
}

pub struct List<T> {
    head: Link<T>,
    len: usize,
}

impl<T> List<T> {
    pub fn new() -> Self {
        Self { head: None, len: 0 }
    }

    // O(1): o novo nó passa a ser dono da cabeça antiga
    pub fn push(&mut self, value: T) {
        let old = self.head.take();
        self.head = Some(Box::new(Node { value, next: old }));
        self.len += 1;
    }

    // O(1): tira a cabeça e promove o seguinte
    pub fn pop(&mut self) -> Option<T> {
        self.head.take().map(|node| {
            self.head = node.next;
            self.len -= 1;
            node.value
        })
    }

    pub fn peek(&self) -> Option<&T> {
        self.head.as_ref().map(|node| &node.value)
    }

    pub fn peek_mut(&mut self) -> Option<&mut T> {
        self.head.as_mut().map(|node| &mut node.value)
    }
}`,
      },
      {
        type: 'p',
        text: 'Repara em `self.head.take()`. Não podes simplesmente mover `self.head` para fora, porque `self` é uma referência `&mut` e deixaria a struct num estado inválido. `take()` troca o valor por `None` e devolve-te o antigo: é a ferramenta que vais usar em quase todas as operações sobre estruturas ligadas. `as_ref()` e `as_mut()` transformam `&Option<Box<Node>>` em `Option<&Box<Node>>` para espreitar sem mover.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Drop iterativo e iterador',
        code: `// O Drop automático é recursivo: liberta o nó, que liberta o seguinte, ...
// Com um milhão de nós isso rebenta a pilha. Fazemos à mão, em ciclo:
impl<T> Drop for List<T> {
    fn drop(&mut self) {
        let mut cur = self.head.take();
        while let Some(mut node) = cur {
            cur = node.next.take();   // desliga antes de o nó ser libertado
        }
    }
}

pub struct Iter<'a, T> {
    next: Option<&'a Node<T>>,
}

impl<T> List<T> {
    pub fn iter(&self) -> Iter<'_, T> {
        Iter { next: self.head.as_deref() }
    }
}

impl<'a, T> Iterator for Iter<'a, T> {
    type Item = &'a T;
    fn next(&mut self) -> Option<Self::Item> {
        self.next.map(|node| {
            self.next = node.next.as_deref();
            &node.value
        })
    }
}`,
      },
      {
        type: 'note',
        text: 'Armadilha: recursão escondida no `Drop`. Uma lista de `Box` sem `Drop` manual liberta nó a nó recursivamente e dá `stack overflow` com listas grandes. Outra armadilha: tentar ter dois donos do mesmo nó (cauda + nó anterior) com `Box`; isso não compila. Para listas duplamente ligadas usa índices num `Vec` (veremos no cache LRU).',
      },
      {
        type: 'p',
        text: 'A biblioteca padrão tem `std::collections::LinkedList` (duplamente ligada), mas a própria documentação recomenda `Vec` ou `VecDeque` em quase todos os casos. Cada nó é uma alocação separada, espalhada pela memória: percorrer uma lista falha a cache a cada passo, e um `Vec` percorre-se tipicamente várias vezes mais depressa. A lista só compensa quando precisas de partir e juntar listas em O(1) (`split_off`, `append`) a meio de algo que já tem cursor.',
      },
    ],
    exercise: {
      prompt: 'Implementa `reverse(&mut self)` em O(n) tempo e O(1) espaço, sem clonar. Começa com `let mut prev: Link<T> = None;` e `let mut cur = self.head.take();`. Em `while let Some(mut node) = cur`, guarda `cur = node.next.take();`, aponta `node.next = prev;` e faz `prev = Some(node);`. No fim, `self.head = prev;`.',
      starter: `type Link<T> = Option<Box<Node<T>>>;

struct Node<T> {
    value: T,
    next: Link<T>,
}

pub struct List<T> {
    head: Link<T>,
}

impl<T> List<T> {
    pub fn push(&mut self, value: T) {
        let old = self.head.take();
        self.head = Some(Box::new(Node { value, next: old }));
    }

    pub fn reverse(&mut self) {
        todo!()
    }
}`,
      checks: [
        { pattern: 'let\\s+mut\\s+cur\\s*=\\s*self\\.head\\.take\\(\\s*\\)', hint: 'Começa com `let mut cur = self.head.take();`.' },
        { pattern: 'while\\s+let\\s+Some\\(\\s*mut\\s+node\\s*\\)\\s*=\\s*cur', hint: 'Percorre com `while let Some(mut node) = cur`.' },
        { pattern: 'cur\\s*=\\s*node\\.next\\.take\\(\\s*\\)', hint: 'Avança com `cur = node.next.take();` antes de mexer em `node.next`.' },
        { pattern: 'node\\.next\\s*=\\s*prev\\s*;', hint: 'Inverte o ponteiro: `node.next = prev;`.' },
        { pattern: 'self\\.head\\s*=\\s*prev\\s*;', hint: 'No fim, `self.head = prev;`.' },
      ],
      solution: `type Link<T> = Option<Box<Node<T>>>;

struct Node<T> {
    value: T,
    next: Link<T>,
}

pub struct List<T> {
    head: Link<T>,
}

impl<T> List<T> {
    pub fn push(&mut self, value: T) {
        let old = self.head.take();
        self.head = Some(Box::new(Node { value, next: old }));
    }

    pub fn reverse(&mut self) {
        let mut prev: Link<T> = None;
        let mut cur = self.head.take();
        while let Some(mut node) = cur {
            cur = node.next.take();
            node.next = prev;
            prev = Some(node);
        }
        self.head = prev;
    }
}`,
    },
    quiz: [
      {
        q: 'O que faz `self.head.take()`?',
        options: [
          'Clona a cabeça',
          'Devolve o valor actual e deixa None no lugar',
          'Remove o último nó',
          'Liberta a lista inteira',
        ],
        answer: 1,
        why: '`Option::take` move o conteúdo para fora de uma referência `&mut`, substituindo-o por `None`, sem violar o ownership.',
      },
      {
        q: 'Porque é que `LinkedList` raramente é a escolha certa em Rust?',
        options: [
          'Porque não é genérica',
          'Porque cada nó é uma alocação separada e percorrer falha a cache; Vec/VecDeque são mais rápidos',
          'Porque não implementa Iterator',
          'Porque é unsafe',
        ],
        answer: 1,
        why: 'Memória contígua ganha quase sempre. A documentação de `LinkedList` recomenda `Vec` ou `VecDeque`.',
      },
      {
        q: 'Porque se implementa `Drop` à mão numa lista de `Box`?',
        options: [
          'Para libertar memória mais cedo',
          'Porque o Drop automático é recursivo e uma lista longa rebenta a pilha',
          'Porque Box não implementa Drop',
          'Não é necessário nunca',
        ],
        answer: 1,
        why: 'Cada `Box` liberta o seguinte dentro do seu próprio drop: profundidade n. Um ciclo com `take()` evita isso.',
      },
    ],
  },
  {
    slug: 'dsa-pilhas-filas',
    title: 'Pilhas, filas e buffers circulares',
    summary: 'Pilha sobre Vec, fila com buffer circular, VecDeque e parênteses equilibrados.',
    source: { label: 'std · VecDeque', url: `${STD}/collections/struct.VecDeque.html` },
    blocks: [
      {
        type: 'p',
        text: 'Pilha (stack) e fila (queue) são estruturas definidas pelo que permitem, não pela implementação. Na **pilha** o último a entrar é o primeiro a sair (LIFO): desfazer acções, chamadas de função, percorrer em profundidade. Na **fila** o primeiro a entrar é o primeiro a sair (FIFO): tarefas por ordem de chegada, percorrer em largura. Ambas oferecem operações O(1).',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Uma pilha é um Vec',
        code: `pub struct Stack<T> {
    items: Vec<T>,
}

impl<T> Stack<T> {
    pub fn new() -> Self { Self { items: Vec::new() } }
    pub fn push(&mut self, x: T) { self.items.push(x); }       // O(1) amortizado
    pub fn pop(&mut self) -> Option<T> { self.items.pop() }     // O(1)
    pub fn peek(&self) -> Option<&T> { self.items.last() }
    pub fn is_empty(&self) -> bool { self.items.is_empty() }
}

// Na prática nem precisas do wrapper: Vec já tem push, pop e last.`,
      },
      {
        type: 'p',
        text: 'A fila é mais subtil. Com um `Vec`, `remove(0)` desloca todos os elementos: O(n) por operação. A solução clássica é o **buffer circular**: um array de capacidade fixa com um índice `head` (onde se tira) e um `len`. A posição de escrita é `(head + len) % cap`; quando chega ao fim, dá a volta ao início. Nada se desloca, tudo é O(1).',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Buffer circular de capacidade fixa',
        code: `pub struct RingBuffer<T> {
    buf: Vec<Option<T>>,
    head: usize,
    len: usize,
}

impl<T> RingBuffer<T> {
    pub fn with_capacity(cap: usize) -> Self {
        assert!(cap > 0);
        Self { buf: (0..cap).map(|_| None).collect(), head: 0, len: 0 }
    }

    pub fn push_back(&mut self, x: T) -> Result<(), T> {
        if self.len == self.buf.len() {
            return Err(x);                       // cheio: devolve o valor
        }
        let tail = (self.head + self.len) % self.buf.len();
        self.buf[tail] = Some(x);
        self.len += 1;
        Ok(())
    }

    pub fn pop_front(&mut self) -> Option<T> {
        if self.len == 0 {
            return None;
        }
        let x = self.buf[self.head].take();
        self.head = (self.head + 1) % self.buf.len();
        self.len -= 1;
        x
    }
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'VecDeque: o buffer circular que cresce',
        code: `use std::collections::VecDeque;

let mut q: VecDeque<&str> = VecDeque::new();
q.push_back("a");            // enfileirar
q.push_back("b");
q.push_front("urgente");     // também O(1) à frente
assert_eq!(q.pop_front(), Some("urgente"));
assert_eq!(q.front(), Some(&"a"));
assert_eq!(q[1], "b");       // indexação O(1)

// os elementos podem estar em duas fatias (deu a volta):
let (first, second) = q.as_slices();
q.make_contiguous().sort();  // junta numa fatia só quando precisas`,
      },
      {
        type: 'p',
        text: '`VecDeque` é exactamente um buffer circular que duplica quando enche, por isso tem push e pop O(1) amortizado nas duas pontas. Usa `Vec` para pilhas e `VecDeque` para filas e deques. Para filas entre threads, a ferramenta é um canal (`std::sync::mpsc`), que vimos em Concorrência.',
      },
      {
        type: 'note',
        text: 'Armadilha: usar `Vec::remove(0)` como fila. Funciona em testes pequenos e torna-se O(n²) em produção. Outra: no buffer circular, esquecer o `% cap` (índice fora dos limites, panic) ou confundir cheio com vazio quando só guardas `head` e `tail`; guardar `len` elimina a ambiguidade.',
      },
    ],
    exercise: {
      prompt: 'Implementa `balanced(s: &str) -> bool`, que verifica se `()`, `[]` e `{}` estão equilibrados. Usa `let mut stack: Vec<char> = Vec::new();`. Para cada `c` de abertura faz `stack.push(c)`. Para cada fecho calcula o `expected` correspondente e devolve `false` se `stack.pop() != Some(expected)`. No fim devolve `stack.is_empty()`.',
      starter: `pub fn balanced(s: &str) -> bool {
    let mut depth = 0;
    for c in s.chars() {
        // contar não chega: "([)]" não está equilibrado
        if c == '(' { depth += 1; }
        if c == ')' { depth -= 1; }
    }
    depth == 0
}`,
      checks: [
        { pattern: 'let\\s+mut\\s+stack\\s*:\\s*Vec<char>\\s*=\\s*Vec::new\\(\\s*\\)', hint: 'Cria `let mut stack: Vec<char> = Vec::new();`.' },
        { pattern: 'stack\\.push\\(\\s*c\\s*\\)', hint: 'Empilha a abertura com `stack.push(c)`.' },
        { pattern: 'stack\\.pop\\(\\s*\\)\\s*!=\\s*Some\\(\\s*expected\\s*\\)', hint: 'No fecho, compara `stack.pop() != Some(expected)` e devolve `false`.' },
        { pattern: 'stack\\.is_empty\\(\\s*\\)\\s*\\}\\s*$', hint: 'Termina com `stack.is_empty()`: sobras de abertura também são erro.' },
      ],
      solution: `pub fn balanced(s: &str) -> bool {
    let mut stack: Vec<char> = Vec::new();
    for c in s.chars() {
        match c {
            '(' | '[' | '{' => stack.push(c),
            ')' | ']' | '}' => {
                let expected = match c {
                    ')' => '(',
                    ']' => '[',
                    _ => '{',
                };
                if stack.pop() != Some(expected) {
                    return false;
                }
            }
            _ => {}
        }
    }
    stack.is_empty()
}`,
    },
    quiz: [
      {
        q: 'Que estrutura da std deves usar para uma fila FIFO?',
        options: ['Vec com remove(0)', 'VecDeque', 'LinkedList', 'BinaryHeap'],
        answer: 1,
        why: '`VecDeque` tem `push_back` e `pop_front` O(1) amortizado; `Vec::remove(0)` é O(n).',
      },
      {
        q: 'Num buffer circular com capacidade 8, head = 6 e len = 3, onde é escrito o próximo elemento?',
        options: ['Índice 9', 'Índice 1', 'Índice 0', 'Está cheio'],
        answer: 1,
        why: '(6 + 3) % 8 = 1: o buffer deu a volta ao início.',
      },
      {
        q: 'Porque é que contar parênteses não chega para "([)]"?',
        options: [
          'Porque as contagens não batem certo',
          'Porque a ordem importa: o último aberto tem de ser o primeiro fechado, e isso é uma pilha',
          'Porque há caracteres Unicode',
          'Chega, está equilibrado',
        ],
        answer: 1,
        why: 'As contagens de cada tipo estão certas, mas `)` fecha quando o topo é `[`. Só uma pilha (LIFO) captura isso.',
      },
    ],
  },
  {
    slug: 'dsa-pesquisa-binaria',
    title: 'Pesquisa binária e lower bound',
    summary: 'Linear vs binária, invariantes, off-by-one, overflow do ponto médio, binary_search e partition_point.',
    source: { label: 'Wikipedia · Binary search', url: `${WIKI}/Binary_search` },
    blocks: [
      {
        type: 'p',
        text: 'Pesquisa linear percorre tudo: O(n), funciona em qualquer slice. Se o slice estiver **ordenado**, podes fazer melhor: olhas para o meio e, conforme o valor é menor ou maior, descartas metade. Cada passo divide o espaço por 2, por isso bastam log2(n) passos: cerca de 20 para um milhão de elementos, 30 para mil milhões. O espaço extra é O(1).',
      },
      {
        type: 'p',
        text: 'A pesquisa binária é famosa por ser fácil de explicar e difícil de acertar. A defesa é escrever o **invariante** e não o quebrar. Usamos um intervalo meio-aberto `[lo, hi)`: tudo antes de `lo` é menor que o alvo, tudo a partir de `hi` é maior ou igual. Começa com `lo = 0, hi = len`; o ciclo corre `while lo < hi`; termina quando o intervalo está vazio e `lo` é a resposta.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Pesquisa binária com intervalo [lo, hi)',
        code: `pub fn binary_search<T: Ord>(v: &[T], target: &T) -> Option<usize> {
    let (mut lo, mut hi) = (0, v.len());
    while lo < hi {
        let mid = lo + (hi - lo) / 2;      // nunca (lo + hi) / 2
        match v[mid].cmp(target) {
            std::cmp::Ordering::Less => lo = mid + 1,   // mid já foi visto: exclui-o
            std::cmp::Ordering::Greater => hi = mid,    // hi é exclusivo: mid fica de fora
            std::cmp::Ordering::Equal => return Some(mid),
        }
    }
    None
}`,
      },
      {
        type: 'p',
        text: 'Porquê `lo + (hi - lo) / 2`? Porque `lo + hi` pode passar do máximo do tipo. Com `usize` de 64 bits é improvável, mas com índices `u32` ou `i32` aconteceu de verdade (o bug ficou anos no `Arrays.binarySearch` do Java). Em Rust, em debug, o overflow faz panic; em release dá a volta em silêncio e o `mid` fica errado. `hi - lo` nunca faz overflow porque `lo <= hi`.',
      },
      {
        type: 'p',
        text: 'Muitas vezes não queres "existe?" mas "onde está o primeiro >= x?". Isso é o **lower bound**, e serve para inserir mantendo a ordem, contar elementos num intervalo ou encontrar o primeiro dia em que algo acontece. É a mesma pesquisa sem o caso `Equal`: quando `v[mid] >= target` continuas à esquerda, porque pode haver um igual antes.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Na biblioteca padrão',
        code: `let v = [1, 3, 3, 3, 8, 13];

// binary_search: Ok(índice de UM igual, qualquer) ou Err(onde inserir)
assert!(matches!(v.binary_search(&3), Ok(1..=3)));
assert_eq!(v.binary_search(&5), Err(4));

// partition_point: primeiro índice onde o predicado deixa de ser verdade
let lower = v.partition_point(|&x| x < 3);   // 1: primeiro >= 3
let upper = v.partition_point(|&x| x <= 3);  // 4: primeiro > 3
assert_eq!(upper - lower, 3);                // quantos 3 existem

// inserir mantendo a ordem
let mut sorted = vec![10, 20, 30];
let pos = sorted.partition_point(|&x| x < 25);
sorted.insert(pos, 25);

// por chave: binary_search_by_key
let users = [(1, "ana"), (4, "rui"), (9, "eva")];
let found = users.binary_search_by_key(&4, |&(id, _)| id);`,
      },
      {
        type: 'note',
        text: 'Armadilhas clássicas: misturar convenções (`hi = len - 1` com `while lo < hi`) e perder o último elemento; fazer `hi = mid - 1` com `usize` quando `mid == 0` (underflow: panic em debug); e esquecer que `binary_search` com duplicados devolve um índice qualquer entre eles. Se precisas do primeiro, usa `partition_point`. E claro: o slice tem de estar ordenado pelo mesmo critério.',
      },
    ],
    exercise: {
      prompt: 'Implementa `lower_bound(v: &[i32], target: i32) -> usize`, que devolve o primeiro índice com `v[i] >= target` (ou `v.len()`). Usa `let (mut lo, mut hi) = (0, v.len());`, `while lo < hi`, `let mid = lo + (hi - lo) / 2;`, e `if v[mid] < target { lo = mid + 1; } else { hi = mid; }`. Devolve `lo`.',
      starter: `pub fn lower_bound(v: &[i32], target: i32) -> usize {
    // O(n): substitui por pesquisa binária O(log n)
    v.iter().position(|&x| x >= target).unwrap_or(v.len())
}`,
      checks: [
        { pattern: 'let\\s*\\(\\s*mut\\s+lo\\s*,\\s*mut\\s+hi\\s*\\)\\s*=\\s*\\(\\s*0\\s*,\\s*v\\.len\\(\\s*\\)\\s*\\)', hint: 'Começa com `let (mut lo, mut hi) = (0, v.len());`: intervalo [lo, hi).' },
        { pattern: 'while\\s+lo\\s*<\\s*hi', hint: 'O ciclo é `while lo < hi`.' },
        { pattern: 'let\\s+mid\\s*=\\s*lo\\s*\\+\\s*\\(\\s*hi\\s*-\\s*lo\\s*\\)\\s*/\\s*2', hint: 'Calcula `let mid = lo + (hi - lo) / 2;` para evitar overflow.' },
        { pattern: 'lo\\s*=\\s*mid\\s*\\+\\s*1', hint: 'Se `v[mid] < target`, faz `lo = mid + 1`.' },
        { pattern: 'hi\\s*=\\s*mid\\s*;', hint: 'Caso contrário, `hi = mid;` (pode haver um igual mais à esquerda).' },
      ],
      solution: `pub fn lower_bound(v: &[i32], target: i32) -> usize {
    let (mut lo, mut hi) = (0, v.len());
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if v[mid] < target {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    lo
}`,
    },
    quiz: [
      {
        q: 'Quantos passos faz, no máximo, a pesquisa binária num slice ordenado de 1 000 000 elementos?',
        options: ['Cerca de 20', 'Cerca de 1000', '500 000', '1 000 000'],
        answer: 0,
        why: 'Cada passo corta metade: 2^20 ≈ 1 048 576, por isso ~20 passos chegam.',
      },
      {
        q: 'Porque se escreve `lo + (hi - lo) / 2` em vez de `(lo + hi) / 2`?',
        options: [
          'É mais rápido',
          'Para evitar overflow quando lo + hi excede o máximo do tipo',
          'Para arredondar para cima',
          'Por estilo',
        ],
        answer: 1,
        why: '`hi - lo` cabe sempre no tipo porque `lo <= hi`; `lo + hi` pode não caber.',
      },
      {
        q: 'Em `[1, 3, 3, 3, 8]`, quanto devolve `v.partition_point(|&x| x < 3)`?',
        options: ['0', '1', '3', 'Um índice qualquer entre 1 e 3'],
        answer: 1,
        why: 'É o primeiro índice onde `x < 3` deixa de ser verdade: o primeiro 3, no índice 1. Ao contrário de `binary_search`, é determinístico.',
      },
    ],
  },
  {
    slug: 'dsa-ordenacao-elementar',
    title: 'Ordenação elementar: selection, insertion e bubble',
    summary: 'Algoritmos O(n²) com swap em &mut [T], estabilidade e quando insertion sort ganha.',
    source: { label: 'Wikipedia · Insertion sort', url: `${WIKI}/Insertion_sort` },
    blocks: [
      {
        type: 'p',
        text: 'Os algoritmos elementares são O(n²) e não os vais usar em produção directamente, mas ensinam o vocabulário: comparações, trocas, invariantes de "prefixo ordenado" e estabilidade. Em Rust escrevemo-los sobre `&mut [T]` com `T: Ord`: o slice empresta a memória sem a possuir, e `v.swap(i, j)` troca dois elementos sem copiar nem clonar.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Selection sort',
        code: `// Invariante: v[..i] está ordenado e contém os i menores.
// Sempre n²/2 comparações, mas no máximo n - 1 trocas.
pub fn selection_sort<T: Ord>(v: &mut [T]) {
    for i in 0..v.len() {
        let mut min = i;
        for j in i + 1..v.len() {
            if v[j] < v[min] {
                min = j;
            }
        }
        v.swap(i, min);
    }
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Bubble sort com paragem antecipada',
        code: `// Cada passagem empurra o maior para o fim. Se uma passagem não troca nada,
// o slice já está ordenado: melhor caso O(n).
pub fn bubble_sort<T: Ord>(v: &mut [T]) {
    let mut n = v.len();
    while n > 1 {
        let mut swapped = false;
        for i in 1..n {
            if v[i - 1] > v[i] {
                v.swap(i - 1, i);
                swapped = true;
            }
        }
        if !swapped {
            break;
        }
        n -= 1;
    }
}`,
      },
      {
        type: 'p',
        text: '**Insertion sort** mantém o prefixo `v[..i]` ordenado e insere `v[i]` no sítio certo, deslocando-o para a esquerda enquanto o vizinho for maior. O pior caso (slice ao contrário) é O(n²), mas o melhor caso (já ordenado) é O(n): uma comparação por elemento. Em geral faz tantas trocas quantas as inversões, por isso é excelente em dados **quase ordenados** e em slices pequenos.',
      },
      {
        type: 'p',
        text: 'Um algoritmo é **estável** se elementos iguais mantêm a ordem relativa. Importa quando ordenas por uma chave e queres preservar uma ordenação anterior (por exemplo, pedidos ordenados por data e depois por cliente). Insertion e bubble são estáveis porque só trocam quando é estritamente maior; selection não é, porque o `swap(i, min)` pode saltar um igual para trás de outro.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Na biblioteca padrão',
        code: `let mut v = vec![5, 2, 9, 1];
v.sort();                       // estável, O(n log n)
v.sort_unstable();              // não estável, normalmente mais rápido, sem memória extra
v.sort_by(|a, b| b.cmp(a));     // ordem decrescente
v.sort_by_key(|x| x % 3);       // por chave

// O sort da std usa insertion sort em fatias pequenas (cerca de 20 elementos):
// para n pequeno, a constante baixa ganha à melhor complexidade.
assert!(v.is_sorted_by_key(|x| x % 3));`,
      },
      {
        type: 'note',
        text: 'Armadilha: underflow de `usize` ao andar para trás. `let mut j = i; while v[j - 1] > v[j] && j > 0` avalia `v[j - 1]` antes de testar `j > 0` e, com `j == 0`, faz `0 - 1` em `usize`: panic em debug, índice gigante em release. A ordem das condições importa: `j > 0 && v[j - 1] > v[j]`, porque `&&` faz curto-circuito.',
      },
    ],
    exercise: {
      prompt: 'Implementa `insertion_sort<T: Ord>(v: &mut [T])`. Percorre `for i in 1..v.len()`, cria `let mut j = i;` e, `while j > 0 && v[j - 1] > v[j]`, faz `v.swap(j - 1, j);` e `j -= 1;`.',
      starter: `pub fn insertion_sort<T: Ord>(v: &mut [T]) {
    todo!()
}`,
      checks: [
        { pattern: 'for\\s+i\\s+in\\s+1\\s*\\.\\.\\s*v\\.len\\(\\s*\\)', hint: 'Começa em 1: `for i in 1..v.len()` (um elemento já está ordenado).' },
        { pattern: 'let\\s+mut\\s+j\\s*=\\s*i\\s*;', hint: 'Cria o cursor `let mut j = i;`.' },
        { pattern: 'while\\s+j\\s*>\\s*0\\s*&&\\s*v\\[\\s*j\\s*-\\s*1\\s*\\]\\s*>\\s*v\\[\\s*j\\s*\\]', hint: 'Testa `j > 0` primeiro: `while j > 0 && v[j - 1] > v[j]` (e `>` estrito mantém a estabilidade).' },
        { pattern: 'v\\.swap\\(\\s*j\\s*-\\s*1\\s*,\\s*j\\s*\\)', hint: 'Troca com `v.swap(j - 1, j);`.' },
        { pattern: 'j\\s*-=\\s*1', hint: 'Recua com `j -= 1;`.' },
      ],
      solution: `pub fn insertion_sort<T: Ord>(v: &mut [T]) {
    for i in 1..v.len() {
        let mut j = i;
        while j > 0 && v[j - 1] > v[j] {
            v.swap(j - 1, j);
            j -= 1;
        }
    }
}`,
    },
    quiz: [
      {
        q: 'Qual é a complexidade de insertion sort num slice já ordenado?',
        options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
        answer: 1,
        why: 'Cada elemento faz uma comparação e pára logo: n - 1 comparações, zero trocas.',
      },
      {
        q: 'O que significa uma ordenação ser estável?',
        options: [
          'Nunca faz panic',
          'Elementos iguais mantêm a ordem relativa original',
          'Tem sempre a mesma complexidade',
          'Não usa memória extra',
        ],
        answer: 1,
        why: 'Estabilidade preserva a ordem de empates, o que permite ordenar por várias chaves em passos sucessivos.',
      },
    ],
  },
]

/** Parte 'Estruturas e algoritmos · Intermédio'. */
const intermedio: Omit<Lesson, 'part'>[] = [
  {
    slug: 'dsa-recursao-merge-sort',
    title: 'Recursão e merge sort',
    summary: 'Caso base, profundidade de pilha, dividir e conquistar e merge sort estável com split_at_mut.',
    source: { label: 'Wikipedia · Merge sort', url: `${WIKI}/Merge_sort` },
    blocks: [
      {
        type: 'p',
        text: 'Uma função recursiva resolve um problema chamando-se a si própria numa versão mais pequena dele. Precisa de duas coisas: um **caso base** que responde sem recursão, e a garantia de que cada chamada se aproxima desse caso. Cada chamada ocupa uma moldura (frame) na pilha da thread, por isso a **profundidade** da recursão é também o seu custo de espaço.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Recursão e profundidade',
        code: `// profundidade n: com n = 1_000_000 rebenta a pilha (8 MiB na thread principal)
fn sum_rec(v: &[u64]) -> u64 {
    match v {
        [] => 0,                                // caso base
        [first, rest @ ..] => first + sum_rec(rest),
    }
}

// profundidade log2(n): dividir ao meio é seguro mesmo para n enorme
fn sum_halves(v: &[u64]) -> u64 {
    if v.len() <= 1 {
        return v.first().copied().unwrap_or(0);
    }
    let (left, right) = v.split_at(v.len() / 2);
    sum_halves(left) + sum_halves(right)
}`,
      },
      {
        type: 'p',
        text: 'Rust não garante eliminação de chamadas em cauda (tail call), por isso uma recursão linear com profundidade n é um risco real. A estratégia **dividir e conquistar** contorna isso: parte o problema em metades, resolve cada uma recursivamente e combina. A profundidade fica log2(n), cerca de 30 para mil milhões de elementos.',
      },
      {
        type: 'p',
        text: 'O **merge sort** é o exemplo canónico: parte o slice ao meio, ordena cada metade e funde as duas metades ordenadas numa só, comparando as cabeças. Há log n níveis e cada nível faz O(n) trabalho de fusão: **O(n log n)** no melhor, médio e pior caso. O custo é **O(n) memória extra** para o buffer da fusão. E é **estável** se, em caso de empate, tirares primeiro da metade esquerda (`<=`, não `<`).',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Merge sort com split_at_mut',
        code: `pub fn merge_sort<T: Ord + Clone>(v: &mut [T]) {
    if v.len() <= 1 {
        return;                                  // caso base: já está ordenado
    }
    let mid = v.len() / 2;
    let (left, right) = v.split_at_mut(mid);     // dois &mut disjuntos, sem unsafe
    merge_sort(left);
    merge_sort(right);
    let merged = merge(left, right);             // aqui os empréstimos terminam
    v.clone_from_slice(&merged);
}

fn merge<T: Ord + Clone>(a: &[T], b: &[T]) -> Vec<T> {
    let mut out = Vec::with_capacity(a.len() + b.len());
    let (mut i, mut j) = (0, 0);
    while i < a.len() && j < b.len() {
        if a[i] <= b[j] {                        // <= mantém a estabilidade
            out.push(a[i].clone());
            i += 1;
        } else {
            out.push(b[j].clone());
            j += 1;
        }
    }
    out.extend_from_slice(&a[i..]);              // sobras: só uma das duas tem algo
    out.extend_from_slice(&b[j..]);
    out
}`,
      },
      {
        type: 'p',
        text: 'Porque `split_at_mut`? O borrow checker não deixa ter `&mut v[..mid]` e `&mut v[mid..]` ao mesmo tempo, porque não prova que não se sobrepõem. `split_at_mut` faz essa prova uma vez, internamente, e devolve dois empréstimos mutáveis disjuntos: é o padrão para todo o dividir e conquistar sobre slices. O `T: Clone` vem do buffer: uma versão sem clones precisa de `unsafe` ou de `Vec<T>` por valor.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Na biblioteca padrão',
        code: `let mut orders = vec![("rui", 3), ("ana", 1), ("eva", 3), ("rui", 1)];
// slice::sort é um merge sort adaptativo (driftsort): estável, O(n log n),
// aproveita sequências já ordenadas e usa O(n) memória auxiliar
orders.sort_by_key(|&(_, priority)| priority);
// empates em priority mantêm a ordem original: ana antes de rui
assert_eq!(orders[0], ("ana", 1));`,
      },
      {
        type: 'note',
        text: 'Armadilha: recursão sem caso base correcto (`if v.len() == 0` em vez de `<= 1` faz recursão infinita num slice de 1 elemento: `split_at(0)` devolve um vazio e o mesmo slice) e recursão linear profunda. Um `stack overflow` em Rust aborta o processo e não pode ser apanhado. Se a profundidade pode crescer com a entrada, converte para um ciclo com uma pilha explícita (`Vec`).',
      },
    ],
    exercise: {
      prompt: 'Completa o merge sort. Em `merge_sort`, sai se `v.len() <= 1`, parte com `let (left, right) = v.split_at_mut(mid);` e ordena cada metade. Em `merge(a, b)`, enquanto `i < a.len() && j < b.len()`, tira de `a` quando `a[i] <= b[j]` (estável), senão de `b`; no fim junta as sobras com `out.extend_from_slice(&a[i..]);` e `out.extend_from_slice(&b[j..]);`.',
      starter: `pub fn merge_sort<T: Ord + Clone>(v: &mut [T]) {
    todo!()
}

fn merge<T: Ord + Clone>(a: &[T], b: &[T]) -> Vec<T> {
    todo!()
}`,
      checks: [
        { pattern: 'if\\s+v\\.len\\(\\s*\\)\\s*<=\\s*1\\s*\\{\\s*return', hint: 'Caso base: `if v.len() <= 1 { return; }`.' },
        { pattern: 'let\\s*\\(\\s*left\\s*,\\s*right\\s*\\)\\s*=\\s*v\\.split_at_mut\\(\\s*mid\\s*\\)', hint: 'Divide com `let (left, right) = v.split_at_mut(mid);`.' },
        { pattern: 'merge_sort\\(\\s*left\\s*\\)\\s*;\\s*merge_sort\\(\\s*right\\s*\\)', hint: 'Ordena recursivamente `merge_sort(left);` e `merge_sort(right);`.' },
        { pattern: 'if\\s+a\\[\\s*i\\s*\\]\\s*<=\\s*b\\[\\s*j\\s*\\]', hint: 'Compara com `a[i] <= b[j]`: o `<=` torna a ordenação estável.' },
        { pattern: 'extend_from_slice\\(\\s*&a\\[\\s*i\\s*\\.\\.\\s*\\]\\s*\\)\\s*;\\s*out\\.extend_from_slice\\(\\s*&b\\[\\s*j\\s*\\.\\.\\s*\\]\\s*\\)', hint: 'Junta as sobras: `out.extend_from_slice(&a[i..]);` e `out.extend_from_slice(&b[j..]);`.' },
      ],
      solution: `pub fn merge_sort<T: Ord + Clone>(v: &mut [T]) {
    if v.len() <= 1 {
        return;
    }
    let mid = v.len() / 2;
    let (left, right) = v.split_at_mut(mid);
    merge_sort(left);
    merge_sort(right);
    let merged = merge(left, right);
    v.clone_from_slice(&merged);
}

fn merge<T: Ord + Clone>(a: &[T], b: &[T]) -> Vec<T> {
    let mut out = Vec::with_capacity(a.len() + b.len());
    let (mut i, mut j) = (0, 0);
    while i < a.len() && j < b.len() {
        if a[i] <= b[j] {
            out.push(a[i].clone());
            i += 1;
        } else {
            out.push(b[j].clone());
            j += 1;
        }
    }
    out.extend_from_slice(&a[i..]);
    out.extend_from_slice(&b[j..]);
    out
}`,
    },
    quiz: [
      {
        q: 'Qual é a profundidade máxima de recursão do merge sort sobre n elementos?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 1,
        why: 'Cada nível divide o tamanho por 2, por isso há cerca de log2(n) níveis encaixados.',
      },
      {
        q: 'Porque se usa `split_at_mut` em vez de `&mut v[..mid]` e `&mut v[mid..]`?',
        options: [
          'É mais rápido',
          'O borrow checker não aceita dois &mut do mesmo slice ao mesmo tempo; split_at_mut garante que são disjuntos',
          'Porque split_at_mut ordena',
          'Porque copia os dados',
        ],
        answer: 1,
        why: 'O compilador não prova a disjunção de dois índices arbitrários; `split_at_mut` encapsula essa prova.',
      },
      {
        q: 'Que custo de memória extra tem o merge sort clássico?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        why: 'A fusão precisa de um buffer do tamanho das duas metades. É o preço da estabilidade com O(n log n) garantido.',
      },
    ],
  },
  {
    slug: 'dsa-quicksort',
    title: 'Quicksort e partição',
    summary: 'Partição de Lomuto e Hoare sobre &mut [T], escolha do pivô, pior caso O(n²) e sort vs sort_unstable.',
    source: { label: 'Wikipedia · Quicksort', url: `${WIKI}/Quicksort` },
    blocks: [
      {
        type: 'p',
        text: 'O quicksort também divide e conquista, mas faz o trabalho antes de recorrer: escolhe um **pivô** e **particiona** o slice para que tudo à esquerda seja menor que o pivô e tudo à direita maior ou igual. O pivô fica na posição final; depois ordena cada lado. Não há fusão e a partição é feita no próprio slice com trocas: O(1) memória extra além da pilha de recursão.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Partição de Lomuto',
        code: `// Move o pivô para o fim, varre o resto e guarda os menores à esquerda de store.
// Invariante: v[..store] < pivô, v[store..i] >= pivô.
fn partition<T: Ord>(v: &mut [T]) -> usize {
    let last = v.len() - 1;
    v.swap(v.len() / 2, last);          // pivô = elemento do meio
    let mut store = 0;
    for i in 0..last {
        if v[i] < v[last] {
            v.swap(i, store);
            store += 1;
        }
    }
    v.swap(store, last);                // pivô para a posição final
    store
}

pub fn quicksort<T: Ord>(v: &mut [T]) {
    if v.len() <= 1 {
        return;
    }
    let p = partition(v);
    let (left, right) = v.split_at_mut(p);
    quicksort(left);
    quicksort(&mut right[1..]);         // right[0] é o pivô: já está no sítio
}`,
      },
      {
        type: 'p',
        text: 'Complexidade: se o pivô parte o slice mais ou menos ao meio, há log n níveis de O(n) cada, **O(n log n)** em média. Mas se o pivô for sempre o menor ou o maior (o primeiro elemento num slice já ordenado, por exemplo), cada partição só tira um elemento: n níveis, **O(n²)** e recursão de profundidade n. A escolha do pivô é tudo: meio, mediana de três ou aleatório tornam o pior caso improvável.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Partição de Hoare',
        code: `// Dois cursores que se aproximam; menos trocas que Lomuto e lida melhor com repetidos.
// Devolve j tal que v[..=j] <= pivô <= v[j + 1..] (o pivô não fica necessariamente em j).
fn hoare_partition<T: Ord + Clone>(v: &mut [T]) -> usize {
    let pivot = v[(v.len() - 1) / 2].clone();
    let (mut i, mut j) = (0, v.len() - 1);
    loop {
        while v[i] < pivot { i += 1; }
        while v[j] > pivot { j -= 1; }
        if i >= j {
            return j;
        }
        v.swap(i, j);
        i += 1;
        j -= 1;
    }
}

pub fn quicksort_hoare<T: Ord + Clone>(v: &mut [T]) {
    if v.len() <= 1 {
        return;
    }
    let p = hoare_partition(v);
    let (left, right) = v.split_at_mut(p + 1);
    quicksort_hoare(left);
    quicksort_hoare(right);
}`,
      },
      {
        type: 'p',
        text: 'Com muitos elementos repetidos, Lomuto degrada: todos os iguais ao pivô vão para o mesmo lado, e um slice de valores iguais volta a ser O(n²). Hoare reparte os iguais pelos dois lados. As implementações sérias usam partição em três vias (menores, iguais, maiores) e recorrem só nas pontas.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'sort vs sort_unstable',
        code: `let mut ids: Vec<u64> = (0..1_000_000).rev().collect();

// sort_unstable: quicksort com padrões (ipnsort). In-place, sem alocar,
// O(n log n) no pior caso (cai para heapsort se a recursão ficar funda).
ids.sort_unstable();

// sort: estável, aloca um buffer O(n). Usa-o quando a ordem dos empates importa.
let mut people = vec![("ana", 30), ("rui", 25), ("eva", 30)];
people.sort_by_key(|p| p.1);

// select_nth_unstable: a partição sozinha. O k-ésimo menor em O(n) médio.
let mut v = vec![9, 1, 8, 2, 7, 3];
let mid = v.len() / 2;
let (_, median, _) = v.select_nth_unstable(mid);
println!("mediana: {median}");`,
      },
      {
        type: 'note',
        text: 'Armadilha: pivô fixo no primeiro elemento. Dados já ordenados (o caso mais comum na vida real) dão O(n²) e recursão de profundidade n, que rebenta a pilha. Outra: na partição de Lomuto, esquecer de excluir o pivô ao recorrer (`&mut right[1..]`) gera recursão infinita quando o pivô é o maior. Para tipos primitivos e sem precisar de estabilidade, prefere `sort_unstable`.',
      },
    ],
    exercise: {
      prompt: 'Completa a partição de Lomuto e o quicksort. Em `partition`, para cada `i` em `0..last`, se `v[i] < v[last]` faz `v.swap(i, store);` e `store += 1;`; no fim `v.swap(store, last);` e devolve `store`. Em `quicksort`, parte com `v.split_at_mut(p)` e recorre em `left` e em `&mut right[1..]`.',
      starter: `fn partition<T: Ord>(v: &mut [T]) -> usize {
    let last = v.len() - 1;
    v.swap(v.len() / 2, last);
    let mut store = 0;
    todo!()
}

pub fn quicksort<T: Ord>(v: &mut [T]) {
    if v.len() <= 1 {
        return;
    }
    todo!()
}`,
      checks: [
        { pattern: 'if\\s+v\\[\\s*i\\s*\\]\\s*<\\s*v\\[\\s*last\\s*\\]', hint: 'Compara com o pivô: `if v[i] < v[last]`.' },
        { pattern: 'v\\.swap\\(\\s*i\\s*,\\s*store\\s*\\)\\s*;\\s*store\\s*\\+=\\s*1', hint: 'Move o menor para a esquerda: `v.swap(i, store); store += 1;`.' },
        { pattern: 'v\\.swap\\(\\s*store\\s*,\\s*last\\s*\\)', hint: 'Põe o pivô no sítio final: `v.swap(store, last);`.' },
        { pattern: 'let\\s*\\(\\s*left\\s*,\\s*right\\s*\\)\\s*=\\s*v\\.split_at_mut\\(\\s*p\\s*\\)', hint: 'Divide com `let (left, right) = v.split_at_mut(p);`.' },
        { pattern: 'quicksort\\(\\s*&mut\\s+right\\[\\s*1\\s*\\.\\.\\s*\\]\\s*\\)', hint: 'Recorre em `&mut right[1..]`, excluindo o pivô.' },
      ],
      solution: `fn partition<T: Ord>(v: &mut [T]) -> usize {
    let last = v.len() - 1;
    v.swap(v.len() / 2, last);
    let mut store = 0;
    for i in 0..last {
        if v[i] < v[last] {
            v.swap(i, store);
            store += 1;
        }
    }
    v.swap(store, last);
    store
}

pub fn quicksort<T: Ord>(v: &mut [T]) {
    if v.len() <= 1 {
        return;
    }
    let p = partition(v);
    let (left, right) = v.split_at_mut(p);
    quicksort(left);
    quicksort(&mut right[1..]);
}`,
    },
    quiz: [
      {
        q: 'Quando é que um quicksort com pivô no primeiro elemento degrada para O(n²)?',
        options: ['Com dados aleatórios', 'Com dados já ordenados', 'Nunca', 'Só com n ímpar'],
        answer: 1,
        why: 'O pivô é sempre o mínimo, cada partição só retira um elemento e há n níveis.',
      },
      {
        q: 'Que memória extra usa o quicksort, além do slice?',
        options: ['O(n) para o buffer', 'Só a pilha de recursão: O(log n) com bons pivôs', 'O(n²)', 'Nenhuma, nem pilha'],
        answer: 1,
        why: 'A partição é in-place; o custo é a profundidade da recursão, que é O(log n) quando o pivô divide bem.',
      },
      {
        q: 'Quando deves preferir `sort` a `sort_unstable`?',
        options: [
          'Sempre, é mais rápido',
          'Quando precisas que elementos iguais mantenham a ordem original',
          'Quando o vector é pequeno',
          'Quando os elementos são inteiros',
        ],
        answer: 1,
        why: '`sort` é estável mas aloca O(n); `sort_unstable` é in-place e normalmente mais rápido.',
      },
    ],
  },
  {
    slug: 'dsa-tabela-dispersao',
    title: 'Tabelas de dispersão (hash maps)',
    summary: 'Hash map do zero com encadeamento, Hash + Eq, factor de carga, redimensionar; HashMap, SipHash e BTreeMap.',
    source: { label: 'std · HashMap', url: `${STD}/collections/struct.HashMap.html` },
    blocks: [
      {
        type: 'p',
        text: 'Uma tabela de dispersão dá inserção, procura e remoção em **O(1) médio**. A ideia: uma função de hash transforma a chave num número, e `hash % número_de_baldes` escolhe um balde num array. Duas chaves diferentes podem cair no mesmo balde (colisão); com **encadeamento**, cada balde é uma pequena lista de pares e procuramos linearmente dentro dele.',
      },
      {
        type: 'p',
        text: 'O custo depende do **factor de carga**: elementos a dividir por baldes. Se o mantivermos abaixo de uma constante (0,75 aqui), cada balde tem em média menos de um elemento e as operações são O(1). Quando passa o limite, **redimensionamos**: duplicamos os baldes e reinserimos tudo, O(n) de vez em quando, O(1) amortizado, como no `Vec`. O pior caso é O(n): todas as chaves no mesmo balde.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Estrutura e função de dispersão',
        code: `use std::collections::hash_map::DefaultHasher;
use std::hash::{Hash, Hasher};

pub struct MyHashMap<K, V> {
    buckets: Vec<Vec<(K, V)>>,
    len: usize,
}

impl<K: Hash + Eq, V> MyHashMap<K, V> {
    pub fn new() -> Self {
        Self { buckets: (0..8).map(|_| Vec::new()).collect(), len: 0 }
    }

    // Hash dá-nos o hash; Eq decide se duas chaves no mesmo balde são a mesma
    fn bucket(&self, key: &K) -> usize {
        let mut h = DefaultHasher::new();
        key.hash(&mut h);
        (h.finish() % self.buckets.len() as u64) as usize
    }

    pub fn get(&self, key: &K) -> Option<&V> {
        let i = self.bucket(key);
        self.buckets[i].iter().find(|(k, _)| k == key).map(|(_, v)| v)
    }
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'insert e resize',
        code: `impl<K: Hash + Eq, V> MyHashMap<K, V> {
    pub fn insert(&mut self, key: K, value: V) -> Option<V> {
        if (self.len + 1) * 4 > self.buckets.len() * 3 {
            self.resize();                       // factor de carga > 0,75
        }
        let i = self.bucket(&key);
        for (k, v) in self.buckets[i].iter_mut() {
            if *k == key {
                return Some(std::mem::replace(v, value));   // actualiza e devolve o antigo
            }
        }
        self.buckets[i].push((key, value));
        self.len += 1;
        None
    }

    fn resize(&mut self) {
        let new_cap = self.buckets.len() * 2;
        let old = std::mem::replace(&mut self.buckets, (0..new_cap).map(|_| Vec::new()).collect());
        for (k, v) in old.into_iter().flatten() {
            let i = self.bucket(&k);             // o índice muda com o número de baldes
            self.buckets[i].push((k, v));
        }
    }
}`,
      },
      {
        type: 'p',
        text: 'O `HashMap` da std não usa encadeamento: usa endereçamento aberto (SwissTable, via a crate hashbrown), que guarda tudo num array plano e compara 16 baldes de uma vez com SIMD. E usa **SipHash 1-3** com uma semente aleatória por processo. É mais lento que hashes simples, mas resiste a ataques de **hash flooding**: sem a semente, um atacante podia enviar milhares de chaves que colidem e transformar cada pedido HTTP num O(n²). Para chaves internas e confiáveis, há hashers mais rápidos em crates (`ahash`, `rustc-hash`).',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'HashMap, entry e BTreeMap',
        code: `use std::collections::{BTreeMap, HashMap};

let mut counts: HashMap<&str, u32> = HashMap::new();
for word in "a b a c a b".split_whitespace() {
    *counts.entry(word).or_insert(0) += 1;     // uma só procura
}

// BTreeMap: árvore B ordenada. O(log n), mas iteração por ordem e intervalos.
let mut by_date: BTreeMap<u32, &str> = BTreeMap::new();
by_date.insert(20260115, "deploy");
by_date.insert(20260102, "kickoff");
for (date, event) in by_date.range(20260101..20260110) {
    println!("{date}: {event}");
}
let first = by_date.first_key_value();         // o menor, O(log n)`,
      },
      {
        type: 'note',
        text: 'Armadilhas: implementar `Hash` e `PartialEq` de forma inconsistente (se `a == b` então `hash(a) == hash(b)`, senão a chave "desaparece"); mudar uma chave depois de inserida (com `RefCell` ou `Cell`), que fica no balde errado; e assumir ordem na iteração de um `HashMap`, que muda de execução para execução por causa da semente aleatória. Se precisas de ordem, usa `BTreeMap`.',
      },
    ],
    exercise: {
      prompt: 'Implementa `bucket` e `insert`. Em `bucket`, cria `let mut h = DefaultHasher::new();`, faz `key.hash(&mut h);` e devolve `(h.finish() % self.buckets.len() as u64) as usize`. Em `insert`, depois do `resize` já fornecido, calcula `i`, procura no balde com `iter_mut()` e, se `*k == key`, devolve `Some(std::mem::replace(v, value))`; senão faz `self.buckets[i].push((key, value));`, `self.len += 1;` e devolve `None`.',
      starter: `use std::collections::hash_map::DefaultHasher;
use std::hash::{Hash, Hasher};

pub struct MyHashMap<K, V> {
    buckets: Vec<Vec<(K, V)>>,
    len: usize,
}

impl<K: Hash + Eq, V> MyHashMap<K, V> {
    pub fn new() -> Self {
        Self { buckets: (0..8).map(|_| Vec::new()).collect(), len: 0 }
    }

    fn bucket(&self, key: &K) -> usize {
        todo!()
    }

    pub fn insert(&mut self, key: K, value: V) -> Option<V> {
        if (self.len + 1) * 4 > self.buckets.len() * 3 {
            self.resize();
        }
        todo!()
    }

    pub fn get(&self, key: &K) -> Option<&V> {
        let i = self.bucket(key);
        self.buckets[i].iter().find(|(k, _)| k == key).map(|(_, v)| v)
    }

    fn resize(&mut self) {
        let new_cap = self.buckets.len() * 2;
        let old = std::mem::replace(&mut self.buckets, (0..new_cap).map(|_| Vec::new()).collect());
        for (k, v) in old.into_iter().flatten() {
            let i = self.bucket(&k);
            self.buckets[i].push((k, v));
        }
    }
}`,
      checks: [
        { pattern: 'key\\.hash\\(\\s*&mut\\s+h\\s*\\)', hint: 'Alimenta o hasher com `key.hash(&mut h);`.' },
        { pattern: 'h\\.finish\\(\\s*\\)\\s*%\\s*self\\.buckets\\.len\\(\\s*\\)\\s*as\\s+u64', hint: 'Escolhe o balde com `h.finish() % self.buckets.len() as u64`.' },
        { pattern: 'if\\s+\\*k\\s*==\\s*key', hint: 'Dentro do balde compara com `if *k == key` (é aqui que Eq entra).' },
        { pattern: 'Some\\(\\s*std::mem::replace\\(\\s*v\\s*,\\s*value\\s*\\)\\s*\\)', hint: 'Se a chave existe, devolve `Some(std::mem::replace(v, value))`.' },
        { pattern: 'self\\.buckets\\[\\s*i\\s*\\]\\.push\\(\\s*\\(\\s*key\\s*,\\s*value\\s*\\)\\s*\\)\\s*;\\s*self\\.len\\s*\\+=\\s*1', hint: 'Senão, `self.buckets[i].push((key, value));` e `self.len += 1;`.' },
      ],
      solution: `use std::collections::hash_map::DefaultHasher;
use std::hash::{Hash, Hasher};

pub struct MyHashMap<K, V> {
    buckets: Vec<Vec<(K, V)>>,
    len: usize,
}

impl<K: Hash + Eq, V> MyHashMap<K, V> {
    pub fn new() -> Self {
        Self { buckets: (0..8).map(|_| Vec::new()).collect(), len: 0 }
    }

    fn bucket(&self, key: &K) -> usize {
        let mut h = DefaultHasher::new();
        key.hash(&mut h);
        (h.finish() % self.buckets.len() as u64) as usize
    }

    pub fn insert(&mut self, key: K, value: V) -> Option<V> {
        if (self.len + 1) * 4 > self.buckets.len() * 3 {
            self.resize();
        }
        let i = self.bucket(&key);
        for (k, v) in self.buckets[i].iter_mut() {
            if *k == key {
                return Some(std::mem::replace(v, value));
            }
        }
        self.buckets[i].push((key, value));
        self.len += 1;
        None
    }

    pub fn get(&self, key: &K) -> Option<&V> {
        let i = self.bucket(key);
        self.buckets[i].iter().find(|(k, _)| k == key).map(|(_, v)| v)
    }

    fn resize(&mut self) {
        let new_cap = self.buckets.len() * 2;
        let old = std::mem::replace(&mut self.buckets, (0..new_cap).map(|_| Vec::new()).collect());
        for (k, v) in old.into_iter().flatten() {
            let i = self.bucket(&k);
            self.buckets[i].push((k, v));
        }
    }
}`,
    },
    quiz: [
      {
        q: 'Porque é que o HashMap da std usa SipHash com semente aleatória?',
        options: [
          'Porque é o hash mais rápido',
          'Para resistir a hash flooding: um atacante não consegue prever chaves que colidem',
          'Para a iteração ser ordenada',
          'Porque é obrigatório pelo trait Hash',
        ],
        answer: 1,
        why: 'Sem semente secreta, chaves maliciosas podiam cair todas no mesmo balde e tornar cada operação O(n).',
      },
      {
        q: 'O que acontece ao factor de carga quando duplicas o número de baldes?',
        options: ['Duplica', 'Fica igual', 'Cai para metade', 'Passa a 1'],
        answer: 2,
        why: 'Os mesmos n elementos ficam espalhados pelo dobro dos baldes; por isso todos têm de ser reinseridos.',
      },
      {
        q: 'Quando preferes `BTreeMap` a `HashMap`?',
        options: [
          'Quando precisas de O(1)',
          'Quando precisas de iterar por ordem de chave ou fazer consultas por intervalo',
          'Quando as chaves não implementam Ord',
          'Nunca',
        ],
        answer: 1,
        why: '`BTreeMap` mantém as chaves ordenadas (O(log n) por operação) e oferece `range`, `first_key_value`, etc.',
      },
    ],
  },
  {
    slug: 'dsa-arvores-bst',
    title: 'Árvores binárias de pesquisa',
    summary: 'BST com Option<Box<Node<T>>>: inserir, procurar, percurso in-order, desequilíbrio e BTreeMap.',
    source: { label: 'Wikipedia · Binary search tree', url: `${WIKI}/Binary_search_tree` },
    blocks: [
      {
        type: 'p',
        text: 'Uma árvore binária de pesquisa (BST) guarda valores em nós com até dois filhos, respeitando uma regra: tudo na subárvore esquerda é menor que o nó, tudo na direita é maior. Procurar é como a pesquisa binária, mas sobre ponteiros: compara com a raiz e desce para um dos lados. O custo de cada operação é a **altura** da árvore.',
      },
      {
        type: 'p',
        text: 'Em Rust, uma BST encaixa no mesmo molde da lista simplesmente ligada: cada nó é dono dos seus dois filhos, e não há ponteiros para o pai. O tipo de uma ligação é `Option<Box<Node<T>>>`. Sem ponteiro para o pai algumas operações (sucessor, remoção) ficam mais trabalhosas, mas o ownership mantém-se simples e tudo fica em Rust seguro.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Estrutura e inserção recursiva',
        code: `use std::cmp::Ordering;

type Link<T> = Option<Box<Node<T>>>;

struct Node<T> {
    value: T,
    left: Link<T>,
    right: Link<T>,
}

pub struct Bst<T: Ord> {
    root: Link<T>,
}

impl<T: Ord> Bst<T> {
    pub fn new() -> Self { Self { root: None } }

    // devolve false se o valor já existia
    pub fn insert(&mut self, value: T) -> bool {
        insert_node(&mut self.root, value)
    }
}

fn insert_node<T: Ord>(link: &mut Link<T>, value: T) -> bool {
    match link {
        None => {
            *link = Some(Box::new(Node { value, left: None, right: None }));
            true
        }
        Some(node) => match value.cmp(&node.value) {
            Ordering::Less => insert_node(&mut node.left, value),
            Ordering::Greater => insert_node(&mut node.right, value),
            Ordering::Equal => false,
        },
    }
}`,
      },
      {
        type: 'p',
        text: 'O truque é a função receber `&mut Link<T>`, uma referência para o próprio sítio onde o filho vive. Quando chegamos a um `None`, escrevemos lá o novo nó com `*link = Some(...)`. Não é preciso devolver a árvore modificada nem ter ponteiros para o pai: o empréstimo mutável aponta directamente para o buraco certo.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Procurar (iterativo) e percurso in-order',
        code: `impl<T: Ord> Bst<T> {
    pub fn contains(&self, value: &T) -> bool {
        let mut cur = &self.root;
        while let Some(node) = cur {
            cur = match value.cmp(&node.value) {
                Ordering::Less => &node.left,
                Ordering::Greater => &node.right,
                Ordering::Equal => return true,
            };
        }
        false
    }

    // in-order: esquerda, nó, direita -> valores por ordem crescente
    pub fn in_order(&self) -> Vec<&T> {
        fn walk<'a, T>(link: &'a Link<T>, out: &mut Vec<&'a T>) {
            if let Some(node) = link {
                walk(&node.left, out);
                out.push(&node.value);
                walk(&node.right, out);
            }
        }
        let mut out = Vec::new();
        walk(&self.root, &mut out);
        out
    }
}`,
      },
      {
        type: 'p',
        text: 'Com inserções em ordem aleatória a altura é O(log n) e tudo é rápido. Mas se inserires 1, 2, 3, ..., n, cada nó só tem filho direito: a árvore degenera numa lista, a altura é n e cada operação passa a O(n). As árvores **auto-equilibradas** (AVL, rubro-negras) fazem rotações para garantir altura O(log n). A std escolheu outra via: o `BTreeMap` é uma **árvore B**, com muitas chaves por nó (até 11), o que reduz a altura e aproveita a cache do CPU.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'BTreeMap e BTreeSet',
        code: `use std::collections::BTreeSet;

let mut set: BTreeSet<u32> = [50, 30, 70, 20, 40].into_iter().collect();
set.insert(60);
assert!(set.contains(&40));                         // O(log n) garantido
let sorted: Vec<_> = set.iter().collect();          // in-order, de graça
let between: Vec<_> = set.range(30..=60).collect(); // [30, 40, 50, 60]
let next_after_45 = set.range(46..).next();          // sucessor: Some(50)`,
      },
      {
        type: 'note',
        text: 'Armadilhas: recursão profunda numa árvore degenerada (inserir dados ordenados numa BST simples dá altura n, e um `walk` recursivo ou o `Drop` automático rebentam a pilha); e tentar adicionar um ponteiro para o pai com `Box`, que não compila porque daria dois donos. Se precisas de pai ou de vizinhos, guarda os nós num `Vec` e usa índices (arena).',
      },
    ],
    exercise: {
      prompt: 'Implementa `insert_node(link: &mut Link<T>, value: T) -> bool`. Faz `match link`: em `None`, escreve `*link = Some(Box::new(Node { value, left: None, right: None }));` e devolve `true`; em `Some(node)`, faz `match value.cmp(&node.value)` com `Ordering::Less => insert_node(&mut node.left, value)`, `Ordering::Greater => insert_node(&mut node.right, value)` e `Ordering::Equal => false`.',
      starter: `use std::cmp::Ordering;

type Link<T> = Option<Box<Node<T>>>;

struct Node<T> {
    value: T,
    left: Link<T>,
    right: Link<T>,
}

fn insert_node<T: Ord>(link: &mut Link<T>, value: T) -> bool {
    todo!()
}`,
      checks: [
        { pattern: 'match\\s+link\\s*\\{', hint: 'Começa com `match link {`.' },
        { pattern: '\\*link\\s*=\\s*Some\\(\\s*Box::new\\(\\s*Node\\s*\\{', hint: 'Em `None`, escreve no buraco: `*link = Some(Box::new(Node { ... }))`.' },
        { pattern: 'Ordering::Less\\s*=>\\s*insert_node\\(\\s*&mut\\s+node\\.left\\s*,\\s*value\\s*\\)', hint: 'Menor desce à esquerda: `Ordering::Less => insert_node(&mut node.left, value)`.' },
        { pattern: 'Ordering::Greater\\s*=>\\s*insert_node\\(\\s*&mut\\s+node\\.right\\s*,\\s*value\\s*\\)', hint: 'Maior desce à direita: `Ordering::Greater => insert_node(&mut node.right, value)`.' },
        { pattern: 'Ordering::Equal\\s*=>\\s*false', hint: 'Valor repetido: `Ordering::Equal => false`.' },
      ],
      solution: `use std::cmp::Ordering;

type Link<T> = Option<Box<Node<T>>>;

struct Node<T> {
    value: T,
    left: Link<T>,
    right: Link<T>,
}

fn insert_node<T: Ord>(link: &mut Link<T>, value: T) -> bool {
    match link {
        None => {
            *link = Some(Box::new(Node { value, left: None, right: None }));
            true
        }
        Some(node) => match value.cmp(&node.value) {
            Ordering::Less => insert_node(&mut node.left, value),
            Ordering::Greater => insert_node(&mut node.right, value),
            Ordering::Equal => false,
        },
    }
}`,
    },
    quiz: [
      {
        q: 'Que altura tem uma BST simples depois de inserir 1, 2, 3, ..., n por esta ordem?',
        options: ['log n', 'n', '1', 'n / 2'],
        answer: 1,
        why: 'Cada valor é maior que todos os anteriores e vai sempre para a direita: a árvore degenera numa lista.',
      },
      {
        q: 'Que percurso devolve os valores de uma BST por ordem crescente?',
        options: ['Pre-order', 'In-order', 'Post-order', 'Por níveis (BFS)'],
        answer: 1,
        why: 'In-order visita esquerda, nó, direita; pela regra da BST isso é exactamente a ordem crescente.',
      },
    ],
  },
  {
    slug: 'dsa-heaps',
    title: 'Heaps e filas de prioridade',
    summary: 'Heap binária num Vec, sift up/down, heapify O(n), heapsort, BinaryHeap e Reverse para min-heap.',
    source: { label: 'std · BinaryHeap', url: `${STD}/collections/struct.BinaryHeap.html` },
    blocks: [
      {
        type: 'p',
        text: 'Uma fila de prioridade dá sempre o elemento mais pequeno (ou maior) primeiro: tarefas urgentes, eventos por tempo, o próximo nó no Dijkstra. Um `Vec` ordenado tem inserção O(n); uma BST equilibrada dá O(log n) mas é pesada. A **heap binária** é a escolha clássica: push e pop em **O(log n)**, ver o mínimo em **O(1)**, e cabe num `Vec` sem ponteiros.',
      },
      {
        type: 'p',
        text: 'Uma min-heap é uma árvore binária completa onde cada pai é menor ou igual aos filhos. "Completa" significa preenchida nível a nível, da esquerda para a direita, por isso pode guardar-se num array: o nó `i` tem filhos em `2i + 1` e `2i + 2`, e pai em `(i - 1) / 2`. Nada de `Box`, nada de borrow checker a lutar: só índices.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'MinHeap<T> sobre Vec<T>',
        code: `pub struct MinHeap<T: Ord> {
    data: Vec<T>,
}

impl<T: Ord> MinHeap<T> {
    pub fn new() -> Self { Self { data: Vec::new() } }
    pub fn peek(&self) -> Option<&T> { self.data.first() }

    // põe no fim e sobe enquanto for menor que o pai: O(log n)
    pub fn push(&mut self, x: T) {
        self.data.push(x);
        let last = self.data.len() - 1;
        self.sift_up(last);
    }

    // troca a raiz com o último, remove-o e desce a nova raiz: O(log n)
    pub fn pop(&mut self) -> Option<T> {
        if self.data.is_empty() {
            return None;
        }
        let last = self.data.len() - 1;
        self.data.swap(0, last);
        let top = self.data.pop();
        if !self.data.is_empty() {
            self.sift_down(0);
        }
        top
    }

    fn sift_up(&mut self, mut i: usize) {
        while i > 0 {
            let parent = (i - 1) / 2;
            if self.data[i] >= self.data[parent] {
                break;
            }
            self.data.swap(i, parent);
            i = parent;
        }
    }

    fn sift_down(&mut self, mut i: usize) {
        let n = self.data.len();
        loop {
            let left = 2 * i + 1;
            let right = left + 1;
            let mut smallest = i;
            if left < n && self.data[left] < self.data[smallest] { smallest = left; }
            if right < n && self.data[right] < self.data[smallest] { smallest = right; }
            if smallest == i { break; }
            self.data.swap(i, smallest);
            i = smallest;
        }
    }
}`,
      },
      {
        type: 'p',
        text: 'Construir uma heap a partir de n elementos com n pushes custa O(n log n). Mas **heapify** faz melhor: aplica `sift_down` a todos os nós internos, do último para a raiz. Metade dos nós são folhas (custo 0), um quarto desce no máximo 1 nível, um oitavo 2 níveis... a soma converge para **O(n)**. É o que `BinaryHeap::from(vec)` faz.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Heapify e heapsort (in-place, O(n log n), não estável)',
        code: `// max-heap sobre os primeiros n elementos de v
fn sift_down_max<T: Ord>(v: &mut [T], mut i: usize, n: usize) {
    loop {
        let (l, r) = (2 * i + 1, 2 * i + 2);
        let mut largest = i;
        if l < n && v[l] > v[largest] { largest = l; }
        if r < n && v[r] > v[largest] { largest = r; }
        if largest == i { return; }
        v.swap(i, largest);
        i = largest;
    }
}

pub fn heapsort<T: Ord>(v: &mut [T]) {
    let n = v.len();
    for i in (0..n / 2).rev() {        // heapify: O(n)
        sift_down_max(v, i, n);
    }
    for end in (1..n).rev() {          // tira o máximo para o fim, n vezes
        v.swap(0, end);
        sift_down_max(v, 0, end);
    }
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'BinaryHeap e Reverse',
        code: `use std::cmp::Reverse;
use std::collections::BinaryHeap;

// BinaryHeap é uma MAX-heap
let mut heap = BinaryHeap::from(vec![3, 1, 4, 1, 5]);   // heapify O(n)
assert_eq!(heap.pop(), Some(5));

// min-heap: embrulha em Reverse, que inverte a ordem
let mut tasks = BinaryHeap::new();
tasks.push(Reverse((2, "deploy")));       // (prioridade, nome): tuplos comparam por ordem
tasks.push(Reverse((1, "hotfix")));
tasks.push(Reverse((3, "docs")));
if let Some(Reverse((prio, name))) = tasks.pop() {
    println!("{prio} {name}");            // 1 hotfix
}

// top-k: manter uma min-heap de tamanho k com os k maiores, O(n log k)
let mut top = BinaryHeap::new();
for x in [9, 2, 7, 4, 8, 1] {
    top.push(Reverse(x));
    if top.len() > 3 { top.pop(); }
}`,
      },
      {
        type: 'note',
        text: 'Armadilhas: esquecer que `BinaryHeap` é max-heap (o pop devolve o maior); usar `(i - 1) / 2` com `i == 0` (underflow de `usize`: o ciclo tem de parar em `i > 0`); e esperar que `heap.iter()` venha ordenado. Só `pop` repetido, ou `into_sorted_vec()`, dá ordem. A heap também não procura nem actualiza prioridades de um elemento arbitrário: isso é O(n).',
      },
    ],
    exercise: {
      prompt: 'Implementa `sift_up` e `sift_down` da `MinHeap<T>`. Em `sift_up`, enquanto `i > 0`, calcula `let parent = (i - 1) / 2;`, pára se `self.data[i] >= self.data[parent]`, senão `self.data.swap(i, parent);` e `i = parent;`. Em `sift_down`, calcula `let left = 2 * i + 1;`, escolhe o menor entre `i`, `left` e `right` em `smallest`, pára `if smallest == i { break; }`, senão `self.data.swap(i, smallest);` e `i = smallest;`.',
      starter: `pub struct MinHeap<T: Ord> {
    data: Vec<T>,
}

impl<T: Ord> MinHeap<T> {
    pub fn push(&mut self, x: T) {
        self.data.push(x);
        let last = self.data.len() - 1;
        self.sift_up(last);
    }

    pub fn pop(&mut self) -> Option<T> {
        if self.data.is_empty() {
            return None;
        }
        let last = self.data.len() - 1;
        self.data.swap(0, last);
        let top = self.data.pop();
        if !self.data.is_empty() {
            self.sift_down(0);
        }
        top
    }

    fn sift_up(&mut self, mut i: usize) {
        todo!()
    }

    fn sift_down(&mut self, mut i: usize) {
        todo!()
    }
}`,
      checks: [
        { pattern: 'let\\s+parent\\s*=\\s*\\(\\s*i\\s*-\\s*1\\s*\\)\\s*/\\s*2', hint: 'O pai é `let parent = (i - 1) / 2;` (dentro de `while i > 0`).' },
        { pattern: 'self\\.data\\.swap\\(\\s*i\\s*,\\s*parent\\s*\\)\\s*;\\s*i\\s*=\\s*parent', hint: 'Sobe com `self.data.swap(i, parent); i = parent;`.' },
        { pattern: 'let\\s+left\\s*=\\s*2\\s*\\*\\s*i\\s*\\+\\s*1', hint: 'O filho esquerdo é `let left = 2 * i + 1;`.' },
        { pattern: 'if\\s+smallest\\s*==\\s*i\\s*\\{\\s*break', hint: 'Pára quando o nó já é o menor: `if smallest == i { break; }`.' },
        { pattern: 'self\\.data\\.swap\\(\\s*i\\s*,\\s*smallest\\s*\\)\\s*;\\s*i\\s*=\\s*smallest', hint: 'Desce com `self.data.swap(i, smallest); i = smallest;`.' },
      ],
      solution: `pub struct MinHeap<T: Ord> {
    data: Vec<T>,
}

impl<T: Ord> MinHeap<T> {
    pub fn push(&mut self, x: T) {
        self.data.push(x);
        let last = self.data.len() - 1;
        self.sift_up(last);
    }

    pub fn pop(&mut self) -> Option<T> {
        if self.data.is_empty() {
            return None;
        }
        let last = self.data.len() - 1;
        self.data.swap(0, last);
        let top = self.data.pop();
        if !self.data.is_empty() {
            self.sift_down(0);
        }
        top
    }

    fn sift_up(&mut self, mut i: usize) {
        while i > 0 {
            let parent = (i - 1) / 2;
            if self.data[i] >= self.data[parent] {
                break;
            }
            self.data.swap(i, parent);
            i = parent;
        }
    }

    fn sift_down(&mut self, mut i: usize) {
        let n = self.data.len();
        loop {
            let left = 2 * i + 1;
            let right = left + 1;
            let mut smallest = i;
            if left < n && self.data[left] < self.data[smallest] {
                smallest = left;
            }
            if right < n && self.data[right] < self.data[smallest] {
                smallest = right;
            }
            if smallest == i {
                break;
            }
            self.data.swap(i, smallest);
            i = smallest;
        }
    }
}`,
    },
    quiz: [
      {
        q: 'Num array que representa uma heap, onde estão os filhos do índice 3?',
        options: ['4 e 5', '6 e 7', '7 e 8', '1 e 2'],
        answer: 2,
        why: 'Filhos de i estão em 2i + 1 e 2i + 2: 7 e 8.',
      },
      {
        q: 'Qual é o custo de `BinaryHeap::from(vec)` com n elementos?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 2,
        why: 'Heapify faz sift down de baixo para cima; a maioria dos nós está perto das folhas e desce pouco, a soma dá O(n).',
      },
      {
        q: 'Como obténs uma min-heap com `BinaryHeap`?',
        options: ['BinaryHeap::min()', 'Embrulhando os valores em std::cmp::Reverse', 'Chamando sort antes', 'Não é possível'],
        answer: 1,
        why: '`Reverse<T>` inverte a implementação de `Ord`, por isso o "maior" passa a ser o menor valor original.',
      },
    ],
  },
  {
    slug: 'dsa-grafos-bfs-dfs',
    title: 'Grafos: BFS e DFS',
    summary: 'Lista de adjacência Vec<Vec<usize>>, BFS com VecDeque e distâncias, DFS recursivo e iterativo, componentes ligados.',
    source: { label: 'Wikipedia · Breadth-first search', url: `${WIKI}/Breadth-first_search` },
    blocks: [
      {
        type: 'p',
        text: 'Um grafo é um conjunto de vértices ligados por arestas: cidades e estradas, utilizadores e amizades, tarefas e dependências. Em Rust, a representação mais prática é numerar os vértices de 0 a n-1 e usar uma **lista de adjacência** `Vec<Vec<usize>>`: `adj[u]` são os vizinhos de `u`. Ocupa O(V + E) memória e percorrer os vizinhos de um vértice é O(grau).',
      },
      {
        type: 'p',
        text: 'Porque índices e não nós com ponteiros? Um grafo tem ciclos e vários caminhos para o mesmo vértice: com `Rc<RefCell<Node>>` terias contadores de referência, borrows verificados em runtime, e ciclos de `Rc` que nunca são libertados (fugas de memória). Com índices, o `Vec` é o único dono de tudo e uma "referência" é só um `usize` que se copia. Se os vértices tiverem nomes, mantém um `HashMap<String, usize>` à parte.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Construir o grafo',
        code: `fn build_graph(n: usize, edges: &[(usize, usize)]) -> Vec<Vec<usize>> {
    let mut adj = vec![Vec::new(); n];
    for &(u, v) in edges {
        adj[u].push(v);
        adj[v].push(u);       // não dirigido: a aresta vale nos dois sentidos
    }
    adj
}

// matriz de adjacência: O(V²) memória, aresta (u, v) em O(1).
// Só compensa em grafos pequenos e densos.
let matrix = vec![vec![false; 4]; 4];`,
      },
      {
        type: 'p',
        text: '**BFS** (pesquisa em largura) visita os vértices por camadas: primeiro os vizinhos da origem, depois os vizinhos desses, e assim por diante. Usa uma **fila**, e por isso encontra o **caminho mais curto em número de arestas** num grafo sem pesos. Cada vértice entra na fila uma vez e cada aresta é vista uma ou duas vezes: **O(V + E)** tempo e O(V) espaço.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'BFS com distâncias',
        code: `use std::collections::VecDeque;

pub fn bfs(adj: &[Vec<usize>], start: usize) -> Vec<Option<usize>> {
    let mut dist = vec![None; adj.len()];     // None = ainda não visto
    let mut queue = VecDeque::new();
    dist[start] = Some(0);
    queue.push_back(start);
    while let Some(u) = queue.pop_front() {
        let d = dist[u].unwrap();
        for &v in &adj[u] {
            if dist[v].is_none() {              // marcar ao ENFILEIRAR, não ao tirar
                dist[v] = Some(d + 1);
                queue.push_back(v);
            }
        }
    }
    dist
}`,
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'DFS recursivo, iterativo e componentes ligados',
        code: `// recursivo: elegante, mas profundidade até V (risco de stack overflow)
fn dfs_rec(adj: &[Vec<usize>], u: usize, seen: &mut [bool], order: &mut Vec<usize>) {
    seen[u] = true;
    order.push(u);
    for &v in &adj[u] {
        if !seen[v] {
            dfs_rec(adj, v, seen, order);
        }
    }
}

// iterativo: a pilha de chamadas passa a ser um Vec no heap
fn dfs_iter(adj: &[Vec<usize>], start: usize, seen: &mut [bool]) -> Vec<usize> {
    let mut order = Vec::new();
    let mut stack = vec![start];
    while let Some(u) = stack.pop() {
        if seen[u] {
            continue;
        }
        seen[u] = true;
        order.push(u);
        for &v in adj[u].iter().rev() {   // rev: visita os vizinhos pela mesma ordem do recursivo
            if !seen[v] {
                stack.push(v);
            }
        }
    }
    order
}

// componentes ligados: um DFS a partir de cada vértice ainda não visto
pub fn components(adj: &[Vec<usize>]) -> usize {
    let mut seen = vec![false; adj.len()];
    let mut count = 0;
    for u in 0..adj.len() {
        if !seen[u] {
            dfs_iter(adj, u, &mut seen);
            count += 1;
        }
    }
    count
}`,
      },
      {
        type: 'note',
        text: 'Armadilhas: marcar como visitado só quando tiras da fila (o mesmo vértice entra várias vezes e o BFS degrada); esquecer o conjunto de visitados num grafo com ciclos (ciclo infinito); e DFS recursivo em grafos grandes, como um caminho de 100 000 vértices, que rebenta a pilha. Em código de produção, prefere a versão iterativa.',
      },
    ],
    exercise: {
      prompt: 'Implementa `bfs(adj: &[Vec<usize>], start: usize) -> Vec<Option<usize>>` com as distâncias em arestas. Cria `let mut queue = VecDeque::new();`, marca `dist[start] = Some(0)` e enfileira `start`. Em `while let Some(u) = queue.pop_front()`, para cada `&v in &adj[u]`, `if dist[v].is_none()`, faz `dist[v] = Some(d + 1);` e `queue.push_back(v);`.',
      starter: `use std::collections::VecDeque;

pub fn bfs(adj: &[Vec<usize>], start: usize) -> Vec<Option<usize>> {
    let mut dist = vec![None; adj.len()];
    todo!()
}`,
      checks: [
        { pattern: 'let\\s+mut\\s+queue\\s*=\\s*VecDeque::new\\(\\s*\\)', hint: 'Cria a fila: `let mut queue = VecDeque::new();`.' },
        { pattern: 'dist\\[\\s*start\\s*\\]\\s*=\\s*Some\\(\\s*0\\s*\\)', hint: 'A origem está à distância 0: `dist[start] = Some(0);`.' },
        { pattern: 'while\\s+let\\s+Some\\(\\s*u\\s*\\)\\s*=\\s*queue\\.pop_front\\(\\s*\\)', hint: 'Processa por ordem de chegada: `while let Some(u) = queue.pop_front()`.' },
        { pattern: 'if\\s+dist\\[\\s*v\\s*\\]\\.is_none\\(\\s*\\)', hint: 'Só visita vértices novos: `if dist[v].is_none()`.' },
        { pattern: 'dist\\[\\s*v\\s*\\]\\s*=\\s*Some\\(\\s*d\\s*\\+\\s*1\\s*\\)\\s*;\\s*queue\\.push_back\\(\\s*v\\s*\\)', hint: 'Marca e enfileira: `dist[v] = Some(d + 1); queue.push_back(v);`.' },
      ],
      solution: `use std::collections::VecDeque;

pub fn bfs(adj: &[Vec<usize>], start: usize) -> Vec<Option<usize>> {
    let mut dist = vec![None; adj.len()];
    let mut queue = VecDeque::new();
    dist[start] = Some(0);
    queue.push_back(start);
    while let Some(u) = queue.pop_front() {
        let d = dist[u].unwrap();
        for &v in &adj[u] {
            if dist[v].is_none() {
                dist[v] = Some(d + 1);
                queue.push_back(v);
            }
        }
    }
    dist
}`,
    },
    quiz: [
      {
        q: 'Porque é que o BFS encontra o caminho mais curto num grafo sem pesos?',
        options: [
          'Porque usa recursão',
          'Porque visita por camadas: todos os vértices à distância d antes de qualquer um à distância d + 1',
          'Porque ordena as arestas',
          'Não encontra',
        ],
        answer: 1,
        why: 'A fila FIFO garante a ordem por camadas, por isso a primeira vez que um vértice é alcançado é pelo caminho mais curto.',
      },
      {
        q: 'Qual é a complexidade do BFS com lista de adjacência?',
        options: ['O(V)', 'O(E)', 'O(V + E)', 'O(V²)'],
        answer: 2,
        why: 'Cada vértice é enfileirado uma vez e cada lista de adjacência é percorrida uma vez.',
      },
      {
        q: 'Porque se representam grafos com índices (Vec<Vec<usize>>) em vez de Rc<RefCell<Node>>?',
        options: [
          'Porque Rc não é genérico',
          'Porque índices evitam contadores, borrows em runtime e fugas por ciclos de Rc; o Vec é o único dono',
          'Porque RefCell é unsafe',
          'Porque é obrigatório na std',
        ],
        answer: 1,
        why: 'Ciclos de `Rc` nunca chegam a zero e não são libertados; índices tornam o ownership trivial.',
      },
    ],
  },
]

/** Parte 'Estruturas e algoritmos · Avançado'. */
const avancado: Omit<Lesson, 'part'>[] = [
  {
    slug: 'dsa-two-pointers-sliding-window',
    title: 'Two pointers e janela deslizante',
    summary: 'Dois índices em slices ordenados e janela deslizante: de O(n²) para O(n), maior substring sem repetidos.',
    source: { label: 'std · slice::windows', url: `${STD}/primitive.slice.html#method.windows` },
    blocks: [
      {
        type: 'p',
        text: 'Muitos problemas sobre sequências têm uma solução óbvia O(n²): testar todos os pares, ou todos os intervalos. As técnicas de **two pointers** e **janela deslizante** reduzem isso a O(n) com uma observação: se os dados (ou o problema) têm alguma monotonia, cada índice só precisa de andar num sentido. Dois índices que só avançam fazem no máximo 2n passos no total.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Two pointers num slice ordenado',
        code: `// Existe um par com soma target? Força bruta: O(n²). Com dois índices: O(n).
pub fn pair_with_sum(v: &[i32], target: i32) -> Option<(usize, usize)> {
    if v.is_empty() {
        return None;
    }
    let (mut lo, mut hi) = (0, v.len() - 1);
    while lo < hi {
        let sum = v[lo] + v[hi];
        if sum == target {
            return Some((lo, hi));
        } else if sum < target {
            lo += 1;        // precisa de mais: o menor não serve com nenhum outro
        } else {
            hi -= 1;        // precisa de menos: o maior não serve com nenhum outro
        }
    }
    None
}`,
      },
      {
        type: 'p',
        text: 'Porque funciona? Se `v[lo] + v[hi] < target`, então `v[lo]` somado com qualquer elemento à esquerda de `hi` também é menor (o slice está ordenado), por isso `lo` pode ser descartado para sempre. Cada passo elimina um candidato: n passos no máximo, O(1) espaço. A mesma ideia serve para remover duplicados in-place, fundir dois slices ordenados ou inverter um slice.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Two pointers in-place: remover duplicados de um Vec ordenado',
        code: `pub fn dedup_sorted(v: &mut Vec<i32>) {
    if v.is_empty() {
        return;
    }
    let mut write = 1;                    // v[..write] não tem repetidos
    for read in 1..v.len() {
        if v[read] != v[write - 1] {
            v[write] = v[read];
            write += 1;
        }
    }
    v.truncate(write);
}
// na std: v.dedup() faz exactamente isto`,
      },
      {
        type: 'p',
        text: 'A **janela deslizante** é um intervalo `[start, end]` que avança sobre a sequência: `end` cresce a cada passo e `start` só avança quando a janela deixa de ser válida. Exemplo clássico: a maior substring sem caracteres repetidos. Guardamos num `HashMap` a última posição de cada carácter; quando o carácter actual já apareceu dentro da janela, `start` salta para logo depois dessa ocorrência.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Janelas de tamanho fixo na std',
        code: `let temps = [18, 21, 25, 19, 30, 27];

// windows(k): todas as janelas de k elementos consecutivos (sobrepostas)
let max_avg3 = temps
    .windows(3)
    .map(|w| w.iter().sum::<i32>())
    .max();

// versão O(n) sem re-somar: entra um, sai outro
let k = 3;
let mut sum: i32 = temps[..k].iter().sum();
let mut best = sum;
for i in k..temps.len() {
    sum += temps[i] - temps[i - k];
    best = best.max(sum);
}

// chunks(k): blocos não sobrepostos
for chunk in temps.chunks(2) { println!("{chunk:?}"); }`,
      },
      {
        type: 'note',
        text: 'Armadilhas: `v.len() - 1` num slice vazio é underflow de `usize` (daí o teste `is_empty` antes); com `hi -= 1` e `hi == 0` acontece o mesmo, e é por isso que o ciclo é `while lo < hi`. Em strings, lembra que `s.len()` conta bytes e não caracteres: indexar `&s[i..j]` com índices de `chars().enumerate()` faz panic com acentos. Trabalha com `char_indices()` ou com contagens de caracteres, como no exercício.',
      },
    ],
    exercise: {
      prompt: 'Implementa `longest_unique(s: &str) -> usize`, o comprimento (em caracteres) da maior substring sem repetidos. Usa `let mut last: HashMap<char, usize> = HashMap::new();`, `start` e `best` a 0. Em `for (i, c) in s.chars().enumerate()`, se `last.get(&c)` devolve `Some(&j)` com `j >= start`, faz `start = j + 1;`. Depois `last.insert(c, i);` e `best = best.max(i + 1 - start);`.',
      starter: `use std::collections::HashMap;

pub fn longest_unique(s: &str) -> usize {
    todo!()
}`,
      checks: [
        { pattern: 'let\\s+mut\\s+last\\s*:\\s*HashMap<char\\s*,\\s*usize>\\s*=\\s*HashMap::new\\(\\s*\\)', hint: 'Cria `let mut last: HashMap<char, usize> = HashMap::new();`.' },
        { pattern: 'for\\s*\\(\\s*i\\s*,\\s*c\\s*\\)\\s+in\\s+s\\.chars\\(\\s*\\)\\.enumerate\\(\\s*\\)', hint: 'Percorre com `for (i, c) in s.chars().enumerate()`.' },
        { pattern: 'start\\s*=\\s*j\\s*\\+\\s*1', hint: 'Se o carácter já está na janela (`j >= start`), encolhe com `start = j + 1`.' },
        { pattern: 'last\\.insert\\(\\s*c\\s*,\\s*i\\s*\\)', hint: 'Regista a última posição: `last.insert(c, i);`.' },
        { pattern: 'best\\s*=\\s*best\\.max\\(\\s*i\\s*\\+\\s*1\\s*-\\s*start\\s*\\)', hint: 'Actualiza com `best = best.max(i + 1 - start);`.' },
      ],
      solution: `use std::collections::HashMap;

pub fn longest_unique(s: &str) -> usize {
    let mut last: HashMap<char, usize> = HashMap::new();
    let mut start = 0;
    let mut best = 0;
    for (i, c) in s.chars().enumerate() {
        if let Some(&j) = last.get(&c) {
            if j >= start {
                start = j + 1;
            }
        }
        last.insert(c, i);
        best = best.max(i + 1 - start);
    }
    best
}`,
    },
    quiz: [
      {
        q: 'Porque é que two pointers num slice ordenado é O(n)?',
        options: [
          'Porque usa pesquisa binária',
          'Porque cada passo descarta um candidato e os índices só se aproximam: no máximo n passos',
          'Porque ordena primeiro',
          'Não é, é O(n²)',
        ],
        answer: 1,
        why: '`lo` só sobe e `hi` só desce; juntos percorrem o slice uma vez.',
      },
      {
        q: 'Na janela deslizante de longest_unique, porque se testa `j >= start`?',
        options: [
          'Para evitar overflow',
          'Porque uma ocorrência anterior a start já está fora da janela e não deve fazer start recuar',
          'Para contar bytes',
          'Não é necessário',
        ],
        answer: 1,
        why: 'Em "abba", ao ler o segundo "a", a ocorrência anterior está fora da janela; sem o teste, `start` voltaria para trás.',
      },
    ],
  },
  {
    slug: 'dsa-backtracking',
    title: 'Backtracking: permutações, subconjuntos e N-rainhas',
    summary: 'Explorar escolhas recursivamente, desfazer ao voltar e podar ramos impossíveis.',
    source: { label: 'Wikipedia · Backtracking', url: `${WIKI}/Backtracking` },
    blocks: [
      {
        type: 'p',
        text: 'Backtracking é uma pesquisa exaustiva organizada: constróis uma solução passo a passo, e em cada passo experimentas cada escolha possível, recorres, e **desfazes** a escolha antes de tentar a seguinte. A árvore de recursão representa todas as soluções parciais. É a ferramenta para gerar combinações, resolver puzzles (sudoku, N-rainhas) e problemas de restrições.',
      },
      {
        type: 'p',
        text: 'O padrão em Rust é sempre o mesmo: um `&mut Vec` com a solução parcial (`push` ao escolher, `pop` ao desfazer) e um `&mut Vec` de resultados. Partilhar o mesmo buffer em vez de criar vectores novos a cada chamada poupa alocações; o borrow checker aceita porque os empréstimos mutáveis são passados para baixo, um de cada vez.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Permutações: n! resultados',
        code: `pub fn permutations(items: &[i32]) -> Vec<Vec<i32>> {
    fn go(items: &[i32], used: &mut [bool], current: &mut Vec<i32>, out: &mut Vec<Vec<i32>>) {
        if current.len() == items.len() {
            out.push(current.clone());          // solução completa
            return;
        }
        for i in 0..items.len() {
            if used[i] {
                continue;
            }
            used[i] = true;                     // escolher
            current.push(items[i]);
            go(items, used, current, out);      // explorar
            current.pop();                      // desfazer
            used[i] = false;
        }
    }
    let mut out = Vec::new();
    go(items, &mut vec![false; items.len()], &mut Vec::new(), &mut out);
    out
}`,
      },
      {
        type: 'p',
        text: 'A complexidade é o tamanho da árvore: n! permutações, 2^n subconjuntos. Com n = 20 são 10^6 subconjuntos mas 2,4 × 10^18 permutações. Não há magia que torne isto polinomial; o que o backtracking oferece é **poda**: se uma solução parcial já viola uma restrição, não vale a pena explorar nenhum dos seus descendentes. Uma boa poda corta ramos inteiros perto da raiz.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'N-rainhas com poda',
        code: `// Uma rainha por linha; coluna e diagonais ocupadas em vectores de bool, teste O(1).
pub fn n_queens(n: usize) -> usize {
    fn place(row: usize, n: usize, cols: &mut [bool], d1: &mut [bool], d2: &mut [bool]) -> usize {
        if row == n {
            return 1;
        }
        let mut count = 0;
        for c in 0..n {
            let (a, b) = (row + c, row + n - 1 - c);   // índices das diagonais, sem negativos
            if cols[c] || d1[a] || d2[b] {
                continue;                               // poda: posição atacada
            }
            cols[c] = true; d1[a] = true; d2[b] = true;
            count += place(row + 1, n, cols, d1, d2);
            cols[c] = false; d1[a] = false; d2[b] = false;
        }
        count
    }
    place(0, n, &mut vec![false; n], &mut vec![false; 2 * n], &mut vec![false; 2 * n])
}

assert_eq!(n_queens(8), 92);`,
      },
      {
        type: 'p',
        text: 'Repara na diagonal: `row - c` poderia ser negativo, o que com `usize` é underflow. Somar `n - 1` (`row + n - 1 - c`) mantém tudo entre 0 e 2n - 2. Para gerar todas as combinações de uma colecção existem crates como `itertools` (`permutations`, `combinations`, `powerset`); a std não as tem.',
      },
      {
        type: 'note',
        text: 'Armadilhas: esquecer de desfazer (o `pop` ou o `used[i] = false`), o que contamina os ramos seguintes; guardar `current` sem `clone()` (não compila, e bem: o buffer continua a mudar); e não podar, gerando todas as n! configurações quando a restrição podia ser verificada a meio. A profundidade de recursão é só n, por isso aqui a pilha raramente é problema: o problema é o tempo.',
      },
    ],
    exercise: {
      prompt: 'Implementa `subsets(nums: &[i32]) -> Vec<Vec<i32>>` com backtracking. Em `backtrack(nums, start, current, out)`, primeiro guarda `out.push(current.clone());`. Depois, `for i in start..nums.len()`, faz `current.push(nums[i]);`, chama `backtrack(nums, i + 1, current, out);` e desfaz com `current.pop();`.',
      starter: `pub fn subsets(nums: &[i32]) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    let mut current = Vec::new();
    backtrack(nums, 0, &mut current, &mut out);
    out
}

fn backtrack(nums: &[i32], start: usize, current: &mut Vec<i32>, out: &mut Vec<Vec<i32>>) {
    todo!()
}`,
      checks: [
        { pattern: 'out\\.push\\(\\s*current\\.clone\\(\\s*\\)\\s*\\)', hint: 'Cada nó da árvore é um subconjunto: `out.push(current.clone());`.' },
        { pattern: 'for\\s+i\\s+in\\s+start\\s*\\.\\.\\s*nums\\.len\\(\\s*\\)', hint: 'Só escolhe para a frente: `for i in start..nums.len()`.' },
        { pattern: 'current\\.push\\(\\s*nums\\[\\s*i\\s*\\]\\s*\\)', hint: 'Escolhe: `current.push(nums[i]);`.' },
        { pattern: 'backtrack\\(\\s*nums\\s*,\\s*i\\s*\\+\\s*1\\s*,\\s*current\\s*,\\s*out\\s*\\)', hint: 'Explora: `backtrack(nums, i + 1, current, out);`.' },
        { pattern: 'current\\.pop\\(\\s*\\)', hint: 'Desfaz: `current.pop();`.' },
      ],
      solution: `pub fn subsets(nums: &[i32]) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    let mut current = Vec::new();
    backtrack(nums, 0, &mut current, &mut out);
    out
}

fn backtrack(nums: &[i32], start: usize, current: &mut Vec<i32>, out: &mut Vec<Vec<i32>>) {
    out.push(current.clone());
    for i in start..nums.len() {
        current.push(nums[i]);
        backtrack(nums, i + 1, current, out);
        current.pop();
    }
}`,
    },
    quiz: [
      {
        q: 'Quantos subconjuntos tem um conjunto de n elementos?',
        options: ['n', 'n²', '2^n', 'n!'],
        answer: 2,
        why: 'Cada elemento está ou não está: 2 escolhas independentes por elemento.',
      },
      {
        q: 'O que é podar no backtracking?',
        options: [
          'Remover duplicados no fim',
          'Abandonar um ramo assim que a solução parcial viola uma restrição',
          'Ordenar a entrada',
          'Usar memoização',
        ],
        answer: 1,
        why: 'Se um prefixo já é inválido, nenhum descendente o pode corrigir; cortar cedo poupa sub-árvores inteiras.',
      },
    ],
  },
  {
    slug: 'dsa-programacao-dinamica',
    title: 'Programação dinâmica',
    summary: 'Subproblemas sobrepostos, memoização com HashMap vs tabulação, mochila 0/1, LCS e reduzir memória.',
    source: { label: 'Wikipedia · Dynamic programming', url: `${WIKI}/Dynamic_programming` },
    blocks: [
      {
        type: 'p',
        text: 'Programação dinâmica (DP) aplica-se quando um problema se decompõe em subproblemas que **se repetem**. O Fibonacci recursivo ingénuo calcula `fib(n - 2)` duas vezes, `fib(n - 3)` três vezes... a árvore tem O(2^n) nós, mas só existem n subproblemas distintos. Guardar cada resposta na primeira vez que a calculas torna o custo O(n). DP é isto: recursão mais memória.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Memoização (top-down) com HashMap',
        code: `use std::collections::HashMap;

fn fib_memo(n: u64, memo: &mut HashMap<u64, u64>) -> u64 {
    if n < 2 {
        return n;
    }
    if let Some(&v) = memo.get(&n) {
        return v;                              // já calculado: O(1)
    }
    let v = fib_memo(n - 1, memo) + fib_memo(n - 2, memo);
    memo.insert(n, v);
    v
}

let mut memo = HashMap::new();
assert_eq!(fib_memo(90, &mut memo), 2_880_067_194_370_816_120);`,
      },
      {
        type: 'p',
        text: 'A memoização é natural de escrever, mas herda os problemas da recursão (profundidade n) e paga hashing a cada consulta. A **tabulação** (bottom-up) inverte a ordem: preenche uma tabela começando pelos subproblemas mais pequenos, num ciclo. Sem recursão, sem `HashMap`, com acesso por índice. E muitas vezes revela que só precisas das últimas linhas da tabela, o que reduz a memória.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'LCS: maior subsequência comum, O(n·m)',
        code: `// dp[i][j] = LCS de a[..i] e b[..j]
pub fn lcs(a: &str, b: &str) -> usize {
    let (a, b): (Vec<char>, Vec<char>) = (a.chars().collect(), b.chars().collect());
    let mut dp = vec![vec![0usize; b.len() + 1]; a.len() + 1];
    for i in 1..=a.len() {
        for j in 1..=b.len() {
            dp[i][j] = if a[i - 1] == b[j - 1] {
                dp[i - 1][j - 1] + 1                    // o carácter entra na LCS
            } else {
                dp[i - 1][j].max(dp[i][j - 1])          // salta um dos dois
            };
        }
    }
    dp[a.len()][b.len()]
}

assert_eq!(lcs("ABCBDAB", "BDCABA"), 4);   // "BCBA"`,
      },
      {
        type: 'p',
        text: 'A **mochila 0/1**: tens itens com peso e valor, e uma mochila de capacidade C; cada item entra no máximo uma vez. A tabela `dp[i][c]` é o melhor valor usando os primeiros i itens com capacidade c: ou não levas o item (`dp[i-1][c]`) ou levas (`dp[i-1][c - w] + v`). Isso é O(n·C) tempo e espaço. Como cada linha só depende da anterior, basta um vector de C + 1 posições, percorrido **de trás para a frente** para não reutilizar o mesmo item.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Fibonacci com O(1) memória',
        code: `// a tabela inteira era fib[0..=n], mas cada passo só usa os dois anteriores
fn fib(n: u64) -> u64 {
    let (mut a, mut b) = (0u64, 1u64);
    for _ in 0..n {
        (a, b) = (b, a + b);
    }
    a
}`,
      },
      {
        type: 'note',
        text: 'Armadilhas: na mochila 1D, percorrer a capacidade para a frente transforma o problema em mochila ilimitada (o mesmo item é usado várias vezes); overflow ao somar valores (fib(94) já não cabe em `u64`, usa `checked_add` ou `u128`); e memoização recursiva com n grande, que rebenta a pilha. A complexidade O(n·C) da mochila é pseudo-polinomial: depende do valor de C, não do seu tamanho em bits.',
      },
    ],
    exercise: {
      prompt: 'Implementa `knapsack(weights: &[usize], values: &[u64], capacity: usize) -> u64` com tabulação 1D. Cria `let mut dp = vec![0u64; capacity + 1];`. Para cada item `i`, percorre `for c in (weights[i]..=capacity).rev()` e faz `dp[c] = dp[c].max(dp[c - weights[i]] + values[i]);`. Devolve `dp[capacity]`.',
      starter: `pub fn knapsack(weights: &[usize], values: &[u64], capacity: usize) -> u64 {
    todo!()
}`,
      checks: [
        { pattern: 'let\\s+mut\\s+dp\\s*=\\s*vec!\\[\\s*0u64\\s*;\\s*capacity\\s*\\+\\s*1\\s*\\]', hint: 'Cria a tabela `let mut dp = vec![0u64; capacity + 1];`.' },
        { pattern: 'for\\s+i\\s+in\\s+0\\s*\\.\\.\\s*weights\\.len\\(\\s*\\)', hint: 'Percorre os itens: `for i in 0..weights.len()`.' },
        { pattern: 'for\\s+c\\s+in\\s+\\(\\s*weights\\[\\s*i\\s*\\]\\s*\\.\\.=\\s*capacity\\s*\\)\\.rev\\(\\s*\\)', hint: 'De trás para a frente: `for c in (weights[i]..=capacity).rev()`.' },
        { pattern: 'dp\\[\\s*c\\s*\\]\\s*=\\s*dp\\[\\s*c\\s*\\]\\.max\\(\\s*dp\\[\\s*c\\s*-\\s*weights\\[\\s*i\\s*\\]\\s*\\]\\s*\\+\\s*values\\[\\s*i\\s*\\]\\s*\\)', hint: 'Escolhe o melhor: `dp[c] = dp[c].max(dp[c - weights[i]] + values[i]);`.' },
      ],
      solution: `pub fn knapsack(weights: &[usize], values: &[u64], capacity: usize) -> u64 {
    let mut dp = vec![0u64; capacity + 1];
    for i in 0..weights.len() {
        for c in (weights[i]..=capacity).rev() {
            dp[c] = dp[c].max(dp[c - weights[i]] + values[i]);
        }
    }
    dp[capacity]
}`,
    },
    quiz: [
      {
        q: 'Que propriedade torna um problema adequado a programação dinâmica?',
        options: [
          'Ter entrada ordenada',
          'Subproblemas que se repetem e uma solução óptima construída a partir das dos subproblemas',
          'Ser recursivo',
          'Usar grafos',
        ],
        answer: 1,
        why: 'Sem sobreposição, memorizar não poupa nada (é só dividir e conquistar); sem subestrutura óptima, combinar não dá a resposta certa.',
      },
      {
        q: 'Na mochila 0/1 com um vector 1D, porque se percorre a capacidade de trás para a frente?',
        options: [
          'É mais rápido',
          'Para que dp[c - w] ainda seja o valor da linha anterior, sem o item actual',
          'Para evitar overflow',
          'Por causa da cache',
        ],
        answer: 1,
        why: 'Para a frente, `dp[c - w]` já incluiria o item actual e ele seria contado várias vezes.',
      },
      {
        q: 'Qual é a vantagem da tabulação sobre a memoização recursiva?',
        options: [
          'Resolve mais problemas',
          'Sem recursão (sem risco de stack overflow), acesso por índice e, muitas vezes, memória reduzida',
          'É sempre O(1)',
          'Não precisa de memória',
        ],
        answer: 1,
        why: 'Um ciclo sobre uma tabela é previsível e permite descartar as linhas já desnecessárias.',
      },
    ],
  },
  {
    slug: 'dsa-dijkstra',
    title: 'Caminho mais curto: Dijkstra',
    summary: 'Grafos com pesos, BinaryHeap<Reverse<(u64, usize)>>, entradas obsoletas, pesos negativos e Bellman-Ford.',
    source: { label: "Wikipedia · Dijkstra's algorithm", url: `${WIKI}/Dijkstra%27s_algorithm` },
    blocks: [
      {
        type: 'p',
        text: 'O BFS dá o caminho mais curto quando todas as arestas valem 1. Com pesos (quilómetros, milissegundos, custo), um caminho com mais arestas pode ser mais curto. O algoritmo de Dijkstra generaliza o BFS: em vez de uma fila FIFO usa uma **fila de prioridade** e processa sempre o vértice ainda não finalizado com a menor distância conhecida.',
      },
      {
        type: 'p',
        text: 'Porque funciona? Com pesos **não negativos**, quando o vértice `u` sai da heap com distância `d`, nenhum caminho por outro vértice ainda na heap pode ser mais curto: esses já estão a distância >= d, e somar arestas só aumenta. Por isso `d` é final. Depois **relaxamos** as arestas de `u`: se `d + w` melhora a distância de `v`, actualizamos e pomos `v` na heap.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Lista de adjacência com pesos',
        code: `// adj[u] = lista de (vizinho, peso)
let mut adj: Vec<Vec<(usize, u64)>> = vec![Vec::new(); 5];
let mut add = |u: usize, v: usize, w: u64| {
    adj[u].push((v, w));
    adj[v].push((u, w));
};
add(0, 1, 4);
add(0, 2, 1);
add(2, 1, 2);       // 0 -> 2 -> 1 custa 3, menos que a aresta directa 0 -> 1 (4)
add(1, 3, 5);
add(3, 4, 3);`,
      },
      {
        type: 'p',
        text: 'A `BinaryHeap` da std é uma max-heap e não tem "diminuir prioridade". As duas soluções habituais: `Reverse((distância, vértice))` para a transformar em min-heap (os tuplos comparam pela distância primeiro), e **inserção preguiçosa**: em vez de actualizar a entrada de `v`, inserimos uma nova; quando tirarmos uma entrada com distância maior que a já registada, é **obsoleta** e ignoramo-la. A complexidade fica **O((V + E) log V)**.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Reconstruir o caminho',
        code: `// guarda prev[v] = u sempre que relaxas a aresta u -> v; depois anda para trás
fn path(prev: &[Option<usize>], target: usize) -> Vec<usize> {
    let mut p = vec![target];
    let mut cur = target;
    while let Some(u) = prev[cur] {
        p.push(u);
        cur = u;
    }
    p.reverse();
    p
}`,
      },
      {
        type: 'p',
        text: 'Com **pesos negativos** o argumento falha: um vértice finalizado ainda podia ficar mais perto através de uma aresta negativa descoberta depois. Para esses grafos usa-se **Bellman-Ford**: relaxa todas as arestas V - 1 vezes, O(V·E), e uma V-ésima ronda que ainda melhore algo prova um ciclo negativo (onde "caminho mais curto" nem existe). Em grafos sem pesos, BFS chega; com pesos 0 ou 1, uma deque (0-1 BFS) é O(V + E).',
      },
      {
        type: 'note',
        text: 'Armadilhas: usar `BinaryHeap<(u64, usize)>` sem `Reverse` (processa sempre o mais longe primeiro: resultado errado e lento); não ignorar entradas obsoletas (correcto mas pode explodir em tempo); inicializar distâncias com `u64::MAX` e somar `w` (overflow: usa `Option<u64>` ou `checked_add`); e aplicar Dijkstra a pesos negativos, que dá respostas erradas sem qualquer aviso.',
      },
    ],
    exercise: {
      prompt: 'Implementa `dijkstra(adj: &[Vec<(usize, u64)>], start: usize) -> Vec<Option<u64>>`. Põe `heap.push(Reverse((0u64, start)));`. Em `while let Some(Reverse((d, u))) = heap.pop()`, ignora com `continue` se `dist[u].is_some_and(|best| d > best)`. Para cada `&(v, w) in &adj[u]`, calcula `let nd = d + w;` e, se `dist[v].is_none_or(|old| nd < old)`, faz `dist[v] = Some(nd);` e `heap.push(Reverse((nd, v)));`.',
      starter: `use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub fn dijkstra(adj: &[Vec<(usize, u64)>], start: usize) -> Vec<Option<u64>> {
    let mut dist: Vec<Option<u64>> = vec![None; adj.len()];
    let mut heap = BinaryHeap::new();
    dist[start] = Some(0);
    todo!()
}`,
      checks: [
        { pattern: 'heap\\.push\\(\\s*Reverse\\(\\s*\\(\\s*0u64\\s*,\\s*start\\s*\\)\\s*\\)\\s*\\)', hint: 'Começa com `heap.push(Reverse((0u64, start)));`.' },
        { pattern: 'while\\s+let\\s+Some\\(\\s*Reverse\\(\\s*\\(\\s*d\\s*,\\s*u\\s*\\)\\s*\\)\\s*\\)\\s*=\\s*heap\\.pop\\(\\s*\\)', hint: 'Tira o mais próximo: `while let Some(Reverse((d, u))) = heap.pop()`.' },
        { pattern: 'd\\s*>\\s*best\\s*\\)\\s*\\{\\s*continue', hint: 'Ignora entradas obsoletas: `if dist[u].is_some_and(|best| d > best) { continue; }`.' },
        { pattern: 'let\\s+nd\\s*=\\s*d\\s*\\+\\s*w\\s*;', hint: 'Relaxa a aresta: `let nd = d + w;`.' },
        { pattern: 'dist\\[\\s*v\\s*\\]\\s*=\\s*Some\\(\\s*nd\\s*\\)\\s*;\\s*heap\\.push\\(\\s*Reverse\\(\\s*\\(\\s*nd\\s*,\\s*v\\s*\\)\\s*\\)\\s*\\)', hint: 'Se melhora: `dist[v] = Some(nd); heap.push(Reverse((nd, v)));`.' },
      ],
      solution: `use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub fn dijkstra(adj: &[Vec<(usize, u64)>], start: usize) -> Vec<Option<u64>> {
    let mut dist: Vec<Option<u64>> = vec![None; adj.len()];
    let mut heap = BinaryHeap::new();
    dist[start] = Some(0);
    heap.push(Reverse((0u64, start)));
    while let Some(Reverse((d, u))) = heap.pop() {
        if dist[u].is_some_and(|best| d > best) {
            continue;
        }
        for &(v, w) in &adj[u] {
            let nd = d + w;
            if dist[v].is_none_or(|old| nd < old) {
                dist[v] = Some(nd);
                heap.push(Reverse((nd, v)));
            }
        }
    }
    dist
}`,
    },
    quiz: [
      {
        q: 'Porque se usa `Reverse` na BinaryHeap do Dijkstra?',
        options: [
          'Para ordenar os vértices por índice',
          'Porque BinaryHeap é max-heap e precisamos de tirar a MENOR distância primeiro',
          'Para inverter o grafo',
          'Por causa dos pesos negativos',
        ],
        answer: 1,
        why: '`Reverse` inverte a ordem, por isso `pop` devolve o tuplo com a menor distância.',
      },
      {
        q: 'O que é uma entrada obsoleta na heap?',
        options: [
          'Um vértice sem vizinhos',
          'Uma entrada antiga de um vértice cuja distância já foi melhorada depois; ignora-se ao tirá-la',
          'Uma aresta negativa',
          'O vértice de origem',
        ],
        answer: 1,
        why: 'Como não há decrease-key, inserimos de novo; a entrada antiga tem distância maior que `dist[u]` e é descartada.',
      },
      {
        q: 'Que algoritmo usas com arestas de peso negativo?',
        options: ['Dijkstra', 'BFS', 'Bellman-Ford', 'Heapsort'],
        answer: 2,
        why: 'Bellman-Ford relaxa todas as arestas V - 1 vezes, aceita pesos negativos e detecta ciclos negativos.',
      },
    ],
  },
  {
    slug: 'dsa-topologica-union-find',
    title: 'Ordenação topológica e union-find',
    summary: 'Algoritmo de Kahn, detecção de ciclos, union-find com compressão de caminho e união por rank.',
    source: { label: 'Wikipedia · Disjoint-set data structure', url: `${WIKI}/Disjoint-set_data_structure` },
    blocks: [
      {
        type: 'p',
        text: 'Num grafo **dirigido** sem ciclos (DAG), uma **ordenação topológica** é uma ordem dos vértices em que cada aresta `u -> v` tem `u` antes de `v`. É o que o cargo faz para decidir por que ordem compila crates, o que um sistema de migrações faz com dependências, ou um gestor de tarefas com pré-requisitos. Só existe se não houver ciclos, por isso o mesmo algoritmo também os detecta.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Algoritmo de Kahn: O(V + E)',
        code: `use std::collections::VecDeque;

// Devolve None se houver um ciclo.
pub fn topo_sort(adj: &[Vec<usize>]) -> Option<Vec<usize>> {
    let n = adj.len();
    let mut indegree = vec![0; n];               // quantas dependências faltam a cada vértice
    for edges in adj {
        for &v in edges {
            indegree[v] += 1;
        }
    }
    let mut queue: VecDeque<usize> = (0..n).filter(|&u| indegree[u] == 0).collect();
    let mut order = Vec::with_capacity(n);
    while let Some(u) = queue.pop_front() {
        order.push(u);
        for &v in &adj[u] {
            indegree[v] -= 1;                    // u já está feito
            if indegree[v] == 0 {
                queue.push_back(v);              // todas as dependências de v resolvidas
            }
        }
    }
    (order.len() == n).then_some(order)          // sobrou alguém? estava num ciclo
}`,
      },
      {
        type: 'p',
        text: 'A ideia de Kahn: um vértice sem arestas a entrar (grau de entrada 0) não depende de nada e pode ir primeiro. Retira-o, diminui o grau dos vizinhos, e repete. Se o processo pára antes de esvaziar o grafo, os vértices restantes têm todos dependências entre si: há um ciclo. A alternativa é DFS com três cores (por visitar, em curso, terminado): uma aresta para um vértice "em curso" é um ciclo.',
      },
      {
        type: 'p',
        text: '**Union-find** (conjuntos disjuntos) responde a outra pergunta: "estes dois elementos estão no mesmo grupo?" enquanto vais juntando grupos. Cada conjunto é uma árvore guardada num `Vec<usize>` de pais; o representante é a raiz. Duas optimizações tornam-no quase O(1): **compressão de caminho** (ao procurar a raiz, liga todos os nós do caminho directamente a ela) e **união por rank** (pendura a árvore mais baixa na mais alta). Juntas dão O(α(n)) amortizado, onde α é a inversa de Ackermann, menor que 5 para qualquer n real.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Usos: componentes e Kruskal',
        code: `// UnionFind é a estrutura que implementas no exercício desta lição.
// Componentes ligados com arestas a chegar em stream: sem refazer DFS.
let mut uf = UnionFind::new(6);
for (a, b) in [(0, 1), (1, 2), (3, 4)] {
    uf.union(a, b);
}
assert_eq!(uf.find(0), uf.find(2));
assert_ne!(uf.find(0), uf.find(3));

// Kruskal (árvore de cobertura mínima): ordena arestas por peso e
// aceita cada uma se ligar dois conjuntos diferentes. union devolve false num ciclo.
let mut edges = vec![(4, 0, 1), (1, 1, 2), (3, 0, 2), (2, 2, 3)];
edges.sort_unstable();
let mut uf = UnionFind::new(4);
let mst_weight: u32 = edges
    .iter()
    .filter(|&&(_, a, b)| uf.union(a, b))
    .map(|&(w, _, _)| w)
    .sum();
assert_eq!(mst_weight, 6);`,
      },
      {
        type: 'note',
        text: 'Armadilhas: no Kahn, esquecer que o resultado pode ser incompleto (devolver `order` sem verificar o tamanho esconde ciclos); no union-find, unir `a` e `b` directamente (`parent[a] = b`) em vez das suas raízes, o que parte a estrutura; e um `find` recursivo sem união por rank, que numa cadeia longa tem profundidade n antes da primeira compressão.',
      },
    ],
    exercise: {
      prompt: 'Completa o `UnionFind`. Em `find`, se `self.parent[x] != x`, aplica a compressão com `self.parent[x] = self.find(self.parent[x]);` e devolve `self.parent[x]`. Em `union`, obtém as raízes `ra` e `rb`, devolve `false` `if ra == rb`, e une por rank com `match self.rank[ra].cmp(&self.rank[rb])`: `Less` faz `self.parent[ra] = rb`, `Greater` faz `self.parent[rb] = ra`, e `Equal` faz `self.parent[rb] = ra;` e `self.rank[ra] += 1;`. Devolve `true`.',
      starter: `use std::cmp::Ordering;

pub struct UnionFind {
    parent: Vec<usize>,
    rank: Vec<u8>,
}

impl UnionFind {
    pub fn new(n: usize) -> Self {
        Self { parent: (0..n).collect(), rank: vec![0; n] }
    }

    pub fn find(&mut self, x: usize) -> usize {
        todo!()
    }

    pub fn union(&mut self, a: usize, b: usize) -> bool {
        todo!()
    }
}`,
      checks: [
        { pattern: 'self\\.parent\\[\\s*x\\s*\\]\\s*=\\s*self\\.find\\(\\s*self\\.parent\\[\\s*x\\s*\\]\\s*\\)', hint: 'Compressão de caminho: `self.parent[x] = self.find(self.parent[x]);`.' },
        { pattern: 'if\\s+ra\\s*==\\s*rb', hint: 'Já estão juntos: `if ra == rb { return false; }`.' },
        { pattern: 'self\\.rank\\[\\s*ra\\s*\\]\\.cmp\\(\\s*&self\\.rank\\[\\s*rb\\s*\\]\\s*\\)', hint: 'Compara os ranks: `match self.rank[ra].cmp(&self.rank[rb])`.' },
        { pattern: 'Ordering::Less\\s*=>\\s*self\\.parent\\[\\s*ra\\s*\\]\\s*=\\s*rb', hint: 'A árvore mais baixa fica por baixo: `Ordering::Less => self.parent[ra] = rb`.' },
        { pattern: 'self\\.rank\\[\\s*ra\\s*\\]\\s*\\+=\\s*1', hint: 'Em empate a altura cresce: `self.rank[ra] += 1;`.' },
      ],
      solution: `use std::cmp::Ordering;

pub struct UnionFind {
    parent: Vec<usize>,
    rank: Vec<u8>,
}

impl UnionFind {
    pub fn new(n: usize) -> Self {
        Self { parent: (0..n).collect(), rank: vec![0; n] }
    }

    pub fn find(&mut self, x: usize) -> usize {
        if self.parent[x] != x {
            self.parent[x] = self.find(self.parent[x]);
        }
        self.parent[x]
    }

    pub fn union(&mut self, a: usize, b: usize) -> bool {
        let (ra, rb) = (self.find(a), self.find(b));
        if ra == rb {
            return false;
        }
        match self.rank[ra].cmp(&self.rank[rb]) {
            Ordering::Less => self.parent[ra] = rb,
            Ordering::Greater => self.parent[rb] = ra,
            Ordering::Equal => {
                self.parent[rb] = ra;
                self.rank[ra] += 1;
            }
        }
        true
    }
}`,
    },
    quiz: [
      {
        q: 'Como é que o algoritmo de Kahn detecta um ciclo?',
        options: [
          'Faz panic',
          'A ordem final tem menos vértices que o grafo: os do ciclo nunca chegam a grau de entrada 0',
          'Encontra uma aresta repetida',
          'Não detecta',
        ],
        answer: 1,
        why: 'Num ciclo cada vértice depende de outro do ciclo, por isso nenhum fica livre e nunca entra na fila.',
      },
      {
        q: 'O que faz a compressão de caminho no find?',
        options: [
          'Apaga nós',
          'Liga cada nó do caminho directamente à raiz, para que as procuras seguintes sejam quase O(1)',
          'Ordena os conjuntos',
          'Reduz o rank',
        ],
        answer: 1,
        why: 'Depois de um `find`, todo o caminho aponta para a raiz e a árvore fica achatada.',
      },
    ],
  },
  {
    slug: 'dsa-trie-lru',
    title: 'Trie e cache LRU',
    summary: 'Trie para prefixos e cache LRU O(1) com HashMap + lista duplamente ligada numa arena de índices.',
    source: { label: 'Wikipedia · Cache replacement policies (LRU)', url: `${WIKI}/Cache_replacement_policies` },
    blocks: [
      {
        type: 'p',
        text: 'Uma **trie** (árvore de prefixos) guarda strings partilhando prefixos: cada nó representa um prefixo e tem um filho por carácter seguinte. Inserir e procurar custam **O(k)**, com k o comprimento da palavra, independentemente de quantas palavras existem. É a estrutura do autocomplete, de routers HTTP por segmentos e de dicionários de corrector ortográfico.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'Trie com HashMap<char, Node>',
        code: `use std::collections::HashMap;

#[derive(Default)]
pub struct Trie {
    children: HashMap<char, Trie>,   // cada nó É uma trie: ownership em árvore, sem Box explícito
    is_word: bool,
}

impl Trie {
    pub fn insert(&mut self, word: &str) {
        let mut node = self;
        for c in word.chars() {
            node = node.children.entry(c).or_default();
        }
        node.is_word = true;
    }

    fn find(&self, prefix: &str) -> Option<&Trie> {
        let mut node = self;
        for c in prefix.chars() {
            node = node.children.get(&c)?;
        }
        Some(node)
    }

    pub fn contains(&self, word: &str) -> bool {
        self.find(word).is_some_and(|n| n.is_word)
    }

    pub fn starts_with(&self, prefix: &str) -> bool {
        self.find(prefix).is_some()
    }
}

// Só letras a-z? [Option<Box<Trie>>; 26] indexado por (c as u8 - b'a') evita o hashing,
// à custa de 26 ponteiros por nó mesmo quando só há um filho.`,
      },
      {
        type: 'p',
        text: 'Uma **cache LRU** (least recently used) guarda no máximo `cap` entradas e, quando enche, despeja a usada há mais tempo. Para `get` e `put` serem **O(1)** combinam-se duas estruturas: um `HashMap` da chave para o nó, e uma **lista duplamente ligada** por ordem de uso (mais recente à cabeça, a despejar na cauda). Mover um nó para a cabeça exige conhecer o anterior e o seguinte: daí a ligação dupla.',
      },
      {
        type: 'p',
        text: 'Aqui o ownership aperta: num nó duplamente ligado, quem é o dono? O anterior aponta para ele e o seguinte também. Com `Rc<RefCell<Node>>` para o seguinte e `Weak` para o anterior compila, mas cada acesso paga contadores e um `borrow_mut()` verificado em runtime que pode fazer panic, e o código fica ilegível. A solução idiomática é uma **arena**: todos os nós vivem num `Vec`, e `prev`/`next` são `Option<usize>`. O `Vec` é o único dono; as ligações são números.',
      },
      {
        type: 'code',
        lang: 'rust',
        title: 'LRU: arena e operações de lista',
        code: `use std::collections::HashMap;

struct Entry {
    key: i32,
    value: i32,
    prev: Option<usize>,
    next: Option<usize>,
}

pub struct LruCache {
    cap: usize,
    map: HashMap<i32, usize>,   // chave -> índice na arena
    nodes: Vec<Entry>,          // a arena: dona de todos os nós
    head: Option<usize>,        // mais recente
    tail: Option<usize>,        // menos recente: o próximo a sair
}

impl LruCache {
    pub fn new(cap: usize) -> Self {
        assert!(cap > 0);
        Self { cap, map: HashMap::new(), nodes: Vec::with_capacity(cap), head: None, tail: None }
    }

    // desliga o nó i da lista: O(1)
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

    // liga o nó i à cabeça: O(1)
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
}`,
      },
      {
        type: 'p',
        text: 'Quando a cache está cheia não removemos o nó da arena (isso deslocaria índices): **reutilizamos** a casa da cauda para a nova entrada, depois de tirar a chave antiga do `HashMap`. Assim o `Vec` nunca passa de `cap` elementos e nenhum índice fica inválido. Numa arena onde se remove de verdade, guarda-se uma lista de casas livres; as crates `slab` e `slotmap` fazem isto (o `slotmap` ainda detecta índices obsoletos com gerações).',
      },
      {
        type: 'note',
        text: 'Armadilhas: no `put` de uma chave que já existe, esquecer de a mover para a cabeça (a entrada actualizada seria despejada cedo); despejar sem remover a chave antiga do `HashMap` (o mapa aponta para uma casa que agora guarda outra chave); e com arenas, guardar um índice depois de a casa ser reutilizada. Para uso real, a crate `lru` implementa exactamente isto.',
      },
    ],
    exercise: {
      prompt: 'Implementa `get` e `put` da `LruCache` (usa `detach` e `push_front`). Em `get`, obtém `let &i = self.map.get(&key)?;`, faz `self.detach(i); self.push_front(i);` e devolve o valor. Em `put`, se a chave existe actualiza o valor e move-a para a cabeça. Senão, se `self.nodes.len() < self.cap` faz push de uma nova `Entry`; caso contrário reutiliza `let t = self.tail.unwrap();`: `self.detach(t);`, `self.map.remove(&self.nodes[t].key);` e escreve a nova chave/valor. No fim, `self.map.insert(key, i);` e `self.push_front(i);`.',
      starter: `use std::collections::HashMap;

struct Entry {
    key: i32,
    value: i32,
    prev: Option<usize>,
    next: Option<usize>,
}

pub struct LruCache {
    cap: usize,
    map: HashMap<i32, usize>,
    nodes: Vec<Entry>,
    head: Option<usize>,
    tail: Option<usize>,
}

impl LruCache {
    pub fn new(cap: usize) -> Self {
        assert!(cap > 0);
        Self { cap, map: HashMap::new(), nodes: Vec::with_capacity(cap), head: None, tail: None }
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

    pub fn get(&mut self, key: i32) -> Option<i32> {
        todo!()
    }

    pub fn put(&mut self, key: i32, value: i32) {
        todo!()
    }
}`,
      checks: [
        { pattern: 'let\\s+&i\\s*=\\s*self\\.map\\.get\\(\\s*&key\\s*\\)\\s*\\?', hint: 'Em `get`: `let &i = self.map.get(&key)?;`.' },
        { pattern: 'self\\.detach\\(\\s*i\\s*\\)\\s*;\\s*self\\.push_front\\(\\s*i\\s*\\)', hint: 'Marca como recente: `self.detach(i); self.push_front(i);`.' },
        { pattern: 'let\\s+t\\s*=\\s*self\\.tail\\.unwrap\\(\\s*\\)\\s*;\\s*self\\.detach\\(\\s*t\\s*\\)', hint: 'Cheia: reutiliza a cauda com `let t = self.tail.unwrap(); self.detach(t);`.' },
        { pattern: 'self\\.map\\.remove\\(\\s*&self\\.nodes\\[\\s*t\\s*\\]\\.key\\s*\\)', hint: 'Remove a chave despejada: `self.map.remove(&self.nodes[t].key);`.' },
        { pattern: 'self\\.map\\.insert\\(\\s*key\\s*,\\s*i\\s*\\)\\s*;\\s*self\\.push_front\\(\\s*i\\s*\\)', hint: 'Regista e liga à cabeça: `self.map.insert(key, i); self.push_front(i);`.' },
      ],
      solution: `use std::collections::HashMap;

struct Entry {
    key: i32,
    value: i32,
    prev: Option<usize>,
    next: Option<usize>,
}

pub struct LruCache {
    cap: usize,
    map: HashMap<i32, usize>,
    nodes: Vec<Entry>,
    head: Option<usize>,
    tail: Option<usize>,
}

impl LruCache {
    pub fn new(cap: usize) -> Self {
        assert!(cap > 0);
        Self { cap, map: HashMap::new(), nodes: Vec::with_capacity(cap), head: None, tail: None }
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

    pub fn get(&mut self, key: i32) -> Option<i32> {
        let &i = self.map.get(&key)?;
        self.detach(i);
        self.push_front(i);
        Some(self.nodes[i].value)
    }

    pub fn put(&mut self, key: i32, value: i32) {
        if let Some(&i) = self.map.get(&key) {
            self.nodes[i].value = value;
            self.detach(i);
            self.push_front(i);
            return;
        }
        let i = if self.nodes.len() < self.cap {
            self.nodes.push(Entry { key, value, prev: None, next: None });
            self.nodes.len() - 1
        } else {
            let t = self.tail.unwrap();
            self.detach(t);
            self.map.remove(&self.nodes[t].key);
            self.nodes[t].key = key;
            self.nodes[t].value = value;
            t
        };
        self.map.insert(key, i);
        self.push_front(i);
    }
}`,
    },
    quiz: [
      {
        q: 'Qual é o custo de procurar uma palavra de k caracteres numa trie com n palavras?',
        options: ['O(n)', 'O(log n)', 'O(k)', 'O(n·k)'],
        answer: 2,
        why: 'Desces um nível por carácter; o número de palavras guardadas não entra na conta.',
      },
      {
        q: 'Porque é que a LRU precisa de uma lista DUPLAMENTE ligada?',
        options: [
          'Para iterar ao contrário',
          'Para desligar um nó a meio em O(1), é preciso chegar ao anterior sem percorrer a lista',
          'Para ordenar as chaves',
          'Porque o HashMap o exige',
        ],
        answer: 1,
        why: 'O `HashMap` dá-te o nó em O(1); com `prev` também o retiras em O(1).',
      },
      {
        q: 'Porque se prefere uma arena (Vec + índices) a Rc<RefCell<Node>> para a lista da LRU?',
        options: [
          'Porque Rc não existe na std',
          'Um único dono, sem contadores nem borrows verificados em runtime, nós contíguos na memória e sem risco de ciclos de Rc',
          'Porque índices são unsafe e mais rápidos',
          'Porque RefCell não funciona com HashMap',
        ],
        answer: 1,
        why: 'Com a arena as ligações são `usize` copiáveis e o borrow checker só vê um `&mut self`.',
      },
    ],
  },
]

export const rustDsaLessons: Lesson[] = [
  ...iniciante.map((l) => ({ ...l, part: 'Estruturas e algoritmos · Iniciante' })),
  ...intermedio.map((l) => ({ ...l, part: 'Estruturas e algoritmos · Intermédio' })),
  ...avancado.map((l) => ({ ...l, part: 'Estruturas e algoritmos · Avançado' })),
]
