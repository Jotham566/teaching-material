"""Machine Learning, sessions 1 to 6 and labs F01 and F02: authored concept slides, hero illustrations and speaker notes.

Figures come from figs_common.py. `at` places a slide: 0 before Block A, 1 before Block B, 2 after Block B.
"""

CONCEPTS = {}

FLOWER_LADDER = {'conds': [['petal_length < 2.5', 'prediction = "setosa"'], ['petal_length < 4.8', 'prediction = "versicolor"']], 'else_text': 'prediction = "virginica"', 'code': None}

# ------------------------------------------------------------------ session 1
CONCEPTS[1] = {
    'question': {'fig': 'ml_r3_pipeline', 'alt': 'Homes we know, a line fitted to them, and a prediction for a new home',
                 'say': 'Welcome to the camp. Here is the whole programme in one picture. On the left are one hundred and twenty homes. For each one we know the floor area and the rent. '
                        'In the middle a model fits a line through those dots. On the right a new home appears, fifty square metres, and we ask the model to predict its rent. '
                        'That number is a prediction. Today you make one on paper first, then you run the computer version in your own notebook. Session thirteen opens it up.'},
    'word_icons': {'artificial intelligence': 'gear', 'machine learning': ('ml_icon', {'kind': 'line'}), 'data science': 'magnifier', 'notebook': 'notebook', 'code cell': ('c_icon_cell',), 'prediction': 'home', 'model': ('ml_icon', {'kind': 'line'}), 'dataset': ('ml_icon', {'kind': 'grid'}), 'training': ('ml_r4_icon', {'kind': 'tr_table'}), 'algorithm': ('ml_r4_icon', {'kind': 'fit_arrow'})},
    'slides': [
        {'at': 'open', 'kind': 'wide', 'title': 'You already use machine learning every day', 'fig': 'c_everyday_ai',
         'points': ['Hands up: which of these did you use this week?'],
         'say': 'Before any code, look at this. Your phone opens when it sees your face. Maps warn you about traffic before you reach it. A ride app shows the fare before the boda arrives. '
                'A farm app can spot a sick cassava leaf from a photo, and a clinic system can flag a patient who needs a doctor first. Chat assistants answer questions.\n\n'
                'None of these was given a full list of rules by a person. Each one learned from many examples. That is machine learning, and in this camp you build small versions of it yourself. '
                'Hands up: which of these have you used this week? Which one surprises you?'},
        {'at': 'open', 'kind': 'wide', 'title': 'By the showcase you will have built these', 'fig': 'c_camp_outcomes',
         'points': ['Three practice models together, then one project of your own.'],
         'say': 'Here is where the eight weeks lead. Together we build three small models. One predicts the rent of a home from its size. One predicts a boda fare from the distance, the time of day and the rain. One names a flower from the size of its petals.\n\n'
                'Then you build your own project on a topic you love: football, music, farming, fashion, anything a table of data can describe. '
                'In week eight you show it to your family at the parent showcase, and you explain how well it works and where it can go wrong. What topic would you pick today?'},
        {'at': 'open', 'kind': 'wide', 'title': 'Eight weeks, one badge each week', 'fig': 'c_badge_journey',
         'points': ['Today earns your first badge: First Prediction.'],
         'say': 'This is the road. Each week has a badge on your progress map. Week one is First Prediction, and you earn it today. Week two is the Python you need. Weeks three and four turn you into a data detective who can clean data and draw charts.\n\n'
                'Weeks five and six are about building models and judging them fairly. Weeks seven and eight are your project and the showcase. Nobody is expected to know any of this yet. You only need to come, try, and ask.'},
        {'at': 'open', 'kind': 'wide', 'title': 'The tools you will use', 'fig': 'c_toolkit',
         'points': ['The same free tools data scientists use at work.'],
         'say': 'These are your tools. Python is the language you write. Jupyter is the notebook page you write it in. pandas handles tables, like a spreadsheet you give instructions to. matplotlib draws charts. scikit-learn builds models that learn from examples.\n\n'
                'All five are free, and the same tools are used by data scientists in banks, hospitals, universities and tech companies. You do not need to remember these names today. You will meet them one at a time.'},
        {'at': 'open', 'kind': 'concept', 'title': 'Where are you starting?', 'fig': 'c_starting_scale',
         'points': ['Fill in the starting check on paper.', 'Rate each topic from 0 to 3.', 'Write not sure when you do not know.'],
         'say': 'Before we learn anything, I want to know where each of you is starting. Some of you have written code before, and some of you have never opened a notebook. Both are fine. '
                'The starting check has three parts: a little about you, a rating from zero to three on each topic, and ten short questions. There are no marks, and nobody else sees your sheet.\n\n'
                'Take fifteen minutes. If you do not know an answer, write not sure. That tells me more than a guess. I use your sheets to pair you up and to plan the next sessions.'},
        {'at': 0, 'kind': 'concept', 'title': 'Artificial intelligence, machine learning and data science', 'fig': 'c_field_map',
         'points': ['Artificial intelligence is the goal.', 'Machine learning is the main way to reach it.', 'Data science gets trustworthy answers from data.'],
         'say': 'People use these three words as if they meant the same thing. They do not. Artificial intelligence is the big box: machines doing tasks we would call intelligent, such as recognising a face or answering a question. '
                'Inside it is machine learning, where a model learns a rule from examples. Inside that is deep learning, which uses very large networks and powers chat assistants.\n\n'
                'Data science is the dashed box. It overlaps machine learning, and it is the craft of getting a trustworthy answer out of data: finding it, cleaning it, questioning it and showing it. '
                'Which box does a chat assistant sit in? Which box does a shop owner checking last week\'s sales sit in?'},
        {'at': 0, 'kind': 'concept', 'title': 'Write the rule, or train a model to learn it', 'fig': 'c_rule_vs_learn',
         'points': ['Ordinary programs follow a rule a person wrote.', 'Machine learning finds the rule in examples.', 'A person still decides whether to trust it.'],
         'say': 'There are two ways to make a computer decide. On the left, a person works out the rule and writes it down. The computer applies it to a new home and gives a rent. '
                'On the right, nobody knows the rule. We have examples, homes with their rents, and an algorithm, a recipe of steps, works out a rule from them. The rule it produces is called a model, and working it out is called training. That is machine learning.\n\n'
                'Writing the rule is better when the rule is known and simple. Learning it is better when the pattern is hidden in many examples. Either way, a person checks the result.'},
        {'at': 0, 'kind': 'concept', 'title': 'Predict home 13 on paper', 'fig': 'c_twelve_homes',
         'points': ['Find the homes closest in size.', 'Use their rents to predict.', 'Write one sentence saying which rows helped.'],
         'say': 'Here are twelve homes with their floor areas and rents. Home thirteen has fifty square metres, and nobody has told us its rent. Put the laptops aside. On paper, write your prediction for home thirteen, and one sentence on which rows helped you.\n\n'
                'Look for the homes closest in size. Homes one and twelve have forty nine and fifty two square metres. What does that tell you? '
                'You have just done what a machine learning model does: you found a pattern in examples and used it on a case you had not seen.'},
        {'at': 1, 'kind': 'concept', 'title': 'A notebook has text cells, code cells and output', 'fig': 'c_notebook_anatomy',
         'points': ['Text cells hold words for people.', 'Code cells hold instructions for Python.', 'Shift and Enter runs the cell you clicked.'],
         'say': 'Now the computer. Everything we do in this camp happens in a notebook. It is a page made of boxes called cells. '
                'A text cell holds words, like a title or a note to yourself. A code cell holds instructions for Python. Click a code cell, press Shift and Enter together, and the answer appears underneath it.\n\n'
                'Which part of this page can Python read, and which part is only for you?'},
        {'at': 1, 'kind': 'concept', 'title': 'The notebook needs its data file in the same folder', 'fig': ('c_folder_files', {'files': [['ML01.ipynb', 'notebook'], ['synthetic_homes.csv', 'table']]}),
         'points': ['A file is saved work with a name.', 'A folder keeps files together.', 'Keep the notebook and the homes data in one folder.'],
         'say': 'Before we run anything, find your camp folder. Inside it you should see this notebook and a file called synthetic_homes.csv. A file is saved work with a name, and a folder is where files are kept together. '
                'Python looks for data files in the same folder as the notebook, so keep them side by side.\n\n'
                'Open your folder now and check that both files are there. Put your hand up if one is missing.'},
        {'at': 1, 'kind': 'concept', 'title': 'print shows whatever sits inside its brackets', 'fig': 'ml_r3_print',
         'points': ['Words go between quotation marks.', 'A sum with no quotation marks is worked out.', 'The result appears under the cell.'],
         'say': 'The first instruction you will use is print. It shows something on the screen. Whatever you want shown goes inside the brackets. '
                'Words need quotation marks around them, so Hello, data comes out exactly as written. Three plus two has no quotation marks, so Python does the sum and shows five.\n\n'
                'Write down what you expect under each line before you press Shift and Enter. A prediction that turns out wrong is useful, because it shows you what to look at.'},
        {'at': 1, 'kind': 'wide', 'title': 'Run the model lines now, read them later', 'fig': 'c_model_code_map',
         'points': ['Each line does one plain job. By session 13 you will read every word.'],
         'say': 'Your cell has two short lines at the top, which are yours to read, and then a ready-made model. Here is what the model lines do, in plain words on the left: get the tools, read the homes file, fit a line to the homes, predict the rent for fifty square metres, and show it.\n\n'
                'You do not need to read the code today, and nobody expects you to. A driver learns to drive before learning how the engine works. Press Shift and Enter and watch what comes out.'},
        {'at': 1, 'kind': 'concept', 'title': 'The model fits a line through 120 homes', 'fig': 'c_scatter_line',
         'points': ['Each grey dot is one home.', 'The red line is the pattern the model found.', 'The gold dot is its prediction for 50 square metres.'],
         'say': 'You used twelve homes. The model is trained on all one hundred and twenty. Each grey dot is one home, placed by its area across the bottom and its rent up the side. Larger homes cost more, so the dots climb. The model fits one straight line that runs as close as it can to all the dots.\n\n'
                'To predict for a new home, we go up from fifty square metres until we hit the line, then across to the rent axis. That gold dot is the prediction: about three hundred and nine thousand shillings a month. '
                'How close was your paper prediction? These homes are invented, so the number tells us nothing about real rents.'},
    ],
}

