**Context**:
Have you ever took a good look at a wooden chair? Well it is common sense that a wooden chair is made from wood which is from trees. Thinking about it that way, a tree is turned into a wooden chair. 
We already know that there are different classification of data based on what they are, but what if I want to change the data type of my data? Like what if i want to turn an integer into a float? This is where casting comes. Casting means to change the data type of a data. This is commonly seen in all programming languages because it would be very restrictive if a data can ONLY stay as a type of data. 

In Python, there are different functions for casting. (Don't worry about what functions are for now) They are often follow this formula:
$$NewDataType(Data)$$

```python
variable1 = 1
variable2 = True

print(float(variable1))

print(bool(variable1))

print(str(variable1))

print(int(variable2))
```

Here is the confusing part, some data types are not compatible with each other, so they can't be casted into each other. This is weird, but sometimes you can logic it out. For example, it makes sense that you can turn an integer to a float because they are both numbers of some form. You can also turn 2 specific integers into boolean: 0 and 1. Computers actually speak binary which is just 0 and 1s. 1 often means on while 0 means off, so it can be used to represent boolean. 1 represent True while 0 represents False.

```python
variable1 = 1
variable2 = 9.9999999999
print(float(variable1)) # This will print 1.0

print(int(variable2)) # This will print 9, it will just delete all decimals and it doesn't round which is a common mistake

print(bool(variable1)) # This will print True because 1 is True and 0 is False

```

You might ask yourself what happened to the .9999? This is another exception, different data types will take different about of space in your computer. It makes sense to put a small thing inside a big box, but it doesn't make sense to put big things into a small box. Integer is smaller than float because it doesn't have any decimal numbers, so it is easy to turn integer into a float. However, if you try to convert a float into an integer, the decimals will just be removed entirely as a result due to the space issue. Essentially, you are losing some values. 

It is ok to not know all of the type conversions because there is a lot of data types and it would not be a good use of time. You can always just search up how it will react when you do casting.

**Tasks**:
