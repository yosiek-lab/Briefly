import {mixed} from './MixedText';
// Toast (Figma 4072:8788): a small dark pill at the bottom of the box, "<message> · <action>", e.g.
// "הבריף הועבר לדנה לוין · בטל". White 13 text, r999, padding 7/14, gap 6; the action is Medium and underlined.
export interface ToastProps {
  message: string;
  action?: string;
  onAction?: () => void;
}

export function Toast({message, action, onAction}: ToastProps) {
  return (
    <div className="bv2-toast bv2-text-card-body-chat" role="status">
      <span dir="auto">{mixed(message)}{action ? ' ·' : ''}</span>
      {action && <button type="button" className="bv2-toast-action" onClick={onAction}>{action}</button>}
    </div>
  );
}