# ------------------------------------------------------------------ session 2
CONCEPTS[2] = {
    'question': {'fig': 'c_sale_parts_types', 'alt': 'One sale in the shop table with a type under each part',
                 'say': 'Here is one sale from a practice shop: a bottle of juice, four units, two thousand shillings each. Each part is a different kind of thing. '
                        'The name is words. The count is a whole number. A price might have a decimal point. Python needs to know which kind it has, because each kind behaves differently. '
                        'Today we learn the kinds and how to store them.'},
    'word_icons': {'variable': ('c_icon_box',), 'string': ('c_icon_quotes',), 'value': ('ml_r3_wicon', {'kind': 'value'}), 'integer': ('ml_r3_wicon', {'kind': 'integer'}), 'float': ('ml_r3_wicon', {'kind': 'float'}), 'type': ('ml_r3_wicon', {'kind': 'type'})},
    'slides': [
        {'at': 0, 'kind': 'concept', 'title': 'A variable is a labelled box that holds a value', 'fig': ('c_labelled_boxes', {'code': ['price = 2000', 'quantity = 3', 'cost = price * quantity'], 'names': ['price', 'quantity', 'cost']}),
         'points': ['The name is the label on the box.', 'The value is what sits inside.', 'The equals sign stores a value in a box.'],
         'say': 'Picture the boxes in a storeroom. Every box has a label, and inside is what you counted. A variable is exactly that. The label is the name, like price. The contents are the value, like two thousand.\n\n'
                'The equals sign puts a value into a labelled box. In the last line, Python works out price times quantity first, and then stores the answer in a new box called cost. What number ends up inside cost?'},
        {'at': 0, 'kind': 'concept', 'title': 'The type of a value decides what you can do with it', 'fig': ('c_types_bins', {'with_bool': True}),
         'points': ['Whole numbers are integers; decimals are floats.', 'Text in quotation marks is a string.', 'True and False are Booleans.'],
         'say': 'Python sorts every value into a type. Whole numbers are integers. Numbers with a decimal point are floats. Anything inside quotation marks is a string, which is a word for text. '
                'The fourth bin holds only two values, True and False. They are called Booleans, and in session 4 they decide which lines of a program run.\n\n'
                'Look at the string bin. The last example is the character three in quotation marks. It looks like a number, but Python treats it as text. Asking Python for the type tells you which bin a value is in.'},
        {'at': 0, 'kind': 'concept', 'title': 'Plus joins text, and len counts its characters', 'fig': ('ml_r3_trace', {'code': ['item = "Pen"', 'name = item + "s"', 'size = len(name)'], 'names': ['item', 'name', 'size']}),
         'points': ['Plus between two strings joins them.', 'len counts the characters in a string.', 'A space inside the quotes counts too.'],
         'say': 'Plus does a different job when both sides are text. It glues the second string onto the end of the first, so Pen and s become Pens. In your notebook, Mango and space juice become Mango juice. The space inside the quotation marks matters: without it you would get Mangojuice.\n\n'
                'len counts characters. Pens has four letters, so len gives four. How many characters would len count in the name of your school?'},
        {'at': 1, 'kind': 'concept', 'title': 'Python runs the lines from the top, one at a time', 'fig': 'ml_r3_trace',
         'points': ['Each row is one line running.', 'Gold marks the value that just changed.', 'total changes only when its own line runs again.'],
         'say': 'This table follows the notebook line by line. Gold marks the number that changed on that line. First price and quantity are stored. Then total is calculated and printed as five thousand and one.\n\n'
                'Next, quantity becomes four. Look at the total column on that row. It has not moved, because the line that calculates total has not run again. Only when we run it again does total become ten thousand and two. Where would you expect surprises like this in your own notebooks?'},
        {'at': 1, 'kind': 'concept', 'title': 'A calculated value waits until you calculate again', 'fig': 'ml_r3_stale',
         'points': ['Changing quantity does not change total.', 'The line that calculates total must run again.', 'Python reads from the top down.'],
         'say': 'Here is the same idea as three snapshots. In the first, total is five thousand and one. In the second we changed quantity, and total still says five thousand and one. '
                'In the third we ran the calculating line again and total caught up.\n\n'
                'If a number in your notebook looks wrong after an edit, ask which line you forgot to run again.'},
        {'at': 1, 'kind': 'concept', 'title': 'An f-string puts values inside a sentence', 'fig': ('ml_r3_trace', {'code': ['n = 4', 'price = 1000', 'cost = n * price', 'print(f"{n} pens")'], 'names': ['n', 'price', 'cost']}),
         'points': ['Put f just before the opening quotation mark.', 'Write a name inside curly brackets.', 'Python swaps in the value when the line runs.'],
         'say': 'An f-string is a sentence with gaps. The letter f before the quotation mark tells Python to look for curly brackets. Each pair of curly brackets holds a name, and Python swaps in that name\'s value when the line runs.\n\n'
                'Here the last line prints four pens. In your notebook the sentence also holds the cost, such as four items cost ten thousand and two shillings. If you leave out the f, Python prints the curly brackets and the names exactly as typed. Try it once so you recognise the mistake.'},
        {'at': 1, 'kind': 'concept', 'title': 'Capital letters matter, so total and Total are two names', 'fig': ('ml_r3_trace', {'code': ['total = 10002.0', 'Total = 0'], 'names': ['total', 'Total']}),
         'points': ['Python treats capitals as different letters.', 'Names use letters, digits and underscores.', 'No spaces, and no digit at the start.'],
         'say': 'Python reads total with a small t and Total with a capital T as two different names, so they hold two different values. Mixing them up is one of the most common reasons for a NameError.\n\n'
                'Names have three rules. Use letters, digits and the underscore. Do not start with a digit. Do not use a space, so write unit_price with an underscore. Which of these is a good name: 2price, unit price or unit_price?'},
        {'at': 2, 'kind': 'concept', 'title': 'Quotation marks turn an amount into text', 'fig': ('c_text_vs_number', {'number': 1500}),
         'points': ['1500 is an amount Python can calculate with.', '"1500" is characters, like a name.', 'The type tells you which one you have.'],
         'say': 'To finish, look at these two values side by side. Both look like fifteen hundred. The left one is an integer you can add and multiply. The right one has quotation marks, so Python sees four characters, like a name.\n\n'
                'In the practice task you write one sentence about this difference. Use the word type in it.'},
    ],
}

