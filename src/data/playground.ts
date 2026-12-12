import type { RunLang } from '../lib/run'

export interface Example {
  title: string
  code: string
}

/** Programas completos e executáveis no playground oficial de cada linguagem. */
export const examples: Record<RunLang, Example[]> = {
  go: [
    {
      title: 'Olá mundo',
      code: `package main

import "fmt"

func main() {
    fmt.Println("Olá, Go!")
}`,
    },
    {
      title: 'Goroutines e channels',
      code: `package main

import (
    "fmt"
    "sync"
)

func main() {
    results := make(chan int)
    var wg sync.WaitGroup

    for i := range 5 {
        wg.Add(1)
        go func() {
            defer wg.Done()
            results <- i * i
        }()
    }

    go func() {
        wg.Wait()
        close(results)
    }()

    sum := 0
    for r := range results {
        sum += r
    }
    fmt.Println("soma dos quadrados:", sum) // 0+1+4+9+16 = 30
}`,
    },
    {
      title: 'Genéricos',
      code: `package main

import (
    "cmp"
    "fmt"
)

func Max[T cmp.Ordered](xs ...T) T {
    m := xs[0]
    for _, x := range xs[1:] {
        m = max(m, x)
    }
    return m
}

func Map[T, U any](xs []T, f func(T) U) []U {
    out := make([]U, 0, len(xs))
    for _, x := range xs {
        out = append(out, f(x))
    }
    return out
}

func main() {
    fmt.Println(Max(3, 9, 4))
    fmt.Println(Max("pera", "uva", "maçã"))
    fmt.Println(Map([]int{1, 2, 3}, func(n int) string { return fmt.Sprint(n * 10) }))
}`,
    },
    {
      title: 'Erros com %w e errors.Is',
      code: `package main

import (
    "errors"
    "fmt"
)

var ErrNotFound = errors.New("not found")

func find(id int) error {
    if id != 1 {
        return fmt.Errorf("find order %d: %w", id, ErrNotFound)
    }
    return nil
}

func main() {
    err := find(7)
    fmt.Println(err)
    fmt.Println("é ErrNotFound?", errors.Is(err, ErrNotFound))
}`,
    },
    {
      title: 'Pesquisa binária',
      code: `package main

import "fmt"

// LowerBound devolve o primeiro índice i com xs[i] >= x.
func LowerBound(xs []int, x int) int {
    lo, hi := 0, len(xs)
    for lo < hi {
        mid := lo + (hi-lo)/2
        if xs[mid] < x {
            lo = mid + 1
        } else {
            hi = mid
        }
    }
    return lo
}

func main() {
    xs := []int{1, 3, 3, 5, 8, 13}
    for _, x := range []int{0, 3, 6, 20} {
        fmt.Printf("LowerBound(%d) = %d\\n", x, LowerBound(xs, x))
    }
}`,
    },
  ],
  rust: [
    {
      title: 'Olá mundo',
      code: `fn main() {
    println!("Olá, Rust!");
}`,
    },
    {
      title: 'Ownership e borrowing',
      code: `fn len_of(s: &str) -> usize {
    s.chars().count()
}

fn shout(mut s: String) -> String {
    s.push('!');
    s
}

fn main() {
    let name = String::from("Ferris");
    println!("{} tem {} letras", name, len_of(&name)); // emprestado: name continua válido

    let loud = shout(name); // movido: name deixa de ser utilizável
    println!("{loud}");
    // println!("{name}"); // descomenta: erro E0382, borrow of moved value
}`,
    },
    {
      title: 'Iteradores',
      code: `fn main() {
    let orders = [("sopa", 450), ("bife", 1290), ("água", 120), ("bife", 1290)];

    let total: u32 = orders.iter().map(|(_, cents)| cents).sum();
    let caros: Vec<&str> = orders
        .iter()
        .filter(|(_, cents)| *cents > 400)
        .map(|(name, _)| *name)
        .collect();

    println!("total: {}.{:02} EUR", total / 100, total % 100);
    println!("pratos caros: {caros:?}");
}`,
    },
    {
      title: 'Threads com Arc<Mutex<T>>',
      code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let counter = Arc::new(Mutex::new(0));

    let handles: Vec<_> = (0..8)
        .map(|_| {
            let counter = Arc::clone(&counter);
            thread::spawn(move || {
                for _ in 0..1000 {
                    *counter.lock().unwrap() += 1;
                }
            })
        })
        .collect();

    for h in handles {
        h.join().unwrap();
    }
    println!("contador = {}", *counter.lock().unwrap()); // 8000
}`,
    },
    {
      title: 'async com Tokio e serde',
      code: `use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
enum Status {
    Pending,
    Ready,
}

#[derive(Debug, Serialize, Deserialize)]
struct Order {
    id: u64,
    status: Status,
}

#[tokio::main]
async fn main() {
    let tasks: Vec<_> = (1..=3)
        .map(|id| tokio::spawn(async move { Order { id, status: Status::Ready } }))
        .collect();

    for t in tasks {
        let order = t.await.unwrap();
        println!("{}", serde_json::to_string(&order).unwrap());
    }

    let parsed: Order = serde_json::from_str(r#"{"id": 9, "status": "pending"}"#).unwrap();
    println!("{parsed:?}");
}`,
    },
  ],
}
