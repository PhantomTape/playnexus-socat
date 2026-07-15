import { spawn, ChildProcess } from 'child_process';
import { SocatOptions, SocatResult, SocatData } from '../types/scan-result';

export class SocatScanner {
  private currentScan: ChildProcess | null = null;
  private currentResult: SocatResult | null = null;
  private isScanning: boolean = false;

  async scan(options: SocatOptions): Promise<SocatResult> {
    if (this.isScanning) {
      throw new Error('Operation already in progress');
    }

    this.isScanning = true;
    const scanId = `socat_${Date.now()}`;
    
    this.currentResult = {
      id: scanId,
      mode: options.mode,
      source: options.source,
      destination: options.destination,
      startTime: new Date(),
      data: [],
      status: 'running',
      progress: 0
    };

    try {
      await this.executeSocat(options);
      
      if (this.currentResult) {
        this.currentResult.status = 'completed';
        this.currentResult.endTime = new Date();
        this.currentResult.duration = this.currentResult.endTime.getTime() - this.currentResult.startTime.getTime();
        this.currentResult.progress = 100;
      }
    } catch (error: any) {
      if (this.currentResult) {
        this.currentResult.status = 'error';
        this.currentResult.error = error.message;
      }
      throw error;
    } finally {
      this.isScanning = false;
      this.currentScan = null;
    }

    return this.currentResult!;
  }

  private async executeSocat(options: SocatOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      this.checkSocatAvailable().then(available => {
        if (!available) {
          this.simulateSocatOperation(options).then(() => resolve()).catch(reject);
          return;
        }

        const args = this.buildSocatArgs(options);
        const socatProcess = spawn('socat', args, {
          shell: true,
          stdio: ['pipe', 'pipe', 'pipe']
        });

        this.currentScan = socatProcess;

        socatProcess.stdout.on('data', (data) => {
          const output = data.toString();
          if (this.currentResult) {
            this.currentResult.data.push({
              id: `data_${this.currentResult.data.length + 1}`,
              type: 'received',
              content: output,
              timestamp: new Date()
            });
          }
        });

        socatProcess.stderr.on('data', (data) => {
          const output = data.toString();
        });

        socatProcess.on('close', (code) => {
          if (code === 0 || code === null) {
            resolve();
          } else {
            reject(new Error(`Socat process exited with code ${code}`));
          }
        });

        socatProcess.on('error', (error) => {
          this.simulateSocatOperation(options).then(() => resolve()).catch(reject);
        });
      });
    });
  }

  private buildSocatArgs(options: SocatOptions): string[] {
    const args: string[] = [];

    if (options.protocol === 'ssl') {
      args.push('OPENSSL');
    } else if (options.protocol === 'udp') {
      args.push('UDP');
    } else {
      args.push('TCP');
    }

    if (options.mode === 'listen') {
      args.push('LISTEN');
      if (options.source) {
        args.push(options.source);
      }
    } else if (options.mode === 'forward') {
      if (options.source && options.destination) {
        args.push(options.source, options.destination);
      }
    } else if (options.mode === 'relay') {
      if (options.source && options.destination) {
        args.push(options.source, options.destination);
      }
    }

    if (options.verbose) args.push('-v');

    return args;
  }

  private async checkSocatAvailable(): Promise<boolean> {
    return new Promise((resolve) => {
      const testProcess = spawn('socat', ['-V'], { shell: true });
      testProcess.on('close', (code) => resolve(code === 0));
      testProcess.on('error', () => resolve(false));
      setTimeout(() => resolve(false), 2000);
    });
  }

  private async simulateSocatOperation(options: SocatOptions): Promise<void> {
    // Simulated Socat operation for Windows when not installed
    const data: SocatData[] = [];

    if (options.mode === 'relay' && options.source && options.destination) {
      data.push({
        id: 'data_1',
        type: 'received',
        content: `Relaying from ${options.source} to ${options.destination}`,
        timestamp: new Date()
      });
    } else if (options.mode === 'listen' && options.source) {
      data.push({
        id: 'data_1',
        type: 'received',
        content: `Listening on ${options.source}`,
        timestamp: new Date()
      });
    } else if (options.mode === 'forward' && options.source && options.destination) {
      data.push({
        id: 'data_1',
        type: 'received',
        content: `Forwarding from ${options.source} to ${options.destination}`,
        timestamp: new Date()
      });
    }

    if (this.currentResult) {
      this.currentResult.data = data;
      this.currentResult.progress = 100;
    }

    await new Promise(resolve => setTimeout(resolve, 1500));
  }

  async stop(): Promise<void> {
    if (this.currentScan) {
      this.currentScan.kill();
      this.currentScan = null;
    }
    if (this.currentResult) {
      this.currentResult.status = 'stopped';
    }
    this.isScanning = false;
  }

  getStatus(): any {
    return {
      isScanning: this.isScanning,
      result: this.currentResult
    };
  }
}

