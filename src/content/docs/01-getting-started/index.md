---
title: Getting Started with Python
description: Run your first Python 3 script, print output to the terminal, and check your installed version.
sidebar:
  order: 1
---

Welcome to Python! Python 3 is known for clean, readable syntax that lets you focus on solving problems instead of wrestling with punctuation.

## Check Your Python Version

Open your terminal and confirm Python 3 is installed:

```bash
python3 --version
```

On Windows, you may need `python --version` or `py --version`.

## Your First Script

Create a file named `hello.py` and add the following code:

```python
name = "Ada"
year = 2026

print(f"Hello, {name}!")
print(f"Welcome to Python 3 in {year}.")
```

Run it from your terminal:

```bash
python3 hello.py
```

Expected output:

```text
Hello, Ada!
Welcome to Python 3 in 2026.
```

## Reading User Input

Programs become much more useful when they react to input. The `input()` function pauses the program, displays a prompt, and returns whatever the user typed as a **string** (`str`).

```python
favorite_language = input("What language are you learning? ")
print(f"Great choice! {favorite_language} is fun to build with.")
```

:::tip[Try it]
Modify `hello.py` so it asks the user for their name **and** one goal they want to build with Python, then prints both in a single f-string sentence.
:::

## Quick Checklist Before Moving On

- You can run a `.py` file with `python3 filename.py`.
- You understand that `print()` displays output in the terminal.
- You know how to insert variables inside strings with `f"..."`.

Next up: [Variables and Data Types](./variables/).
