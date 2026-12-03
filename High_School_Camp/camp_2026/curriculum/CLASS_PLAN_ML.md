# Machine Learning: eight-week plan

Relative plan. Exact dates and holiday breaks are not confirmed. Core sessions propose 180 minutes including a 15-minute break; each ML lab proposes 120 minutes including a 10-minute break. Insert each lab after that week's third core session.

Two 45 to 60 minute practice blocks on non-class days are the starting allowance. The repeat-and-change task in each session is part of these blocks, not extra homework. Each class ends with one saved thing for the build log. There are no tests or marks.

Default clock for every session unless its guide says otherwise: 10 minutes recall: retrieve yesterday, three questions on paper; 50 minutes block a: predict, run, investigate, modify; 15 minutes break away from screens; 50 minutes block b: predict, run, investigate, modify; 40 minutes make: the independent task and the project journal; 15 minutes exit ticket, save, and an individual check with each learner.


## Week 1. Python and a first prediction (badge: First Prediction): sessions 01 to 03

Product of the week: A first prediction run, a small calculation notebook and F01.

Practice between classes: Change two quantities in the arithmetic example, predict the result on paper, run it and explain it.

Lab: ML03 then F01, Numbers, names and predicting Python output.

### ML01. Welcome: AI, machine learning and where you start

By the end: you can say what artificial intelligence, machine learning and data science each mean, tell a rule a person writes from a rule a computer learns from examples, predict a rent on paper, and run a notebook cell. Your starting check tells the instructor where you begin.

Exercise and build log entry: In a new code cell print your nickname and the result of 7 + 4. In another cell estimate the rent for 80 square metres, and write your paper prediction beside it in a text cell. In a third cell, a text cell, write one sentence each on artificial intelligence, machine learning and data science in your own words. Save as ML01.ipynb, close it and reopen it. On your progress map, write one topic you love, such as football, music or farming. It will grow into your project. With the instructor, read AI_USE_POLICY.md: in weeks 1 to 6 all core work is your own, with no AI-generated solutions.

Online version: 90 minutes live (5 minutes welcome, camera and sound check, and a notebook that opens, 35 minutes Block A (A rule from examples), 5 minutes break away from the screen, 35 minutes Block B (Your first notebook), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML02. Values, names and types

By the end: you can create whole numbers, decimals, text and True or False values, join text, print a sentence with an f-string, and predict what happens when a name is given a new value.

Exercise and build log entry: A tuck shop sells exercise books. Store the item "Exercise book", a price of 1500, a quantity of 4 and in_stock as True. Print the total, the type of each of the four values, and one sentence made with an f-string, such as 4 x Exercise book = 6000 shillings. Change the quantity to 6, recalculate and print the sentence again. Write one sentence on why "1500" with quotation marks is different from 1500.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Four kinds of value), 5 minutes break away from the screen, 35 minutes Block B (A name keeps its value until you change it), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML03. Arithmetic, converting text and handling errors

By the end: you can calculate with Python's arithmetic operators, convert between text and numbers, round a result, find the line an error points to, and use try and except so one bad value does not stop your program.

Exercise and build log entry: A learner has UGX 25000. An exercise book costs UGX 3500, and the price arrives as the text "3500". Convert it with int, then work out how many books she can buy with // and her change with %. Print one sentence with an f-string, such as 7 books and 500 shillings change. Predict both numbers before you run. Then explain why nobody can divide by zero. Last, a second price arrives as the text "abc". Use try and except so that converting it prints Not a price instead of stopping the cell.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (The arithmetic operators), 5 minutes break away from the screen, 35 minutes Block B (Text becomes a number, and a number becomes text), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.


## Week 2. Python you need (badge: Python You Need): sessions 04 to 06

Product of the week: A flower rule, a loop and a checked function, plus F02.

Practice between classes: Change the function inputs, test zero and one ordinary value, and trace a loop over three items.

Lab: ML06 then F02, Lists, vectors and NumPy arrays.

