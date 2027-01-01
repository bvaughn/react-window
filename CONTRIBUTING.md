# Contributing

Thanks for your interest in contributing to this project!

## Please open an issue, not a pull request

This project doesn't accept pull requests from outside contributors. AI tools have made it easy to write a fix, so a well-written bug report is more useful to me than a patch. I'll review it and make the change myself if it's needed.

If you already have a fix, you're welcome to link to a branch on your fork in the issue.

## Bug reports need a real-world case

Please only report problems that you or someone else has actually run into. Every extra guard or edge case is code I have to maintain, so "this could theoretically happen" usually isn't enough.

In your own words, please include:

- What you were doing, and what went wrong
- The exact error or output
- The version you're using
- A link to a repro, if you can share one

Issues without this may be closed without detailed review.

## Feature requests

Please open an issue that describes your use case, so we can discuss it before any code is written.

## Local development

You can run the project locally to explore the code or try out your own changes. To get started:

```sh
pnpm install
```

### Running the documentation site locally

The documentation site is a great place to test pending changes. It runs on localhost port 3000 and can be started by running:

```sh
pnpm dev
```

### Running tests locally

To run unit tests locally:

```sh
pnpm test
```

### Updating assets

Some docs and examples are generated. To update them after making changes:

```
pnpm compile
pnpm prettier
pnpm lint
```
