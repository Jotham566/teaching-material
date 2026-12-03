# ML02 Instructor guide: Values, names and types

Private. Keep this file out of the student folder.

**Objective.** By the end: you can create whole numbers, decimals, text and True or False values, join text, print a sentence with an f-string, and predict what happens when a name is given a new value.

**Question of the day.** What kind of thing is each part of a sale?

**Where this is used.** A mobile money app keeps the amount as a number and the phone number as text. Mixing them up would cause real mistakes. What would go wrong if an app added two phone numbers together?

Prerequisite: ML01 Welcome: AI, machine learning and where you start.

## The 180 minutes

| Minutes | Activity |
|---|---|
| 10 | Recall: retrieve yesterday, three questions on paper |
| 50 | Block A: predict, run, investigate, modify |
| 15 | Break away from screens |
| 50 | Block B: predict, run, investigate, modify |
| 40 | Make: the independent task and the project journal |
| 15 | Exit ticket, save, and an individual check with each learner |

Where it overruns: Block A now covers four types. If time runs short, keep the f-string line in block B and set the len question as practice.

## Block A. Four kinds of value

A shop sells 3 bottles of mango juice at UGX 2000 each. Run the cell and read each line of output.

Ask for the prediction first: Predict the four lines the cell will print.

```python
price = 2000
quantity = 3
cost = price * quantity
item = "Mango"
in_stock = True
print(cost)
print(type(price), type(2500.5))
print(type("2000"), type(in_stock))
print(item + " juice", len(item))
```

Correct result: The cell prints 6000, then <class 'int'> <class 'float'>, then <class 'str'> <class 'bool'>, then Mango juice 5. price and quantity are variables. 2000 is an integer and 2500.5 is a float. The quoted 2000 is a string, which is text. True is a Boolean, a value that is either True or False, and session 4 uses it to make decisions. Plus joins two strings, and len counts the characters in a string. The equals sign stores the value on its right under the name on its left.

Investigate, with answers:

- Why is type("2000") a string? Answer: Quotation marks make it text. Python cannot multiply it like an amount of money.
- What does the equals sign do in cost = price * quantity? Answer: It calculates the right side first, then stores the answer under the name cost.
- What does len("Mango") count? Answer: The characters M, a, n, g and o, so it gives 5.

Modify: Change quantity to 5 and run the whole cell again. Answer: cost becomes 10000.

```python
quantity = 5
cost = price * quantity
```

## Block B. A name keeps its value until you change it

Run the cell and watch what the printed total does when quantity changes.

Ask for the prediction first: Predict every line printed. Will the second number change after quantity changes?

```python
price = 2500.5
quantity = 2
total = price * quantity
print(total)
quantity = 4
print(total)
total = price * quantity
print(total)
print(f"{quantity} items cost {total} shillings")
Total = 0
print(total, Total)
```

Correct result: The cell prints 5001.0, then 5001.0, then 10002.0, then 4 items cost 10002.0 shillings, then 10002.0 0. 2500.5 is a float. Changing quantity does not change total until the line that calculates total runs again. Python works from the top of the cell to the bottom. A string with f before its first quotation mark is an f-string: Python fills each pair of curly brackets with the value of the name inside. Capital letters matter, so Total and total are two different names. A name can use letters, digits and underscores. It cannot start with a digit or contain a space, so unit_price works and unit price does not.

Investigate, with answers:

- Why does the second print still show 5001.0? Answer: total was calculated when quantity was 2. Python does not recalculate by itself.
- What line makes the third number different? Answer: The second total = price * quantity line, which runs with quantity equal to 4.
- Why does the last line print two different numbers? Answer: Total with a capital T is a new name holding 0. total still holds 10002.0.

Modify: Set quantity to 10, recalculate total and print it with an f-string. Answer: It prints 10 items cost 25005.0 shillings.

```python
quantity = 10
total = price * quantity
sentence = f"{quantity} items cost {total} shillings"
```

## Make: reference

```python
item = "Exercise book"
price = 1500
quantity = 4
in_stock = True
total = price * quantity
print(total)
print(type(item), type(price), type(quantity), type(in_stock))
print(f"{quantity} x {item} = {total} shillings")
quantity = 6
total = price * quantity
print(f"{quantity} x {item} = {total} shillings")
# With quotation marks 1500 is a string, which is text and cannot be used as an amount.
```

Build log entry to look for: ML02.ipynb with the totals 6000 and 9000, the four types, two f-string sentences, and a sentence explaining the quotation marks.

## Misconceptions to listen for

- = asks whether two things are equal.
- Quotation marks around a number change nothing.
- Changing quantity changes total automatically.
- Total and total are the same name.

## Questions to ask, with expected answers

- What does the equals sign do? Expected: It stores the value on the right under the name on the left.
- Why is 5001.0 shown with a decimal point? Expected: Multiplying by a float gives a float.
- What does the f in front of an f-string do? Expected: It tells Python to replace each name in curly brackets with its value.

## Online version

For a hybrid group. The live class is 90 minutes on video with screen sharing. The learner finishes the build in their own time, about an hour. The full rules are in handbook/HYBRID_DELIVERY.md.

### Live clock, 90 minutes

| Minutes | Activity |
|---|---|
| 5 | Recall: three questions on paper, then say the answers aloud |
| 35 | Block A, Four kinds of value: predict, run, investigate. The Modify step moves to the build task. |
| 5 | Break away from the screen |
| 35 | Block B, A name keeps its value until you change it: predict, run, investigate. The Modify step moves to the build task. |
| 10 | Close: say the exit sentence aloud, then the build task is set |

### After-class build task, about an hour

1. Modify, Block A (Four kinds of value): Change quantity to 5 and run the whole cell again.
2. Modify, Block B (A name keeps its value until you change it): Set quantity to 10, recalculate total and print it with an f-string.
3. Make: A tuck shop sells exercise books. Store the item "Exercise book", a price of 1500, a quantity of 4 and in_stock as True. Print the total, the type of each of the four values, and one sentence made with an f-string, such as 4 x Exercise book = 6000 shillings. Change the quantity to 6, recalculate and print the sentence again. Write one sentence on why "1500" with quotation marks is different from 1500.

When you finish, write two sentences: what you changed and how you checked it. Add a build log entry. Send a photo of your work or the notebook by the route the organiser sets, before the next class.

### Next class

In the next class recall, ask: What does the equals sign do? Expected: It stores the value on the right under the name on the left.

## Build log and feedback

Look at what each of the five learners saved and note one strength and one next step for each. Share them kindly and privately. Nothing is scored or ranked. Visit every learner, not only volunteers. Keep this guide private. Numeric results come from reference_values.json; explanations and show-and-tells need your judgement.