# ------------------------------------------------------------------ session 3
CONCEPTS[3] = {
    'question': {'fig': ('c_text_to_number', {'text': '12.5', 'mult': 4}), 'alt': 'The text 12.5 is converted with float and multiplied by four to give 50.0',
                 'say': 'Data often arrives as text. A price might be stored as the characters one, two, a point and five, with quotation marks around them. Python cannot multiply text. '
                        'The picture shows the fix: convert the text into a number first, then calculate with it. Today you learn that conversion, the arithmetic symbols, and how to read the error message when something goes wrong.'},
    'word_icons': {'operator': 'calculator', 'parentheses': ('ml_r3_wicon', {'kind': 'parens'}), 'comment': ('ml_r3_wicon', {'kind': 'comment'}), 'convert': ('ml_r3_wicon', {'kind': 'convert'}), 'error message': ('ml_r3_wicon', {'kind': 'error'}), 'try and except': ('ml_r3_wicon', {'kind': 'trace'})},
    'slides': [
        {'at': 0, 'kind': 'concept', 'title': 'Four symbols do the arithmetic', 'fig': 'c_operators',
         'points': ['Plus adds and minus subtracts.', 'The star multiplies.', 'The slash divides.'],
         'say': 'Python uses the same four sums you know from school, but two of the symbols look different. Multiplication is a star, because a cross looks too much like the letter x. Division is a slash.\n\n'
                'Python works out each answer the moment the cell runs. Which answer in the last column has a decimal point, and why do you think it does?'},
        {'at': 0, 'kind': 'concept', 'title': 'Brackets change the order in which Python calculates', 'fig': 'c_precedence',
         'points': ['Python multiplies before it subtracts.', 'Brackets always go first.', 'Check a long sum by hand before you trust it.'],
         'say': 'On the left there are no brackets. Python multiplies five hundred by two first, which gives one thousand, and then takes that from three thousand. The answer is two thousand. '
                'On the right the brackets force the subtraction first. Twenty five hundred times two is five thousand.\n\n'
                'The same numbers give two different answers, so brackets are how you tell Python exactly what you mean. Which of these is the discount applied to each item? Check with the shop owner in your head.'},
        {'at': 0, 'kind': 'concept', 'title': 'Two slashes count whole times, and % gives what is left', 'fig': ('ml_r3_trace', {'code': ['money = 10000', 'price = 3000', 'books = money // price', 'change = money % price'], 'names': ['books', 'change']}),
         'points': ['// keeps only the whole number.', '% gives the remainder.', '** is a power: 2 ** 3 is 8.'],
         'say': 'Ten thousand shillings buys how many books at three thousand each? Three, with one thousand left over. Python has a symbol for each part. Two slashes divide and keep only the whole number, so the answer is three books. The percent sign gives the remainder, the one thousand shillings change.\n\n'
                'One more symbol: two stars raise a number to a power, so two to the power three is two times two times two, which is eight. How many books, and how much change, would fifteen thousand shillings give?'},
        {'at': 1, 'kind': 'concept', 'title': 'A comment is a note for people that Python ignores', 'fig': 'ml_r3_comment',
         'points': ['A comment starts with a hash sign.', 'Python skips everything after it.', 'A good comment says why you did it.'],
         'say': 'The first line starts with a hash sign. That makes it a comment. Python reads straight past it. Comments are for the people who read your code, including you in a month when you have forgotten what the code was for.\n\n'
                'The remaining lines convert the text twelve point five into a number, multiply it by four and print fifty. Write one comment in your own notebook today.'},
        {'at': 1, 'kind': 'concept', 'title': 'int, float and str convert between text and numbers', 'fig': ('ml_r3_trace', {'code': ['qty = int("4")', 'price = float("12.5")', 'total = price * qty', 'text = str(total)'], 'names': ['qty', 'price', 'text']}),
         'points': ['int and float turn text into numbers.', 'str turns a number back into text.', 'round keeps the decimal places you ask for.'],
         'say': 'Each conversion has its own name. int turns the text four into the whole number four. float turns the text twelve point five into a decimal number. Now Python can multiply them and get fifty.\n\n'
                'Going the other way, str turns the number back into text, so plus can join it onto the word Total. Without str, plus would stop with a TypeError, because it cannot join text and a number. Then round keeps two decimal places of ten divided by three. Where else would rounding help?'},
        {'at': 1, 'kind': 'concept', 'title': 'A NameError means Python has never met that name', 'fig': ('ml_r3_error', {'error': 'NameError', 'message': "name 'price' is not defined", 'code': 'print(price)', 'hint': 'the name was never created in this session'}),
         'points': ['Read the last line first.', 'The line number says where to look.', 'Run the cell that creates the name, or fix its spelling.'],
         'say': 'An error message looks long, but only two parts matter. At the bottom is the name of the error and a few words about what went wrong. Above it is the line number where Python gave up.\n\n'
                'Here the bottom line says that price is not defined. Python has never been told what price means. What are the two quick things to check?'},
        {'at': 1, 'kind': 'concept', 'title': 'try and except deal with a bad value', 'fig': 'c_try_except',
         'points': ['Python runs the lines under try.', 'A ValueError jumps to the except lines.', 'The cell carries on instead of stopping.'],
         'say': 'Real data has bad values: a comma in a price, a letter where a number should be. float of twelve comma five raises a ValueError, and on its own that error would stop the whole cell.\n\n'
                'try and except give Python a backup plan. Python runs the lines under try. If one of them raises the error named after except, Python jumps to the except lines, here storing None and printing a message, and then carries on. '
                'If nothing goes wrong, the except lines are skipped. What message would you print for a price that cannot be read?'},
        {'at': 2, 'kind': 'concept', 'title': 'Nothing can be shared among zero people', 'fig': 'c_divide_by_zero',
         'points': ['Ten coins among five people gives two each.', 'Ten coins among nobody has no answer.', 'Python stops with a ZeroDivisionError.'],
         'say': 'This is the picture behind one of the practice questions. Share ten coins among five people and everybody gets two. Share ten coins among nobody and the question stops making sense. There is no person to hand a coin to.\n\n'
                'Python refuses to guess and stops with a ZeroDivisionError. Say it again in your own words in your notebook.'},
    ],
}

