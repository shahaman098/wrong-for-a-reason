# Wrong for a Reason

**A 5 to 10 question check that finds the rule behind a learner's wrong answers about decimals, then lets them see where it breaks.**

**[Live demo](https://shahaman098.github.io/wrong-for-a-reason/)** · **[Watch the video (2:31)](https://youtu.be/_CnnzBiqVLg)** · **[Devpost](https://devpost.com/software/wrong-for-a-reason-tsnpah)**

![The home page, asking which is larger, 0.4 or 0.35](images/home.png)

Built for ConstructEd 2026. Track: app/software development. Theme: Understand and Diagnose.

## The problem

**A right answer can hide a wrong idea, and a wrong answer can hide a sensible one. Marks show neither.** That happens in every subject. Wrong for a Reason is a method for finding the rule behind the answers. We start with decimals because there is published student data to test it on.

Which is larger, 0.4 or 0.35? A learner who picks 0.35 is often following a rule, not being careless. "35 is bigger than 4" worked for whole numbers. Marking it wrong doesn't show anyone which rule caused it, so the rule can survive.

Researchers followed 3,204 students in Melbourne. They estimated that only about 70% were expert at comparing decimals by Grade 10. For the two most persistent kinds of mistake, about one in six students answered the same way more than two years later. The page numbers are in [Research and data](#research-and-data-behind-it).

### Why we chose this question

- **Why decimals?** The mistakes follow clear rules, researchers have recorded them, and there is published student data to test against.
- **Why 0.4 or 0.35?** It looks too easy to get wrong, but whole number thinking gets it wrong every time.
- **Why isn't one question enough?** Four of our six mistaken rules get it **right**. Someone who thinks "shorter means larger" also picks 0.4. In the published data, 95% of that group got a similar question right (0.8 or 0.75) while still holding a wrong rule. So the check asks follow-up questions chosen to tell the rules apart.

## The solution

The page works out which rule fits the learner's answers, lets the learner shade a pair of numbers where it breaks, and then asks three more questions that the old rule gets wrong. The teacher can group a whole class by rule.

**What makes it different:** a normal quiz counts wrong answers. This one uses them as clues, and picks each question to separate the rules still in the running.

### The rules it can tell apart

| Rule | Example of an answer it gives |
|---|---|
| Longer means larger | 0.35 is larger than 0.4, and 0.05 is larger than 0.5 |
| Reads decimals as whole numbers | 0.35 is larger than 0.4, but 0.05 is the same as 0.5 |
| Shorter means larger | 0.3 is larger than 0.45 |
| Bigger digits mean a smaller number | 0.3 is larger than 0.4 |
| Stops after two places, like money | 0.453 is the same as 0.45 |
| Ignores zeros right after the point | 0.05 is the same as 0.5 |
| Compares place by place | Correct |


It can also answer "no clear rule".

## Try it in a minute

1. Open the [live demo](https://shahaman098.github.io/wrong-for-a-reason/), choose a rule under **watch it work**, and press **Run the pretend learner**. After every answer you see how likely each rule is. It should finish by naming the rule you chose.
2. Press **Open the class view**, then **Try a pretend class of 30**. You should see the class grouped by rule, with a question to start the lesson.
3. Press **Run 700 simulated learners** on the home page to repeat our main test yourself.

## Key features

**1. It chooses the next question.** Each answer changes how likely every rule is, and the next question is the one expected to remove the most doubt.

![How likely each rule is after an answer](images/how-it-decides.png)

**2. The learner finds the mistake.** For most rules, they shade both numbers on hundred squares and see where the rule breaks.

![0.4 fills 40 squares and 0.35 fills 35](images/where-it-breaks.png)

**3. The teacher gets groups, not scores.** Each learner gets a five-character code that holds their answers, not their name. The teacher pastes the codes in. The page groups the class by rule, suggests an activity for each group, and picks the question most likely to split the room. The pretend class is made up, and no teacher has tried this view yet.

![A made-up class of 30, grouped by rule](images/class-view.png)

## How it works

![The learner answers, the page updates the chance of each rule, and it asks another question until one rule is 95% likely or 10 questions are asked. Then it shows the rule, a shading activity and a code for the class view](images/how-it-works.svg)

Each rule is a small function in [`docs/core.mjs`](docs/core.mjs) that says how a learner using it would answer. The check allows for a 10% chance of a slip, and always asks at least 5 questions.

| Part | What we used | Why |
|---|---|---|
| Page | HTML, CSS, SVG and plain JavaScript | Opens in a browser with nothing to install |
| Diagnosis | Bayesian probability, not a trained AI model | A teacher can see every step |
| Storage | None. The code itself holds the answers | No accounts, and no answers stored or sent |
| Tests and simulations | Node.js | Anyone can rerun our numbers |

The questions follow from the answers, so replaying the answers rebuilds the session. A check character in the code catches any single mistyped letter.

## Bigger than decimals
The question looks easy, and anyone can guess it. That is the problem: a guess, a wrong rule and real understanding can all give the same answer. The product is not the question. It is the method that tells them apart.

To use it on a new topic, someone writes the common wrong rules and a list of questions. The method for choosing questions and weighing the answers stays the same.

**We tried it on fractions.** We wrote four mistaken rules, such as "a bigger bottom number means larger", plus the correct one. Two of the four get 3/4 or 2/3 right for the wrong reason. With 1 slip in 10, the method found the right rule for 95% of simulated learners in about 6 questions. Random questions found it for 60%. The [fractions trial](tools/fractions.mjs) can be rerun with `node tools/fractions.mjs`.

**What this does not show:** these are simulated learners, and we have not checked our fraction rules against student data. Fractions are not on the live page yet.

**Where it could go next:** negative numbers, order of operations, or forces in physics, where wrong ideas also follow patterns. Each one needs its own research and testing with learners first.

## Results and evidence

**No child has used this page yet.** We tested it in two ways.

### Do the rules match real students?

Steinle and Stacey (2003) published how real students answered 24 decimal questions, sorted into groups by the pattern of their mistakes. We compared our rules with that table. Run it with `node tools/published.mjs`.

| Their group | Tests | Our rule | Answers it predicts |
|---|---|---|---|
| A1 | 443 | Compares place by place | 97% |
| A2 | 127 | Stops after two places, like money | 97% |
| L1 | 428 | Reads decimals as whole numbers | 98% |
| S1 | 106 | Shorter means larger | 95% |
| S3 | 225 | Bigger digits mean a smaller number | 98% |

Across these 1,329 tests, the rules predict 97% of answers. What this does not show:

- The authors sorted students using these same questions, so some of the agreement is built in.
- Three more of their groups, L2, L4 and S5 (342 tests), match none of our rules well. Our best rule predicts only 82% to 83% of their answers. Another 660 tests in mixed or unclassified groups are also left out.
- "Longer means larger" gives the same answers to these 24 questions as "whole number", and there is no group for "ignores zeros".

### Does the check find the right rule?

This part uses simulated learners only. Run it with `node tools/evaluate.mjs`. Each of the seven rules was simulated 1,000 times at each slip rate. A slip swaps the answer for one of the other two. The home page has a smaller version that you can run yourself.

| Slips | Method | Questions | Right rule | No clear rule | Wrong rule |
|---|---|---|---|---|---|
| None | **Chosen questions** | 5.0 | 100% | 0% | 0% |
| | Random questions | 8.3 | 60% | 40% | 0% |
| | All 34 questions | 34 | 100% | 0% | 0% |
| 1 in 10 | **Chosen questions** | 6.0 | 95% | 5% | 0.3% |
| | Random questions | 8.8 | 47% | 53% | 0.2% |
| | All 34 questions | 34 | 99% | 1% | 0% |
| 1 in 5 | **Chosen questions** | 7.1 | 76% | 23% | 1% |
| | Random questions | 9.1 | 32% | 67% | 1% |
| | All 34 questions | 34 | 89% | 11% | 0.1% |

Random questions use the same stopping rule, so they mostly fail by staying unsure, not by naming the wrong rule.

Those learners follow exactly the rules the check looks for, so we also tried two harder cases:

| Learner | Names a rule they use | No clear rule | Names a rule they don't use |
|---|---|---|---|
| Switches between two rules | 42% | 52% | 7% |
| Guesses every answer | n/a | 89% | 11% |

So a result can be wrong, and a learner who mixes ideas is often reported as "no clear rule" or as only one of their rules. We compared stopping at 90% and 95% sure, and chose 95% because it gave fewer wrong results for about the same accuracy.

The plan for a first class is in [PILOT.md](PILOT.md).


## Research and data behind it

Every outside fact here and in our Devpost write-up comes from one of three papers by Vicki Steinle and Kaye Stacey, University of Melbourne. All three are free to read.

| What we say | What the paper reports | Where |
|---|---|---|
| Some learners read 0.35 as bigger because 35 is bigger than 4 | "Whole number thinking (L1)": the decimal part is treated as another whole number | [2003](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2003%20Annual%20Conference%20Proceedings/RP_SteinleStacey2003%20.pdf), p. 641 |
| These mistakes are often a rule, not carelessness | Of 2,331 tests with at least one mistake, 43% got all five questions like 0.8 or 0.75 right, and 26% got all five wrong. The scores in between were 6% to 11% each | [2003](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2003%20Annual%20Conference%20Proceedings/RP_SteinleStacey2003%20.pdf), Table 2, p. 636 |
| The study was large | 3,204 students in Grades 4 to 10 took 9,856 tests between 1995 and 1999 | [2002](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2002%20Annual%20Conference%20Proceedings/RP_Steinle_Stacey_2002.pdf), p. 633 |
| Only about 70% were expert by Grade 10 | An estimate from each student's first test, adjusted upwards by the authors because one high-achieving school was missing | [2004](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2004%20Annual%20Conference%20Proceedings/RP652004%20Steinle%20Stacey.pdf), p. 542 |
| About one in six gave the same pattern more than two years later | This is for students whose tests showed whole number thinking (L1) or "the larger it looks, the smaller it is" (S3), the two most persistent codes | [2004](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2004%20Annual%20Conference%20Proceedings/RP652004%20Steinle%20Stacey.pdf), p. 545 |

**What is our own reasoning, not a finding from the papers:** that marking an answer wrong leaves the rule in place, and that our shading activity helps. The pilot is there to test the second one.

### The student data

`tools/published.mjs` holds the numbers from Table 4 of the 2003 paper (p. 637): the percentage of each group who got each of 24 questions right, from tests taken by Grades 5 to 10 in 1997. **We did not collect this data.** We have only the published percentages, not individual students' answers. All 24 rows were checked against the paper. Table 4 covers the 2,331 tests with at least one mistake, so the 1,200 tests with none are not in it.

Our simulation results are in `evaluation.json`, and `node tools/evaluate.mjs` runs them again.

Their Decimal Comparison Test finds these patterns with 30 fixed questions. We build on that idea by choosing each question from the answers so far, and by showing the learner where the rule breaks. They also warn that right answers don't prove understanding, so the page invites learners to explain, and tells teachers to treat the result as the start of a conversation.

### References

Steinle, V., & Stacey, K. (2002). [Further evidence of conceptual difficulties with decimal notation](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2002%20Annual%20Conference%20Proceedings/RP_Steinle_Stacey_2002.pdf). MERGA 25, pp. 633-640.

Steinle, V., & Stacey, K. (2003). [Exploring the right, probing questions to uncover decimal misconceptions](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2003%20Annual%20Conference%20Proceedings/RP_SteinleStacey2003%20.pdf). MERGA 26, pp. 634-641.

Steinle, V., & Stacey, K. (2004). [A longitudinal study of students' understanding of decimal notation: An overview and refined results](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2004%20Annual%20Conference%20Proceedings/RP652004%20Steinle%20Stacey.pdf). MERGA 27, pp. 541-548.

## Challenges and trade-offs

- **Fast is not the same as useful.** The first version mostly asked puzzles about zeros, such as 0.5 against 0.50, because they separate the rules fastest. That made a poor maths check, so we limited them.
- **That left two rules separated by a single answer.** We added questions, and a test that stops it happening again.
- **Being sure takes longer.** Stopping at 95% sure asks a little more than stopping at 90%, but gave fewer wrong results.

## Limitations and what's next

- No child or teacher has used it yet, so we don't know whether it helps anyone learn.
- Three groups of real students match none of our rules well.
- The live page covers comparing decimals only. Fractions are a trial with simulated learners.

Next is one class of about 30 learners, with permission and no names. [PILOT.md](PILOT.md) has the plan, the interview script, and the result that would tell us the rules are wrong. After that, we want to study the three missing groups, then check our fraction rules with real learners.

## Run it yourself

There are no packages to install. You need Python 3 to serve the page and Node.js for the tests (we used v26.12.1).

```bash
git clone https://github.com/shahaman098/wrong-for-a-reason.git
cd wrong-for-a-reason
python3 -m http.server 8794 --directory docs
```

Open http://localhost:8794. To check the numbers:

```bash
node --test tests/*.test.mjs
node tools/published.mjs
node tools/evaluate.mjs
node tools/fractions.mjs
```

## Judging criteria

| ConstructEd asks | Where to look |
|---|---|
| Clarity and significance of the problem (30%) | [The problem](#the-problem), [Research and data](#research-and-data-behind-it) |
| Creativity and originality (25%) | [Why we chose this question](#why-we-chose-this-question), [The solution](#the-solution) |
| Quality of the prototype (25%) | [Live demo](https://shahaman098.github.io/wrong-for-a-reason/), [Key features](#key-features) |
| Depth of evaluation and planning (20%) | [Results and evidence](#results-and-evidence), [PILOT.md](PILOT.md) |

## Credits and AI use

Made by Aman Kumar Sah, as a solo entry. The research is by Vicki Steinle and Kaye Stacey, who are not connected with this project.

AI tools helped write the code, interface, tests and text. They also filmed the page and edited the video. The voice in the video is Aman's own. The page itself does not use AI.

The code is under the [MIT licence](LICENSE). The typeface is Lexend, under the licence in `docs/lexend-LICENSE.txt`.
