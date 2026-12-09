# Senai Games Biblioteca

- **Aluno:** Thiago Vieira Brandão
- **Curso:** Técnico em Informática para Internet · Módulo II
- **UCs:** Codificação para Front-End · Interação com APIs

Aplicação web para gerenciar minha coleção de jogos: cadastrar, listar, filtrar por plataforma, editar, "comprar" (muda o status de *Desejo* para *Comprado*) e excluir. Os dados ficam em uma API criada no [mockapi.io](https://mockapi.io).

## Tema e campos

Recurso no mockapi.io: **Jogos**

| Campo | Tipo (mockapi.io) | Opções / observações |
|---|---|---|
| id | Object ID (automático) | gerado pelo mockapi.io |
| nome | String | obrigatório |
| plataforma | String (categoria) | PC, PlayStation, Xbox, Nintendo Switch, Mobile |
| status | String (categoria) | Desejo, Comprado, Jogando, Zerado |
| preco | Number | em reais, 0 ou mais |
| anoLancamento | Number | entre 1970 e 2100 |
| nota | Number | de 0 a 10, opcional |

> As categorias (plataforma e status) são campos String no mockapi.io. As opções fixas são garantidas pelo `select` do formulário.

## Funcionalidades

- **GET geral:** lista os jogos ao carregar a página e ao filtrar.
- **POST:** cadastra um jogo, com validação e mensagem de erro na tela.
- **GET por id:** busca o jogo ao clicar em "Editar" e preenche o formulário.
- **PUT:** salva a edição e também faz a "compra" (status passa para Comprado).
- **DELETE:** remove o jogo.
- **Filtro** por plataforma e **informações calculadas**: total de jogos listados, total gasto (comprados, jogando e zerados) e valor da lista de desejos.

## Como configurar

1. Crie um projeto e o recurso `Jogos` no mockapi.io com os campos da tabela acima.
2. Abra o `script.js` e coloque o endereço do seu recurso na constante `API_URL`.
3. Abra o `index.html` no navegador (ou use a extensão Live Server do VS Code).

## Documentação da API

Coleção do Postman em `docs/jogos.postman_collection.json`, com as 5 requisições (GET geral, GET por id, POST, PUT e DELETE). Ao importar, confira a variável `baseUrl`, que deve ser o endereço do projeto sem o nome do recurso:

```
https://6b1635894dc1db2e1e172917.mockapi.io/api/v1/Jogos
```

## Tecnologias

HTML5, CSS3 e JavaScript puro (`fetch`), sem frameworks JavaScript, Node.js ou classes.
