// Briefly v2 component library. Render inside an element with class "bv2" (see V2Scope) and load
// app/styles/fonts-v2.css, app/styles/tokens.css and components/v2/v2.css (or import './styles').
export {V2Scope} from './V2Scope';
export {Avatar, type AvatarProps, type AvatarSize, type AvatarImage} from './Avatar';
export {CountCircle, Badge, formatCount, type CountCircleProps, type CountCircleState, type BadgeProps} from './CountCircle';
export {MessageCard, formatCardTime, type MessageCardProps, type MessageCardState, type SystemTone, type CardMessage, type MessageAuthor} from './MessageCard';
export {UpdateCard, type UpdateCardProps, type UpdateCardType} from './UpdateCard';
export {PersonMenu, FitName, shortName, type PersonMenuItem, type PersonMenuProps} from './PersonMenu';
export {Toast, type ToastProps} from './Toast';
export {BriefRow, BriefDrawer, AccountDrawerCard, TeamDrawerCard, StatusBar, type BriefRowProps, type BriefRowStatus, type BriefRowIcon, type BriefRowIconName, type BriefRowOwner, type TeamStatus, type StatusBarProps, type DrawerPerson, type DrawerDetail, type AccountDrawerCardProps, type TeamDrawerCardProps} from './BriefRow';