# ------------------------------------------------------------------ session 4
CONCEPTS[4] = {
    'question': {'fig': 'ml_r3_zones', 'alt': 'Eight flowers placed on a petal length scale with two cut points',
                 'say': 'These dots are eight flowers. Each sits at its petal length. White dots are one kind of flower, grey another and black the third. '
                        'The red dashed lines are two cut points. A flower to the left of the first line is called setosa, between the lines is called versicolor, and to the right of the second is called virginica. '
                        'That is a rule written with three questions. Today you write the rule in Python, and then count how often it names the right flower.'},
    'word_icons': {'comparison': ('ml_r3_wicon', {'kind': 'compare'}), 'Boolean': ('ml_r3_wicon', {'kind': 'bool'}), 'if': ('ml_r3_wicon', {'kind': 'if'}), 'else': ('ml_r3_wicon', {'kind': 'else'}), 'elif': ('ml_r3_wicon', {'kind': 'elif'}), 'indentation': ('ml_r3_wicon', {'kind': 'indent'})},
    'slides': [
        {'at': 0, 'kind': 'concept', 'title': 'A comparison answers True or False', 'fig': 'ml_r3_edge',
         'points': ['Three budgets test the same rule.', 'The edge value counts when you write >=.', 'Test just below, on and just above the edge.'],
         'say': 'A comparison is a yes or no question. The ticket costs five thousand. Is the budget at least five thousand? For four thousand nine hundred and ninety nine the answer is False. For exactly five thousand it is True, because the symbol includes the edge itself. For five thousand and one it is True.\n\n'
                'The edge is where mistakes hide, so we always test one value below it, the value on it and one above it.'},
        {'at': 0, 'kind': 'concept', 'title': 'An if sends the program down one of two paths', 'fig': ('ml_r3_flow', {'conds': [['cost <= budget and in_stock', 'message = "Buy it"']], 'else_text': 'message = "Wait"', 'code': ['if cost <= budget and in_stock:', '    message = "Buy it"', 'else:', '    message = "Wait"']}),
         'points': ['True follows the indented if lines.', 'False follows the else lines.', 'Only one path runs each time.'],
         'say': 'The if instruction is a fork in the road. Python asks the question in the box. If the answer is True it takes the path to the right. If the answer is False it goes down to the else. It never takes both paths.\n\n'
                'The code above the flow chart is the same decision written for Python. With a cost of eight thousand, a budget of ten thousand and the item in stock, which box do you reach?'},
        {'at': 0, 'kind': 'concept', 'title': 'and, or and not combine True and False', 'fig': ('ml_r3_trace', {'code': ['cheap = True', 'in_stock = False', 'both = cheap and in_stock', 'either = cheap or in_stock', 'flipped = not in_stock'], 'names': ['both', 'either', 'flipped']}),
         'points': ['and is True only when both sides are True.', 'or is True when at least one side is True.', 'not flips True and False; != asks if values differ.'],
         'say': 'Real decisions often ask two questions at once. Is it cheap enough, and is it in stock? The word and gives True only when both answers are True. Here the item is cheap but out of stock, so both is False.\n\n'
                'The word or is kinder: one True answer is enough, so either is True. The word not flips an answer, so not in stock is True. Which of the three would you use for a weekend check: is it Saturday or is it Sunday?'},
        {'at': 1, 'kind': 'concept', 'title': 'Four spaces tell Python which lines belong to the if', 'fig': ('c_indentation', {'code': ['if cost <= budget and in_stock:', '    message = "Buy it"', 'else:', '    message = "Wait"', 'print(message)']}),
         'points': ['Lines pushed in by four spaces belong to the if or else.', 'The unindented line runs every time.', 'A colon ends each if and else line.'],
         'say': 'Python uses spaces to understand your code. The two lines that start with four spaces belong to the if and the else above them. They sit inside the fork. '
                'The last line has no spaces, so it sits outside the fork and runs every time.\n\n'
                'If you forget the spaces, Python stops with an IndentationError. Which lines run when the answer is True?'},
        {'at': 1, 'kind': 'concept', 'title': 'An elif asks a second question when the first is False', 'fig': ('ml_r3_flow', FLOWER_LADDER),
         'points': ['Python asks the questions from the top down.', 'It stops at the first True answer.', 'else catches every flower that is left.'],
         'say': 'This is the flower rule as a ladder of questions. First: is the petal shorter than two and a half? If yes, the prediction is setosa and we stop. If no, we drop to the next question: is it shorter than four point eight? If yes, versicolor. '
                'Only when both answers are no do we reach the last box, virginica.\n\n'
                'Try a petal of four point seven. Which box do you reach?'},
        {'at': 2, 'kind': 'wide', 'title': 'The rule names seven of the eight flowers correctly', 'fig': ('ml_r3_zones', {'verdict': True}),
         'points': ['A red ring marks a flower the rule gets wrong.'],
         'say': 'Here is the same picture again, now with a verdict. Seven of the eight flowers sit in the zone that carries their own name. One does not. A versicolor with a petal of four point nine falls just past the second cut, so the rule calls it virginica.\n\n'
                'A rule that is right most of the time is useful, and it is also honest to say how often it is wrong. Where would you move the second cut to fix this one flower, and what might that break?'},
    ],
}

