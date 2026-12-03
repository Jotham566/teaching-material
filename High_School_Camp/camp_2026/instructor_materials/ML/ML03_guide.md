# ML03 Instructor guide: Arithmetic, converting text and handling errors

Private. Keep this file out of the student folder.

**Objective.** By the end: you can calculate with Python's arithmetic operators, convert between text and numbers, round a result, find the line an error points to, and use try and except so one bad value does not stop your program.

**Question of the day.** How do I turn the text of a price into a number I can calculate with?

**Where this is used.** Anything you type into a form arrives as text. The app has to turn it into a number before it can add, compare or charge, and it must not crash when someone types a letter. What should an app do when you type a letter where a price should go?

Prerequisite: ML02 Values, names and types.

## The 180 minutes

| Minutes | Activity |
|---|---|
| 10 | Recall: retrieve yesterday, three questions on paper |
| 50 | Block A: predict, run, investigate, modify |
| 15 | Break away from screens |
| 50 | Block B: predict, run, investigate, modify |
| 40 | Make: the independent task and the project journal |
| 15 | Exit ticket, save, and an individual check with each learner |

Where it overruns: Students spend longest on reading errors. Cut the extra operator practice before cutting the error routine.

## Block A. The arithmetic operators

Run the cell. Notice the difference the brackets make, then look at the second line of output.

Ask for the prediction first: Predict the numbers on both lines before you run.

```python
price = 3000
total = price * 4
share = price / 4
no_brackets = price - 500 * 2
with_brackets = (price - 500) * 2
print(total, share, no_brackets, with_brackets)
money = 10000
books = money // 3000
change = money % 3000
print(books, change, 2 ** 3)
```

Correct result: The first line prints 12000, 750.0, 2000 and 5000. + adds, - subtracts, * multiplies and / divides. Multiplication happens before subtraction, so the brackets change the answer from 2000 to 5000. Brackets are called parentheses. The second line prints 3, 1000 and 8. // divides and keeps only the whole number, so UGX 10000 buys 3 books at UGX 3000. % gives the remainder, which is the UGX 1000 change. ** raises a number to a power, so 2 ** 3 is 2 times 2 times 2.

Investigate, with answers:

- Why do 2000 and 5000 differ? Answer: Without brackets 500 * 2 happens first. With brackets 3000 - 500 happens first.
- Why is share 750.0 and not 750? Answer: Division with / always gives a float in Python.
- What do 7 // 2 and 7 % 2 give? Answer: 3 and 1. Two fits into seven 3 whole times with 1 left over.

Modify: Write the calculation for 3 books at UGX 3000 plus 2 pens at UGX 1000 in one line. Answer: 3 * 3000 + 2 * 1000 gives 11000.

```python
basket = 3 * 3000 + 2 * 1000
```

## Block B. Text becomes a number, and a number becomes text

A price and a quantity arrive as text from a form. Run the cell and read the results.

Ask for the prediction first: Predict the four lines. Can Python multiply text by text?

```python
# The price and the quantity came in as text
text_price = "12.5"
text_quantity = "4"
price = float(text_price)
quantity = int(text_quantity)
total = price * quantity
print(total)
print("Total: " + str(total))
print(round(10 / 3, 2))
try:
    bad = float("12,5")
except ValueError:
    bad = None
    print("Could not read 12,5")
```

Correct result: The cell prints 50.0, then Total: 50.0, then 3.33, then Could not read 12,5. float turns the text 12.5 into a decimal number and int turns the text 4 into a whole number. str turns a number back into text, so plus can join it to other text. round(10 / 3, 2) keeps two decimal places. The line starting with # is a comment, which Python ignores. float("12,5") raises a ValueError, because Python does not accept a comma inside a number. Without help that error would stop the cell, and the last line of the error message would name the problem. try runs the lines under it, and when one raises the error named after except, the except lines run instead. Here bad becomes None, Python's value for nothing, the cell prints Could not read 12,5, and the program carries on. Real data has bad values, so programs that read data use try and except to deal with them.

Investigate, with answers:

- Which line of an error message do you read first? Answer: The last line. It names the kind of error and what went wrong.
- What would happen to the cell without try and except? Answer: It would stop at float("12,5") with a ValueError, and the lines below would never run.
- What happens with "Total: " + total, without str? Answer: A TypeError. Plus cannot join text to a number until str turns the number into text.

Modify: Change the text price to "20" and run the cell again. Answer: The total becomes 80.0.

```python
text_price = "20"
price = float(text_price)
total = price * quantity
```

## Make: reference

```python
money = 25000
price = int("3500")
books = money // price
change = money % price
print(f"{books} books and {change} shillings change")
# 7 books and 500 shillings change. Dividing by zero asks how many times zero fits into a number, and there is no answer.
try:
    second = int("abc")
except ValueError:
    second = None
    print("Not a price")
```

Build log entry to look for: ML03.ipynb with both predictions written first, 7 books and 500 shillings change, a sentence on division by zero, and a try and except that prints Not a price.

## Misconceptions to listen for

- Brackets are decoration.
- An error is a judgement about me.
- Text that looks like a number can be multiplied.
- // rounds to the nearest whole number.
- Plus can join text and a number.
- An error always has to stop the whole program.

## Questions to ask, with expected answers

- What is the difference between 12.5 and "12.5"? Expected: The first is a number. The second is text.
- Where do you start reading an error? Expected: At the last line, then the line number it names.
- What does % give? Expected: The remainder: what is left after dividing as many whole times as possible.
- When do the except lines run? Expected: Only when a line under try raises the error named after except.

## Online version

For a hybrid group. The live class is 90 minutes on video with screen sharing. The learner finishes the build in their own time, about an hour. The full rules are in handbook/HYBRID_DELIVERY.md.

### Live clock, 90 minutes

| Minutes | Activity |
|---|---|
| 5 | Recall: three questions on paper, then say the answers aloud |
| 35 | Block A, The arithmetic operators: predict, run, investigate. The Modify step moves to the build task. |
| 5 | Break away from the screen |
| 35 | Block B, Text becomes a number, and a number becomes text: predict, run, investigate. The Modify step moves to the build task. |
| 10 | Close: say the exit sentence aloud, then the build task is set |

### After-class build task, about an hour

1. Modify, Block A (The arithmetic operators): Write the calculation for 3 books at UGX 3000 plus 2 pens at UGX 1000 in one line.
2. Modify, Block B (Text becomes a number, and a number becomes text): Change the text price to "20" and run the cell again.
3. Make: A learner has UGX 25000. An exercise book costs UGX 3500, and the price arrives as the text "3500". Convert it with int, then work out how many books she can buy with // and her change with %. Print one sentence with an f-string, such as 7 books and 500 shillings change. Predict both numbers before you run. Then explain why nobody can divide by zero. Last, a second price arrives as the text "abc". Use try and except so that converting it prints Not a price instead of stopping the cell.

When you finish, write two sentences: what you changed and how you checked it. Add a build log entry. Send a photo of your work or the notebook by the route the organiser sets, before the next class.

### Next class

In the next class recall, ask: What is the difference between 12.5 and "12.5"? Expected: The first is a number. The second is text.

## Build log and feedback

Look at what each of the five learners saved and note one strength and one next step for each. Share them kindly and privately. Nothing is scored or ranked. Visit every learner, not only volunteers. Keep this guide private. Numeric results come from reference_values.json; explanations and show-and-tells need your judgement.