### ML04. Decisions and a hand-written flower rule

By the end: you can write an if, elif and else decision, combine questions with and, or and not, test a rule at its boundary, and measure how often a simple rule is right, its accuracy.

Exercise and build log entry: A ticket costs UGX 5000. Write a decision that prints Buy when the budget is at least 5000 and seats_left is more than 0, and Save otherwise. Test budgets of 4999, 5000 and 5001 with 3 seats left, then 5001 with 0 seats left. Then say how many of the eight flowers your flower rule names correctly.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (A decision with if and else), 5 minutes break away from the screen, 35 minutes Block B (A rule that names a flower), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML05. Lists, dictionaries and loops

By the end: you can read a list position, a slice and a dictionary key, add to a list with append, and trace a loop that adds up values and builds a new list.

Exercise and build log entry: Make the list [2, 4, 6] and use a loop with append to build a new list of each value plus 1. Make a dictionary with the keys name and stock and print the stock. Use range to print the numbers 1 to 5. Then loop over the eight petal lengths 1.4, 1.4, 4.7, 4.5, 4.9, 6.0, 5.1, 5.9 and count how many are below 2.5 with +=.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Lists and dictionaries), 5 minutes break away from the screen, 35 minutes Block B (A loop that adds), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML06. Functions and checks that fail loudly

By the end: you can write a function that returns a result, give a parameter a default value, call it with named arguments, and check it against known answers with assert.

Exercise and build log entry: Define double(number) so it returns twice its input. Check double(4), double(0) and double(-2) with assert. Then define price_with_fee(price, fee=500) that adds the fee to the price. Check it with assert twice: once with the default fee, and once with the keyword argument fee=0. Save the notebook and run all cells from the top.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (A function and an assert), 5 minutes break away from the screen, 35 minutes Block B (The flower rule as a function), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.


## Week 3. Tables and statistics (badge: Data Detective): sessions 07 to 09

Product of the week: A described table, a revenue column and summary numbers, plus F03.

Practice between classes: Compare mean and median before and after an extreme value. Keep a note on the units.

Lab: ML09 then F03, Variation, proportions and probability.

### ML07. Tables and reading a CSV file

By the end: you can read a CSV file into a pandas table and say how many rows and columns it has.

Exercise and build log entry: Read synthetic_homes.csv. Show its first rows and its shape. Say what each row stands for and what unit rent_ugx is in.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Build a small table), 5 minutes break away from the screen, 35 minutes Block B (Read the practice shop file), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML08. Select, filter and calculate new columns

By the end: you can pick a column, keep rows that meet a condition, add a revenue column and total it by item.

Exercise and build log entry: Keep the rows with units of at least 3. Calculate the total units and the mean units per row. Say why these two numbers are different quantities.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Select and filter), 5 minutes break away from the screen, 35 minutes Block B (A revenue column and totals by item), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML09. Mean, median, range and proportions

By the end: you can calculate the mean, median, range and a proportion, and say which one an extreme value moves most.

Exercise and build log entry: Compare 12 successes out of 20 attempts with 15 out of 50. Calculate each percentage and explain why the larger count does not have to mean the better rate.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Typical value and spread), 5 minutes break away from the screen, 35 minutes Block B (One extreme value and a proportion), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.


## Week 4. Clean, chart, question (badge: Clean and Chart): sessions 10 to 12

Product of the week: Your first chart and a project question, plus F04.

Practice between classes: Finish the cleaning log and labelled charts. Rerun your first-chart notebook; write two findings and one limitation.

Lab: ML11 then F04, Matrices, weighted sums and slope.

### ML10. Cleaning without hiding evidence

By the end: you can count missing values and duplicates, remove an exact duplicate on a copy, and save a cleaning log.

Exercise and build log entry: Write a cleaning log for this table: four raw rows, one removed duplicate and one remaining missing price. Save it as my_log.csv and read it back. Explain why replacing the missing price with 0 would change its meaning.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Count the problems), 5 minutes break away from the screen, 35 minutes Block B (Save a cleaning log), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML11. Charts that show what the numbers say

