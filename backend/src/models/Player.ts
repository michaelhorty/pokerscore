import { PaymentType } from './PaymentType';

export class Player {
  friendlyName: string;
  aliasesUsed: string[];
  paymentTypes: PaymentType[];
  numberOfGamesPlayed: number;
  totalAmountOfDues: number;
  totalAmountOfWins: number;

  constructor(friendlyName: string = '') {
    this.friendlyName = friendlyName;
    this.aliasesUsed = [];
    this.paymentTypes = [];
    this.numberOfGamesPlayed = 0;
    this.totalAmountOfDues = 0;
    this.totalAmountOfWins = 0;
  }

  get netWinnings(): number {
    return this.totalAmountOfWins - this.totalAmountOfDues;
  }
}

