export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  SUCCESS = 'SUCCESS',
}

class Logger {
  private level: LogLevel = LogLevel.INFO;

  private getTimestamp(): string {
    const now = new Date();
    return now.toISOString();
  }

  private colorize(message: string, color: string): string {
    const colors: { [key: string]: string } = {
      reset: '\x1b[0m',
      red: '\x1b[31m',
      green: '\x1b[32m',
      yellow: '\x1b[33m',
      blue: '\x1b[34m',
      cyan: '\x1b[36m',
      magenta: '\x1b[35m',
      white: '\x1b[37m',
      gray: '\x1b[90m',
    };
    return `${colors[color] || ''}${message}${colors.reset}`;
  }

  debug(message: string): void {
    console.log(
      `${this.colorize(this.getTimestamp(), 'gray')} ${this.colorize('[DEBUG]', 'blue')} ${message}`
    );
  }

  info(message: string): void {
    console.log(
      `${this.colorize(this.getTimestamp(), 'gray')} ${this.colorize('[INFO]', 'cyan')} ${message}`
    );
  }

  warn(message: string): void {
    console.warn(
      `${this.colorize(this.getTimestamp(), 'gray')} ${this.colorize('[WARN]', 'yellow')} ${message}`
    );
  }

  error(message: string): void {
    console.error(
      `${this.colorize(this.getTimestamp(), 'gray')} ${this.colorize('[ERROR]', 'red')} ${message}`
    );
  }

  success(message: string): void {
    console.log(
      `${this.colorize(this.getTimestamp(), 'gray')} ${this.colorize('[SUCCESS]', 'green')} ${message}`
    );
  }

  section(title: string): void {
    console.log(`\n${this.colorize(`\n${'═'.repeat(70)}`, 'cyan')}`);
    console.log(this.colorize(`║ ${title.padEnd(66)} ║`, 'cyan'));
    console.log(this.colorize(`${'═'.repeat(70)}\n`, 'cyan'));
  }

  table(data: any[]): void {
    if (data.length === 0) {
      this.info('No data to display');
      return;
    }
    console.table(data);
  }
}

export default new Logger();
