import { PaymentType } from './payment-type.model';

export class Player {
  friendlyName: string = '';
  aliasesUsed: string[] = [];
  paymentTypes: PaymentType[] = [];
  numberOfGamesPlayed: number = 0;
  totalAmountOfDues: number = 0;
  totalAmountOfWins: number = 0;

  get netWinnings(): number {
    return this.totalAmountOfWins - this.totalAmountOfDues;
  }
}

