# ML01 Instructor guide: Welcome: AI, machine learning and where you start

Private. Keep this file out of the student folder.

**Objective.** By the end: you can say what artificial intelligence, machine learning and data science each mean, tell a rule a person writes from a rule a computer learns from examples, predict a rent on paper, and run a notebook cell. Your starting check tells the instructor where you begin.

**Question of the day.** Can a model predict a rent after seeing 120 homes?

**Where this is used.** Phones recognise your face, music apps suggest the next song and property agents predict a fair rent, and each of these learned from examples. Today you map the field, show where you are starting and make your first prediction. Which AI have you already used this week?

Prerequisite: START_HERE.md.

## The 180 minutes

| Minutes | Activity |
|---|---|
| 30 | welcome, the starting check on paper (STARTING_CHECK.pdf) and pairs set from it |
| 45 | Block A: the field and a prediction on paper |
| 15 | break away from screens |
| 50 | Block B: the first notebook and a ready-made prediction |
| 25 | Make: the independent task and the progress map |
| 15 | exit ticket, save, and an individual check with each learner |

Where it overruns: The starting check and laptop setup can run long. Collect the check after 15 minutes of writing, and keep Block B to the two print lines and the rent estimate if time runs short.

## Block A. A rule from examples

By week 8 you will build your own prediction project. Today it starts on paper. Twelve homes are on the board, each with its floor area and monthly rent. Home 13 has 50 square metres and no rent yet.

Ask for the prediction first: Write the monthly rent in UGX you expect for home 13, and one sentence on which rows helped you choose.

Correct result: Homes of 49 and 52 square metres rent for about UGX 290,000 and UGX 299,000, so a prediction near UGX 295,000 is sensible. You found a pattern in examples and used it on a home you had not seen. Your number is a prediction. Machine learning is a computer doing the same: it works out the rule from examples, where ordinary programming needs a person to write the rule. The rule it works out is called a model. Artificial intelligence is the wider goal of machines doing tasks we call intelligent, and machine learning is the main way people reach it today. Data science is the craft of getting a trustworthy answer out of data. This camp uses all three.

Investigate, with answers:

- Is a calculator that adds two numbers artificial intelligence? Answer: No. It follows one fixed rule a person wrote and learns nothing from examples.
- A chat assistant answers questions and writes stories. Where does it sit on the map? Answer: Inside artificial intelligence, built with machine learning. It learned patterns from a huge amount of text, and it can still be wrong.
- Which column of the homes table do we want to predict? Answer: rent_ugx. The area is known first, and the rent is what we predict.

Modify: A home of 140 square metres joins the table. Use the rows to predict its rent. Answer: Homes of 138 and 141 square metres rent for about UGX 540,000 and UGX 587,000, so a prediction near UGX 565,000 is sensible.

## Block B. Your first notebook

Open ML01.ipynb in Jupyter. Click the first code cell, a box where you type Python, and press Shift+Enter to run it. The first two lines are yours to read. Lines 3 to 8 are a ready-made model that was trained on 120 invented homes: run them without reading them. By session 13 you will understand every word.

Ask for the prediction first: Write what the first two lines will show. Then write whether you think the model's prediction for 50 square metres will be higher or lower than yours.

```python
print("Hello, data")
print(3 + 2)
import pandas as pd
from sklearn.linear_model import LinearRegression
homes = pd.read_csv("synthetic_homes.csv")
model = LinearRegression().fit(homes[["area_m2"]], homes["rent_ugx"])
pred = model.predict(pd.DataFrame({"area_m2": [50]}))[0]
print("Estimated rent for 50 square metres:", round(pred))
```

Correct result: The first line shows Hello, data and the second shows 5. print shows what sits inside its brackets, and the result appears under the cell. Quotation marks make Hello, data text, and 3 + 2 has none, so Python calculates. The last line shows the model's estimate, about UGX 309,260 a month. The model fitted a line to all 120 homes, so its prediction differs a little from a paper prediction made from twelve. You did the same job as the model, with fewer homes. In week 5 you build a model like this yourself, line by line. The homes are invented, so the estimate says nothing about real rents.

