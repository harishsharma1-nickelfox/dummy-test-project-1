// Rule 39: Event class constructor must accept payload
export class NotificationEvent {
  constructor(public readonly payload: { notification: any; sendEmail: boolean }) {}
}