By the end: you can draw a labelled bar chart, a histogram and a box plot, and write one finding and one limitation.

Exercise and build log entry: Make the same bar chart for the values 6, 9 and 4 for Book, Pen and Juice. Write one finding with a number and one limitation. Say which chart type you would use for daily rainfall, and why.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (A bar chart of revenue), 5 minutes break away from the screen, 35 minutes Block B (A histogram and a box plot), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML12. Show your first chart and choose your project question

By the end: you can load a table, check it, total it, chart it, write two findings and a limitation, and ask one prediction question a table could answer.

Exercise and build log entry: In ML12.ipynb report the row count, the revenue by item, one chart, two findings and one limitation, and record your missing-value check. Run all cells from a restarted kernel and save. Add your three-sentence project question. Start from the topic on your progress map and pick the supplied table that fits it best. If none fits, say so; real public data is used only after you and the instructor have read its licence.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (The first-chart skeleton), 5 minutes break away from the screen, 35 minutes Block B (Write your project question), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.


## Week 5. Baselines and a line (badge: Baseline Breaker): sessions 13 to 15

Product of the week: A baseline and a fitted line with their errors compared.

Practice between classes: Explain the baseline and check one prediction error by hand.

### ML13. Features, targets and an honest baseline

By the end: you can name the features and the target in a table, and calculate a baseline error that any model must beat.

Exercise and build log entry: For training values [2000, 4000, 6000], find the baseline prediction for a new item. If its real value is 5000, calculate the absolute error. Name one leaked feature if you were predicting a selling price.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (The baseline prediction), 5 minutes break away from the screen, 35 minutes Block B (Open the session 1 model), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML14. Predicting a number with linear regression

By the end: you can draw a line by hand, measure its error, and compare it with the line linear regression fits.

Exercise and build log entry: Use X = [[10], [20], [30], [40]] and y = [100, 200, 300, 400]. Fit a line and predict at 35. Explain in your own words what X, y, fit and predict mean, and why predicting at 1000 is risky.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Draw a line by hand, measure the error), 5 minutes break away from the screen, 35 minutes Block B (Let scikit-learn fit the line), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML15. A complete regression experiment

By the end: you can split data, fit a model and a baseline on the training part, and compare their errors on a test set.

Exercise and build log entry: Run the experiment, record the two errors, and say whether the model beats the baseline on the test set. Keep the split as it is. Do not keep changing random_state to get a better score.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Split the homes), 5 minutes break away from the screen, 35 minutes Block B (Baseline against model), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.


## Week 6. Trees and fair comparisons (badge: Fair Judge): sessions 16 to 18

Product of the week: A tree compared fairly with the plain guess on held-back data.

Practice between classes: Finish ML18. Explain one split or model mistake and repair the method.

### ML16. Predicting a category with a decision tree

By the end: you can train a small decision tree on iris, read its first question, and compare its accuracy with a baseline and with the hand rule from session 4.

Exercise and build log entry: Convert both accuracies to percentages. Name the target and one feature. Explain why species code 2 is not twice species code 1.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Train a tree and draw it), 5 minutes break away from the screen, 35 minutes Block B (Back to the hand rule), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML17. Mistakes, overfitting and fair comparisons

By the end: you can read a confusion matrix, spot an overfitted tree from its training and test scores, and explain why the test set must stay untouched until the end.

Exercise and build log entry: Draw the 2 by 2 matrix for the toy labels and label both axes. Count the right and the wrong predictions. Explain why trying many settings against the test set weakens it.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Read a confusion matrix), 5 minutes break away from the screen, 35 minutes Block B (The tree that remembered), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML18. A fair comparison: does your model beat the baseline?

By the end: you can split data into a training set, a validation set and a test set, choose a final model on the validation set only, and report one test result with its limits.