# ------------------------------------------------------------------ session 5
CONCEPTS[5] = {
    'question': {'fig': 'c_repeat_machine', 'alt': 'Three prices go one at a time through a doubling machine',
                 'say': 'Here are three prices. We want every one of them doubled. We could write the sum three times, but with three hundred prices that would be tiring. '
                        'The picture shows the trick. Feed the prices one at a time through the same machine, and collect the answers. In Python that idea is called a loop. Today you learn to store many values together and to loop over them.'},
    'word_icons': {'list': ('ml_r3_wicon', {'kind': 'list'}), 'index': ('ml_r3_wicon', {'kind': 'index'}), 'dictionary': ('ml_r3_wicon', {'kind': 'dict'}), 'key': ('c_icon_key',), 'loop': ('ml_r3_wicon', {'kind': 'repeat'}), 'item': ('ml_r3_wicon', {'kind': 'item'})},
    'slides': [
        {'at': 0, 'kind': 'concept', 'title': 'A list numbers its seats from zero', 'fig': ('c_bus_seats', {'values': [1000, 2000, 3000], 'name': 'prices', 'pointer': 0}),
         'points': ['A list keeps values in order.', 'The first seat is number 0.', 'Square brackets pick one seat.'],
         'say': 'Imagine a bus where every seat has a number painted on it. A list is like that. The values sit in order, and each seat has a number called an index. The surprise is that counting starts at zero.\n\n'
                'So prices with a zero in brackets gives the first price, one thousand. What would prices with a two in brackets give?'},
        {'at': 0, 'kind': 'concept', 'title': 'append adds a seat at the end, and a slice takes several', 'fig': ('ml_r3_trace', {'code': ['prices = [1000, 2000, 3000]', 'prices.append(4000)', 'last = prices[-1]', 'count = len(prices)', 'found = 2000 in prices'], 'names': ['last', 'count', 'found']}),
         'points': ['append adds a new last seat.', 'prices[-1] counts back from the end.', 'prices[1:3] gives seats 1 and 2.'],
         'say': 'The bus has grown. append added a fourth seat at the end with four thousand in it. You can reach the last seat two ways: seat three, or seat minus one, which counts back from the end.\n\n'
                'A slice takes several seats at once. prices one to three starts at seat one and stops before seat three, so it gives two thousand and three thousand. And the word in asks whether a value is on the bus at all. Is five thousand in prices?'},
        {'at': 0, 'kind': 'concept', 'title': 'A dictionary finds a value by its key', 'fig': ('c_dict_board', {'mapping': {'name': '"Juice"', 'price': 2000}, 'key': 'price', 'name': 'product'}),
         'points': ['Each key has a value beside it.', 'Ask for the key to get its value.', 'A list uses seat numbers, a dictionary uses names.'],
         'say': 'A dictionary is a board of labelled facts. This board describes one product. It has a name and a price. You do not ask for the second row. You ask for price, and the board answers two thousand. The name you ask for is called the key.\n\n'
                'If you ask for a key that is not on the board, Python stops with a KeyError. Which small spelling slip would cause that?'},
        {'at': 1, 'kind': 'concept', 'title': 'A loop repeats the same lines for every item', 'fig': ('c_loop_anatomy', {'code': ['total = 0', 'for price in prices:', '    total += price', 'print(total)'], 'var': 'price'}),
         'points': ['price stands for one item at a time.', 'The indented lines repeat for every item.', 'total += price means total = total + price.'],
         'say': 'A loop is a way of saying do this for each one. The second line takes the prices one at a time and calls the current one price. Everything indented below it is the work that repeats. '
                'The last line has no indent, so it waits until the loop has finished.\n\n'
                'Say the code in plain English to your neighbour: for each price, add it to the total. Then say what the last line does.'},
        {'at': 1, 'kind': 'concept', 'title': 'The running total grows one item at a time', 'fig': ('ml_r3_loop_trace', {'values': [1000, 2000, 3000], 'var': 'price'}),
         'points': ['Each pass adds the current price.', 'The total after one pass is the total before the next.', 'The last total is the answer.'],
         'say': 'This table follows the loop pass by pass. On pass one the total is zero and we add one thousand. On pass two the total is one thousand and we add two thousand. On pass three we add three thousand and reach six thousand.\n\n'
                'The bars on the right show the growth. Cover the last row and predict the final total before you look.'},
        {'at': 1, 'kind': 'concept', 'title': 'range counts for you, stopping before the last number', 'fig': ('ml_r3_trace', {'code': ['days = list(range(1, 4))', 'nums = list(range(3))'], 'names': ['days', 'nums']}),
         'points': ['range(1, 4) gives 1, 2 and 3.', 'range(3) starts at 0: 0, 1 and 2.', 'for day in range(1, 4) repeats three times.'],
         'say': 'Sometimes you want to repeat something a set number of times without a list of your own. range makes the numbers for you. range one to four gives one, two and three. It stops before four, the same way a slice stops before its last seat.\n\n'
                'Give range just one number and it starts at zero. In a loop, for day in range one to four runs the indented lines three times. How would you print the days one to seven?'},
        {'at': 2, 'kind': 'pair', 'title': 'Where the counter starts decides the answer', 'figs': [('ml_r3_reset_pair', {'values': [1000, 2000, 3000]}), ('ml_r3_reset_pair', {'inside': True, 'values': [1000, 2000, 3000]})],
         'captions': ['Counter set to 0 once, before the loop: the total keeps growing.', 'Counter set to 0 inside the loop: it restarts every pass.'],
         'say': 'One line moved and the answer changed completely. On the left the counter is set to zero once, before the loop, and the total reaches six thousand. On the right the zero sits inside the loop, so it resets on every pass and ends with just the last price.\n\n'
                'If your total looks like only the last value, look for a line that resets it inside the loop.'},
    ],
}

