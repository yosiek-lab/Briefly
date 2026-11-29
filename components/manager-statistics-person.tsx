// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { UserAvatar } from '@/components/user-avatar';
import { value_16 } from '@/lib/briefly';

export function ManagerStatisticsPerson({
  people: people,
  selectedId: selectedId,
  onSelect: onSelect,
  role: role,
}) {
  let selected = people.find((person) => person.id === selectedId) || people[0];
  return selected ? (
    <div className="manager-statistics-person" dir="rtl">
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="manager-statistics-person-trigger"
            aria-label={'בחירת בעל תפקיד לניתוח · ' + selected.name}
          >
            <UserAvatar id={selected.id} name={selected.name} />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="manager-statistics-person-menu"
          align="start"
          side="bottom"
          sideOffset={10}
          collisionPadding={12}
        >
          {people.map((person) => (
            <DropdownMenuItem
              key={person.id}
              className="manager-statistics-person-option"
              aria-current={person.id === selected.id ? 'true' : void 0}
              onSelect={() => onSelect(person.id)}
            >
              <UserAvatar id={person.id} name={person.name} />
              <span>
                <strong>{person.name}</strong>
                <small>{(person.job && (value_16[person.job] || person.job)) || role}</small>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="manager-statistics-person-title">
        <h2>{selected.name}</h2>
        <p>{(selected.job && (value_16[selected.job] || selected.job)) || role}</p>
      </div>
    </div>
  ) : null;
}
