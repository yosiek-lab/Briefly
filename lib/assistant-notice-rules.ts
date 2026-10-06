import {workflowNoticeVisible} from './notification-policy.ts';
import {pendingBriefAssignment, userMember, type Brief, type Message, type UserId} from './briefly.ts';

/** Assistant cards describe current work. The original event remains in the brief's chat history. */
export function relevantAssistantNotice(brief: Brief, message: Message, viewer: UserId, now = new Date()): boolean {
  if (message.assistantSeenBy?.includes(viewer)) return false;
  if (message.channel) return workflowNoticeVisible(brief,message,viewer,userMember(viewer));
  const directlyForMe=message.recipient===viewer||message.recipient===userMember(viewer);
  if (message.kind==='brief-return') return directlyForMe&&!message.resolved&&brief.stage==='returned';
  if (message.kind==='revision-return') return directlyForMe&&!message.resolved&&brief.revision?.status==='returned';
  if (message.noticeContext?.type==='brief-approval') return directlyForMe&&!message.resolved&&brief.stage==='pending';
  if (message.noticeContext?.type==='studio-correction') return directlyForMe&&!message.resolved&&brief.studioReview?.status==='changes';
  if (!['info-notice', 'member-status'].includes(message.kind || '') || !message.infoRecipients?.includes(viewer)) return false;
  if (message.round && message.round !== brief.round) return false;
  if (brief.splitIds?.length || brief.stage === 'draft') return false;
  if (message.kind === 'member-status') {
    if (brief.stage !== 'active') return false;
    const latest = brief.messages.findLast(m => m.kind === 'member-status' && m.memberId === message.memberId && m.round === message.round);
    return latest?.id === message.id;
  }

  if (message.noticeContext) {
    const context = message.noticeContext;
    const latest = brief.messages.findLast(m => m.kind === 'info-notice' && m.noticeContext?.type === context.type && m.noticeContext?.role === context.role);
    if (latest?.id !== message.id) return false;
    if (context.type === 'assignment' && brief.assignees[context.role || ''] !== context.target) return false;
    if (context.type === 'traffic' && brief.trafficId !== context.target) return false;
    if (context.type === 'account' && brief.accountId !== context.target) return false;
    if (context.type === 'freeze' && brief.frozen !== context.frozen) return false;
    if (context.type === 'revision') return brief.stage === 'active' && brief.revision?.status === 'pending' && brief.revision.submittedAt === context.submittedAt;
    if (context.type === 'assignment' && brief.stage !== 'active') return false;
    return true;
  }

  const text = message.text;
  if (text.startsWith('קיבלת בריף חדש')) {
    const assignment = pendingBriefAssignment(brief, userMember(viewer));
    return brief.stage === 'active' && !!assignment && assignment.time === message.time;
  }
  if (text.includes('חזר לאחר השלמות')) return brief.stage === 'pending';
  if (text.includes('הביצוע הסתיים והבריף הועבר לניהול הלקוח') || text.includes('הביצוע הסתיים והבריף הועבר לתקציבאית')) return brief.stage === 'completed';
  if (text.includes('החזיר את הביצוע לתיקונים') || text.includes('נשלחו תיקונים')) return brief.stage === 'active' && brief.studioReview?.status === 'changes';
  if (text.includes('אישר את הבריף')) return brief.stage === 'active' && brief.studioReview?.status === 'approved';

  // Informational facts stay until dismissed; task notices end when their workflow changes.
  return true;
}
