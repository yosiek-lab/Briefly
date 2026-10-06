# Shared Traffic planning - September 27 revision round

Publication authorized by Yosi on 28 September 2026 after this correction round.

- Each employee has one queue across both Traffic owners, with their own planned day and position for each brief.
- After selecting an employee during assignment, Traffic chooses the brief's day and insertion point in that employee's full queue before approving. Reassignment also includes placement.
- Shared aggregate priority is the highest (lowest numerical) employee queue position, then earliest deadline, then stable brief ID. A brief appears once. If employees have different planned days, the earliest planned day determines the aggregate bucket; ranks come from that day.
- Today, tomorrow and day after tomorrow are separate planning buckets. Later work remains available in a fourth bucket.
- Each Traffic owner enters in “הבריפים שלי” mode. The two-state control switches to the full shared list, including in staff filters. Own briefs retain status colors; other-owned briefs use a very pale surface and muted text/icons while continuing to reflect actual status. Returning from the shared dashboard or switching persona restores the personal default.
- Personal-screen heading and day counts include only that owner's active briefs. Personal assistants, attention inbox, reminders and notification counts remain limited to that owner's briefs.
- Personal priority views are read-only. General shared priority views are also read-only. Queue changes are enabled only for a selected employee in the shared Traffic dashboard (existing Studio manager team planning remains supported).
- Both Traffic owners may move either owner's brief in the shared employee queue. This changes only that employee's placement; all other employees' plans remain unchanged.
- A manual placement change creates one chat system event on the moved brief and assistant notices for the affected employee and the brief's Traffic owner (excluding the actor). No notifications are sent for rows passively displaced by the insertion, or to an unrelated Traffic owner.
- Frozen own briefs use dark gray with white labels/icons. Waiting, working and completed rows use slightly stronger gray, blue and green.

Validation: targeted planning, routing, workflow-alert and prior notification regressions plus TypeScript/build checks. Browser visual review is still outstanding.

September 28 corrections: the placement sheet follows the compact reference, with the employee portrait beside the title, an inline confirmation button on the incoming red brief, dense rows, and pointer dragging with a fully opaque moving row and an in-list space. No day/position selectors or insertion bars. Arrow/Home/End keys provide the same placement action without extra visible controls. The demo distribution migrates once to 25 today (11 waiting, 10 working, 4 done), 25 tomorrow, and the remaining 27 later (waiting/working only). Existing summaries and workflow history remain intact.

## September 28 correction round (saved, publication on hold)
- Frozen briefs filter as waiting; expanded frozen content uses white.
- Foreign Traffic rows retain pale styling throughout expanded details.
- Active palette sampled from the supplied reference: waiting #dddddd, working #c7e0fe, done #dcf4a3, frozen #979797.
- UI ink is #2e2e2e, including row metadata; frozen banners use white and foreign banners retain pale gray.
- Completed lists include completed and closed briefs for Traffic, newest closure/completion first. Shared pending and completed lists group by Traffic owner.
- Completion summary author appears below the title; closure timestamp follows the brief identification field.
- Shared employee planning includes approver assignments. Drag handles precede the number in RTL order. Other employees' assignments and dates remain unchanged.
- Nine planning/notification checks pass. Visual browser review is still outstanding because the required managed browser capability is unavailable.
- Replaced the shared Traffic eye with the supplied chain SVG; #c98af9 circular surface and #2e2e2e outline match the reference, including desktop/mobile menu entries. No deployment authorized for this correction round yet.
