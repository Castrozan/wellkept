<div align="center">

<img src="assets/logo.svg" width="96" height="96" alt="Logo do Wellkept: um W menta em um marcador de página azul-marinho, segurando um ponto dourado">

# Wellkept

**Contextos são compactados. Acordos, não.**

[![Licença: MIT](https://img.shields.io/badge/license-MIT-6de2c7)](LICENSE)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-e6b76a)](#instalação)

[English](README.md) · **Português (Brasil)**

</div>

O Wellkept guarda o que você disse, e o que você aceitou, quando o contexto de um agente de código é compactado.

Um agente que compacta o contexto esquece, e não recupera. Se você respondeu "sim, pode fazer", o resumo pode guardar o
"sim" e perder o plano. O Wellkept copia os dois da transcrição e os devolve, sem chamar nenhum modelo.

![Sessão do Claude Code: um plano é aceito, o contexto é compactado e o Wellkept devolve o plano e a resposta](https://raw.githubusercontent.com/Castrozan/wellkept/ec1dd53f08fdcc18eb34df2951134b01bd00d803/wellkept-demo.gif)

Uma sessão gravada do Claude Code, em inglês. As esperas foram encurtadas, os avisos da conta foram ocultados e a caixa dourada foi acrescentada.

[Assista ao filme narrado, em inglês](https://github.com/user-attachments/assets/a88b15d7-7c35-4272-98cb-22b4e6e87a97)

## Instalação

Requer Node.js 22 ou mais recente como `node`. Não há mais nada para instalar.

### Claude Code

```text
/plugin marketplace add Castrozan/wellkept
/plugin install wellkept@wellkept
```

### Codex

```sh
codex plugin marketplace add Castrozan/wellkept
codex plugin add wellkept@wellkept
```

Revise e confie nos hooks quando solicitado, depois inicie uma nova sessão.

### OpenCode e Pi

Clone este repositório e adicione um arquivo à pasta de plugins ou extensões do seu agente:

```js
export { default } from "/caminho/para/wellkept/adapters/opencode.mjs";
```

No Pi, termine o caminho com `adapters/pi.mjs`.

### Grok Build

Não há plugin para ele. `bin/wellkept.mjs --help` lista os comandos para executar nos seus próprios hooks.

## Como funciona

```mermaid
flowchart LR
    turn["Depois de cada turno<br/>Salva os dois lados"] --> file["SESSION.md<br/>Na sua máquina"]
    file --> compact{"Contexto<br/>compactado?"}
    compact -->|Não| turn
    compact -->|Sim| words["O que você disse"]
    compact -->|Sim| agreed["O que você aceitou"]
    words --> agent["De volta ao contexto do agente"]
    agreed --> agent
    classDef hook fill:#102b3f,color:#f0f7f5,stroke:#6de2c7
    classDef user fill:#6de2c7,color:#102b3f,stroke:#102b3f
    classDef reply fill:#e6b76a,color:#102b3f,stroke:#102b3f
    class turn,file,compact,agent hook
    class words user
    class agreed reply
```

| # | Quando | O que acontece |
| --- | --- | --- |
| 1 | Depois de cada turno | Suas mensagens e as respostas em volta delas são salvas em um arquivo na sua máquina |
| 2 | Depois de uma compactação | Suas mensagens voltam ao agente |
| 3 | Depois de uma compactação | Voltam também as respostas que você respondeu brevemente, como um plano aceito com "sim" |

Em uma sessão longa, as primeiras e as últimas mensagens voltam antes, e o agente é informado de onde encontrar o resto.
Execuções por script com `claude -p` não são cobertas.

O plugin também traz a `deep-work`, uma skill que guarda em disco o estado de trabalhos longos.

## O que foi medido

Em sessões antigas do Claude Code de um único usuário, por comparação de texto e não perguntando a um modelo:

| # | O que o agente ainda sabia | Sem | Com |
| --- | --- | --- | --- |
| 1 | Fatos das primeiras mensagens, depois de 8 compactações, 8 sessões | 11% | 85% |
| 2 | Detalhes exatos de propostas aceitas, na última compactação, 45 sessões | 27% | 77% |

Os 11% vêm de um questionário respondido por um modelo pequeno. Não foi medido se os agentes também trabalham melhor. Só o
Claude Code foi testado em uma sessão real.

## Privacidade

O Wellkept não tem servidor e não envia nada a lugar nenhum: o texto só volta para o agente com quem você já estava
conversando. Os arquivos salvos guardam as suas mensagens por inteiro e só podem ser lidos pelo seu usuário. O Wellkept
nunca os apaga.

## O projeto irmão

O [Wellput](https://github.com/Castrozan/wellput) mantém as respostas curtas e claras. O Wellkept guarda o que foi
combinado nelas.

## Licença

O Wellkept usa a [licença MIT](LICENSE).
