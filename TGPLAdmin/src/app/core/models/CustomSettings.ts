export interface ICustomSettings {
  serviceAppointmentDaysLimit: number;
  serviceAppointmentSkipDays: number;
  slotsDuration: number;
  serviceAppointmentCancelDaysLimit: number;
  dateFormat: string;
  dateTimeFormat: string;
  moneySymbol: string;
  moneyFormat: string;
  defaultSKMRoleId: number;
  enableStrongPassword: boolean;
  minPasswordLength: number;
  minLowercase: number;
  minUppercase: number;
  minDigit: number;
  minSpecialChracter: number;
  speccialChars: string;
  otpExpirationMinutes: number;
  workingHourStartTime: string;
  workingHourEndTime: string;
}
