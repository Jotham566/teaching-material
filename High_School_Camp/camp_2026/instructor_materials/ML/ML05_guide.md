# ML05 Instructor guide: Lists, dictionaries and loops

Private. Keep this file out of the student folder.

**Objective.** By the end: you can read a list position, a slice and a dictionary key, add to a list with append, and trace a loop that adds up values and builds a new list.

**Question of the day.** How do I repeat one calculation for every item in a list?

**Where this is used.** A football league table is a list of teams with points, and a program loops over it to add up every match. Your mobile money statement works the same way. What would you loop over in your favourite sport?

Prerequisite: ML04 Decisions and a hand-written flower rule.

## The 180 minutes

| Minutes | Activity |
|---|---|
| 10 | Recall: retrieve yesterday, three questions on paper |
| 50 | Block A: predict, run, investigate, modify |
| 15 | Break away from screens |
| 50 | Block B: predict, run, investigate, modify |
| 40 | Make: the independent task and the project journal |
| 15 | Exit ticket, save, and an individual check with each learner |

## Block A. Lists and dictionaries

A tuck shop keeps three prices in a list and one product in a dictionary.

Ask for the prediction first: Predict what prints. Which number is prices[0], and what will the list look like after append?

```python
prices = [1000, 2000, 3000]
product = {"name": "Juice", "price": 2000}
first = prices[0]
juice_price = product["price"]
print(first, juice_price, len(prices))
prices.append(4000)
print(prices)
print(prices[-1], prices[1:3])
print(2000 in prices)
```

Correct result: The first line prints 1000 2000 3. Square brackets after a list give the item at that index, and the first index is 0. Square brackets after a dictionary give the value for that key. len counts the items in a list. append adds 4000 to the end, so the list becomes [1000, 2000, 3000, 4000]. Index -1 counts from the end and gives 4000. The slice prices[1:3] starts at position 1 and stops before position 3, so it gives [2000, 3000]. in asks whether a value is somewhere in the list, and the last line prints True.

Investigate, with answers:

- Why is prices[0] the first price? Answer: Python counts positions from 0.
- What happens if you ask for prices[10]? Answer: An IndexError. After append the list has positions 0 to 3 only.
- What does prices[0:2] give? Answer: [1000, 2000], the items at positions 0 and 1.

Modify: Print the last price using index -1. Answer: prices[-1] gives 4000.

```python
last = prices[-1]
```

## Block B. A loop that adds

Run the loop and follow how total grows after each pass.

Ask for the prediction first: Predict every line printed.

```python
prices = [1000, 2000, 3000]
total = 0
doubled = []
for price in prices:
    doubled.append(price * 2)
    total += price
print(doubled)
print(total)
for day in range(1, 4):
    print("Day", day)
```

Correct result: The cell prints [2000, 4000, 6000], then 6000, then Day 1, Day 2 and Day 3. for price in prices takes one item at a time and runs the indented lines for it. doubled starts as an empty list and append adds one answer on each pass. total starts at 0 and grows by the item each pass: 1000, then 3000, then 6000. total += price is a short way to write total = total + price. range(1, 4) gives the numbers 1, 2 and 3, stopping before 4.

Investigate, with answers:

- What is total after the second pass? Answer: 3000, which is 1000 plus 2000.
- What goes wrong if total = 0 is moved inside the loop? Answer: total restarts at 0 on every pass, so only the last item remains.
- What numbers does range(3) give? Answer: 0, 1 and 2. With one number, range starts at 0 and stops before that number.

Modify: Change the list to [1500, 2500] and run the loop again. Answer: The final total is 4000.

```python
prices = [1500, 2500]
total = 0
for price in prices:
    total += price
```

## Make: reference

```python
values = [2, 4, 6]
plus_one = []
for value in values:
    plus_one.append(value + 1)
print(plus_one)
item = {"name": "Book", "stock": 8}
print(item["stock"])
for number in range(1, 6):
    print(number)
lengths = [1.4, 1.4, 4.7, 4.5, 4.9, 6.0, 5.1, 5.9]
short = 0
for length in lengths:
    if length < 2.5:
        short += 1
print(short)
# [3, 5, 7], then 8, then 1 to 5, then 2 short petals.
```

Build log entry to look for: ML05.ipynb with the list [3, 5, 7], the stock 8, the numbers 1 to 5, and the count 2.

## Misconceptions to listen for

- The first item is at position 1.
- A dictionary keeps its values in a position order.
- A loop changes the original list.
- range(1, 4) includes 4.
- A slice [1:3] includes position 3.

## Questions to ask, with expected answers

- What does position 0 mean? Expected: The first item in the list.
- Where should total = 0 go? Expected: Before the loop, so it starts once.

## Online version

For a hybrid group. The live class is 90 minutes on video with screen sharing. The learner finishes the build in their own time, about an hour. The full rules are in handbook/HYBRID_DELIVERY.md.

### Live clock, 90 minutes

| Minutes | Activity |
|---|---|
| 5 | Recall: three questions on paper, then say the answers aloud |
| 35 | Block A, Lists and dictionaries: predict, run, investigate. The Modify step moves to the build task. |
| 5 | Break away from the screen |
| 35 | Block B, A loop that adds: predict, run, investigate. The Modify step moves to the build task. |
| 10 | Close: say the exit sentence aloud, then the build task is set |

### After-class build task, about an hour

1. Modify, Block A (Lists and dictionaries): Print the last price using index -1.
2. Modify, Block B (A loop that adds): Change the list to [1500, 2500] and run the loop again.
3. Make: Make the list [2, 4, 6] and use a loop with append to build a new list of each value plus 1. Make a dictionary with the keys name and stock and print the stock. Use range to print the numbers 1 to 5. Then loop over the eight petal lengths 1.4, 1.4, 4.7, 4.5, 4.9, 6.0, 5.1, 5.9 and count how many are below 2.5 with +=.

When you finish, write two sentences: what you changed and how you checked it. Add a build log entry. Send a photo of your work or the notebook by the route the organiser sets, before the next class.

### Next class

In the next class recall, ask: What does position 0 mean? Expected: The first item in the list.

## Build log and feedback

Look at what each of the five learners saved and note one strength and one next step for each. Share them kindly and privately. Nothing is scored or ranked. Visit every learner, not only volunteers. Keep this guide private. Numeric results come from reference_values.json; explanations and show-and-tells need your judgement.
