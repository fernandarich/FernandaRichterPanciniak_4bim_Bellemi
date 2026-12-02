# 🎀 Bellemi — Pequenos encantos, grandes brilhos.

**Bellemi** é uma loja virtual de maquiagem, skincare e produtos de beleza, desenvolvida com o objetivo de proporcionar uma experiência de compra agradável, intuitiva e organizada.

O projeto combina tecnologia, criatividade e uma identidade visual delicada, inspirada no universo da beleza e do romantismo.

---

## 🌷 Sobre o projeto

A Bellemi é um projeto de desenvolvimento web que simula o funcionamento de um e-commerce de produtos de beleza.

A plataforma permite a organização de produtos por categorias, navegação pelo catálogo, gerenciamento de carrinho e desenvolvimento de funcionalidades relacionadas ao processo de compra.

Além da experiência do cliente, o sistema conta com uma área administrativa destinada ao gerenciamento das informações da loja.

## ✨ Funcionalidades

### 🛍️ Área do cliente
- Cadastro e login de usuários.
- Recuperação de senha por código enviado por e-mail.
- Navegação pelo catálogo de produtos.
- Visualização de produtos por categorias e subcategorias.
- Pesquisa e filtros de produtos.
- Ordenação de produtos.
- Adição e remoção de produtos do carrinho.
- Gerenciamento de pedidos.
- Seleção de opções de pagamento.
- Integração com pagamento via Pix.
- Consulta de opções de frete.

### 💻 Área administrativa
- Gerenciamento de produtos (CRUD).
- Gerenciamento de funcionarios.
- Gerenciamento de clientes.
- Gerenciamento de pedidos.
- Gerenciamento de devoluções.
- Organização e controle das informações da loja.

## 🧰 Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização e identidade visual |
| JavaScript | Interatividade e funcionalidades |
| Node.js | Ambiente de execução |
| Express.js | Desenvolvimento do servidor e das rotas |
| PostgreSQL | Banco de dados relacional |

## 🗄️ Banco de dados

O projeto utiliza PostgreSQL para armazenar e organizar as informações da aplicação.

Entre as principais entidades do banco de dados estão:

- PESSOA
- CATEGORIA
- PRODUTO
- FORNECEDOR
- PRODUTO_FORNECEDOR
- PEDIDO
- ITEM_PEDIDO
- PAGAMENTO
- FRETE_ESTADO

As tabelas são relacionadas para garantir a organização e a consistência das informações.

### Recuperação de senha

Para ativar o envio dos códigos, execute `Backend/Login/recuperacaoSenha.sql` uma vez no banco Bellemi e configure `RESEND_API_KEY` em `Backend/.env`. Sem domínio próprio, o projeto usa `Bellemi <onboarding@resend.dev>` para testes; nessa modalidade, o Resend só entrega para o e-mail confirmado na conta. Para enviar a outros destinatários, será necessário verificar um domínio próprio no Resend.


## 🎀 Identidade visual

A identidade visual da Bellemi foi desenvolvida com inspiração no romantismo, na delicadeza e na feminilidade.

A proposta visual utiliza:
- Tons suaves e paleta de cores pastel.
- Elementos florais e laços.
- Detalhes delicados e acabamento visual elegante.
- Uma interface pensada para proporcionar uma navegação intuitiva.

**Slogan:** Pequenos encantos, grandes brilhos.

## 📌 Objetivo acadêmico

O projeto foi desenvolvido como parte das atividades do curso Técnico em Informática, com o propósito de aplicar conhecimentos de desenvolvimento web, programação, integração entre front-end e back-end e modelagem de banco de dados.

A Bellemi representa a aplicação prática dos conhecimentos adquiridos durante a formação técnica.

---

<p align="center">
  🎀 <strong>BELLEMI</strong> 🎀
  <br>
  <em>Pequenos encantos, grandes brilhos.</em>
</p>
