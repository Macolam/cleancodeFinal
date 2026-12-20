/**
 * Besoin « notification » : seule l'architecture est attendue, aucune implémentation.
 *
 * Le front demande de programmer un rappel quotidien à l'heure choisie par l'utilisateur ;
 * c'est un adaptateur sortant (service worker, notification navigateur, back…) qui le réalisera.
 */
export interface ReminderTime {
  hour: number;
  minute: number;
}

export interface ReminderScheduler {
  scheduleDailyReminder(time: ReminderTime): Promise<void>;
  cancelDailyReminder(): Promise<void>;
}
