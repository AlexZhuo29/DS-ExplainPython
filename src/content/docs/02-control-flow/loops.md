---
title: Loops
description: Repeat tasks cleanly using for loops, while loops, range(), break, and continue in Python 3.
sidebar:
  order: 2
---

Loops let you repeat an action without copying and pasting the same lines over and over.

## `for` Loops

Use a `for` loop when you already have a collection of items or a known number of repetitions:

```python
languages = ["Python", "SQL", "HTML"]

for index, language in enumerate(languages, start=1):
    print(f"{index}. {language}")
```

When you just want to count through numbers, combine `for` with `range()`:

```python
total = 0
for number in range(1, 6):  # 1, 2, 3, 4, 5
    total += number

print(f"Sum from 1 to 5 is {total}")
```

## `while` Loops

Use a `while` loop when you want to keep going **until** a condition changes:

```python
countdown = 3

while countdown > 0:
    print(f"{countdown}...")
    countdown -= 1

print("Lift off!")
```

:::caution[Avoid infinite loops]
Always make sure something inside a `while` loop moves its condition closer to `False` (like `countdown -= 1` above). If a script gets stuck, press `Ctrl + C` in your terminal to stop it.
:::

## `break` and `continue`

- `break` exits the loop immediately.
- `continue` skips the rest of the current iteration and jumps to the next one.

```python
numbers = [3, 0, -2, 7, 10]

for n in numbers:
    if n < 0:
        continue  # skip negative numbers
    if n == 7:
        print("Found target 7 — stopping early.")
        break
    print(f"Checking {n}")
```

:::tip[Try it]
Use a `for` loop with `range(1, 21)` to print only the **even** numbers from 1 to 20. Bonus: add up those even numbers and print the total at the end.
:::
