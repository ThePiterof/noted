# Noted

Three threads a day. Some of the pigeons in them are lying. Mark every post true or false. Only one answer fits.

**Play:** https://thepiterof.github.io/noted/

Everyone gets the same three threads each day (4, 5 and 6 posts). "Ask your followers" turns a four-pigeon puzzle into the post itself, so the argument happens in the replies.

## How it works

- `js/logic.js`: writes the threads. Each is checked against every possible set of liars and thrown away unless exactly one fits. New kinds of claim go in `CLAIMS`.
- `js/pigeon.js`: the eight pigeons
- `js/main.js`: the page. `js/share.js`: links and posting.

The tests check a full year of threads.

## Run it yourself

There is nothing to build. The page needs a web server because it uses modules:

```bash
npm start
```

Then open http://localhost:8080. To run the tests:

```bash
npm test
```

There are no accounts and no server. Scores stay in your browser, and everything a shared link needs is in the link.
