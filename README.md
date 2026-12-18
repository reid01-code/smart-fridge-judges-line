# smart-fridge-judges-line


A tiny TypeScript program that validates and emits exactly one sentence: the deadpan family group-chat message a smart fridge sends after the fourth 2 AM door opening. It enforces a single sentence, printable ASCII, required topic phrases, and a spelled-out visit count before writing `entry.txt`.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