# ------------------------------------------------------------------ session 6
CONCEPTS[6] = {
    'question': {'fig': ('ml_r3_machine', {'name': 'predict_species', 'params': ['petal_length'], 'args': [4.7], 'body': 'the flower rule', 'result': '"versicolor"', 'show_code': False}),
                 'alt': 'The flower rule drawn as a machine: a petal length goes in and a species comes out',
                 'say': 'Last session you wrote a rule that names a flower from its petal length. Every time you wanted to use it, you had to retype the questions. '
                        'A function packages the rule as a machine. You drop in a petal length, four point seven, and out comes a name. Today you build that machine, and then write the checks that test it on flowers whose names we already know.'},
    'word_icons': {'function': ('ml_r3_wicon', {'kind': 'func'}), 'return': ('ml_r3_wicon', {'kind': 'return'}), 'assert': ('ml_r3_wicon', {'kind': 'assert'}), 'check': 'check', 'parameter': ('ml_r3_wicon', {'kind': 'slot'}), 'argument': ('ml_r3_wicon', {'kind': 'arg'})},
    'slides': [
        {'at': 0, 'kind': 'concept', 'title': 'A function is a machine: values in, answer out', 'fig': ('ml_r3_machine', {'name': 'total', 'params': ['price', 'quantity'], 'args': [2000, 3], 'body': 'price * quantity', 'code': ['def total(price, quantity=1):', '    return price * quantity']}),
         'points': ['The machine has a name.', 'Each input slot has a name.', 'The answer comes back out.'],
         'say': 'A function is a machine you build once and use as often as you like. This one is called total. It has two input slots called price and quantity. '
                'Drop in two thousand and three, the machine multiplies them, and out comes six thousand. The two lines at the bottom describe the machine to Python.\n\n'
                'What would come out if you dropped in one thousand and five?'},
        {'at': 0, 'kind': 'concept', 'title': 'Parameters, arguments and return each have a job', 'fig': ('c_function_anatomy', {'name': 'total', 'params': ['price', 'quantity'], 'args': [2000, 3], 'body': 'price * quantity'}),
         'points': ['Parameters are the names inside the machine.', 'Arguments are the real values you give it.', 'return sends the answer back.'],
         'say': 'The word def starts the description of the machine. The names in brackets on that line are the parameters. They are the labels on the input slots. The word return says what comes out.\n\n'
                'Later, when we use the machine, the real values we give it are called arguments. A parameter is the label on the slot. An argument is what you put in the slot. Can you point to each one in the code?'},
        {'at': 0, 'kind': 'wide', 'title': 'A default fills a missing argument, and a keyword names one', 'fig': ('ml_r3_trace', {'code': ['def total(price, quantity=1): return price * quantity', 'a = total(2000, 3)', 'b = total(2000)', 'c = total(price=1500, quantity=2)'], 'names': ['a', 'b', 'c']}),
         'points': ['quantity=1 is a default, so total(2000) uses 1.', 'price=1500 names the argument: a keyword argument.'],
         'say': 'Look at the def line. quantity equals one means that if you leave quantity out, Python uses one. So total of two thousand on its own gives two thousand.\n\n'
                'In the last line every argument has its name written in front of it. That is a keyword argument, and it makes a call easy to read. You will meet keyword arguments in every model you build, such as test size equals nought point two five. Which call here is easiest to read?'},
        {'at': 1, 'kind': 'concept', 'title': 'return hands the answer back, and print only shows it', 'fig': 'c_return_vs_print',
         'points': ['return gives the value to the rest of the program.', 'print writes on the screen and gives back nothing.', 'A function with no return holds None.'],
         'say': 'Two functions that look alike behave differently. On the left, the function returns its answer, so the variable a holds eight and we can use it later. On the right, the function prints. Eight appears on the screen, but nothing is handed back, so the variable b holds None.\n\n'
                'If your function shows None where you wanted a number, look for a missing return.'},
        {'at': 1, 'kind': 'concept', 'title': 'The flower rule becomes a function of three questions', 'fig': ('ml_r3_flow', {'conds': [['petal_length < 2.5', 'return "setosa"'], ['petal_length < 4.8', 'return "versicolor"']], 'else_text': 'return "virginica"', 'code': None}),
         'points': ['The function asks the same questions as before.', 'return ends the function as soon as it runs.', 'One argument in, one name out.'],
         'say': 'This is last session\'s ladder, now living inside a function. The questions are the same. The difference is that each box says return, so as soon as one question is True the function hands back that name and stops.\n\n'
                'Because it is a function, you can call it for any petal length without retyping the questions. Call it for one point four in your head. What does it hand back?'},
        {'at': 2, 'kind': 'wide', 'title': 'The function names seven of eight flowers right', 'fig': 'c_flower_scoreboard',
         'points': ['Checking every flower by loop gives the same count as checking by hand.'],
         'say': 'Here is every flower, scored by the function. The first row is the petal length. The second is the true species. The third is what our function says. The last row shows a tick when they agree.\n\n'
                'Seven ticks and one cross. The loop in your notebook counts them for you and prints seven. Does that match the count you made by hand last session?'},
        {'at': 2, 'kind': 'concept', 'title': 'assert tests the machine on known answers', 'fig': ('c_assert_checks', {'name': 'total', 'argnames': ['price', 'quantity'], 'cases': [[[2000, 3], 6000], [[1000, 0], 0], [[1000, 1], 1000]], 'good': 'price * quantity', 'bad': 'price + quantity'}),
         'points': ['A passing assert prints nothing.', 'A failing assert stops with AssertionError.', 'Test the edges, such as zero.'],
         'say': 'Each row is a check. We write down the answer we expect, run the function, and compare. The assert instruction compares for us. When the answers match, it stays silent, and silence means pass.\n\n'
                'The last row is a faulty function that adds instead of multiplying. It gives twenty oh three where we expected six thousand, and the assert would stop the program. Why is a zero quantity a good test to include?'},
    ],
}