Exercise and build log entry: Save ML18.ipynb with: the split sizes, the baseline, two validation scores, the chosen max_depth, the test accuracy, the confusion matrix and two limitations. Explain your decision without claiming that the highest score proves one max_depth is best in general.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (A three-way split), 5 minutes break away from the screen, 35 minutes Block B (Choose on validation, test once), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.


## Week 7. Your project (badge: Project Builder): sessions 19 to 21

Product of the week: An approved plan, a baseline and a compared model.

Practice between classes: Build the approved project incrementally. Save your independent attempt before any supervised AI critique.

### ML19. Project data and a safe plan

By the end: you can describe a supplied dataset, spot a leakage column, and write a seven-heading project plan the instructor can approve.

Exercise and build log entry: Write PROJECT_PLAN.md using the seven headings. Name one leakage column and exclude it. Start from the topic on your progress map and choose the supplied dataset that fits it best. Real public data is used only after you and the instructor have read its licence. Ask the instructor to approve the scope before you build.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Tour the fares data), 5 minutes break away from the screen, 35 minutes Block B (A plan needs seven headings), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML20. Build the project baseline

By the end: you can split data into a training set, a validation set and a test set, fit a baseline on the training set only, and draw one descriptive chart.

Exercise and build log entry: Complete the three-way split, the baseline and one labelled chart for your own project dataset. Save the notebook, your data dictionary and the cleaning log. If no cleaning was needed, record the checks that found nothing.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Split and fit the baseline), 5 minutes break away from the screen, 35 minutes Block B (One descriptive chart), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML21. Compare, explain and critique

By the end: you can compare candidate models on the same validation set, explain why one feature is excluded, and check a coding assistant's advice with tests.

Exercise and build log entry: Add model code, the validation error and a short decision to project.ipynb. Ask a partner to name your target and baseline from the notebook alone. Record any assistance in AI_USE_LOG.md or write No AI assistance used.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (A fair comparison), 5 minutes break away from the screen, 35 minutes Block B (Check an assistant's advice), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.


## Week 8. Hand over (badge: Showcase): sessions 22 to 24

Product of the week: The final run, the report and the parent showcase.

Practice between classes: Rerun and save the project at session 22; rehearse your talk and a small code change.

### ML22. Final evaluation: your project, ready to share

By the end: you can run the final evaluation on the test set once, report it separately from validation, and share a project that reruns from a restarted kernel.

Exercise and build log entry: Use the project checklist. Reopen all your files. Save project.ipynb, your data dictionary and report.pdf or report.docx together in your project folder, and share the folder with the instructor by the route in START_HERE.md.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Run the final evaluation once), 5 minutes break away from the screen, 35 minutes Block B (The handover checklist), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML23. Explain the project to a parent

By the end: you can explain your project in five minutes with five slides, one demonstration, one chart and one limit, without jargon.

Exercise and build log entry: Practise defining prediction, feature and target without jargon. Save a screenshot backup of your demonstration and disclose any AI assistance.

Online version: 90 minutes live (5 minutes recall, 35 minutes Block A (Five slides, five minutes), 5 minutes break away from the screen, 35 minutes Block B (Rehearse and receive feedback), 10 minutes close). After class, about an hour: the Modify steps and the Make task above, sent by the route the organiser sets.

### ML24. Parent showcase and next steps

By the end: you can present your project, explain one decision, try one small change live with no AI assistant open, and name your next learning goal.

Exercise and build log entry: Present your project, say who helped you, and choose one next learning goal. Keep your project folder and feedback after the camp.

Online version: hold the showcase in person. If a family cannot come, they join by video for a 90-minute live clock (see the instructor guide).


## Supporting material and delivery gates

Data: see data/DATA_DICTIONARY.md and data/sunrise/DATA_DICTIONARY.md. Policies in handbook/: AI_USE_POLICY.md, BUILD_LOG_AND_SHOWCASE.md, SHOWCASE_GUIDE.md. Run programme/preflight_stack.py on every laptop before day one. Pilot a Python foundations session and a pandas session with a beginner first. No school submission platform or online registration is deployed by this pack.
