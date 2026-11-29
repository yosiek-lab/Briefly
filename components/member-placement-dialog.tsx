// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useRef, useEffect, Fragment } from 'react';
import { createPortal } from 'react-dom';
import { XIcon } from 'lucide-react';
import { PLAN_DAYS, memberQueue, dateForPlanDay, planDay } from '@/lib/work-planning';
import {
  deadlineText,
  memberUser,
  memberStatus,
  briefTraffic,
  displayBriefNumber,
  WORK,
} from '@/lib/briefly';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { UserAvatar } from '@/components/user-avatar';
import { Fragment as Fragment_jsxruntimets } from '@/lib/jsx-digits/jsx-runtime';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export function MemberPlacementDialog({
  data: data,
  brief: brief,
  memberId: memberId,
  value: r,
  onClose: onClose,
  onConfirm: onConfirm,
}) {
  let member = data.members.find((m) => m.id === memberId),
    [placement, setPlacement] = useState(r),
    [drag, setDrag] = useState(null),
    dragRef = useRef(null),
    placementRef = useRef(placement),
    listRef = useRef(null),
    rowRef = useRef(null),
    queues = Object.fromEntries(
      PLAN_DAYS.map((day) => [day, memberQueue(data, memberId, day).filter((b) => b.id !== brief.id)]),
    ),
    days = PLAN_DAYS,
    choose = (next) => {
      ((placementRef.current = next),
        setPlacement((old) => (old?.date === next?.date && old?.beforeId === next?.beforeId ? old : next)));
    },
    findPosition = (e, y) => {
      let list = listRef.current;
      if (!list) return;
      let rect = list.getBoundingClientRect();
      if (e < rect.left - 30 || e > rect.right + 30 || y < rect.top || y > rect.bottom) return;
      let i = [...list.querySelectorAll('[data-placement-day]')],
        section = i.find((e, index) => y < (i[index + 1]?.getBoundingClientRect().top ?? 1 / 0));
      if (!section) return;
      let day = section.dataset.placementDay,
        before = [...section.querySelectorAll('[data-placement-brief]')].find((e) => {
          let n = e.getBoundingClientRect();
          return y < n.top + n.height / 2;
        });
      choose({
        date: dateForPlanDay(day),
        beforeId: before ? Number(before.dataset.placementBrief) : void 0,
      });
    },
    finish = (cancel = false) => {
      let current = dragRef.current;
      current &&
        (cancel && choose(current.original),
        (dragRef.current = null),
        setDrag(null),
        current.active &&
          requestAnimationFrame(() =>
            rowRef.current?.focus({
              preventScroll: true,
            }),
          ));
    },
    start = (event) => {
      if (event.button !== 0 || event.target.closest('button')) return;
      event.preventDefault();
      let rect = event.currentTarget.getBoundingClientRect(),
        next = {
          pointerId: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          startX: event.clientX,
          startY: event.clientY,
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          offsetX: event.clientX - rect.left,
          offsetY: event.clientY - rect.top,
          active: false,
          original: placementRef.current,
        };
      ((dragRef.current = next), setDrag(next));
    },
    isDragging = !!drag;
  useEffect(() => {
    if (!isDragging) return;
    let move = (event) => {
        let current = dragRef.current;
        if (!current || event.pointerId !== current.pointerId) return;
        event.preventDefault();
        let next = {
          ...current,
          x: event.clientX,
          y: event.clientY,
          left: event.clientX - current.offsetX,
          top: event.clientY - current.offsetY,
          active:
            current.active || Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > 4,
        };
        ((dragRef.current = next), setDrag(next), next.active && findPosition(next.x, next.y));
      },
      up = (event) => {
        event.pointerId === dragRef.current?.pointerId && finish();
      },
      cancel = () => finish(true),
      frame = 0,
      scroll = () => {
        let current = dragRef.current,
          list = listRef.current;
        if (current?.active && list) {
          let rect = list.getBoundingClientRect(),
            speed =
              current.y < rect.top + 42
                ? -Math.min(12, (rect.top + 42 - current.y) / 3)
                : current.y > rect.bottom - 42
                  ? Math.min(12, (current.y - rect.bottom + 42) / 3)
                  : 0;
          if (speed && current.x >= rect.left - 30 && current.x <= rect.right + 30) {
            let old = list.scrollTop;
            ((list.scrollTop += speed),
              old !== list.scrollTop &&
                findPosition(current.x, Math.max(rect.top + 1, Math.min(rect.bottom - 1, current.y))));
          }
        }
        frame = requestAnimationFrame(scroll);
      };
    return (
      (frame = requestAnimationFrame(scroll)),
      window.addEventListener('pointermove', move, {
        passive: false,
      }),
      window.addEventListener('pointerup', up),
      window.addEventListener('pointercancel', cancel),
      window.addEventListener('blur', cancel),
      () => {
        (cancelAnimationFrame(frame),
          window.removeEventListener('pointermove', move),
          window.removeEventListener('pointerup', up),
          window.removeEventListener('pointercancel', cancel),
          window.removeEventListener('blur', cancel));
      }
    );
  }, [isDragging]);
  let keyboard = (event) => {
      if (
        event.target !== event.currentTarget ||
        !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)
      )
        return;
      event.preventDefault();
      let positions = days.flatMap((day) => [
          ...queues[day].map((b) => ({
            date: dateForPlanDay(day),
            beforeId: b.id,
          })),
          {
            date: dateForPlanDay(day),
            beforeId: void 0,
          },
        ]),
        index = positions.findIndex((p) => p.date === placement?.date && p.beforeId === placement?.beforeId);
      (choose(
        positions[
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? positions.length - 1
              : Math.max(0, Math.min(positions.length - 1, index + (event.key === 'ArrowUp' ? -1 : 1)))
        ],
      ),
        requestAnimationFrame(() => {
          (rowRef.current?.focus({
            preventScroll: true,
          }),
            rowRef.current?.scrollIntoView({
              block: 'nearest',
            }));
        }));
    },
    content = (overlay = false) => (
      <>
        <span className="placement-brief-title">
          {brief.client}
          <span className="placement-dot">{' · '}</span>
          <strong>{brief.title}</strong>
        </span>
        <button
          type="button"
          className="placement-confirm-inline"
          disabled={!placement || !!drag?.active}
          tabIndex={overlay ? -1 : 0}
          onClick={() => placement && onConfirm(placement)}
        >
          אישור שיבוץ
        </button>
        <span className="placement-source-deadline">
          <img src="./brief-status-icons/deadline-default.svg" alt="" />
          {deadlineText(brief.deadline)}
        </span>
      </>
    ),
    incoming = () => (
      <div
        ref={rowRef}
        className={'placement-moving-row' + (drag?.active ? ' is-placeholder' : '')}
        dir="rtl"
        tabIndex={drag?.active ? -1 : 0}
        role="group"
        aria-label={'שיבוץ ' + brief.client + ' · ' + brief.title}
        aria-describedby="placement-keyboard-help"
        onPointerDown={start}
        onKeyDown={keyboard}
        onDragStart={(e) => e.preventDefault()}
      >
        {content()}
      </div>
    ),
    selectedDay = placement ? planDay(placement.date) : null;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        open || onClose();
      }}
    >
      <DialogContent
        className="placement-dialog"
        dir="rtl"
        showCloseButton={false}
        onEscapeKeyDown={(event) => {
          dragRef.current && (event.preventDefault(), finish(true));
        }}
      >
        <header className="placement-dialog-header">
          <div className="placement-person">
            <UserAvatar id={memberUser(memberId)} name={member.name} />
            <div>
              <DialogTitle>שיבוץ בריף</DialogTitle>
              <p>
                {member.name}
                {' · '}
                {member.role === 'קופירייטרים' ? 'קופי' : member.role}
              </p>
            </div>
          </div>
          <button type="button" className="placement-close" aria-label="סגירת חלון השיבוץ" onClick={onClose}>
            {__jsx(XIcon, {
              size: 26,
            })}
          </button>
        </header>
        <DialogDescription className="placement-instruction">
          יש לגרור את הבריף ולשבצו לפי סדר עדיפות
        </DialogDescription>
        <p id="placement-keyboard-help" className="sr-only">
          אפשר להזיז את הבריף גם באמצעות החצים למעלה ולמטה במקלדת, ואז לאשר את השיבוץ.
        </p>
        {!placement && <div className="placement-source-home">{incoming()}</div>}
        <div ref={listRef} className="placement-queue-scroll">
          {days.map((day) => {
            let rows = queues[day],
              insertIndex =
                selectedDay === day
                  ? placement?.beforeId === void 0
                    ? rows.length
                    : rows.findIndex((b) => b.id === placement.beforeId)
                  : -1;
            return (
              <section key={day} className="placement-day" data-placement-day={day}>
                <h3>
                  {day === 'בהמשך' ? 'מתוכנן להמשך' : 'מתוכנן ל' + day}
                  {' ('}
                  {rows.length + +(selectedDay === day)})
                </h3>
                <div className="placement-day-rows">
                  {rows.map((b, index) => (
                    <Fragment key={b.id}>
                      {insertIndex === index && incoming()}
                      <div
                        data-placement-brief={b.id}
                        className={
                          'placement-queue-row ' +
                          (b.frozen ? 'frozen' : memberStatus(b, memberId)) +
                          (briefTraffic(b) === briefTraffic(brief) ? '' : ' other-traffic')
                        }
                      >
                        <span className="placement-rank">
                          {index + 1 + +(insertIndex >= 0 && insertIndex <= index)}
                        </span>
                        <span className="placement-queue-title">
                          {displayBriefNumber(b)}
                          {' · '}
                          {b.client}
                          {' · '}
                          {b.title}
                        </span>
                        <span className="placement-queue-meta">
                          {b.frozen ? 'מוקפא' : WORK[memberStatus(b, memberId)]}
                          {' · '}
                          {deadlineText(b.deadline)}
                        </span>
                      </div>
                    </Fragment>
                  ))}
                  {selectedDay === day && (insertIndex === rows.length || insertIndex < 0) && incoming()}
                </div>
              </section>
            );
          })}
        </div>
        <div className="sr-only" aria-live="polite">
          {placement ? 'הבריף שובץ ל' + planDay(placement.date) : 'יש לבחור מיקום לבריף'}
        </div>
        {drag?.active &&
          createPortal(
            <div
              className="placement-moving-row placement-drag-overlay"
              dir="rtl"
              aria-hidden="true"
              style={{
                left: drag.left,
                top: drag.top,
                width: drag.width,
                height: drag.height,
              }}
            >
              {content(true)}
            </div>,
            document.body,
          )}
      </DialogContent>
    </Dialog>
  );
}
