---
id: ironhive
lang: en
dek: "A .NET framework that calls language models from different companies, and models running on your own machine, with the same code, and divides work among several agents."
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/ironhive#readme"
  - label: "Architecture (Korean)"
    url: "https://github.com/iyulab/ironhive/blob/main/docs/ARCHITECTURE.md"
  - label: "Orchestration (Korean)"
    url: "https://github.com/iyulab/ironhive/blob/main/docs/ORCHESTRATION.md"
  - label: "Provider settings (Korean)"
    url: "https://github.com/iyulab/ironhive/blob/main/docs/PROVIDERS.md"
approved: 2026-12-18
related_tech: [legateai]
---

Travel abroad and the wall sockets change from country to country. Nobody buys a new laptop for that. You plug in an adapter and carry on with the same one.

Language models have different sockets too. Each company has its own way of being called, its own list of settings it accepts and its own way of reporting errors. This technology is the adapter in between. The application keeps the same code and picks the model by name, whether that model is in the cloud or on a computer in the office.

## What it solves

An application built around one model has to be rebuilt to change it. A better model, a lower bill, data that may not leave the building: each runs into the same wall. And when a job grows until several agents share it, the order of work and the handling of failures have to be written by hand.

It takes both off the application: calling models, and coordinating agents.

## What it does well

**Failures come back sorted by kind.** An input over the model's limit, a rate limit that clears if you wait, and a billing problem that does not clear by waiting arrive as different exceptions. Code can tell "shorten and retry" from "wait and retry" without parsing error text. An answer that had started streaming and then broke off is reported as an exception too, not passed off as a normal end.

**It returns usage as a breakdown.** Beside the input and output totals it carries the tokens read from cache, written to cache and spent on reasoning, as far as the provider reports them. These are the parts each company prices differently, so an application can work out the cost again itself.

**It fits the .NET standards.** A registered model is offered as the `IChatClient` and `IEmbeddingGenerator` of Microsoft.Extensions.AI, so it plugs into code written against those interfaces. Runs that combine several agents can be traced with OpenTelemetry.

**The problems of local servers are solved in advance.** When `localhost` resolves to an IPv6 address first, it still connects at once to a local server that listens on IPv4 only. With a limit set on how long a response may stay silent, a slow answer after a long prompt can be told apart from a dead connection. When a model on an OpenAI-compatible server rejects the requested reasoning effort or response format, the request is adjusted and sent again, and the response carries a warning that says what was changed.

## How it works

What to notice in the figure below is that the application never touches a model directly.

```mermaid Figure 1. The application talks to an agent, and the name written in the agent decides which model is called.
flowchart LR
  A([App]) --> B[Agent<br/>name, model]
  B --> D[OpenAI]
  B --> E[Anthropic]
  B --> F[Google]
  B --> G[Local or<br/>compatible server]
```

Each source of models is registered under a name. An agent bundles that name with a model, instructions and the tools it may use. Change the name and the model, and the same agent works with another one. A server that speaks the same protocol as OpenAI, such as Ollama, LM Studio or vLLM, needs only its address.

Tools are written as .NET methods or brought in from MCP servers and OpenAPI specifications. When the model asks for a tool, the framework runs it, returns the result and carries on until there is an answer.

## Six ways to coordinate agents

| Pattern | How the work flows |
|---|---|
| Sequential | Each agent picks up the result of the one before |
| Parallel | Several agents do the same job at once and the results are collected |
| Handoff | The agent in charge passes the job to a better-suited one |
| Group chat | Agents speak in turn until a chosen condition is met |
| Hub and spoke | A central agent hands out the work and combines the results |
| Graph | The work branches on conditions and joins again |

A person's approval can be required before a given agent acts. In a sequential run that saves its progress, work stopped by a refusal can be approved later and continues without repeating the finished steps.

## Three principles

<div class="principles">
<div><b>It runs without the cloud</b>The design is local-first. With the model on your own computer or an in-house server, the same code works where there is no internet connection and where data may not leave.</div>
<div><b>The framework deals with fussy models</b>Some models refuse a whole request over one common setting. The framework leaves out sampling values that a model does not accept and says so in a warning on the response. It also turns each company's "input too long" error into a single exception type.</div>
<div><b>A graph always ends</b>A graph with a loop in it is refused when it is built. Work that has to repeat belongs to hub-and-spoke or group chat, where a number of rounds or a stopping condition is set.</div>
</div>

## Where to use it

It suits business systems written in .NET that are gaining AI features, above all where nobody wants to be tied to one model company or where everything must stay in-house. Retries, time limits and stand-in models are added as parts wrapped around an agent. A local model can answer, for example, when the cloud model does not respond.

Reading and searching documents is deliberately left out of this package. [FileFlux](https://github.com/iyulab/FileFlux) and [FluxIndex](https://github.com/iyulab/FluxIndex), from the same family, do that.

## Getting started

Add two packages to a console project on .NET 10 or later.

```
dotnet add package IronHive.Core
dotnet add package IronHive.Providers.OpenAI.Compatible
```

This code talks to an OpenAI-compatible server on your own computer. Replace the address and the model name with yours.

```
using IronHive.Abstractions;
using IronHive.Abstractions.Messages.Content;
using IronHive.Core;
using IronHive.Core.Agent;
using IronHive.Providers.OpenAI.Compatible;

var hive = new HiveServiceBuilder()
    .AddOpenAICompatibleProviders("local",
        new OpenAICompatibleConfig { BaseUrl = "http://localhost:8080" })
    .Build();

var agent = hive.CreateAgentFrom(cfg =>
{
    cfg.Provider = "local";
    cfg.Model = "my-model";
    cfg.Instructions = "Answer in one sentence.";
});

var reply = await agent.InvokeAsync("Why do bees dance?");
foreach (var text in reply.Message?.Content.OfType<TextMessageContent>() ?? [])
    Console.WriteLine(text.Value);
```

To move to a cloud model, add and register that company's package and change `cfg.Provider` and `cfg.Model`. The framework is still before 1.0, so a new version may require changes to your code; the repository's changelog lists them.