Investigate, with answers:

- Why does Hello, data sit inside quotation marks while 3 + 2 does not? Answer: Quotation marks tell Python the characters are text. Without them Python calculates.
- Your paper prediction and the model's prediction differ. Which one is right? Answer: Neither is certain. Both are predictions, and only the real rent would show the error.
- Does this model know anything about Kampala? Answer: No. It only knows the 120 invented rows in the file.

Modify: Change 50 to 100 and run the cell again. Answer: The estimate becomes about UGX 459,084.

```python
pred100 = model.predict(pd.DataFrame({"area_m2": [100]}))[0]
```

## Make: reference

```python
import pandas as pd
from sklearn.linear_model import LinearRegression
print("Amina")
print(7 + 4)
homes = pd.read_csv("synthetic_homes.csv")
model = LinearRegression().fit(homes[["area_m2"]], homes["rent_ugx"])
pred80 = model.predict(pd.DataFrame({"area_m2": [80]}))[0]
print(round(pred80))
# Paper prediction for 80 square metres: about 370000, near homes 4 and 11.
```

Build log entry to look for: ML01.ipynb with a nickname, 11, a rent estimate for 80 square metres beside a paper prediction, and three own-words definitions, reopened and saved. The starting check sheet is handed in.

## Misconceptions to listen for

- Artificial intelligence and machine learning are the same thing.
- A model that gives a number must be correct.
- I need to know programming before I can start.
- An error message means I broke the computer.

## Questions to ask, with expected answers

- What is the difference between writing a rule and machine learning? Expected: A person writes the rule in ordinary programming. In machine learning the computer works the rule out from examples.
- What did the model need before it could predict a rent? Expected: Examples: the 120 homes with their areas and rents.
- Why should we distrust the estimate? Expected: The homes are invented, and nobody has tested the model yet.

## Online version

For a hybrid group. The live class is 90 minutes on video with screen sharing. The learner finishes the build in their own time, about an hour. The full rules are in handbook/HYBRID_DELIVERY.md.

### Live clock, 90 minutes

| Minutes | Activity |
|---|---|
| 5 | Welcome, camera and sound check, and a notebook that opens |
| 35 | Block A, A rule from examples: predict, run, investigate. The Modify step moves to the build task. |
| 5 | Break away from the screen |
| 35 | Block B, Your first notebook: predict, run, investigate. The Modify step moves to the build task. |
| 10 | Close: say the exit sentence aloud, then the build task is set |

### After-class build task, about an hour

1. Modify, Block A (A rule from examples): A home of 140 square metres joins the table. Use the rows to predict its rent.
2. Modify, Block B (Your first notebook): Change 50 to 100 and run the cell again.
3. Make: In a new code cell print your nickname and the result of 7 + 4. In another cell estimate the rent for 80 square metres, and write your paper prediction beside it in a text cell. In a third cell, a text cell, write one sentence each on artificial intelligence, machine learning and data science in your own words. Save as ML01.ipynb, close it and reopen it. On your progress map, write one topic you love, such as football, music or farming. It will grow into your project. With the instructor, read AI_USE_POLICY.md: in weeks 1 to 6 all core work is your own, with no AI-generated solutions.

When you finish, write two sentences: what you changed and how you checked it. Add a build log entry. Send a photo of your work or the notebook by the route the organiser sets, before the next class.

### Next class

In the next class recall, ask: What is the difference between writing a rule and machine learning? Expected: A person writes the rule in ordinary programming. In machine learning the computer works the rule out from examples.

## Build log and feedback

Look at what each of the five learners saved and note one strength and one next step for each. Share them kindly and privately. Nothing is scored or ranked. Visit every learner, not only volunteers. Keep this guide private. Numeric results come from reference_values.json; explanations and show-and-tells need your judgement.
