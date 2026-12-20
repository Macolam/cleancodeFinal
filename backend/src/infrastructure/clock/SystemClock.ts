import { ReviewDate, type ClockPort } from '../../domain/index.js';

const twoDigits = (value: number) => String(value).padStart(2, '0');

/** Adaptateur sortant : date du jour lue sur l'horloge de la machine. */
export class SystemClock implements ClockPort {
  constructor(private readonly now: () => Date = () => new Date()) {}

  today(): ReviewDate {
    const date = this.now();
    return ReviewDate.fromString(
      `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`,
    );
  }
}
