/* A price, set in gold with a slow gleam across it.

   Every price on the site is a starting figure, so the word in front of it
   is the same on all of them and carries no information the amount does
   not. It is set smaller and lighter here so the eye lands on the number
   first and reads the qualifier second, rather than giving both the same
   weight.

   The word is taken off the front of the string rather than passed in
   separately, because the price arrives from the content already worded
   ("Starting ₹25,000"), and a price without one — "Custom quote" — simply
   renders as it is. */
const LEAD = /^(starting|from)\s+/i;

export function Price({ value, className = "" }: { value: string; className?: string }) {
  const match = LEAD.exec(value);
  const lead = match?.[0].trim();
  const amount = match ? value.slice(match[0].length) : value;

  return (
    <span className={className || undefined}>
      {lead && <span className="price-gold-lead">{lead} </span>}
      {amount}
    </span>
  );
}
