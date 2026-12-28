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

Revise e confie nos hooks quando solicitado, depois inicie uma nova sessão. Para OpenCode, Pi e Grok Build, veja
[Agentes](#agentes).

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
| 1 | Depois de cada turno | Suas mensagens e as respostas em volta delas são salvas em `~/.local/state/wellkept/SESSION.md` |
| 2 | Depois de uma compactação | Suas mensagens voltam ao agente, com prioridade para as primeiras e as últimas, até 6.500 caracteres |
| 3 | Depois de uma compactação | Respostas que você respondeu em até 120 caracteres voltam com a sua resposta, até 30.000 caracteres |
| 4 | A partir da oitava compactação | Com `--launch`, o agente é instruído a passar o trabalho para uma nova sessão |
| 5 | Na barra de status | Um nível, `sharp`, `ok`, `fading` ou `dumb`, a partir de tokens, compactações e leituras repetidas |

As linhas 4 e 5 ficam desligadas até você conectá-las: adicione `--launch COMANDO` ao hook de restore, ou execute
`src/status-segment.mjs` na sua linha de status.

## Agentes

| # | Agente | Como se conecta | Bom saber |
| --- | --- | --- | --- |
| 1 | Claude Code | O plugin acima | Um hook leva 10.000 caracteres, então as propostas ficam com 9.000 |
| 2 | Codex | O plugin acima | O Codex já guarda as suas mensagens, mas não as respostas |
| 3 | Grok Build | `hold` em `PostCompact`, `deliver` em `PostToolUse` | O texto chega com o próximo resultado de ferramenta |
| 4 | OpenCode | `adapters/opencode.mjs` | O texto chega antes da próxima chamada ao modelo |
| 5 | Pi | `adapters/pi.mjs` | O texto chega antes da próxima chamada ao modelo |

Para OpenCode e Pi, clone este repositório e adicione um arquivo à pasta de plugins ou extensões do agente:

```js
export { default } from "/caminho/para/wellkept/adapters/opencode.mjs";
```

`bin/wellkept.mjs --help` lista os comandos por trás de cada hook. O plugin também traz uma skill, `deep-work`, que guarda
em disco o estado de trabalhos longos.

O Claude Code foi verificado da instalação ao texto restaurado, em uma sessão real. No Codex foram verificados a
instalação e o hook sobre uma transcrição antiga. Mensagens enviadas por `claude -p` não são salvas, porque a
transcrição não as marca como suas.

## O que foi medido

Em sessões antigas do Claude Code de um único usuário, por comparação de texto e não perguntando a um modelo:

| # | O que o agente ainda sabia | Sem | Com |
| --- | --- | --- | --- |
| 1 | Fatos das primeiras mensagens, depois de 8 compactações, 8 sessões | 11% | 85% |
| 2 | Detalhes exatos de propostas aceitas, na última compactação, 45 sessões | 27% | 77% |

Os 11% vêm de um questionário respondido por um modelo pequeno. Não foi medido se os agentes também trabalham melhor, nem
qualquer outro agente.

## Privacidade

O Wellkept não tem servidor e não envia nada a lugar nenhum: o texto só volta para o agente com quem você já estava
conversando. Os arquivos salvos guardam as suas mensagens por inteiro e só podem ser lidos pelo seu usuário. O Wellkept
nunca os apaga.

## O projeto irmão

O [Wellput](https://github.com/Castrozan/wellput) mantém as respostas curtas e claras. O Wellkept guarda o que foi
combinado nelas.

## Licença

O Wellkept usa a [licença MIT](LICENSE).
