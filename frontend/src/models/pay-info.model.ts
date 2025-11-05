export class PayInfo {
  dues: number = 0;
  won: number = 0;
  paid: boolean = false;

  get net(): number {
    return this.won - this.dues;
  }
}

