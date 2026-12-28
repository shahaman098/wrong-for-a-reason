# Wrong for a Reason

**A 5 to 10 question check that finds the rule behind a learner's wrong answers about decimals.**

A learner who says 0.35 is larger than 0.4 is usually following a rule, not being careless. "35 is bigger than 4" worked for whole numbers. Marking it wrong doesn't touch the rule.

This page works out which rule fits the learner's answers, shows a pair of numbers where it breaks, and then asks three more questions that the old rule gets wrong.

Built for ConstructEd 2026.

## Try it

**[Open the live page](https://shahaman098.github.io/wrong-for-a-reason/)**, or run it on your computer:

```bash
python3 -m http.server 8794 --directory docs
```

Open http://localhost:8794. There is nothing to install, no account, and no answers are stored or sent anywhere.

Short on time?

1. Choose a rule under **watch it work** and run the pretend learner. You see how likely each rule is after every answer.
2. Open the **class view** and try a pretend class of 30.

## The rules it can tell apart

| Rule | Example of an answer it gives |
|---|---|
| Longer means larger | 0.35 is larger than 0.4, and 0.05 is larger than 0.5 |
| Reads the decimals as a whole number | 0.35 is larger than 0.4, but 0.05 is the same as 0.5 |
| Shorter means larger | 0.3 is larger than 0.45 |
| Bigger digits mean a smaller number | 0.3 is larger than 0.4 |
| Stops after two places, like money | 0.453 is the same as 0.45 |
| Ignores zeros after the point | 0.05 is the same as 0.5 |
| Compares place by place | Correct |

It can also answer "no clear rule".

## How it works

Each rule is a small function in `docs/core.mjs` that says how a learner using it would answer. After every answer, the page updates how likely each rule is, allowing for a 10% chance of a slip. It then picks the question expected to remove the most doubt. It stops when one rule is at least 95% likely, or after 10 questions. This is ordinary probability, not a trained AI model, so a teacher can see every step.

## Class view

Each learner gets a five-character code at the end. It holds their answers, not their name. The questions follow from the answers, so replaying the answers rebuilds the session, and nothing needs a server. A check character catches any single mistyped letter.

The teacher pastes the codes in. The page groups the class by rule, suggests an activity for each group, and picks the question most likely to split the room. The pretend class is made up, and the class view has not been tried by a teacher yet.

## Evaluation

**Simulated learners only. It has not been tested with real children.** Run it with `node tools/evaluate.mjs`. Each of the seven rules was simulated 1,000 times at each slip rate.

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

## Research behind it

Steinle and Stacey tested over 3,000 students in Grades 4 to 10 in Melbourne. In their estimates, only about 70% were expert by Grade 10. The whole-number and "0.3 is larger than 0.4" errors were the most likely to persist. Their Decimal Comparison Test finds these patterns with 30 fixed questions. We build on that idea by choosing each question from the answers so far, and by showing the learner where the rule breaks.

They also warn that right answers don't prove understanding, so the page asks learners to explain, and tells teachers to treat the result as the start of a conversation.

Steinle, V., & Stacey, K. (2004). [A longitudinal study of students' understanding of decimal notation: An overview and refined results](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2004%20Annual%20Conference%20Proceedings/RP652004%20Steinle%20Stacey.pdf). MERGA 27, pp. 541-548.

## Test

```bash
node --test tests/*.test.mjs
```

## AI use

AI tools helped write the code, interface, tests and text. The typeface is Lexend, under the licence in `docs/lexend-LICENSE.txt`. The page itself does not use AI.
