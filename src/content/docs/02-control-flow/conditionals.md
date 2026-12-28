---
title: Conditionals
description: Control which code runs using if, elif, else, and comparison operators in Python 3.
sidebar:
  order: 1
---

Conditionals let your program make decisions based on whether an expression evaluates to `True` or `False`.

```python
score = 84

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
else:
    grade = "Needs review"

print(f"Score {score} -> Grade: {grade}")
```

Notice the **indentation** (4 spaces per level). Python uses indentation instead of curly braces to group code blocks together.

## Combining Conditions

Use `and`, `or`, and `not` to build clearer rules without nesting too many `if` statements:

```python
age = 17
has_permission = True

if age >= 18 or has_permission:
    print("You can join the coding workshop.")
else:
    print("Please ask a guardian for permission first.")
```

## Common Comparison Operators

| Operator | Meaning | Example |
| --- | --- | --- |
| `==` | Equal to | `x == 5` |
| `!=` | Not equal to | `x != 0` |
| `<` / `<=` | Less than (or equal) | `score <= 100` |
| `>` / `>=` | Greater than (or equal) | `age >= 18` |

:::caution[Watch out for `=` vs `==`]
A single `=` **assigns** a value to a variable. A double `==` **compares** two values. Mixing them up inside an `if` statement causes a `SyntaxError`.
:::

:::tip[Try it]
Write a short script that checks whether a `temperature` value (in °C) is freezing (`<= 0`), mild (`1` to `25`), or hot (`> 25`), and prints a clothing tip for each case.
:::
