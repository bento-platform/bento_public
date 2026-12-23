import { type ReactNode, useMemo } from 'react';
import clsx from 'clsx';

export type KeyValueItem = {
  itemKey: string;
  icon?: ReactNode;
  label: string;
  value: ReactNode;
  valueClassName?: string;
  span?: boolean;
};

const KeyValueItemDisplay = ({ icon, label, value, valueClassName, span }: KeyValueItem) => (
  <div className={clsx('kv-row', { span })}>
    <dt className="kv-k">
      {icon && (
        <span className="kv-icon" aria-hidden>
          {icon}
        </span>
      )}
      {label}
    </dt>
    <dd className={clsx('kv-v', valueClassName)}>{value}</dd>
  </div>
);

const KeyValueDisplay = ({ items }: { items: KeyValueItem[] }) => {
  // If we have, e.g., one spanning and one non-spanning entry, force all to span for a nicer appearance.
  // Useful if the number of items is dynamic, meaning we don't always know which to span.
  const spanAll = useMemo(() => items.filter((item) => !item.span).length <= 1, [items]);
  return (
    <dl className={clsx('kv', { 'span-all': spanAll })}>
      {items.map((item) => (
        <KeyValueItemDisplay key={item.itemKey} {...item} />
      ))}
    </dl>
  );
};

export default KeyValueDisplay;
