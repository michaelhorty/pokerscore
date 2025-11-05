export class PayInfo {
  dues: number;
  won: number;
  paid: boolean;

  constructor(dues: number = 0, won: number = 0, paid: boolean = false) {
    this.dues = dues;
    this.won = won;
    this.paid = paid;
  }

  get net(): number {
    return this.won - this.dues;
  }
}

