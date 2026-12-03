"""Machine Learning concept slides, sessions 13 to 24, labs F03 and F04 and the extension ML25."""
CONCEPTS = {13: {'question': {'fig': 'ml_features_target',
                   'alt': 'A table of homes with feature columns and a hidden target column, feeding a model that predicts the rent',
                   'say': 'Look at the table. The first two columns, area and rooms, are the features. They are what the model is allowed to see. '
                          'The last column, the rent, is the target. It is the value we want to predict. The model sees the features and predicts the rent. '
                          'Today we ask what the session one model learned from, and how well a baseline would have done without any model at '
                          'all.'},
      'word_icons': {'feature': ('ml_icon', {'kind': 'grid_col'}),
                     'training data': ('ml_r4_icon', {'kind': 'tr_table'}),
                     'test data': ('ml_r4_icon', {'kind': 'te_table'}),
                     'training set': ('ml_r4_icon', {'kind': 'tr_table'}),
                     'test set': ('ml_r4_icon', {'kind': 'te_table'}),
                     'target': ('ml_icon', {'kind': 'target'}),
                     'leakage': ('ml_r4_icon', {'kind': 'leak'}),
                     'baseline': ('ml_icon', {'kind': 'flat'})},
      'slides': [{'at': 0,
                  'kind': 'concept',
                  'title': 'A baseline is the simple model every model must beat',
                  'fig': 'ml_baseline_guess',
                  'points': ['Always predict the mean of the training rents.', 'No features are used.', 'Beat this or the model adds nothing.'],
                  'say': 'Before we trust a model, we try the simplest prediction possible. Predict the same number for every home, the average rent of the '
                         'training set. That is the baseline, the simplest possible model.\n'
                         '\n'
                         'If a model cannot beat the baseline, it has learned nothing useful. How wrong do you expect the baseline '
                         'to be?'},
                 {'at': 0,
                  'kind': 'concept',
                  'title': 'The training set and the test set must differ',
                  'fig': 'ml_practice_vs_exam',
                  'points': ['The model is trained on the training set.', 'The test set is held out to evaluate it.', 'A model must never train on the test set.'],
                  'say': 'Imagine learning the answers to ten puzzles and then being shown the same ten. You look clever and show nothing. A model is the same. It is trained on '
                         'the training set. We evaluate it on the test set, rows held out from training that it has never seen.\n'
                         '\n'
                         'Why would a perfect result on the training set not tell us much?'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'The fitted line rises as the area grows',
                  'fig': 'ml_open_model',
                  'points': ['Each dot is one home.', 'The line is the fitted model.', 'It is a rule that stands in for the list of homes.'],
                  'say': 'Open the session one model and look inside. It is a line fitted to the homes. Give it an area and it reads off a rent. It '
                         'keeps a rule instead of a list of the homes it saw.\n'
                         '\n'
                         'Point to where a fifty square metre home would land on the line.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'A feature must exist before the target does',
                  'fig': 'ml_leakage_timeline',
                  'points': ['Area is known before the rent is set.',
                             'Information from after the rent is leakage.',
                             'Leakage makes a model look too good.'],
                  'say': 'A feature is only fair if we would have it before we need the prediction. The area of a home is known before the rent is set. '
                         'A figure written down after the rent was agreed is information from the future.\n'
                         '\n'
                         'Using such a column is called leakage. It makes a model look brilliant on paper and useless in real life.'}]},
 14: {'question': {'fig': 'ml_eight_homes_lines',
                   'alt': 'Eight homes with a hand-drawn line, a fitted line and a flat mean line, with their average misses',
                   'say': 'Eight homes, three lines. The dashed red line is my own hand-drawn line and it misses by about fifty six thousand shillings on '
                          'average. The grey flat line is the baseline, the mean for every home, and it misses by about one hundred and nine thousand. The black '
                          'line is the one linear regression fitted, and it misses by about twenty thousand. Today we find out how a straight line is '
                          'judged and how linear regression finds a better one than we can by eye.'},
      'word_icons': {'regression': ('ml_icon', {'kind': 'line'}),
                     'slope': ('ml_r4_icon', {'kind': 'rise'}),
                     'intercept': ('ml_r4_icon', {'kind': 'intercept'}),
                     'fit': ('ml_r4_icon', {'kind': 'fit_arrow'}),
                     'predict': ('ml_r4_icon', {'kind': 'predict'}),
                     'error': ('ml_r4_icon', {'kind': 'gap'}),
                     'linear regression': ('ml_icon', {'kind': 'line'})},
      'slides': [{'at': 0,
                  'kind': 'concept',
                  'title': 'A line has a start and a rise per square metre',
                  'fig': 'ml_line_anatomy',
                  'points': ['The intercept is the start at area zero.',
                             'The slope is the rise for each extra square metre.',
                             'Rent equals start plus slope times area.'],
                  'say': 'A straight line is described by two numbers. The intercept is where the line starts when the area is zero. The slope is '
                         'how much the rent rises for every extra square metre.\n'
                         '\n'
                         'To predict a rent, take the start, then add the slope times the area. Try it for a home of fifty square metres on paper.'},
                 {'at': 0,
                  'kind': 'concept',
                  'title': 'An error is the gap between prediction and real rent',
                  'fig': 'ml_guess_gaps',
                  'points': ['Each black bar is one miss.', 'Ignore whether it is above or below.', 'The average of the bars is the score.'],
                  'say': 'For each home we measure how far the prediction is from the real rent. Those gaps are the errors, drawn here as bars. We ignore '
                         'whether the line was too high or too low and look only at the size.\n'
                         '\n'
                         'The average of the bars, the mean absolute error, is one number that scores the whole line. A smaller number means a better line.'},
                 {'at': 1,
                  'kind': 'wide',
                  'title': 'The fitted line beats my hand line and the baseline',
                  'fig': 'ml_three_lines',
                  'points': ['Baseline, always the mean: 109,399.', 'My hand line: 56,282.', 'The fitted line: 20,077.'],
                  'say': 'Here are the three scores side by side. The baseline, always the mean, misses by about a hundred and nine thousand shillings. My '
                         'hand drawn line misses by about fifty six thousand. The fitted line misses by about twenty thousand.\n'
                         '\n'
                         'Fitting searches for the line that sits closest to the training homes.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'fit trains the model and predict makes predictions',
                  'fig': 'ml_fit_predict_flow',
                  'points': ['fit takes the features and the target together.', 'The result is a fitted line.', 'predict returns a prediction for new features.'],
                  'say': 'There are two steps. fit shows the model examples, each with its features and its target value, and the model fits a line. '
                         'predict gives the fitted model new features, with no target, and gets a prediction back.\n'
                         '\n'
                         'fit is training. predict is using the trained model.'},
                 {'at': 2,
                  'kind': 'concept',
                  'title': 'A line is trustworthy near its examples only',
                  'fig': 'ml_extrapolation',
                  'points': ['Examples live in one region.', 'Far from them there is no evidence.', 'Ask for predictions inside the data.'],
                  'say': 'A line is fitted to the homes we have. Ask it about a home far outside that range and it still gives an answer, but '
                         'nothing backs it up.\n'
                         '\n'
                         'A number of ten thousand square metres is easy to type and meaningless to trust. Stay inside the range of your '
                         'examples.'}]},
 15: {'question': {'fig': 'ml_split_homes',
                   'alt': 'One hundred and twenty homes as squares, ninety for training and thirty gold ones for testing',
                   'say': 'Each square is one of our one hundred and twenty homes. Ninety of them, the white squares, are the training set. The thirty '
                          'gold squares are the test set, and the model never sees them during training. A shuffle chose the gold squares, which is '
                          'why they are spread out. Today the question is whether the rent model beats the baseline on homes it has never seen.'},
      'word_icons': {'train and test split': ('ml_icon', {'kind': 'split'}),
                     'test set': ('ml_r4_icon', {'kind': 'held_out'}),
                     'training set': ('ml_r4_icon', {'kind': 'tr_table'}),
                     'test_size': ('ml_r4_icon', {'kind': 'pie_small'}),
                     'random_state': ('ml_icon', {'kind': 'die'}),
                     'baseline model': ('ml_icon', {'kind': 'flat'}),
                     'mean absolute error': ('ml_r4_icon', {'kind': 'mae'})},
      'slides': [{'at': 0,
                  'kind': 'concept',
                  'title': 'Shuffle first, then cut off a fair test set',
                  'fig': 'ml_shuffle_cut',
                  'points': ['The file is in order of home number.', 'Shuffle with random_state 7.', 'Cut off 30 for the test set.'],
                  'say': 'The homes in the file are in order. If we cut the file in the middle, one part might hold all the small homes. So we '
                         'shuffle first, then cut off thirty homes for the test set.\n'
                         '\n'
                         'A random state of seven makes the shuffle the same every time, so your result matches mine.'},
                 {'at': 0,
                  'kind': 'concept',
                  'title': 'Four names catch the four pieces the split returns',
                  'fig': 'ml_four_names',
                  'points': ['Training features and training target.', 'Test features and test target.', 'The order matters.'],
                  'say': 'The split hands back four pieces: the training features, the test features, the training target and the test target, usually named '
                         'X train, X test, y train and y test. You catch them in four names on the left of the equals sign, in that order.\n'
                         '\n'
                         'Swap two names and your code runs, but it quietly learns from the wrong thing. Check the order every time.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'The baseline misses by about 110,000 shillings',
                  'fig': 'ml_mae_test_baseline',
                  'points': ['Predict the training mean for each test home.', 'Measure the mean absolute error.', 'The baseline misses by 110,169.'],
                  'say': 'First we score the baseline. Take the mean rent of the training set, predict it for each of the thirty homes in the test set, and '
                         'average the misses. That average is the mean absolute error, MAE, and it is about one hundred and ten thousand shillings.\n'
                         '\n'
                         'That is the number the model has to beat.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'The fitted model misses by about 12,000 shillings',
                  'fig': 'ml_mae_test_model',
                  'points': ['Same thirty test homes.', 'The model misses by 11,889.', 'About nine times closer than the baseline.'],
                  'say': 'Now the model. It was trained on the ninety homes in the training set and has never seen the thirty in the test set. Its MAE is '
                         'about eleven thousand eight hundred and eighty nine shillings.\n'
                         '\n'
                         'Compared with a hundred and ten thousand for the baseline, that is roughly nine times closer.'},
                 {'at': 2,
                  'kind': 'concept',
                  'title': 'Ten shuffles give ten slightly different scores',
                  'fig': 'ml_seed_dice',
                  'points': ['Each shuffle puts different homes in the test set.', 'The scores stay in the same region.', 'Report the seed you used.'],
                  'say': 'Change the random state and a different set of homes lands in the test set, so the score changes a little. Ten shuffles '
                         'give ten nearby numbers.\n'
                         '\n'
                         'That is why we report which seed we used, and why we should be careful about reading too much into small differences.'}]},
 16: {'question': {'fig': 'ml_tree_diagram',
                   'alt': 'A decision tree for iris flowers with two questions and three species at the leaves',
                   'say': 'Here is a small decision tree. It asks one question about the petal length. If the petal is short, the flower is a '
                          'setosa. If not, it asks a second question about the petal width and decides between versicolor and virginica. A tree is a '
                          'set of questions with yes or no answers. Today we write our own rule for the flowers, train a decision tree on the data, '
                          'and see which one does better.'},
      'word_icons': {'classification': ('ml_r4_icon', {'kind': 'classes'}),
                     'decision tree': ('ml_icon', {'kind': 'tree'}),
                     'class label': ('ml_r4_icon', {'kind': 'tag_label'}),
                     'accuracy': ('ml_r4_icon', {'kind': 'ratio'}),
                     'majority baseline': ('ml_r4_icon', {'kind': 'majority'}),
                     'hyperparameter': ('ml_r4_icon', {'kind': 'depth'}),
                     'max_depth': ('ml_r4_icon', {'kind': 'depth'}),
                     'label': ('ml_r4_icon', {'kind': 'tag_label'})},
      'slides': [{'at': 0,
                  'kind': 'wide',
                  'title': 'Species overlap in petal length, so one cut fails',
                  'fig': 'ml_petal_ranges',
                  'points': ['Setosa is clearly small.', 'Versicolor and virginica overlap.', 'A good rule needs two cuts.'],
                  'say': 'Look at the range of petal lengths for each species. Setosa sits alone at the small end. Versicolor and virginica overlap '
                         'in the middle. A single cut cannot separate all three.\n'
                         '\n'
                         'Where would you place your two cuts?'},
                 {'at': 0,
                  'kind': 'concept',
                  'title': 'Accuracy: correct predictions out of all predictions',
                  'fig': 'ml_accuracy_tokens',
                  'points': ['Nine right out of ten.', 'Nine divided by ten is 0.9.', 'As a percentage, that is 90.'],
                  'say': 'Accuracy is easy. Count how many predictions were correct, and divide by how many predictions there were. Nine out of ten gives zero '
                         'point nine, which is ninety percent.\n'
                         '\n'
                         'It is the same proportion idea you used on the shop sales.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'My hand rule cuts the flowers into three zones',
                  'fig': 'ml_zones_hand',
                  'points': ['Two cuts on petal length.', 'Each zone gets one species.', 'Mistakes sit where the species overlap.'],
                  'say': 'My own rule makes two cuts on the petal length and gives each zone one species. It is simple to explain. Wrong predictions '
                         'hide where two species overlap.\n'
                         '\n'
                         'On all one hundred and fifty flowers this rule is wrong seven times, an accuracy of zero point nine five three.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'The tree cuts on length and on width',
                  'fig': 'ml_zones_tree',
                  'points': ['One cut on length, one on width.', 'The zones are boxes.', 'The training algorithm chose the cuts.'],
                  'say': 'The tree also makes two cuts, but one is on petal length and one is on petal width. The training algorithm searched for cuts that '
                         'separate the species best.\n'
                         '\n'
                         'This tree was fitted on all one hundred and fifty flowers and is wrong six times, an accuracy of zero point nine six. Where does it do better than my rule?'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'The model returns codes that we translate to names',
                  'fig': 'ml_codes_names',
                  'points': ['The model works with codes 0, 1 and 2.', 'A code is only a name tag.', 'Translate it back to a species.'],
                  'say': 'Inside the model each species has a number: zero, one or two. The numbers are only name tags. Two is not bigger than zero '
                         'in any useful sense.\n'
                         '\n'
                         'When you read results, translate the codes back into species names so that other people can follow.'},
                 {'at': 2,
                  'kind': 'concept',
                  'title': 'Predicting one species is right one time in three',
                  'fig': 'ml_majority_baseline',
                  'points': ['Three species are equally common.', 'Predict setosa every time.', 'Accuracy is about 0.33.'],
                  'say': 'The three species are equally common, so a majority baseline that always predicts one species is right about one time in three. Any tree has to '
                         'beat that to be worth using.\n'
                         '\n'
                         'A score of seventy percent sounds good, but it only means something when we know what the baseline would have scored.'}]},
 17: {'question': {'fig': 'ml_overfit_curve',
                   'alt': 'A wiggly curve through eight training trips misses new trips badly while a plain line misses them far less',
                   'say': 'The gold dots are eight training trips. The red curve passes through every one of them, so on training data it misses by '
                          'nothing at all. The white dots are trips it has never seen, and there the red curve misses by more than nine thousand '
                          'shillings. The plain black line is much better, at about two and a half thousand. Today we learn why a very high score is '
                          'sometimes a warning sign.'},
      'word_icons': {'overfitting': ('ml_r4_icon', {'kind': 'wiggle'}),
                     'confusion matrix': ('ml_icon', {'kind': 'matrix'}),
                     'actual and predicted': ('ml_r4_icon', {'kind': 'pair_marks'}),
                     'validation set': ('ml_r4_icon', {'kind': 'three_way'}),
                     'test set': ('ml_icon', {'kind': 'lock'})},
      'slides': [{'at': 0,
                  'kind': 'concept',
                  'title': 'A confusion matrix shows where the predictions went',
                  'fig': 'ml_confusion_toy',
                  'points': ['Rows are the actual labels.', 'Columns are the predicted labels.', 'The diagonal holds correct predictions.'],
                  'say': 'Accuracy is one number. A confusion matrix shows the detail. Each row is the actual label. Each column is the predicted label. The '
                         'diagonal, from top left to bottom right, holds the predictions we got right.\n'
                         '\n'
                         'In this small example three predictions are on the diagonal and two are off it.'},
                 {'at': 0,
                  'kind': 'concept',
                  'title': 'Place one prediction at a time in its cell',
                  'fig': 'ml_confusion_reading',
                  'points': ['Find the row for the actual label.', 'Find the column for the predicted label.', 'The prediction lands where they meet.'],
                  'say': 'To place a prediction, find the row for the actual label and the column for the predicted label. The two meet in one cell.\n'
                         '\n'
                         'Example two was actually no, and we predicted yes. Go along the row for no, down the column for yes, and put a mark where they cross.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'A model that bends more memorises the training set',
                  'fig': 'ml_complexity_gap',
                  'points': ['Gold bars show the training error.', 'White bars show the error on new trips.', 'The gap grows as the curve bends.'],
                  'say': 'Allow the line to bend more, and the miss on training trips shrinks. The miss on new trips grows. The model is memorising '
                         'the training trips and missing on new ones. This is called overfitting.\n'
                         '\n'
                         'The same thing happens to a tree that is allowed too many questions.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'Peeking at the test set turns it into practice',
                  'fig': 'ml_peek_test',
                  'points': ['Score on the test set.', 'Change a hyperparameter and score again.', 'The test set now shapes your choice.'],
                  'say': 'It is tempting to check the test set, change a hyperparameter, and check again. Each peek leaks a little of the test set into your '
                         'decisions, and it stops being a fair check.\n'
                         '\n'
                         'So we keep a separate validation set for choosing hyperparameters, and we use the test set once.'},
                 {'at': 2,
                  'kind': 'wide',
                  'title': 'Choose on the validation set, use the test set last',
                  'fig': 'ml_three_way_bar',
                  'points': ['Train on 90.', 'Choose max_depth on the 30 validation flowers.', 'Use the 30 test flowers once.'],
                  'say': 'The flowers are split three ways. Ninety for the training set. Thirty for the validation set, where we compare hyperparameters. Thirty for the '
                         'test set, which stays untouched until the very end.\n'
                         '\n'
                         'Next session you will do this yourself and compare two values of max_depth.'}]},
 18: {'question': {'fig': 'ml_choose_freeze_test',
                   'alt': 'Three candidate models scored on the validation set, the best one kept as the final model, then tested once and reported',
                   'say': 'This is the order of work for today. Score the baseline and two trees on the validation set. Pick the best. '
                          'That is your final model, and nothing about it changes any more. Evaluate it once on the test set and report the number. The choice is made '
                          'before the test set is ever used.'},
      'word_icons': {'stratify': ('ml_r4_icon', {'kind': 'strata'}),
                     'validation score': ('ml_r4_icon', {'kind': 'bars_pick'}),
                     'final model': ('ml_r4_icon', {'kind': 'snow'}),
                     'validation set': ('ml_r4_icon', {'kind': 'three_way'}),
                     'split sizes': ('ml_r4_icon', {'kind': 'three_way'})},
      'slides': [{'at': 0,
                  'kind': 'concept',
                  'title': 'Two cuts turn 150 flowers into 90, 30 and 30',
                  'fig': 'ml_two_cuts',
                  'points': ['First cut: 30 flowers go to the test set.',
                             'Second cut: 30 of the 120 go to the validation set.',
                             'The rest, 90, is the training set.'],
                  'say': 'Start with all one hundred and fifty flowers. The first cut sets aside thirty for the test set. That leaves a hundred '
                         'and twenty. The second cut takes thirty of those for the validation set. Ninety are left for the training set.\n'
                         '\n'
                         'Check that your three sizes add up to a hundred and fifty.'},
                 {'at': 0,
                  'kind': 'concept',
                  'title': 'Stratify keeps the same species mix in every part',
                  'fig': 'ml_stratify',
                  'points': ['Each part holds all three species.', 'The shares match the whole dataset.', 'A small part cannot miss a species.'],
                  'say': 'A plain shuffle can leave a small part without one of the species by bad luck. Stratify prevents that. Every part gets '
                         'each species in the same share as the whole.\n'
                         '\n'
                         'In this picture each part has the same proportion of the three species.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'The test set has ten flowers of each species',
                  'fig': 'ml_confusion_3x3',
                  'points': ['Each row adds up to ten.', 'The diagonal holds correct predictions.', 'Off the diagonal are the mix-ups.'],
                  'say': 'The test set holds thirty flowers, ten of each species, so every row of the confusion matrix adds up to ten. The '
                         'diagonal cells are the flowers we named correctly. Anything off the diagonal is a mix-up between two species.\n'
                         '\n'
                         'Your own matrix will have real numbers in these cells.'},
                 {'at': 2,
                  'kind': 'wide',
                  'title': 'A fair comparison has seven things to report',
                  'fig': 'ml_checkpoint_two_list',
                  'points': ['Report validation and test scores separately.'],
                  'say': 'Before you show your comparison, tick these seven items. The three split sizes, the baseline score, two validation '
                         'scores, the chosen max_depth, the test accuracy, the confusion matrix and two limitations.\n'
                         '\n'
                         'All of them must come from one notebook that you restarted and ran from the top.'}]},
 19: {'question': {'fig': 'ml_three_datasets',
                   'alt': 'Three datasets: homes, boda-boda fares and iris flowers, each with features and a target',
                   'say': 'You have met three datasets. The homes file has a hundred and twenty homes and its target is the rent, a number. The '
                          'fares file has a hundred and fifty boda-boda trips and its target is the fare, also a number. The iris file has a hundred '
                          'and fifty flowers and its target is the species, a category. For your project you pick the one you can answer with a fair '
                          'test in two weeks.'},
      'word_icons': {'project plan': ('ml_r4_icon', {'kind': 'checklist'}),
                     'leakage column': ('ml_r4_icon', {'kind': 'leak'}),
                     'inputs': ('ml_icon', {'kind': 'grid_col'}),
                     'features': ('ml_icon', {'kind': 'grid_col'}),
                     'limits': ('ml_r4_icon', {'kind': 'bounds'})},
      'slides': [{'at': 0,
                  'kind': 'concept',
                  'title': 'Only columns known at booking can be features',
                  'fig': 'ml_trip_timeline',
                  'points': ['Distance, rush hour and rain are known at booking.',
                             'The fare is known when the ride ends.',
                             'The tip comes after, so it leaks.'],
                  'say': 'Follow a boda-boda trip in time. At booking we know the distance, whether it is rush hour and whether it is raining. When '
                         'the ride ends we know the fare. Afterwards, maybe, comes a tip.\n'
                         '\n'
                         'The tip is known too late to help predict the fare, so it must stay out of the features.'},
                 {'at': 0,
                  'kind': 'concept',
                  'title': 'The tip tracks the fare most closely: a warning',
                  'fig': 'ml_fares_correlation',
                  'points': ['The tip has the highest correlation, 0.88.', 'Distance follows at 0.76.', 'A strong link does not make a column fair.'],
                  'say': 'Correlation measures how closely two columns move together. The tip moves most closely with the fare, at zero point eight '
                         'eight. Distance is next, at zero point seven six.\n'
                         '\n'
                         'A high number tempts us to use the tip. But the tip is only known after the trip, so using it would be cheating.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'A safe project question fits two weeks',
                  'fig': 'ml_plan_sizes',
                  'points': ['Choose a question with data behind it.',
                             'The target should be a number or a label.',
                             'Avoid questions about everything.'],
                  'say': 'On the left is a question that fits two weeks. Can distance and rush hour predict a boda-boda fare? There is data, and the '
                         'answer is a number. On the right is a question that is far too big. Nothing in our files can answer it.\n'
                         '\n'
                         'Test your own question against these two cards.'},
                 {'at': 2,
                  'kind': 'wide',
                  'title': 'A project plan has seven headings',
                  'fig': 'ml_plan_storyboard',
                  'points': ['Write each heading before any code.'],
                  'say': 'Your plan has seven headings: the question, the dataset, the target, the features, the baseline, the evaluation and the '
                         'limits. Fill them in before you write a single line of code.\n'
                         '\n'
                         'The plan keeps you honest. When the results arrive, you cannot quietly change the question to fit them.'}]},
 20: {'question': {'fig': 'ml_fare_baseline_gaps',
                   'alt': 'Thirty validation trips with a flat line at the training mean and bars showing each miss, average 4,361 shillings',
                   'say': 'The red flat line is the baseline: the mean fare of the training trips, about nine thousand two hundred and seventy '
                          'one shillings. Each black bar is how far one trip in the validation set is from that line. Their average is four thousand three '
                          'hundred and sixty one shillings. That is the bar every model has to beat. Today you work it out for your own project.'},
      'word_icons': {'three-way split': ('ml_r4_icon', {'kind': 'three_way'}),
                     'baseline error': ('ml_icon', {'kind': 'flat'}),
                     'scatter plot': ('ml_icon', {'kind': 'dots'}),
                     'training only': ('ml_r4_icon', {'kind': 'tr_table'}),
                     'validation set': ('ml_r4_icon', {'kind': 'three_way'})},
      'slides': [{'at': 0,
                  'kind': 'wide',
                  'title': 'The fares split into 90, 30 and 30 trips',
                  'fig': 'ml_three_way_bar_fares',
                  'points': ['Same shape as the flowers split.', 'The training set trains the model.', 'The test set stays untouched.'],
                  'say': 'The fares file is cut the same way as the flowers. Ninety trips in the training set, thirty in the validation set to choose between models, and thirty '
                         'in the test set, held out for the end.\n'
                         '\n'
                         'Use the same random state as before so your numbers match the ones on the screen.'},
                 {'at': 0,
                  'kind': 'concept',
                  'title': 'The baseline mean uses the training trips only',
                  'fig': 'ml_train_only_mean',
                  'points': ['Take the mean of the 90 training fares.', 'Never include validation or test trips.', 'Otherwise the baseline has peeked.'],
                  'say': 'The baseline is the mean fare of the training trips. If you take the mean of all hundred and fifty, the baseline has already '
                         'seen the test trips and its score is a little too good.\n'
                         '\n'
                         'Check which table your mean comes from.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'Each dot in a scatter plot is one trip',
                  'fig': 'ml_scatter_read',
                  'points': ['Distance runs across.', 'Fare runs up.', 'The gold dot is one trip.'],
                  'say': 'A scatter plot gives every trip a dot. The distance is how far across the dot sits. The fare is how high it sits. The gold '
                         'dot is one trip of about eleven point six kilometres that cost fourteen thousand eight hundred shillings.\n'
                         '\n'
                         'Find a trip of about two kilometres. What did it cost?'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'Longer trips cost more, correlation near 0.76',
                  'fig': 'ml_fare_scatter',
                  'points': ['The dots climb to the right.', 'The red line follows them.', 'Correlation 0.76 means a strong link.'],
                  'say': 'Draw the ninety training trips and the dots climb to the right. Longer rides cost more. A straight line follows them, and '
                         'the correlation is about zero point seven six.\n'
                         '\n'
                         'That strong link is why distance is a promising feature.'},
                 {'at': 2,
                  'kind': 'wide',
                  'title': 'A model must score below the baseline',
                  'fig': 'ml_bar_to_beat',
                  'points': ['Baseline validation MAE: 4,361 UGX.'],
                  'say': 'This is the bar. The baseline misses by four thousand three hundred and sixty one shillings on the validation trips. '
                         'Every model you try next session has to land to the left of it.\n'
                         '\n'
                         'A model that cannot beat the bar is not helping, however clever it sounds.'}]},
 21: {'question': {'fig': 'ml_fair_bars',
                   'alt': 'Validation errors of the baseline, distance only, distance with rush hour and rain, and a model that uses the tip',
                   'say': 'Four bars. The baseline misses by four thousand three hundred and sixty one shillings. Using distance alone brings it '
                          'to two thousand four hundred and fifteen. Adding rush hour and rain brings it to two thousand two hundred and fifty five. '
                          'The last bar, which uses the tip, is much shorter, but that model is not allowed. Today you compare candidates fairly and '
                          'defend every feature.'},
      'word_icons': {'fair comparison': ('ml_r4_icon', {'kind': 'balance'}),
                     'candidate model': ('ml_icon', {'kind': 'line'}),
                     'validation error': ('ml_r4_icon', {'kind': 'gap'}),
                     'coding assistant': ('ml_r4_icon', {'kind': 'code'}),
                     'AI use log': ('ml_r4_icon', {'kind': 'checklist'})},
      'slides': [{'at': 0,
                  'kind': 'concept',
                  'title': 'Fair comparison: same trips for every model',
                  'fig': 'ml_same_split',
                  'points': ['Same 30 validation trips.', 'Same error measure.', 'Then the scores can be compared.'],
                  'say': 'If two models are scored on different trips, a difference in score might come from the trips rather than the models. So '
                         'every candidate is scored on the same thirty validation trips, with the same error measure.\n'
                         '\n'
                         'Then, and only then, a lower number really means a better model.'},
                 {'at': 0,
                  'kind': 'concept',
                  'title': 'Ask of every feature: known before the target?',
                  'fig': 'ml_inputs_known',
                  'points': ['Distance, rush hour and rain pass.', 'The tip fails.', 'Failing features stay out, however good the score.'],
                  'say': 'For each feature ask one question. Did we know it before the fare was set? Distance, rush hour and rain pass. The tip fails, '
                         'because it exists only after the trip.\n'
                         '\n'
                         'The tip makes the score look wonderful, and that is exactly why it is dangerous.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'A coding assistant gives plausible code to test',
                  'fig': 'ml_assistant_loop',
                  'points': ['Predict what the hint does.', 'Run it and test it.', 'Keep or reject it and log the choice.'],
                  'say': 'A coding assistant can suggest code quickly. Its answers sound sure of themselves, and some are wrong. Treat each '
                         'suggestion as a hint. Predict what it does, run it, test it with a check, then keep it or throw it away and note what you '
                         'did.\n'
                         '\n'
                         'A plausible answer is not a checked answer.'},
                 {'at': 1,
                  'kind': 'pair',
                  'title': 'Code that adds instead of multiplying looks fine',
                  'figs': [('ml_total_bug', {'side': 'plus'}), ('ml_total_bug', {'side': 'times'})],
                  'captions': ['The suggested code adds price and quantity: 2003.', 'The fixed code multiplies them: 6000.'],
                  'say': 'Here is a suggestion that looks fine at first glance. The function is meant to give the total for three items at two '
                         'thousand shillings each. It adds the numbers and returns two thousand and three.\n'
                         '\n'
                         'One test with numbers you can work out in your head would have caught it. Run a check before you trust the code.'},
                 {'at': 2,
                  'kind': 'concept',
                  'title': 'A decision card records what you kept and why',
                  'fig': 'ml_decision_card',
                  'points': ['Name the features you keep.', 'Give the validation error.', 'State what you left out and why.'],
                  'say': 'Finish with a decision card. It says which features you keep, how well they did on the validation set compared with the baseline, '
                         'and which feature you left out and why.\n'
                         '\n'
                         'If you can write the card in three lines, you understand your own project.'}]},
 22: {'question': {'fig': 'ml_final_test_bars',
                   'alt': 'Test set errors for the baseline, 3,617 shillings, and the final model, 2,936 shillings',
                   'say': 'Here is the answer to the question for today. On the thirty trips in the test set, the baseline misses by three thousand six '
                          'hundred and seventeen shillings. The final model misses by two thousand nine hundred and thirty six. The model still '
                          'wins, though by less than on validation. That is a normal and honest result.'},
      'word_icons': {'final model': ('ml_r4_icon', {'kind': 'snow'}),
                     'final evaluation': ('ml_icon', {'kind': 'lock'}),
                     'handover': ('ml_r4_icon', {'kind': 'folder2'}),
                     'restart and run all': ('ml_r4_icon', {'kind': 'restart'}),
                     'limit': ('ml_r4_icon', {'kind': 'bounds'})},
      'slides': [{'at': 0,
                  'kind': 'concept',
                  'title': 'The test set is used once and reported',
                  'fig': 'ml_open_once',
                  'points': ['Thirty trips stayed untouched until now.', 'Evaluate on them once.', 'Report whatever number appears.'],
                  'say': 'The thirty trips in the test set have waited all this time. Now we evaluate the final model on them once, and write down '
                         'the number.\n'
                         '\n'
                         'If the number is disappointing we report it anyway. Changing the model now and trying again would make the test set '
                         'worthless.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'The lead over the baseline shrinks on the test set',
                  'fig': 'ml_val_vs_test',
                  'points': ['Validation lead: 4,361 against 2,255.',
                             'Test set lead: 3,617 against 2,936.',
                             'A smaller lead on fresh trips is normal.'],
                  'say': 'On the validation set the model beat the baseline by a wide margin. On the test set the margin is smaller. This happens '
                         'because we chose the model using the validation set, so it looked a little better there than it really is.\n'
                         '\n'
                         'The test set gives the honest figure.'},
                 {'at': 2,
                  'kind': 'wide',
                  'title': 'A handover lets someone else rerun your work',
                  'fig': 'ml_handover_checklist',
                  'points': ['Tick every line before you hand over.'],
                  'say': 'A handover means somebody else can pick up your folder and run it. Keep the data file next to the notebook. Check that '
                         'restart and run all works from the top. State where the data came from, and say that it is invented.\n'
                         '\n'
                         'Report validation and test scores separately, and write the limits next to the result.'},
                 {'at': 2,
                  'kind': 'concept',
                  'title': 'A one page report has five parts',
                  'fig': 'ml_one_page_report',
                  'points': ['Question, then data and method.', 'Result with the baseline beside it.', 'End with a limit and a next step.'],
                  'say': 'Your report fits on one page. Open with the question. Describe the data and method. Give the result, with the baseline '
                         'beside it so a reader can judge. Add one limit and one next step.\n'
                         '\n'
                         'A stranger should be able to read it in two minutes.'}]},
 23: {'question': {'fig': 'ml_parent_five_slides',
                   'alt': 'Five slide cards in a row: question, data, check, result and limit',
                   'say': 'Your showcase has five slides, one for each of these ideas. The question, the data, the check, the result and the limit. '
                          'Five minutes in all, with no jargon a parent would stumble over. Today you build the five slides and rehearse them with a '
                          'partner.'},
      'word_icons': {'claim': ('ml_r4_icon', {'kind': 'bubble'}),
                     'demonstration': ('ml_r4_icon', {'kind': 'screen'}),
                     'audience': ('ml_r4_icon', {'kind': 'people'}),
                     'backup': ('ml_icon', {'kind': 'copy'}),
                     'disclosure': ('ml_r4_icon', {'kind': 'disclose'})},
      'slides': [{'at': 0,
                  'kind': 'concept',
                  'title': 'A claim stands on the numbers that support it',
                  'fig': 'ml_claim_evidence',
                  'points': ['State the claim in one sentence.', 'Give the baseline error.', 'Give the model error beside it.'],
                  'say': 'Start with the claim. The model predicts fares better than the baseline. Then show the two numbers that support it: the '
                         'baseline misses by three thousand six hundred and seventeen, the model by two thousand nine hundred and thirty six.\n'
                         '\n'
                         'A claim with no number is only an opinion.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'Say the finding in words your listener knows',
                  'fig': 'ml_audience_cards',
                  'points': ['A parent wants the idea.', 'A classmate wants the method.', 'Choose words for the person in front of you.'],
                  'say': 'The finding is the same for everyone. The words change. To a parent you say that it predicts the fare from the distance, '
                         'and was checked on trips it never saw. To a classmate you can name the method.\n'
                         '\n'
                         'Write your sentence for a parent first. If they would understand it, the rest is easy.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'Prepare a backup demo and say if AI helped',
                  'fig': 'ml_demo_backup',
                  'points': ['Keep a screenshot of the saved output.', 'Use it if the live run fails.', 'Disclose any AI help on the last slide.'],
                  'say': 'Laptops fail at the worst moments. Keep a screenshot of your saved output, so you can carry on if the live run breaks. And '
                         'if an AI assistant helped you, say so on the last slide.\n'
                         '\n'
                         'Being open about help is part of doing honest work.'}]},
 24: {'question': {'fig': 'ml_showcase_run',
                   'alt': 'Four steps of the showcase: present, explain, answer and try a small change live',
                   'say': 'The showcase has four parts. You present your five slides. You explain what the number means. You answer questions from '
                          'the room. Then you try one small change to your own code, live, with no AI assistant open. This is your chance to show your work '
                          'and how you built it.'},
      'word_icons': {'showcase': ('ml_r4_icon', {'kind': 'screen'}),
                     'live change': ('ml_r4_icon', {'kind': 'solo'}),
                     'certificate': ('ml_r4_icon', {'kind': 'cert'}),
                     'project folder': ('ml_r4_icon', {'kind': 'folder2'}),
                     'next step': ('ml_r4_icon', {'kind': 'stairs'}),
                     'feedback': ('ml_r4_icon', {'kind': 'bubble'})},
      'slides': [{'at': 0,
                  'kind': 'wide',
                  'title': 'Quote the number you measured when asked',
                  'fig': 'ml_final_test_bars',
                  'points': ['The test set score is your evidence.'],
                  'say': 'Questions from the room are easier when you have your numbers ready. The baseline misses by three thousand six hundred '
                         'and seventeen shillings on the test set. Your final model misses by two thousand nine hundred and thirty six.\n'
                         '\n'
                         'If you do not know an answer, say so, and say how you would find out.'},
                 {'at': 0,
                  'kind': 'concept',
                  'title': 'One small live change shows how your code works',
                  'fig': 'ml_live_change',
                  'points': ['Change one thing in your own notebook.', 'Predict the result first.', 'Run it and explain the difference.'],
                  'say': 'At the end you change one thing in your own code, perhaps a hyperparameter or a feature. Say what you expect to happen before you '
                         'run it. Then run it and explain the difference.\n'
                         '\n'
                         'If something breaks, read the last line of the error first. That line usually tells you what to look at.'},
                 {'at': 1,
                  'kind': 'concept',
                  'title': 'Your project folder and your next step go home with you',
                  'fig': 'ml_portfolio_next',
                  'points': ['Keep the notebook, data, report and AI log together.', 'Pick one next step.', 'Ask a new question next time.'],
                  'say': 'Before you leave, collect your project folder: the notebook, the data file, the one page report and your AI use log. '
                         'Keep them in one folder.\n'
                         '\n'
                         'Then choose one next step. A new question, real data used with permission, or a bigger model compared fairly.'}]},
 'F03': {'question': {'fig': 'ml_same_mean_spread',
                      'alt': 'Two groups of four numbers with the same mean of 4 and different spread',
                      'say': 'Group A has the numbers two, two, six and six. Group B has four, four, four and four. Both have a mean of four. Yet '
                             'they are very different groups, because A is spread out and B is not. In this lab you find a number that tells them '
                             'apart, and you meet proportion and probability along the way.'},
         'word_icons': {'mean': ('ml_icon', {'kind': 'level'}),
                     'deviation': ('ml_r4_icon', {'kind': 'dev'}),
                     'standard deviation': ('ml_r4_icon', {'kind': 'sd_band'}),
                     'proportion': ('ml_icon', {'kind': 'pie'}),
                     'probability': ('ml_icon', {'kind': 'die'}),
                     'observed fraction': ('ml_r4_icon', {'kind': 'frac_bar'})},
         'slides': [{'at': 0,
                     'kind': 'concept',
                     'title': 'A deviation is how far a value sits from the mean',
                     'fig': 'ml_deviation_arrows',
                     'points': ['Subtract the mean from each value.',
                                'Below the mean gives a negative number.',
                                'Above the mean gives a positive number.'],
                     'say': 'The mean of two, two, six and six is four. For each value, subtract the mean. Two gives minus two. Six gives plus two. '
                            'These gaps are called deviations, and they can be negative.\n'
                            '\n'
                            'The standard deviation is a typical size of these gaps. For this group it is two.'},
                    {'at': 1,
                     'kind': 'concept',
                     'title': 'A proportion is a part divided by the whole',
                     'fig': 'ml_counters_fraction',
                     'points': ['Three of five counters are blue.', 'Three divided by five is 0.6.', 'Times 100, that is 60 percent.'],
                     'say': 'A bag holds three blue counters and two red ones. The proportion of blue is three out of five, which is zero point six. '
                            'Multiply by a hundred to get sixty percent.\n'
                            '\n'
                            'If each counter is equally likely to be picked, the chance of picking blue is also zero point six.'},
                    {'at': 1,
                     'kind': 'concept',
                     'title': 'What happened in ten throws is not the probability',
                     'fig': 'ml_prob_vs_fraction',
                     'points': ['A fair die has probability 2/6 of showing above 4.',
                                'Ten throws give an observed fraction.',
                                'The fraction need not match.'],
                     'say': 'For a fair die, two faces out of six are above four, so the probability is two sixths. Throw it ten times and you get '
                            'an observed fraction, which can be quite different.\n'
                            '\n'
                            'An observed fraction is an estimate. It does not promise what the next throw will give.'}]},
 'F04': {'question': {'fig': 'ml_weighted_sum',
                      'alt': 'A weighted sum: an intercept, area times its weight and rooms times its weight add up to a predicted rent',
                      'say': 'Here is how a model turns two measurements into one prediction. Start with a fixed amount, the intercept. Add the area '
                             'times its weight. Add the rooms times their weight. The total is the predicted rent. These numbers are invented for '
                             'teaching. A real model learns its weights from examples, but the arithmetic is exactly this.'},
         'word_icons': {'matrix': ('ml_icon', {'kind': 'matrix'}),
                     'shape': ('ml_icon', {'kind': 'shape'}),
                     'weight': ('ml_r4_icon', {'kind': 'slider'}),
                     'weighted sum': ('ml_r4_icon', {'kind': 'wsum'}),
                     'intercept': ('ml_r4_icon', {'kind': 'intercept'}),
                     'slope': ('ml_r4_icon', {'kind': 'rise'})},
         'slides': [{'at': 0,
                     'kind': 'concept',
                     'title': 'A matrix holds one home on every row',
                     'fig': 'ml_matrix_grid',
                     'points': ['Two homes with two measurements each.', 'The shape is 2 by 2.', 'homes[0, 1] means row 0, column 1.'],
                     'say': 'A matrix is a table of numbers. Here each row is one home, with its area in the first column and its number of rooms in '
                            'the second. The shape is rows by columns, so two by two.\n'
                            '\n'
                            'To pick one number, give the row and then the column. Homes zero comma one is the rooms of the first home, which is '
                            'two.'},
                    {'at': 1,
                     'kind': 'concept',
                     'title': 'The slope is the rent gain per extra square metre',
                     'fig': 'ml_slope_step',
                     'points': ['Add one square metre.', 'Keep the rooms the same.', 'The rent rises by 3,000.'],
                     'say': 'Take a home of forty square metres with two rooms. Its rent from the model is two hundred and sixty thousand. Make it '
                            'forty one square metres, with the rooms unchanged. The rent rises by three thousand.\n'
                            '\n'
                            'That three thousand is the slope for the area.'},
                    {'at': 2,
                     'kind': 'concept',
                     'title': 'A new row is predicted with the same weights',
                     'fig': 'ml_matrix_rows',
                     'points': ['Add the home [50, 2] as a third row.', 'The shape becomes 3 by 2.', 'Its prediction is 290,000.'],
                     'say': 'Add a third home with fifty square metres and two rooms. The matrix now has three rows. The weights do not change, so '
                            'the same model gives a prediction for the new row: two hundred and ninety thousand shillings.\n'
                            '\n'
                            'Check it on paper. A hundred thousand, plus three thousand times fifty, plus twenty thousand times two.'}]},
 'ML25': {'question': {'fig': 'ml_neuron_net',
                       'alt': 'A small neural network with four inputs, eight hidden units and three outputs',
                       'say': 'This is a small neural network. Four circles on the left take the four flower measurements. Eight hidden circles in '
                              'the middle combine them. Three circles on the right stand for the three species. Each line carries a weight, the same '
                              'kind of number you met in the weighted sum. The question for today is whether this bigger model is worth the extra '
                              'trouble on a small set of flowers.'},
          'word_icons': {},
          'slides': [{'at': 0,
                      'kind': 'wide',
                      'title': 'A network repeats the weighted sum many times',
                      'fig': 'ml_weighted_sum',
                      'points': ['Each line in the network carries a weight like these.'],
                      'say': 'You already know a weighted sum from the matrix lab. Multiply each input by its weight and add the results. A neural '
                             'network does this again and again, with many weights, and the weights are learned from examples.\n'
                             '\n'
                             'Nothing else is hiding inside. It is the same arithmetic, repeated.'},
                     {'at': 0,
                      'kind': 'concept',
                      'title': 'Scaling puts every measurement on a similar footing',
                      'fig': 'ml_scale_inputs',
                      'points': ['Petal length runs wider than petal width.',
                                 'Scaling centres each column on zero.',
                                 'Networks learn badly without it.'],
                      'say': 'The four flower measurements run over different ranges. Petal length covers about six centimetres, petal width only '
                             'about two. A network trains poorly when numbers are on such different scales.\n'
                             '\n'
                             'Scaling moves every column to centre on zero and a similar width, and the network learns much more smoothly.'},
                     {'at': 1,
                      'kind': 'concept',
                      'title': 'Score the network, the tree and the baseline alike',
                      'fig': 'ml_model_trio',
                      'points': ['Same validation flowers for all three.', 'Same accuracy measure.', 'Bigger is not automatically better.'],
                      'say': 'We train three models. The majority baseline, the tree with max_depth three and the small network. Each is scored on the same '
                             'validation flowers with the same accuracy measure.\n'
                             '\n'
                             'On a hundred and fifty flowers a network has no special advantage. A bigger model is not automatically a better one, '
                             'and only a fair comparison can tell.'}]}}
