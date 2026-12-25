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

Suppose you add document summaries to an internal system and choose one company's language model for it. Half a year later another company has a better and cheaper one. One customer is not allowed to send documents outside and wants a model on its own server. The way of calling them, the settings they accept and the form their errors take are all different, so the summary feature gets rewritten twice.

[IronHive](https://github.com/iyulab/ironhive) is a .NET framework we have published to go in between. The application speaks in one way, and a name decides which model it reaches. Models from OpenAI, Anthropic and Google can be called, and for Ollama, LM Studio or vLLM running on your own computer or server, an address is enough.

It also handles dividing work among several models. One can write a draft and another check it, several can be asked the same question and their answers collected, or one that receives requests can pass them to the right specialist. A person's approval can be required on the way, and work that runs in sequence can pick up from where it stopped.

## Keeping only what they share is not much use

The simplest way to call many companies' models in one way is to keep only what all of them can do: text in, text out. That makes them easy to swap, and leaves what each is good at unused. Expose everything instead, and the application is tied to one model again.

Between the two, settings gave the most trouble. The value that controls how freely a model answers is a good example. Many models accept it, but some of those that reason at length reject the whole request if it is present. Whoever wrote the application changed only the model's name, and suddenly there are no answers.

IronHive leaves out values the model does not accept, and records in the response, as a warning, that it did so. Doing it silently would be easier. But someone trying to find out why the answers are different from before would have no way of knowing that their setting never arrived.

## The same failure, different remedies

Calls to a model fail often, and what to do depends on why. If the text was too long, it has to be shortened and sent again. If there were too many calls in a short time, wait and send the same thing. If the budget is used up, waiting is no help and a person has to step in.

The trouble is that each company says this in its own way. The same error number can mean "wait" in one place and "payment required" in another. Every application ends up with code that picks apart error messages, and breaks when the wording changes. IronHive sorts these failures into kinds, so that an application can tell "shorten and retry" from "wait and retry" from "call someone".

The hardest failure to notice is an answer that breaks off. Long answers arrive a little at a time. If the connection drops halfway, what has arrived so far is still there, and if it happens to end at a full stop, it looks complete. A contract summary is then missing its last two clauses. So an answer that never received its end signal is not passed off as finished but reported as an exception.

Models on your own computer call for one more distinction. With a long document it can take minutes for the first word to appear. From outside there is no telling whether the model is reading or dead. What can be done at present is to set a limit on how long it may stay silent, and how long that should be depends on the machine and the length of the document.

## What "interchangeable" does not cover

That a model can be changed without touching the code does not mean the results will be the same. Instructions polished for one model may be read quite differently by another, and models differ in when they decide to use a tool. What IronHive evens out is the form of the exchange. After changing models you still have to check the answers against questions from your own work, and a framework cannot do that for you. To help with the checking, it reports usage in detail and lets runs be traced with OpenTelemetry.

There is a similar limit when several agents are combined. Let agents pass work to each other and they may hand it back and forth forever. In the style where branching work is drawn as a graph, a graph with a loop in it is refused when it is built, so that it is known to finish without having to be run. Work that needs repetition is put together in other ways, which set a number of rounds or a condition for stopping. Finishing, though, is not the same as arriving at a good answer. We do not yet know of a structure that guarantees the second.

## Trying it

Add two packages to a console project on .NET 10 or later.

```
dotnet add package IronHive.Core
dotnet add package IronHive.Providers.OpenAI.Compatible
```

This code talks to a server on your own computer. Replace the address and the model name with yours.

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

To move to a cloud model, add and register that company's package and change `cfg.Provider` and `cfg.Model`. Models are also available as `IChatClient`, the standard AI interface of .NET, for code that expects it. It has not reached 1.0.
