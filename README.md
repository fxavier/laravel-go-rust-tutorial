# Laravel Go e Laravel Rust — tutorial interactivo

React + Vite + Tailwind CSS v4. Duas trilhas de 57 lições (Go → Laravel Go e Rust → Laravel Rust): linguagem de iniciante a avançado (18), estruturas de dados e algoritmos implementados do zero (18), Laravel fundamentos (6) e avançado (7), e uma API de encomendas de restaurante (8). Termina numa síntese que compara a mesma API com Spring Boot.

Ferramentas (secção no fundo do menu):

- **Playground** (`#/playground`): executa Go e Rust nos playgrounds oficiais (`play.golang.org/compile` e `play.rust-lang.org/execute`). O código sai do browser. Os blocos das lições que são programas completos têm um botão «Executar».
- **Laboratório** (`#/laboratorio`): 5 mini-projectos guiados por linguagem para fazer localmente, com um comando de verificação por passo. Dados em `src/data/labs-{go,rust}.ts`.
- **Glossário** (`#/glossario`): termos com definição, exemplo e links para as lições (validados por teste). Dados em `src/data/glossary.ts`.

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # typecheck + build
npm test         # valida que cada exercício tem solução que passa e código inicial que falha
```

- Conteúdo em `src/data/{go,rust}-lang.ts` (linguagem), `src/data/{go,rust}-dsa.ts` (estruturas e algoritmos), `src/data/{go,rust}.ts` (fundamentos e montagem da trilha), `src/data/{go,rust}-laravel-extra.ts` (avançado), `src/data/{go,rust}-api.ts` (projecto) e `src/data/compare.ts` (síntese; os excertos Go/Rust são lidos das lições por slug + título do bloco). Tipos em `src/data/types.ts`.
- Os exercícios são verificados por padrões (regex) sobre o código, não compilam nem executam.
- O progresso fica em `localStorage`.
- Fonte dos exemplos: documentação oficial em https://laravel.com/go/docs e https://laravel.com/rust/docs (beta, dezembro de 2026). Confirma sempre a documentação, as APIs podem mudar.
# laravel-go-rust-tutorial
