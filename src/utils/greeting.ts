export function buildGreetingLine(hour: number, firstName: string): string {
  let phrase = 'Hello';
  if (hour >= 5 && hour < 12) phrase = 'Good morning';
  else if (hour >= 12 && hour < 17) phrase = 'Good afternoon';
  else if (hour >= 17 && hour < 22) phrase = 'Good evening';
  else phrase = 'Good evening';
  return `${phrase}, ${firstName}`;
}
