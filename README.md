# figueiredoe.github.io
Eduardo Figueiredo personal website. He is a full professor at DCC/UFMG and head of the UFMG Software Engineering Laboratory (LabSoft).

## Updating publications

Add publications as objects in `publications.json`. Each record uses `year`, `category`, `authors`, `title`, and `citation` fields; the total count and year groups are generated automatically. Keep records in reverse chronological order so publications within the same year appear in the intended order.

```json
{
  "year": 2027,
  "category": "journal-papers",
  "authors": "Author One and Eduardo Figueiredo.",
  "title": "Publication title",
  "citation": ". Journal Name, 2027.",
  "italicVenue": "Journal Name"
}
```

Use one of these categories: `journal-papers`, `conference-papers`, `workshop-papers`, `portuguese`, `books`, `final-projects`, or `technical-reports`. For citations with an italicized venue, include `italicVenue` with the exact venue text from `citation`. Set `italicTitle` to `true` only when the title itself should be italicized. Citation fields are plain text; do not add HTML.
