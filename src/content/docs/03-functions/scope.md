---
title: Function Scope
description: Understand local, enclosing, global, and built-in scope (LEGB) in Python 3 functions.
sidebar:
  order: 1
---

**Scope** describes where a variable can be read or changed in your program. Keeping variables scoped tightly inside functions makes bugs much easier to spot.

## Local vs. Global Scope

A variable created **inside** a function is local to that function. A variable created at the top level of a file is global.

```python
site_name = "Python Learning Guide"  # global variable

def greet(learner):
    message = f"Welcome to {site_name}, {learner}!"  # local variable
    return message

print(greet("Sam"))
print(site_name)  # Works — global scope
# print(message)  # Raises NameError — local to greet()
```

## Shadowing a Variable

Assigning to a variable name inside a function creates a **new local variable** instead of changing the global one:

```python
count = 10

def reset_local():
    count = 0  # local variable only
    print("Inside function:", count)

reset_local()
print("Outside function:", count)
```

Output:

```text
Inside function: 0
Outside function: 10
```

## Return Values Beat `global`

Rather than mutating global variables with the `global` keyword, pass values in as parameters and `return` the updated result:

```python
def add_points(current_score, points):
    return current_score + points

score = 10
score = add_points(score, 5)
print("New score:", score)
```

## The LEGB Lookup Rule

When Python looks up a variable name, it searches in this order:

1. **L**ocal — inside the current function
2. **E**nclosing — inside any outer wrapper function
3. **G**lobal — at the top level of the module
4. **B**uilt-in — Python's built-in names like `len`, `print`, and `range`

:::tip[Try it]
Write a function `calculate_discount(price, rate=0.1)` that keeps `discounted_price` local and returns it. Call it on a global `original_price = 50.0` and print both values to verify `original_price` did not change.
:::

Ready to test yourself? Try the interactive [Scope Practice Quiz](../practice-quiz/).
