# AI Notes

## Setup

- Harness: [Opencode](https://opencode.ai/)
- Model: [Big Pickel](https://opencode.ai/docs/zen/#pricing)
- no MCP servers; no skills

**Note:** As I have Github Copilot through my current employer and I am unsure if there's a way to use the free Copilot plan while having access to the paid one, I chose to use Opencode's free model.

## AI Usage

For dealing with a new codebase with a mix of familiar and unfamiliar technology, my AI use differed according to my knowledge of the technology.

### Prelim

Before writing any code, I spent some time familiarizing myself with the codebase and task, while also having an agent to help with terms I wasn't familiar with allowing for defintions that were rooted in the actual code, not just theory.

### Backend

For the backend code, I have familiarity with `drizzle` but less with `nestjs`. I understand the concept behind `nestjs` but haven't used it directly. While dealing with this part of the code, I used AI for:

- explanation
- unblocking
- reviewing

choosing to trade moving slower for greater understanding.

Tools like `drizzle` and `nestjs` have enough conventions and opinions built in that agents can write good (or good enough) code with little input, but I didn't want to lose my own understanding of the system. I even turned off autocomplete while writing the `drizzle` schema to ensure I had a good understanding of the data.

As I built up knowledge, I accepted completions more often, as I could understand what was being written in the context of the codebase.

### Frontend

The frontend is sparse due to time. I'm deepy familiar with `nextjs` and `react`, but less so with `apollo`, so like above I took more time with that, even if AI could write it better at first I don't want to deprive myself of what's happening.

One area that it helped with was the mutations, where I was unaware of Apollo's `onCompleted` and `onError` callbacks. Though having used GraphQL endpoints in Shopify codebases, requests were done through the native `fetch` api, not `apollo`.

One area that I pushed the AI in was statemangement. Most AI systems, like the code they've seen, default to lots of `boolean` states: `isLoading` and `isError`, etc. I prefer union types:

```ts
const [submissionStatus, setSubmissionStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
```

so even if it makes some parts of the code a little more verbose, it allows for clearer state management.

It also tended to default to older versions of React or bad practices, like using a `onClick` handler for the form instead of the `action` attribute.

The CSS is extremely minimal, but overall I have to add something to the prompt or my `AGENTS.md` file to push the models to use more modern CSS like grid of logical properties.

### Overall

I hope the theme is clear - when dealing with a codebase, I use AI to help myself understand it, going slower at first so I can go fast later. For personal software, I may let an agent run without looking at any of the code, but for production software, I don't want to be out of the loop. With sufficient personal knowledge on the code, I leverage agents to more writing as I can judge their output better.

This task, unfortunately, didn't allow me to demonstrate how I use AI in my current role (making especially heavy use of skills), but I hope it does demonstrate my thoughts toward using AI as multiplier for own skills.


## Future Thoughts

For the `Survey`, a future change for `activeDraft: Submission` would likely be `activeDraft: [Submission]` as multiple drafts could exist for multiple team members, though the task clearly restrained this to one team member. The set out constraits of the project meant kept me from addressing these.

The frontend needs to provide much more user feedback for loading states, errors, and success. What should a user see when the request is successful? Should they be able to try again when there's an error?
