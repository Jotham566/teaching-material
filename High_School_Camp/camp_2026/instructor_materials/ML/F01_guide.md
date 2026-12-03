# F01 Numbers, names and predicting Python output

Week 1, fourth teaching day. Complete ML03 first.

**Today's question.** Can I predict every line Python prints before I run it?

**Where this is used.** A good programmer reads code and predicts its output before pressing run. A mobile money app keeps an amount, a name and a date in named boxes, and each one must be right. Can you predict every line before it runs?

## Words for today

| Word | What it means | Think of it like this |
|---|---|---|
| remainder | What is left over after dividing as many whole times as possible. | The change after buying as many pens as you can. |
| name | A label that points to a value. | A tag on a box. |
| top to bottom | Python reads one line after another and does not look ahead. | Reading a recipe in order. |
| update | Giving an existing name a new value. | Crossing out a price and writing a new one. |
| method | An action a value carries out, written after a dot, such as text.strip(). | Asking a tailor to shorten a sleeve. |
| prediction on paper | Writing what you expect before you run. | Predicting the match score before kick-off. |

## Learn the idea

Python reads instructions from the top to the bottom, one at a time. A name points to a value. Changing a name does not change a result that was already calculated. Every value has a type: int, float, str or bool. The text in quotation marks is a string even when it looks like a number, and int or float turns it into a number. // gives the whole number of times one number fits into another and % gives the remainder. / always gives a float. An f-string puts values inside a sentence. Text from a form often carries stray spaces and commas. A string has methods, actions written after a dot: strip() removes spaces at both ends, replace(",", "") swaps every comma for nothing, and lower() makes every letter small. Each method gives back a new string and leaves the old one unchanged.

## Start on paper

Draw pens labelled UGX 1,000 each. You have UGX 4,500. How many pens can you buy, and what change is left? Work it out on paper: 4 pens and UGX 500 change. Your money arrives from a form as the text " 4,500 ", with spaces and a comma. Then write on paper every line the code below will print, before you run it.

## Worked example

```python
money = " 4,500 "
clean = money.strip().replace(",", "")
print(clean, "PEN".lower())
price = 1000
cash = int(clean)
pens = cash // price
change = cash % price
print(type(money), type(cash))
print(pens, change)
print(f"{pens} pens and {change} shillings change")
price = 1500
print(pens)
pens = cash // price
print(pens, cash / price)
```

Run it, then compare: Line one: 4500 pen, because strip removed the spaces, replace removed the comma and lower made PEN small. Line two: <class 'str'> <class 'int'>, because the quoted money is text until int converts the cleaned copy. Line three: 4 and 500. Line four: 4 pens and 500 shillings change. Line five: still 4, because pens was worked out before the price changed. Line six: 3 and 3.0, because / always gives a float.

## Your turn

In a new code cell: a book costs UGX 3500 and your money arrives as the text " 20,000". Clean it with strip and replace, convert it, work out how many books you can buy and the change, and print both in one f-string sentence. Change the price to 4000 and recalculate. In a text cell explain why the old number of books did not change until you recalculated it. Save F01.ipynb.

Run all cells from the top, save, close and reopen. Show the instructor your output and explanation.

## Tutor pacing

10 minutes recall; 20 minutes paper example; 20 minutes run the code slowly together; 10 minutes break; 30 minutes learner variation; 20 minutes individual explanation and repair; 10 minutes save and exit check. Total 120. Visit all five learners and ask what each symbol and unit means before asking them to change it.

Reference: 5 books and 2500 shillings change, then 5 books and 0 shillings change. A calculation runs when its line runs and it does not update by itself. Ask the learner to point to the changed input and rerun from the first cell.

Repair: If int stops with a ValueError, the text has a comma or a letter in it. If a number looks stale, rerun the line that calculates it. Do not move on until the learner can predict every line.

Carry unfinished work into the next core session. Lab work goes in that week's build log. Give one strength and one next step.

## Online version

Foundation labs run online as designed: two hours live on video with screen sharing, with the same minutes as the tutor pacing above and a short break away from the screen. There is no extra build task. Unfinished work carries into the next core class. Ask each learner to share their screen at least three times, to say their paper prediction aloud before they run the code, and to hold up their notebook or paper to the camera. See handbook/HYBRID_DELIVERY.md.
