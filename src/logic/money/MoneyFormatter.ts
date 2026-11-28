/** Formats integer paise in Indian currency grouping and hundredths as percentages. */
export class MoneyFormatter {
  private groupIndian(digits: string): string {
    if (digits.length <= 3) {
      return digits;
    }
    const lastThree = digits.slice(-3);
    const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return `${rest},${lastThree}`;
  }

  formatRupees(paise: number): string {
    const sign = paise < 0 ? '-' : '';
    const absolute = Math.abs(paise);
    const rupees = Math.floor(absolute / 100);
    const remainder = absolute % 100;
    return `${sign}₹${this.groupIndian(String(rupees))}.${String(remainder).padStart(2, '0')}`;
  }

  formatPercent(hundredths: number): string {
    return String(hundredths / 100);
  }
}
