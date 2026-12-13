# New User Guide — Learning Demand Targets

> **For:** Anyone opening this tool for the first time  
> **Time needed:** About 3 minutes  
> **You need:** A web browser. That's it.  
> **Date:** December 2026  

Related: [[LDT — Overview]] · [[LDT — How To Guide]]

---

## 👋 What is this?

You have a spreadsheet of learning demands. You need to work through them, tick things off, jot notes, and hand back a record of what got done.

**Learning Demand Targets** turns that spreadsheet into a deck of cards you can check off. It remembers everything automatically, works with no internet connection, and gives you your progress back as a spreadsheet when you're finished.

It never uploads anything. There's no login, no server, nothing to install.

---

## 🚀 Getting started in 3 steps

### Step 1: Open it and load some data

Double-click **`learning-demand-targets-standalone.html`**. It opens in your browser like any web page.

You'll see an empty screen that says **`No Learning Demand Cards Loaded`**. That's expected — it's waiting for your data.

**Just want to look around first?** Click **`Load Sample`**. Four example cards appear instantly and you can click everything safely.

**Ready with your own file?** Click **`Import CSV`** and pick it, or drag the file straight onto the bar. Only one column is actually required: **`Short Description`**. Everything else is a bonus.

### Step 2: Work through your cards

Each card has **two checkboxes**:

- ☑️ **Event-Specific Demand**
- ☑️ **Observation Criteria**

Tick them independently as you go. The card tells you where it stands at a glance:

| What you see | What it means |
|---|---|
| **`Unfinished`** (blue edge) | Nothing ticked yet |
| **`1/2 Done`** (amber edge) | One of the two done |
| **`Completed`** (green edge) | Both done 🎉 |

Need to write something down? Click **`Notes`** on the card and type. It saves as you type — there's no save button to forget.

Want the text for a report? Select it with your mouse and press `Ctrl + C`, or click one of the copy icons. Selecting text won't accidentally tick a box.

### Step 3: Get your progress back out

Click **`Export CSV`**. You get a spreadsheet with everything — the original columns plus your ticks and your notes.

That's the whole job.

> 🔁 **The clever bit:** you can import that exported file back in later and your ticks and notes come straight back. Hand it to a colleague and it works for them too.

---

## 💡 Handy things to know

**It saves by itself.** Close the tab, close the browser, come back tomorrow — your cards, ticks and notes are waiting. There is no save button because you never need one.

**Too many cards on screen?** Use the **`Unfinished`** tab to see only what's left, or the search box to find a phrase. You can also filter by event, unit, or warfighting function.

**Only want to export part of it?** Filter down to what you care about, then click **`Export Filtered`**. You'll get just those cards, in a file named with today's date and the event.

**Two buttons to treat with respect:**

- **`Reset Checks`** unticks everything.
- **`Clear Cards`** deletes everything — cards, ticks and notes.

Both ask you to confirm first, and neither can be undone afterwards. If you're unsure, export a copy first.

---

## ⚠️ Three things that surprise people

**1. Private browsing wipes your work.** If you open the file in an incognito or private window, everything is thrown away when you close it. Use a normal window.

**2. Your progress doesn't travel with the file.** Progress is stored by your *browser*, not inside the HTML file. Emailing the file to someone sends them a blank copy. To share progress, send them your exported CSV instead.

**3. Editing the original spreadsheet can reset a card.** The app recognises each card by its *text*. If you reword a row in the source file and re-import it, the app sees a brand-new card with no ticks. Finish your work, export it, and then edit source files.

---

## 🆘 If something looks wrong

| What happened | What to do |
|---|---|
| "Missing required Short Description column" | Your file needs a column with that name. Capitals and spacing don't matter |
| Import did nothing in **`Append`** mode | Those rows are already loaded — nothing to add |
| My ticks vanished | Check it's the same browser and not a private window |
| Nothing on screen but a blank page | Re-copy the file; it may have been truncated |
| A copy button didn't seem to work | Click the button itself rather than triggering it another way |

There's a **`Help`** button in the app with this same guidance, always available while you work.

Welcome aboard — click **`Load Sample`** and have a play. You can't break anything. 🙂