# ------------------------------------------------------------------ foundation labs
F01_CODE = ['money = " 4,500 "', 'clean = money.strip().replace(",", "")', 'print(clean, "PEN".lower())', 'price = 1000', 'cash = int(clean)', 'pens = cash // price', 'change = cash % price', 'print(type(money), type(cash))', 'print(pens, change)',
            'print(f"{pens} pens and {change} shillings change")', 'price = 1500', 'print(pens)', 'pens = cash // price', 'print(pens, cash / price)']

CONCEPTS['F01'] = {
    'question': {'fig': ('ml_r3_predict_paper', {'code': F01_CODE}), 'alt': 'Code on the left and a paper for predicted output on the right',
                 'say': 'In this lab you work like a computer. On the left is a short program. On the right is a sheet of paper with numbered lines, one for each thing the program will print. '
                        'Your job is to fill in the paper before you run anything. The numbers on the paper mark one line for each thing the program prints. Then run the code and check your paper. A wrong prediction is the best kind of lesson.'},
    'word_icons': {'remainder': 'calculator', 'name': 'tag', 'top to bottom': ('ml_r3_wicon', {'kind': 'topdown'}), 'update': ('ml_r3_wicon', {'kind': 'update'}), 'method': ('c_icon_quotes',), 'prediction on paper': 'notebook'},
    'slides': [
        {'at': 0, 'kind': 'concept', 'title': 'UGX 4,500 buys 4 pens with UGX 500 left over', 'fig': ('ml_r3_trace', {'code': ['cash = 4500', 'price = 1000', 'pens = cash // price', 'change = cash % price'], 'names': ['pens', 'change']}),
         'points': ['// counts the whole pens: 4.', '% gives the remainder: 500.', 'Check Python against paper.'],
         'say': 'Start on paper, before any code. Pens cost one thousand shillings each and you have four thousand five hundred. You can buy four pens, and five hundred shillings is left over.\n\n'
                'Python has a symbol for each part. Two slashes count the whole pens, and the percent sign gives the remainder. If the paper answer and the Python answer ever disagree, one of them has a mistake, and finding it is the point of the lab.'},
        {'at': 0, 'kind': 'concept', 'title': 'strip and replace clean the text before int converts it', 'fig': ('ml_r3_trace', {'code': ['money = " 4,500 "', 'clean = money.strip()', 'clean = clean.replace(",", "")', 'cash = int(clean)'], 'names': ['clean', 'cash']}),
         'points': ['strip() removes spaces at both ends.', 'replace(",", "") removes every comma.', 'int then turns the clean text into 4500.'],
         'say': 'The money arrives from a form as text, with a space at each end and a comma in the middle. int cannot read that, so we clean it first. strip removes the spaces at both ends. replace swaps every comma for nothing. '
                'These are methods: actions a string carries out, written after a dot.\n\n'
                'Each method gives back a new string, so money itself never changes. Only the clean copy goes into int, and cash becomes the whole number four thousand five hundred. lower, used on the third line of the lab code, makes every letter small. Where have you seen numbers typed with commas?'},
        {'at': 1, 'kind': 'concept', 'title': 'Python runs lines from the top; pens waits to be recalculated', 'fig': ('ml_r3_trace', {'code': ['cash = 4500', 'price = 1000', 'pens = cash // price', 'print(pens)', 'price = 1500', 'print(pens)', 'pens = cash // price', 'print(pens)'], 'names': ['cash', 'price', 'pens']}),
         'points': ['Gold marks the value that changed on each line.', 'pens stays 4 after price becomes 1500.', 'pens changes only when its own line runs again.'],
         'say': 'Here is every line running in order. Gold marks the value that changed. Print shows a value on the screen without changing anything.\n\n'
                'Find the row where price becomes fifteen hundred. The pens column does not change on that row, so the next print still shows four. Only the line that calculates pens again changes it to three. Use this table to check your paper prediction.'},
        {'at': 1, 'kind': 'concept', 'title': 'An f-string puts the answers inside one sentence', 'fig': ('ml_r3_trace', {'code': ['pens = 4', 'change = 500', 'print(f"{pens} pens, {change} change")'], 'names': ['pens', 'change']}),
         'points': ['f before the quotes makes an f-string.', 'Each name in curly brackets is replaced by its value.', 'One sentence is easier to check than two numbers.'],
         'say': 'The program prints the answers as a sentence: four pens and five hundred shillings change. The f in front of the quotation marks tells Python to replace each name in curly brackets with its value.\n\n'
                'In your own task you print the books and the change the same way. Read your sentence aloud. Does it make sense to someone who has not seen the code?'},
    ],
}

