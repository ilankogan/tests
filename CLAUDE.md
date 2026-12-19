# Practice tests – standard for every test

Practice tests for a 7th-grade student, published with GitHub Pages at https://ilankogan.github.io/tests/.
Each test is one self-contained Hebrew (RTL) HTML file in its own folder. There is no build step.

**Template:** copy `math-grade5/index.html`, the newest and most complete test (it has every behaviour below), and replace only the content: topics, lessons, questions and figures. `science-grade7/index.html` follows the same standard (hints and figures), but its figures are drawings rather than axes.

## Content

- **Source:** only the book pages the user lists. Read the book itself; for the libri.co.il viewer the user signs in in the browser pane. Never write content from memory.
- **Based on the book:** every question, hint and lesson comes from those pages.
  - Every explanation ends with its page, e.g. `(ספר עמ׳ 106)`.
  - Every lesson shows its page range.
- **Be honest:** if something on the teacher's list is not in the pages, or a value in a figure is made up, say so in the report.
- **Topics:** take them from the teacher's list. Split each topic into sub-topics, and give each sub-topic its own short lesson that summarizes the book.
- **Questions:** about 20–35 per topic.
  - Mostly multiple choice with 4 options.
  - Some true/false.
  - A few open questions, each with a model answer and **automatic grading** (no self-grade buttons): each open question lists its key numbers/terms; all found = 1, some or an intermediate step = 0.5, none = 0. Button "בדוק את התשובה". Admin shows "בדיקה אוטומטית: נכון / חלקית / לא נכון".
- **Previous exam:** when the user gives a previous exam, build the test around its mistakes: those (FOCUS) questions come first in the first test.
- **Language:** Hebrew, addressing the student in the feminine.
  - Write math expressions in backticks inside the data strings; they render as LTR `<bdi>`.
  - Use ׳ and ״, not ASCII apostrophes, inside single-quoted JS strings.
  - Fractions are written `{a/b}` and must render as a stacked fraction; the parser accepts digits and "?" (a blank to fill), e.g. `{?/6}`. Never leave raw `{a/b}` text on screen.

## Behaviour (keep all of it)

- **Test length:** 30 questions per test, balanced across topics, with unseen questions first.
- **Tries and scoring:** 2 tries per question, 1 for true/false. Scoring: first try 1, second try 0.5, failed 0.
- **After a failure:**
  1. The explanation is shown.
  2. Then the lesson.
  3. Then the "קראתי ושיננתי" button.
  4. Then a follow-up question from the same sub-topic, which does not count in the score.
- **Hint button** "💡 רמז" on every question, available from the first try:
  - Each question has its own short hint that points the way without giving the answer.
  - Under the hint: a link to the book page.
    - libri.co.il cannot open a specific page: link to the book and add "ועברי לעמ׳ X".
    - school.kotar.cet.ac.il can: `Viewer.aspx?nBookID=<id>#<N>.0.3.default`, where N is the printed page + 2 in "מדעי החומר לכיתה ז". Check the offset for every new book. It works on a fresh load, which a link with `target="_blank"` gives.
  - Hebrew labels inside an SVG need `direction:rtl` on the `text` elements, or numbers and words come out in the wrong order.
  - A hint costs no points, but it is recorded (`item.hint`), counted on the end screen and shown in admin.
  - Hints must be self-contained: never point to a source the child can't use (e.g. a practice sheet with no solutions). Refer only to sources the child has, like the textbook or a numbered previous exam.
- **"👀 הצג פתרון" button** on every question, at the far end of the hint row (`margin-inline-start:auto`) so it never slides into the hint button's place after the hint opens.
  - It asks `confirm('להציג את הפתרון? השאלה תיחשב כשאלה שלא נפתרה (0 נקודות).')` first.
  - Showing the solution counts the question as failed (0 points), then the same lesson flow as after a mistake.
  - Recorded as `item.solution`; admin shows "ביקש/ה לראות את הפתרון".
