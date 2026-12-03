# ML04 Instructor guide: Decisions and a hand-written flower rule

Private. Keep this file out of the student folder.

**Objective.** By the end: you can write an if, elif and else decision, combine questions with and, or and not, test a rule at its boundary, and measure how often a simple rule is right, its accuracy.

**Question of the day.** How often does a three-line rule name the right flower?

**Where this is used.** Apps decide with rules such as: if the balance is too low, refuse the payment. Botanists also tell flowers apart by measuring petals, and today you write a three-line rule that does it. How often will your rule be right?

Prerequisite: ML03 Arithmetic, converting text and handling errors.

## The 180 minutes

| Minutes | Activity |
|---|---|
| 10 | Recall: retrieve yesterday, three questions on paper |
| 50 | Block A: predict, run, investigate, modify |
| 15 | Break away from screens |
| 50 | Block B: predict, run, investigate, modify |
| 40 | Make: the independent task and the project journal |
| 15 | Exit ticket, save, and an individual check with each learner |

Where it overruns: The flower table can overrun. Fill in only the first four flowers together and let students finish the rest in the Make task.

## Block A. A decision with if and else

A student has UGX 10000 and an item costs UGX 8000. The shop sells it only when it is in stock. Run the cell, then change the values.

Ask for the prediction first: Predict the message and the three True or False values on the last line.

```python
budget = 10000
cost = 8000
in_stock = True
if cost <= budget and in_stock:
    message = "Buy it"
else:
    message = "Wait"
print(message)
day = "Saturday"
weekend = day == "Saturday" or day == "Sunday"
print(weekend, cost != budget, not in_stock)
```

Correct result: The cell prints Buy it, then True True False. cost <= budget is a comparison and its answer is True, which is a Boolean. and gives True only when both sides are True. or gives True when at least one side is True. not turns True into False and False into True. != asks whether two values are different. if runs the indented lines when its question is True and else runs them when it is False. The four spaces at the start of the lines are indentation.

Investigate, with answers:

- What is the answer to 5000 >= 5000? Answer: True. >= means at least.
- What does = do compared with ==? Answer: = stores a value under a name. == asks whether two values are equal.
- Is day == "Sunday" or day == "Saturday" True on a Monday? Answer: False. Neither side is True, so or gives False.

Modify: Set in_stock to False and run the decision again. Answer: The message is Wait, because and needs both sides to be True.

```python
in_stock = False
if cost <= budget and in_stock:
    message = "Buy it"
else:
    message = "Wait"
```

## Block B. A rule that names a flower

The iris data records flowers of three species. Petal length helps tell them apart. Run the rule for one flower, then try the others on the table.

Ask for the prediction first: Look at the rule. Predict which species it names for a petal length of 4.7 centimetres.

```python
petal_length = 4.7
if petal_length < 2.5:
    prediction = "setosa"
elif petal_length < 4.8:
    prediction = "versicolor"
else:
    prediction = "virginica"
print(prediction)
```

Correct result: The cell prints versicolor. elif asks a second question only when the first answer was False. Try the eight petal lengths. The true species are setosa twice, versicolor three times and virginica three times. The rule gets seven right and misses the 4.9 flower.

Investigate, with answers:

- Which of the eight flowers does the rule get wrong? Answer: The one with petal length 4.9. It is versicolor, and the rule says virginica.
- How would you move the rule so that 4.9 is right? Answer: Raise the 4.8 limit to 5.0. Then check whether the 5.1 flower is still right.
- What is the accuracy on these eight flowers? Answer: 7 right out of 8, which is 87.5%.

Modify: Set petal_length to 4.9 and run the rule. Answer: It prints virginica, which is wrong for this flower.

```python
petal_length = 4.9
if petal_length < 2.5:
    prediction = "setosa"
elif petal_length < 4.8:
    prediction = "versicolor"
else:
    prediction = "virginica"
```

## Make: reference

```python
budget = 5000
seats_left = 3
if budget >= 5000 and seats_left > 0:
    decision = "Buy"
else:
    decision = "Save"
print(decision)
# 4999 gives Save; 5000 and 5001 give Buy; 5001 with 0 seats gives Save. The flower rule is right for 7 of 8 flowers.
```

Build log entry to look for: ML04.ipynb with the ticket decision tested in four cases and the flower count 7 out of 8.

## Misconceptions to listen for

- If a rule is right on a few examples it is right everywhere.
- A single = tests equality.
- The lines after if run even when the answer is False.
- and is True when either side is True.

## Questions to ask, with expected answers

- Why test 4999, 5000 and 5001? Expected: The change happens at the boundary, and boundaries are where rules break.
- What does the flower rule teach us about prediction? Expected: Even a simple rule is wrong sometimes, so every rule needs counting on examples.

## Online version

For a hybrid group. The live class is 90 minutes on video with screen sharing. The learner finishes the build in their own time, about an hour. The full rules are in handbook/HYBRID_DELIVERY.md.

### Live clock, 90 minutes

| Minutes | Activity |
|---|---|
| 5 | Recall: three questions on paper, then say the answers aloud |
| 35 | Block A, A decision with if and else: predict, run, investigate. The Modify step moves to the build task. |
| 5 | Break away from the screen |
| 35 | Block B, A rule that names a flower: predict, run, investigate. The Modify step moves to the build task. |
| 10 | Close: say the exit sentence aloud, then the build task is set |

### After-class build task, about an hour

1. Modify, Block A (A decision with if and else): Set in_stock to False and run the decision again.
2. Modify, Block B (A rule that names a flower): Set petal_length to 4.9 and run the rule.
3. Make: A ticket costs UGX 5000. Write a decision that prints Buy when the budget is at least 5000 and seats_left is more than 0, and Save otherwise. Test budgets of 4999, 5000 and 5001 with 3 seats left, then 5001 with 0 seats left. Then say how many of the eight flowers your flower rule names correctly.

When you finish, write two sentences: what you changed and how you checked it. Add a build log entry. Send a photo of your work or the notebook by the route the organiser sets, before the next class.

### Next class

In the next class recall, ask: Why test 4999, 5000 and 5001? Expected: The change happens at the boundary, and boundaries are where rules break.

## Build log and feedback

Look at what each of the five learners saved and note one strength and one next step for each. Share them kindly and privately. Nothing is scored or ranked. Visit every learner, not only volunteers. Keep this guide private. Numeric results come from reference_values.json; explanations and show-and-tells need your judgement.