CONCEPTS['F02'] = {
    'question': {'fig': 'c_vector_order', 'alt': 'A home with 40 square metres and 2 rooms, and the same two numbers swapped',
                 'say': 'Here are two numbers, forty and two. In the first order they describe a home with forty square metres and two rooms. Swap them and the numbers describe two square metres and forty rooms, which is not a home at all. '
                        'The order of the numbers gives them their meaning. Today we store such numbers in a list and in an array, and we see how each behaves when we do sums with it.'},
    'word_icons': {'scalar': ('c_icon_box',), 'vector': ('ml_r3_wicon', {'kind': 'vector'}), 'NumPy array': ('ml_r3_wicon', {'kind': 'array'}), 'shape': ('ml_icon', {'kind': 'shape'}), 'element-wise': ('ml_r3_wicon', {'kind': 'elementwise'}), 'unit': ('ml_r3_wicon', {'kind': 'unit'})},
    'slides': [
        {'at': 0, 'kind': 'concept', 'title': 'A vector is a list whose order carries meaning', 'fig': ('c_bus_seats', {'values': [40, 2], 'name': 'home', 'pointer': 0}),
         'points': ['Seat 0 holds the area in square metres.', 'Seat 1 holds the number of rooms.', 'Swap the seats and the meaning changes.'],
         'say': 'A list of numbers where the order matters is called a vector. Here seat zero holds the area and seat one holds the rooms. Python does not know that. You do. '
                'The only way to keep the meaning straight is to remember, and write down, what each position stands for.\n\n'
                'Home with a zero in brackets gives forty. What does home with a one in brackets give?'},
        {'at': 0, 'kind': 'concept', 'title': 'Add area to area and rooms to rooms', 'fig': 'ml_r3_units',
         'points': ['Every number carries a unit.', 'Square metres plus rooms makes no sense.', 'Write the unit beside the number you store.'],
         'say': 'Every number in a home vector carries a unit. Forty has a unit, square metres. Two has a unit, rooms. If you add them you get forty two of nothing in particular. A calculation only makes sense when the units match.\n\n'
                'That is why the second number in a home vector must never be added to the first. In the lab you write the unit in a comment or a column name every time.'},
        {'at': 1, 'kind': 'pair', 'title': 'Plus joins two lists but adds two arrays place by place', 'figs': [('c_list_vs_array_add',), ('c_list_vs_array_add', {'mode': 'array'})],
         'captions': ['Lists: plus joins them end to end. Nothing is added.', 'NumPy arrays: plus adds matching places.'],
         'say': 'The same plus sign does two different things. With ordinary lists it glues them together, so forty, two, ten, one becomes a list of four values. No sum has happened. '
                'With NumPy arrays the plus sign adds the numbers in matching places. Forty plus ten is fifty, and two plus one is three.\n\n'
                'Predict both results on paper first. Which one would you want for adding two homes together?'},
        {'at': 1, 'kind': 'concept', 'title': 'An array does the same calculation to every number at once', 'fig': 'c_array_scale',
         'points': ['Multiplying an array by 2 doubles every number.', 'shape (2,) means one row of two numbers.', 'This is called element-wise arithmetic.'],
         'say': 'A NumPy array can be calculated with all at once. Multiply the array by two and every number inside is doubled, so forty becomes eighty and two becomes four. This is called element-wise arithmetic, because it works on one element at a time.\n\n'
                'The shape tells you how the numbers are arranged. Shape two followed by a comma means a single row of two numbers. You will see shapes again when we feed data to a model.'},
        {'at': 1, 'kind': 'concept', 'title': 'shape is an attribute, and sum() is a method', 'fig': ('ml_r3_trace', {'code': ['import numpy as np', 'home = np.array([40, 2])', 'size = home.shape', 'total = home.sum()'], 'names': ['size', 'total']}),
         'points': ['An attribute is a fact stored with a value: no brackets.', 'A method is an action it carries out: round brackets.', '(2,) in round brackets is a tuple.'],
         'say': 'After the dot come two different things. shape has no brackets. It is an attribute, a fact the array already knows about itself. sum has round brackets. It is a method, an action the array carries out, here adding its numbers to get forty two.\n\n'
                'From next week you will use both all the time. A pandas table has shape and head with brackets. A model has fit and predict with brackets. When you see a dot, ask: fact or action?'},
    ],
}
