---
title: Variables and Data Types
description: Store, update, and inspect values using Python variables and core built-in types.
sidebar:
  order: 2
---

A **variable** gives a name to a value so you can reuse and update it later in your program. In Python, you assign a value using the `=` operator.

```python
course = "Python Basics"
lessons_completed = 2
average_score = 94.5
is_enrolled = True

print(course)
print(lessons_completed, average_score, is_enrolled)
```

## Core Built-In Types

Python figures out a variable's type automatically when you assign a value. Use `type()` whenever you want to inspect it:

```python
count = 10            # int (whole number)
price = 4.99          # float (decimal number)
message = "Keep going" # str (text)
ready = False         # bool (True or False)

for value in (count, price, message, ready):
    print(f"{value!r} -> {type(value).__name__}")
```

## Updating and Converting Values

You can reassign a variable using its current value, or convert between types with `int()`, `float()`, and `str()`:

```python
score = 10
score += 5  # Same as: score = score + 5
print("Updated score:", score)

raw_age = "19"
next_year_age = int(raw_age) + 1
print(f"Next year you will be {next_year_age}.")
```

## Naming Guidelines

- Use `snake_case` for variable names (`student_name`, `total_price`).
- Start with a letter or underscore, never a digit.
- Choose descriptive names so the code reads like plain English.

:::tip[Try it]
Create three variables: `item_name`, `unit_price` (a float), and `quantity` (an int). Compute `total_cost = unit_price * quantity` and print a receipt line formatted to two decimal places using `f"{total_cost:.2f}"`.
:::
