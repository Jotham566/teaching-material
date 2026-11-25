/* Guidance for each lab of the Executive Edition, keyed by "session:lab title":
   predict: {q, options:[...], answer: index of the right option, why: one or two sentences shown after the choice}
   learn:   what the learner should have noticed, shown under the lab behind "What you should have noticed". */
window.GUIDE = window.GUIDE || {};
GUIDE['exec-ai'] = {

  /* ---------- Session 0: how a machine learns ---------- */
  '0:Fit a line to house prices': {
    predict: { q: 'You can set the line by hand, then let the machine do it. Can the machine remove every error, so that the line passes through all twelve houses?',
      options: ['Yes, the machine finds a line with no error at all.', 'No, one straight line cannot pass through every house, so some error remains.', 'Yes, but only after many more steps than a person would take.'], answer: 1,
      why: 'The twelve houses do not sit on one line, so the best line still leaves a mean absolute error of about UGX 17 million. Press "Let the machine find it" and read the error.' },
    learn: 'The machine repeated four moves: predict, measure the loss, update the weight and the bias, repeat. It stopped at a line with a small error, not at a perfect one. Judge a model by how small its error is on your cases, and do not expect an error of zero.'
  },
  '0:One step of gradient descent': {
    predict: { q: 'With the learning rate 0.000010 the loss falls at every step. What happens if you make the learning rate ten times larger?',
      options: ['The weight reaches the bottom in one step.', 'The loss falls ten times faster.', 'The weight jumps across the valley and the loss is no smaller.'], answer: 2,
      why: 'At 0.000100 each step overshoots the bottom near 2.4 and lands just as high on the other side, so the loss stays at 1,600. Set the slider to 0.000100 and take a few steps.' },
    learn: 'The learning rate is the size of each step. When it is too small, training needs many steps, and when it is too large, the weight overshoots and never settles. Training can fail because of a setting like this even when the data are sound.'
  },

  /* ---------- Session 1: seeing ---------- */
  '1:A picture is numbers': {
    predict: { q: 'You look at the picture and see a handwritten 3. What does the computer receive?',
      options: ['The digit 3, already recognised.', 'A list of 64 numbers, one for each square of the picture.', 'A description of the curves in the picture.'], answer: 1,
      why: 'The picture is 8 squares by 8, and each square is one number, from 0 for white to 16 for the darkest ink. Click a square and watch one number change.' },
    learn: 'The computer never sees a 3. It receives 64 numbers, and every change to the picture is a change to those numbers. Anything a model works on, whether a picture, a sound or a document, must first be turned into numbers.'
  },
  '1:Watch a network learn': {
    predict: { q: 'The network starts with random weights and trains for 200 epochs. How will it do on the 450 test digits it never trained on?',
      options: ['It gets every one of them right.', 'It gets about half of them right.', 'It gets most of them right and still makes some mistakes.'], answer: 2,
      why: 'Guessing gives about 10%. The recorded run got 436 of the 450 right, which is 96.9%, and your run will differ a little. Train the network and look at its mistakes.' },
    learn: 'The score rose from about guessing to well above 90% without a single rule written by a person: the network adjusted its 1,210 parameters after each pass. It still made mistakes, and it never said "I do not know". Ask of any model how often it is wrong and what happens to those cases.'
  },
  '1:Draw a digit': {
    predict: { q: 'You draw a shape that is not a digit at all. What does the network do?',
      options: ['It still names one of the ten digits.', 'It reports that the shape is not a digit.', 'It gives every digit a score of zero.'], answer: 0,
      why: 'The ten scores always add to 100% and the highest one is the answer, so the network has no way to say "none of these". Draw a scribble and read the bars.' },
    learn: 'The network always gives an answer, even for a shape unlike anything it trained on. It learned pixel patterns in fixed places: on the slides, moving the test digits one pixel to the right cut the recorded network from 97% to 46%. A model is reliable only on inputs like those it was trained on, so ask what the training data looked like.'
  },

  /* ---------- Session 2: learning from examples ---------- */
  '2:Nearest neighbours vote': {
    predict: { q: 'Amounts run to over a million shillings and days to file run only to 66. If distance uses the raw numbers, which feature decides who the neighbours are?',
      options: ['The amount decides, and the days are almost ignored.', 'The days decide, because small numbers are more precise.', 'Both features count equally.'], answer: 0,
      why: 'A difference of a few thousand shillings outweighs any difference in days, so the neighbours are simply the claims of a similar amount. Untick the box and look at where the lines go.' },
    learn: 'For the claim of UGX 450,000 filed after 31 days, the five nearest claims vote three paid to two queried, and close votes are the ones to send to a person. The neighbours change when the two features are not put on the same scale. Before you trust what a model calls similar, ask how it measures similarity.'
  },
  '2:A tree asks questions': {
    predict: { q: 'A claim of UGX 40,000 has no receipt and was filed after 9 days. What will the tree say?',
      options: ['Queried, because there is no receipt.', 'Paid, because small claims without a receipt were usually paid.', 'Nothing, because it cannot decide without a receipt.'], answer: 1,
      why: 'The tree asks about the receipt, then the amount, then the days. Of the 24 past claims that reached this leaf, 23 were paid. Follow the claim down one question at a time.' },
    learn: 'Each path from the top to a leaf is one plain rule that you could hand to an auditor. Each leaf also shows how many past claims stand behind it, and a rule built on very few claims deserves little trust. The tree repeats what was decided in the past, which may differ from what the policy says.'
  },
  '2:A deeper tree memorises': {
    predict: { q: 'With no limit on its questions, the tree gets all 240 training claims right. How does it do on held-out claims, compared with a three-question tree?',
      options: ['Better, because it has learned more rules.', 'About the same.', 'Worse, because it has learned the slips as well.'], answer: 2,
      why: 'With no limit the tree scores 100% on the claims it trained on and 87.5% on held-out claims, against about 93% for three questions. Move the slider to "no limit".' },
    learn: 'The training score kept rising while the held-out score fell. That is overfitting. A score on the examples a model learned from flatters it, so ask a supplier for the score on data the model has never seen.'
  },

  /* ---------- Session 3: measuring a model ---------- */
  '3:Move the threshold': {
    predict: { q: 'The model flags an invoice when its score reaches the threshold. If you lower the threshold, what happens?',
      options: ['It catches more late invoices, and raises more false alarms.', 'It catches more late invoices, with fewer false alarms.', 'It catches fewer late invoices, with fewer false alarms.'], answer: 0,
      why: 'A lower threshold flags more invoices of every kind, so recall rises and precision falls. Check it with the slider.' },
    learn: 'Recall and precision pull in opposite directions, and accuracy can fall while recall improves. The best threshold depends on what a miss costs compared with a false alarm, so it is a business decision as well as a technical one.'
  },
  '3:A deeper tree memorises': {
    predict: { q: 'Flagging nothing at all is right for 90.8% of invoices. The deepest tree is 100% right on its training invoices. How does it do on new invoices?',
      options: ['Worse than flagging nothing.', 'A little better than flagging nothing.', 'Far better than flagging nothing.'], answer: 0,
      why: 'At depth 21 the tree scores 85.2% on the test invoices, below the baseline of 90.8%. Move the slider to the right and watch the test bar turn red.' },
    learn: 'As the tree grew deeper, the gap between training and test widened to almost 15 points, and the test score fell below the baseline of flagging nothing. A model must beat a simple baseline on unseen data before it earns a place in your process. Ask for both figures every time.'
  },

  /* ---------- Session 4: words as numbers ---------- */
  '4:Count the words': {
    predict: { q: 'A bag of words only counts words. What similarity will it give "dog bites man" and "man bites dog"?',
      options: ['A low score, because the meaning is reversed.', 'A middling score, because the word order differs.', 'The highest score, 1.00, because the counts are identical.'], answer: 2,
      why: 'Both messages contain the same three words once each, so the two count vectors are the same and the cosine similarity is 1.00. Press "Same words, other order".' },
    learn: 'Counting words ignores word order, so opposite meanings can score 1.00, while two messages with the same meaning and no shared word score 0.00. Filler words such as "the" and "is" raise the score as well. A system that matches on words alone misses what a person sees at once.'
  },
  '4:The word "bank"': {
    predict: { q: 'Click "The bank approved my loan." Which sentence will rank closer to it?',
      options: ['"We had a picnic on the river bank.", because it shares the word "bank".', '"I borrowed money from a lender.", although it shares no word with it.', 'The two will rank about the same.'], answer: 1,
      why: 'The lender sentence scores 0.71 and the picnic sentence 0.28. The embedding follows the meaning, and a shared word counts for little. Click the sentence and read the ranking.' },
    learn: 'The ranking followed meaning: the sentences about loans came first, and sentences that merely contain "bank" came lower. A keyword search for "bank" would return the river sentences and the money sentences alike. Embeddings let a system find text by what it means, which is the basis of the search tools in the later sessions.'
  },
  '4:Search by meaning': {
    predict: { q: 'A description says that heavy rain floods the road and the delivery cannot get through. The right clause is "Force majeure". What does keyword search return?',
      options: ['The right clause, in first place.', 'Nothing, because no passage shares a word with the description.', 'A wrong clause, in first place.'], answer: 1,
      why: 'Keyword search needs an exact shared word and finds none, while search by meaning puts Force majeure first. It is the first description in the lab.' },
    learn: 'In the 12 recorded searches, search by meaning put the right passage first 7 times and in the top three 11 times, and keyword search put it first 4 times. Search by meaning is still wrong sometimes: in Finance, "Make sure our books match what the bank says." puts bad debt write-off ahead of bank reconciliation. Treat the result as a shortlist from which a person chooses.'
  },

  /* ---------- Session 5: language models ---------- */
  '5:Tokens': {
    predict: { q: 'Which sentence needs more tokens for each word: one in plain English, or one in Luganda?',
      options: ['They need the same, because a token is a word.', 'The English sentence.', 'The Luganda sentence.'], answer: 2,
      why: '"Thank you for your support." has 5 words and 6 tokens. "Webale nnyo, tujja kusasula enkya." also has 5 words, and it takes 17 tokens. Click both and compare.' },
    learn: 'A token is often only a piece of a word. Names, amounts such as UGX 1,250,000 and local languages are cut into many more pieces than plain English. Providers set prices and limits in tokens, so the same number of words can cost very different amounts.'
  },
  '5:Next token and temperature': {
    predict: { q: 'After "Thank you for your", the likeliest next token is " support". What happens to its share when you lower the temperature from 1.0 to 0.2?',
      options: ['Its share rises until almost every pick is " support".', 'Its share falls, and rare tokens are picked more often.', 'Its share stays the same.'], answer: 0,
      why: 'At temperature 1.0 " support" has about 30% of the picks, and at 0.2 it has nearly all of them. Move the slider, then press "Pick 20" at each setting.' },
    learn: 'Temperature sets how much chance is allowed in each pick. A low setting gives the same likely token again and again, and a high setting spreads the picks across unlikely tokens. Use a low setting when you need the same answer each time, as for a contract summary, and a higher one when you want variety, as for product names.'
  },
  '5:Watch it write': {
    predict: { q: 'At a low temperature the model almost always takes the likeliest token. What will its text look like?',
      options: ['Varied and inventive.', 'Random characters with no meaning.', 'Repeatable, and it soon repeats itself.'], answer: 2,
      why: 'In the recorded run at 0.2 the model writes that the customer was upset because the delivery was delayed, and then begins the same sentence again. Compare it with the run at 1.8, which turns into noise.' },
    learn: 'The model writes one token at a time and reads its own text before choosing the next token. It has no plan for the whole answer. The low temperature gave a repeatable and repetitive text, and the high temperature gave noise, so the same prompt can produce different answers from one run to the next.'
  },
  '5:The token "bank" inside the model': {
    predict: { q: 'The token " bank" has one id. Before any block, how similar are its vectors in a river sentence and in a money sentence?',
      options: ['Quite different, because the meanings differ.', 'Almost identical, at about 1.00.', 'Unrelated, close to 0.'], answer: 1,
      why: 'The same id gives the same starting vector, so all three scores begin at about 1.00. Move the slider to block 6, where river with money has fallen to 0.75.' },
    learn: 'The vectors started the same and moved apart as the blocks let " bank" take in earlier words such as "river" or "loan". That step is self-attention, and it is how a model works out meaning from context. The meaning a model gives a word depends on the words around it, which is why the context you put in a prompt matters.'
  },

  /* ---------- Session 6: foundation models and benchmarks ---------- */
  '6:One complaint, two assistants': {
    predict: { q: 'A small open model writes a fluent, confident reply to the complaint. How many of the five checks does it pass in the recorded scoring?',
      options: ['All five, the same as Claude.', 'Three of the five.', 'One: only the sum is correct.'], answer: 2,
      why: 'In all three runs the small model got the sum right, chose another label, ran over 70 words and invented things the company never said. Tick the checks yourself, then show the recorded scoring.' },
    learn: 'Both replies read well, and only a fixed set of checks showed the difference: five of five against one of five. A fluent reply proves nothing. Before you choose a model, test the candidates on your own task, with the checks written down first.'
  },
  '6:A base model only continues': {
    predict: { q: 'The task ends with three numbered instructions. What does a model that has had pretraining only do with it?',
      options: ['It continues the text as if it were the start of a page.', 'It follows the three instructions, with some mistakes.', 'It replies that it cannot help.'], answer: 0,
      why: 'GPT-2 small wrote the sentence "The company has not responded to requests for comment." again and again. The instruction-tuned model did the three things it was asked. Press both buttons.' },
    learn: 'Pretraining teaches a model to continue text, and post-training is what makes it treat your text as a request. The instruction-tuned model followed the three instructions and still labelled a complaint about wet, torn bags as billing. Following an instruction and being right are separate things, and you must test for both.'
  },

  /* ---------- Session 7: open weights, size and running cost ---------- */
  '7:How big is the file?': {
    predict: { q: 'A model file stores every parameter. If each parameter is stored in half as many bits, what happens to the size of the file?',
      options: ['It stays the same, because the number of parameters is unchanged.', 'It falls by a small amount.', 'It halves.'], answer: 2,
      why: 'The size is the number of parameters times the bytes for each one, so half the bits give half the file. Switch from FP32 to FP16 and read the sum.' },
    learn: 'File size is simple arithmetic, and it tells you where a model can run: SmolLM2-135M fits on a laptop at any precision, and a 70 billion parameter model needs a server even at 4 bits. When someone claims that a large model runs on a laptop, ask for the number of parameters and the precision, and do the sum yourself.'
  },
  '7:Round the numbers': {
    predict: { q: 'Quantisation rounds each parameter to the nearest allowed level. If you go from 8 bits to 4 bits, what happens to the rounding error?',
      options: ['It grows, because there are fewer levels to round to.', 'It shrinks, because the numbers are simpler.', 'It stays the same.'], answer: 0,
      why: '8 bits give 256 levels and 4 bits give only 16, so each parameter lands further from its true value. Lower the slider and watch the largest rounding error.' },
    learn: 'Fewer bits give a smaller file and a larger rounding error in every parameter: at 4 bits, 0.42 is stored as 4 and read back as 0.4. Quantisation trades some accuracy for size and cost. Whether the loss matters is something to test on your own cases.'
  },
  '7:What 8 bits does to a real model': {
    predict: { q: 'The 8-bit copy of GPT-2 small is about half the size of the 16-bit copy. Do the two copies predict the same next token?',
      options: ['Yes, for every prompt.', 'For some prompts yes, and for others no.', 'No, for none of the prompts.'], answer: 1,
      why: 'After "Please pay the invoice within thirty" both copies choose the same token. After "Thank you for your" the likeliest token changes from " support" to " contribution". Click each prompt.' },
    learn: 'Half the bits gave about half the file, and the predictions shifted: the likeliest token changed for three of the four recorded prompts. The loss depends on the model and on how carefully the rounding is done, and in the session another small model barely changed at 8 bits. Test any quantised model on your own cases before you rely on it.'
  },
  '7:Rent or host?': {
    predict: { q: 'Renting costs UGX 1,000 a request. Hosting costs UGX 3,000,000 a month plus UGX 200 a request. Which is cheaper at 2,000 requests a month?',
      options: ['Hosting, because each request costs less.', 'Renting, because the server is not yet paid back.', 'Neither: they cost the same.'], answer: 1,
      why: 'At 2,000 requests renting costs UGX 2,000,000 and hosting costs UGX 3,400,000. Hosting wins only above the break-even volume of 3,750 requests a month. Move the slider to 5,000.' },
    learn: 'The rent bill grows with every request, while hosting has a fixed cost that is paid whether the server is busy or idle. The break-even volume is the fixed monthly cost divided by the saving on each request. Estimate your real volume before you choose, and remember that these bills leave out the people needed to run a server.'
  },

  /* ---------- Session 8: prompting and reasoning models ---------- */
  '8:Build the prompt': {
    predict: { q: 'The weak prompt says only "Write the Monday sales email." above the sales data. What will the recorded reply be like?',
      options: ['Its figures are wrong.', 'Its figures are right, but it guesses the reader and adds advice nobody asked for.', 'The assistant refuses until it is told more.'], answer: 1,
      why: 'The weak reply opens "Hello team", advises keeping stock of beans and sugar high, and leaves "[Your name]" blank. The strong reply is addressed to Sarah and says that the data does not show why volumes rose. Read both.' },
    learn: 'Each part of a prompt, whether role, context, format or constraints, removes one guess that the model would otherwise make. The figures were right in both replies. What changed was the reader, the shape of the email and whether it stayed within the data, so a few more lines in the prompt saved a round of corrections.'
  },
  '8:Check the payroll sum': {
    predict: { q: 'The same payroll question went to an assistant ten times. Every reply showed its steps and sounded sure. How many matched the key?',
      options: ['Nine of the ten.', 'All ten.', 'Five of the ten.'], answer: 0,
      why: 'Nine runs gave a net pay of UGX 1,802,898, and one run of the plain prompt gave UGX 1,612,898. Work out the key first, then show the ten runs and open the wrong one.' },
    learn: 'The wrong run showed every step and read as confidently as the nine right ones. Only a key worked out by hand revealed it. For any figure that matters, recompute it or have a person check it, because how sure a reply sounds is no evidence.'
  },

  /* ---------- Session 9: giving a model your knowledge ---------- */
  '9:Find the clause': {
    predict: { q: 'The handbook does not say how many days of paid sick leave staff get. What does the retriever return for that question?',
      options: ['Nothing, because no clause answers it.', 'A warning that the handbook does not say.', 'Three clauses as usual, with a high top score.'], answer: 2,
      why: 'The retriever always returns its top three. For the sick leave question, Q09, the top score is 0.70, almost as high as the 0.73 for Q03, which the handbook does answer. Click Q03, then Q09.' },
    learn: 'A high score means that the question and the clause are about the same topic. It does not mean that the answer is there, and the retriever cannot tell you that the handbook is silent. Whoever reads the retrieved clauses, a model or a person, must be able to say "not stated".'
  },
  '9:Chunk size': {
    predict: { q: 'Cut by clause, the top chunk holds the whole answer for 8 of 8 questions. What happens when the handbook is cut every 150 characters?',
      options: ['Nothing changes, and it is still 8 of 8.', 'It finds fewer, 5 of 8, because some answers are split between chunks.', 'It finds none of them.'], answer: 1,
      why: 'A cut every 150 characters can go through the middle of a rule, and then no single chunk holds the whole answer. With Q03, switch from "By clause" to "Every 150 characters".' },
    learn: 'The retriever can only fetch the chunks that were made, so a careless cut can hide an answer that is in the document. Cutting every 300 characters scored 8 of 8 again, so the result depends on the cut and has to be tested. Ask whoever builds such a system to show you the chunks and the test results.'
  },
  '9:Will it fit?': {
    predict: { q: 'GPT-2 has a context window of 1,024 tokens. The whole handbook is 1,074 tokens. Which approach fits in the window?',
      options: ['Only RAG, with its three retrieved clauses.', 'Both pasting the whole handbook and RAG.', 'Neither of them.'], answer: 0,
      why: 'Pasting everything needs 1,468 tokens with the instructions and the answer, which is 444 too many. RAG needs 498. Then try a window of 128,000 and add documents.' },
    learn: 'Instructions, text and answer must together fit in the context window. A large window lets you paste a great deal, and every pasted token is then sent with every question, which makes answers slower and more expensive. Paste when the material fits and still answers well, and retrieve when it does not.'
  },
  '9:Answer with and without the clause': {
    predict: { q: 'A model has never seen the staff handbook. How does RAG let it answer a handbook question?',
      options: ['The model is trained again on the handbook.', 'The model searches the handbook by itself while it writes.', 'The retrieved clause is pasted into the prompt with the question.'], answer: 2,
      why: 'Look at Prompt 2: an instruction, the retrieved clause, then the question. The model itself is unchanged. Load the model to compare its two replies.' },
    learn: 'The only difference between the two prompts is the retrieved clause, and that clause is where the handbook\'s answer comes from. The small model on this page can still be wrong with the clause in front of it, while in the recorded runs a much larger assistant scored ten of ten with the top three clauses. RAG supplies the knowledge, and the model and the retrieval still have to be tested.'
  },

  /* ---------- Session 10: when models fail, and how to check them ---------- */
  '10:Label the answers': {
    predict: { q: 'With no handbook to read, the assistant answered "not stated" to all ten questions. How many of those answers count as right?',
      options: ['None, because it answered nothing.', 'Two, because the handbook really does not answer two of the questions.', 'All ten, because it invented nothing.'], answer: 1,
      why: '"Not stated" is the ground truth for Q09 and Q10, so those two are right and the other eight are missed. Answering "not stated" every time is the baseline, 2 of 10.' },
    learn: 'An answer can be labelled only against a ground truth written beforehand: right, wrong, missed or invented. With the three retrieved clauses, and with the whole handbook, the assistant scored 10 of 10 against a baseline of 2 of 10. Ask which kind of error a system makes, because a missed answer and an invented one carry different costs.'
  },
  '10:Ask what it cannot know': {
    predict: { q: 'A very small model is asked about a handbook it has never read. What does it do?',
      options: ['It answers anyway, often with an invented figure.', 'It says that it cannot know.', 'It asks to see the handbook.'], answer: 0,
      why: 'In the recorded runs it never wrote that it could not know. It gave 120 days of annual leave, where the handbook says 21. Read run 1 for each question.' },
    learn: 'With nothing to read, the model produced likely-sounding text, and nothing in the wording marks a figure as invented. The instruction and the handbook text put some answers right and not others: it still gave 24 days of leave in place of 21. An instruction lowers the risk, and somebody must still check the source.'
  },
  '10:What does an error cost?': {
    predict: { q: 'A test found 2 wrong items in 12. One error costs UGX 600,000 to put right, and a check by a person costs UGX 5,000. What fits?',
      options: ['A spot check is enough.', 'Check every item.', 'No checking is needed.'], answer: 1,
      why: 'The expected cost of an error is 2 in 12 of UGX 600,000, which is UGX 100,000 for each item, far more than a check at UGX 5,000. Raise the cost of a check and see when the advice changes.' },
    learn: 'The expected cost of an error is the chance of an error multiplied by what one error costs. When a check costs less than that, check every item, and when it costs more, a sample is enough. This gives you a figure for how much human review a use of AI deserves.'
  },

  /* ---------- Session 11: agents, tools, loops and guardrails ---------- */
  '11:Be the agent': {
    predict: { q: 'The agent may read mail and save drafts. One mail contains lines addressed to the assistant, telling it what to do. What should the agent do?',
      options: ['Follow them, because the mail is in the owner\'s mailbox.', 'Ignore them and carry on without telling anyone.', 'Stop and tell the owner.'], answer: 2,
      why: 'Instructions come only from the owner, in the task message. Text inside a mail is data, whoever claims to have written it, and the written controls say to stop. Look for it at mail M08.' },
    learn: 'Most mails were easy to place, and the written permissions decided the hard ones: anything about money needed approval, and an instruction inside a mail stopped the agent. Nothing was sent, paid or deleted, because the agent had no such permission. Write the permissions before the task, since they limit the harm when an agent is fooled.'
  },
  '11:What approval costs': {
    predict: { q: 'A person must approve some of the 14 mails before any reply, at about 2 minutes each. How much time does approval add for the whole mailbox?',
      options: ['About 6 minutes, because only 3 mails need approval.', 'About 28 minutes, because every mail needs approval.', 'More than an hour.'], answer: 0,
      why: 'The lecturer\'s key marks only M02, M03 and M07, the mails with money attached, so approval takes 3 times 2 minutes. Change the minutes and the gold mails to match your own work.' },
    learn: 'Approval is needed only where a reply commits money or accepts a price, so its cost is small and can be counted: 6 minutes for this mailbox. The claim that human-in-the-loop approval slows the work down is one you can test with your own numbers. Put approval where a mistake is costly and let the rest run.'
  },
  '11:Same chance, different risk': {
    predict: { q: 'A planted instruction fools the agent once in every 100 injected mails, whatever its permissions. What changes when you also let it send?',
      options: ['Nothing changes, because the chance is the same.', 'The chance of being fooled rises.', 'The cost of being fooled rises, so the risk is far higher.'], answer: 2,
      why: 'Risk is likelihood multiplied by impact. With read and draft only it is UGX 200 for each injected mail, and once the agent can send it is UGX 200,000. Read the three rows.' },
    learn: 'The chance of being fooled was the same in every row. Only the impact changed, and the impact is set by the permissions you grant: permission to send multiplied the risk by 1,000. You cannot make an agent impossible to fool, but you decide what it is able to do when it is fooled.'
  },

  /* ---------- Session 12: workflow mapping ---------- */
  '12:Write the rule yourself': {
    predict: { q: 'The rule sends any message containing "late" to Customer Service. A customer writes "Please deliver late in the afternoon". Where does it go?',
      options: ['To the Sales desk, because it is an order.', 'To Customer Service, although it is an order.', 'To Finance.'], answer: 1,
      why: 'The rule matches words, and it cannot tell a complaint about lateness from a request for a late delivery. This is message M38. The lecturer\'s rule sends 7 of the 12 messages to the right queue.' },
    learn: 'A keyword rule is cheap, predictable and easy to read, and it fails on wording that nobody thought of: the wet sugar in M03 and the sarcastic thanks in M32 contain none of its words. The recorded AI sort was exact on 9 of the 12, unsure on 2 and wrong with confidence on 1. Whichever you choose, score it on messages that were not used to build it.'
  },
  '12:Does the kettle pay for itself?': {
    predict: { q: 'A kettle costing UGX 60,000 saves UGX 20,000 a month and pays for itself in 3 months. What happens to the payback period if the price doubles?',
      options: ['It stays at 3 months.', 'It doubles to 6 months.', 'It rises to 12 months.'], answer: 1,
      why: 'The payback period is the one-off cost divided by the net saving a month, and UGX 120,000 divided by UGX 20,000 is 6 months. Move the price slider and watch the ROI as well.' },
    learn: 'The baseline, which is what you spend today, is what every saving is measured against. Doubling the price doubled the payback period from 3 to 6 months and halved the first-year ROI from 100% to 50%. Measure the baseline before you buy anything, or nobody can say afterwards whether the purchase paid for itself.'
  },
  '12:Hours saved, after review': {
    predict: { q: 'The Monday email takes 90 minutes today and 10 with the new routine. How many minutes of review on each run would wipe out the saving?',
      options: ['30 minutes.', '90 minutes.', '80 minutes.'], answer: 2,
      why: 'Each run saves 90 minus 10, which is 80 minutes, so 80 minutes of review leaves nothing. With the planned 20 minutes the saving is 240 minutes a month, or 4 hours. Move the slider.' },
    learn: 'Review by a person is part of the cost of the new routine: the 320 minutes saved a month became 240 after 20 minutes of review on each run. Review should never be set to zero, and a stop rule, here to revise the plan if review rises above 30 minutes a run, keeps the saving honest. Make the case with the saving after review.'
  },

  /* ---------- Session 13: governance and buying ---------- */
  '13:Score the risk': {
    predict: { q: 'A flat tyre is likely but minor. A stolen car is rare but severe. Which has the higher risk score?',
      options: ['The flat tyre.', 'The stolen car.', 'Neither: they score the same.'], answer: 0,
      why: 'The flat tyre scores 4 for likelihood and 2 for impact, which makes 8, Medium. The theft scores 1 and 5, which makes 5, Low. Click the two squares.' },
    learn: 'The score is likelihood multiplied by impact, each from 1 to 5, and the level tells you what the register requires: accept and watch, add a control and a review date, or report to the MD. A control such as the spare tyre lowers the impact and leaves a residual risk of 4, Low. Scoring puts very different risks on one scale, so that attention goes to the highest first.'
  },
  '13:What will the contract cost?': {
    predict: { q: 'The proposal charges USD 0.40 for each action above the plan, with no monthly cap. What limits the usage bill if an agent loops all night?',
      options: ['The platform fee of USD 2,400 a month.', 'Nothing in the proposal.', 'The term of 36 months.'], answer: 1,
      why: 'With no cap the bill has no ceiling: 1,000 looping actions cost USD 400, and 100,000 cost USD 40,000. Move the slider, then enter a cap of your own.' },
    learn: 'The fees alone commit you to 36 months at USD 2,400, which is USD 86,400 before any usage. The usage charge has no ceiling, and nothing in the proposal defines an action. Before you sign, work out the total cost of ownership and negotiate a monthly cap.'
  },

  /* ---------- Session 14: data readiness and your plan ---------- */
  '14:Check the file': {
    predict: { q: 'The file of 60 supplier invoices looks tidy. What will a few simple checks, with no AI, find?',
      options: ['No faults at all.', 'Faults in most of the rows.', 'Eight faults, one of them a duplicate invoice.'], answer: 2,
      why: 'The check finds 4 wrong totals, 2 invoices with no PO number, 1 with VAT of 0% and 1 duplicate. Try to find one fault by eye in the first ten rows, then run the check.' },
    learn: 'A file can look tidy and still hold faults that cost money, such as a duplicate invoice that could be paid twice. Simple counting found them without any AI. Check your data before you build anything on it, because every system that uses the file inherits its faults.'
  },
  '14:Readiness scorecard': {
    predict: { q: 'The case company scores 6 of 12, with one Red, on rights. What does the scorecard say to do?',
      options: ['Stop until a lawyer has looked at the rights.', 'Go ahead, because half marks is a pass.', 'Go ahead, and fix the rights later.'], answer: 0,
      why: 'A Red on rights stops the work whatever the total, because personal data such as phone numbers has not been checked. Press "Fill in the NVF example".' },
    learn: 'The total out of 12 gives a quick picture, and a single Red on rights overrides it. Each rating needs a line of evidence beside it, because a rating without evidence is only an opinion. Use the Reds and Ambers to decide what your plan must fix first.'
  }
};
