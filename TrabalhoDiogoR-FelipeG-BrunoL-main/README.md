# Pesquisa de Carros

SPA em React (Vite) para pesquisar consumos e características de veículos vendidos nos EUA.

## Como correr em dev

Precisas do [Node.js](https://nodejs.org/) 20.19 ou superior (para `npm test`, 22.12 ou superior). Não é precisa chave de API nem ficheiro `.env`.

```bash
npm install
npm run dev
```

Abre o endereço indicado no terminal (normalmente `http://localhost:5173`).

Outros comandos: `npm test` (testes), `npm run build` e `npm run preview`.

### Proxy do Vite

A app pede `/api-carros/...` e o Vite reencaminha para
`https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/all-vehicles-model/...`
(ver `vite.config.js`). A API até expõe CORS, mas o proxy concentra o endereço num só sítio.
O proxy só existe em `dev` e `preview`; num alojamento estático é preciso uma regra equivalente.

## API escolhida

Conjunto de dados **All Vehicles Model** (origem: fueleconomy.gov), servido pela Opendatasoft.

- Dados: <https://public.opendatasoft.com/explore/dataset/all-vehicles-model/>
- Documentação da API: <https://help.opendatasoft.com/apis/ods-explore-v2/>

## Contrato API ↔ UI

**Endpoint:** `GET /api-carros/records`
**Headers:** `Accept: application/json`

| Query | Origem na UI | Exemplo |
|---|---|---|
| `where=search(make, model, "…")` | caixa de pesquisa | `search(make, model, "toyota")` |
| `where=fueltype1 = "…"` | filtro Combustível | `fueltype1 = "Diesel"` |
| `where=year >= "…" and year <= "…"` | Ano desde / até | `year >= "2020"` |
| `order_by` | Ordenar por + Direção | `year desc`, `make asc, model asc`, `comb08 desc` |
| `limit`, `offset` | fixos | `100`, `0` |
| `select` | campos usados | ver tabela seguinte |

As condições de `where` são unidas com `and`.

**Respostas**

- Coleção: `{ "total_count": 256, "results": [ … ] }` (também são aceites `[]` e `{ "data": [] }`).
- Item (cada elemento de `results`):

  ```json
  { "id": "6620", "make": "Toyota", "model": "Corolla", "year": "1990",
    "fueltype1": "Regular Gasoline", "cylinders": 4, "drive": "Front-Wheel Drive",
    "vclass": "Subcompact Cars", "comb08": 25, "startstop": null, "createdon": "2013-01-01" }
  ```

- Vazio: `results: []` ou HTTP 404.
- Erro (ex.: HTTP 400 numa query inválida):

  ```json
  { "error_code": "ODSQLSyntaxError", "message": "ODSQL syntax exception: …" }
  ```

  A app não mostra este texto técnico: qualquer estado não OK é convertido numa mensagem em português.

## Campos extraídos do JSON

| Campo | Tipo | Apresentação |
|---|---|---|
| `id` | texto | chave da lista e dos favoritos |
| `make`, `model` | texto | título, com `—` se faltar |
| `year` | número | ano |
| `fueltype1` | texto | nome em português |
| `comb08` | número | milhas/galão convertidas em L/100 km (`toLocaleString('pt-PT')`) |
| `cylinders` | número | `—` quando não existe |
| `drive`, `vclass` | texto | tração e categoria |
| `startstop` | booleano (`Y`/`N`) | etiqueta ✔ / ✖, ou `—` se desconhecido |
| `createdon` | data | `Intl.DateTimeFormat('pt-PT')` |

## Paginação e ordenação

A API devolve no máximo 100 registos por pedido. O `order_by` escolhe **quais** são esses 100;
a ordenação apresentada (`sortCars`) e a paginação (6, 12 ou 24 por página) são feitas no cliente.

Ao ordenar por consumo, os elétricos e a hidrogénio ficam de fora (se não houver filtro de
combustível), porque o valor deles não se mede em litros.

## Fetch robusto

- O pedido anterior é cancelado com `AbortController` quando os filtros mudam.
- Timeout de 8 s, tratado como erro (distinto de um cancelamento).
- `response.ok` é verificado antes de `response.json()`.
- Estados: a carregar, vazio, erro (com **Tentar de novo**) e sucesso, anunciados com `aria-live`.

## Persistência (localStorage)

| Chave | Conteúdo |
|---|---|
| `carros:favoritos` | carros marcados com ★ |
| `carros:filtros` | última pesquisa, filtros e ordenação |
| `carros:porPagina` | resultados por página |

**Como testar:** marca um carro com ★, escreve uma pesquisa, muda a ordenação e recarrega a
página (F5). Os filtros e o favorito têm de continuar lá. Para começar do zero, apaga as chaves
em DevTools → Application → Local Storage.

## Como testar os estados

| Estado | Como provocar |
|---|---|
| Vazio | pesquisar `zzzzqq` |
| Validação | escrever uma só letra, ou um "Ano até" anterior ao "Ano desde" |
| Erro | DevTools → Network → **Offline**, depois carregar em Pesquisar |
| Cancelamento | DevTools → Network em "Slow 4G" e mudar de filtro antes de a resposta chegar |

## Estrutura

```text
src/
├── api/carsApi.js            pedido e normalização dos dados
├── components/               SearchForm, CarCard, Pagination
├── hooks/                    useCars, useDebouncedCallback, usePersistentState
├── utils/                    fetchJson, format, list, storage, validation
├── App.jsx
├── main.jsx
└── styles.css
tests/                        testes com Vitest
```