- **Step-by-step solutions:** after a final failure, after "הצג פתרון" and after an open answer, the explanation opens on step 1 with "השלב הבא ▶ (k מתוך n)", a "הצג את כל השלבים" button and a fade-in per step; the explanation figure comes after the last step. A correct answer shows the whole explanation at once.
- **Back navigation:** "▶ לשאלה הקודמת" / "הבאה ◀" / "חזרה לשאלה הנוכחית". Earlier questions open read-only (picks per try, correct answer, full explanation); score and the Sheet record don't change. The history is saved with the resume state.
- **Skip:** a "⏭ דלג" button on every main question (not on follow-ups or during a lesson; hidden when it is the only question left). A skipped question keeps what was done on it and moves to the end; after the last regular question a screen "נשארו N שאלות שדילגת עליהן" leads into them. The end screen comes only when none are left. Top line shows "דילגת: N". Early finish scores still-skipped questions 0. Recorded as `item.skipped`; admin shows "דילג/ה N פעמים". The skipped queue is saved with the resume state.
- **Figures:** inline SVG, with `direction:ltr` on the SVG.
  - **Question figure:** only when the question needs it. Never a figure that gives the answer away.
  - **Explanation figure (`ef`):** shown after the answer, whenever a picture helps. Examples: a point on axes, a jump on a number line, angles with all their degrees.
  - **Lesson figure:** for every lesson where a picture helps.
- **Topic picker:** shown on the start screen from the first test.
- **Instant topic switch:** a "מעבר לנושא:" bar above every question ("כל הנושאים" + one chip per topic) starts a new test on that topic at once; the run being left is posted as quit early.
- **End screen:**
  - Per-topic bars, sorted from lowest to highest.
  - Retake by topic, with topics under 80% preselected.
  - Practise only the mistakes.
  - A review list that includes the figures.
- **Resume:** saved in localStorage with keys unique to the test, e.g. `math7` and `math7cur`. Closing and reopening continues from the same point.
- **Results:** sent to the same `API` URL as the other tests, with `testId` set to the folder name and `test` set to the Hebrew test name.
- **Header:** book name, pages, topics and `נוצר: <date>`.

## Wiring a new test

1. Create the folder `<subject>-grade<N>/index.html`.
2. Add one entry to the `TESTS` array in the root `index.html`: `{grade, subject, href, date:'dd.mm.yyyy', topic, info}`. The page goes grade → subject → that subject's tests sorted newest first (the user wants each child to see only their own grade, and tests grouped by subject). Cards show the date first, then the topic (no "נוצר:" label), then `info` (pages · 30 שאלות). A new subject needs an entry in `SUBJECTS`; a new grade one in `GRADES`. Every test also has a "🏠 בית" pill button at the top, on every screen, linking to `../#gradeN` (its grade's list). Two children use the site (grade 7 girl, grade 5 boy), so address grade-5 tests in masculine/neutral Hebrew, not "בחרי".
3. Add an entry to the `TESTS` array in `admin.html`.
4. In Google Drive (the user's personal account, in the browser pane), create a subfolder named after the test folder inside My Drive > "Practice tests".
   - Never touch the results Sheet or its Apps Script.

## Testing (before publishing)

- **Offline copy:** put a copy in the gitignored `setup/` folder with `const API=''`, and serve it with `python -m http.server` on 127.0.0.1.
- **Never send test data to the real Sheet.**
- **Check that:**
  - every question has a lesson, a hint, a page and a valid answer index, and that the hints line up with their questions;
  - every figure renders correctly;
  - a full run works: right and wrong answers, hint, lesson, follow-up, open questions;
  - resume works after reloading in the middle of a question and in the middle of a lesson;
  - the end screen, retakes and the topic picker work;
  - the console shows no errors.
- **Clean up:** delete the copy afterwards and clear the test's localStorage keys.

## Publishing

- **Secrets:** `setup/Code.gs` holds the admin key. Never publish it. Before committing, check that the key appears in no tracked file.
- **Commit:** use the repo's local git config, and commit only the files you changed. Then push to `main`; this push is approved for this repo.
- **Verify live:** the test URL loads without errors, and the root page shows the new card.
- **Report:** the link, the number of questions per topic, and anything not taken from the book.
