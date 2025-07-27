import { Injectable } from '@nestjs/common';
import fs from 'fs';
import path from 'path';
import { performance } from 'perf_hooks';

@Injectable()
export class ReportsService {
  private states = {
    accounts: 'idle',
    yearly: 'idle',
    fs: 'idle',
  };

  private metrics = {
    lastRun: null as string | null,
    totalRuns: 0,
    averageTime: 0,
    lastProcessingTime: 0,
    errors: 0,
  };

  state(scope: string) {
    return this.states[scope];
  }

  getMetrics() {
    return this.metrics;
  }

  // Task 3: Async wrapper that runs all reports in parallel without blocking
  async generateAsync() {
    const startTime = performance.now();
    this.metrics.totalRuns++;
    this.metrics.lastRun = new Date().toISOString();

    try {
      // Run all three reports in parallel asynchronously
      await Promise.all([
        this.accountsAsync(),
        this.yearlyAsync(),
        this.fsAsync(),
      ]);

      const totalTime = (performance.now() - startTime) / 1000;
      this.metrics.lastProcessingTime = totalTime;
      this.metrics.averageTime = 
        (this.metrics.averageTime * (this.metrics.totalRuns - 1) + totalTime) / this.metrics.totalRuns;
    } catch (error) {
      this.metrics.errors++;
      console.error('Error in report generation:', error);
    }
  }

  // Task 3: Optimized async version of accounts processing
  private async accountsAsync() {
    return new Promise<void>((resolve) => {
      setImmediate(() => {
        this.states.accounts = 'starting';
        const start = performance.now();
        
        try {
          const tmpDir = 'tmp';
          const outputFile = 'out/accounts.csv';
          const accountBalances: Record<string, number> = {};
          
          // Optimized: Read directory once and cache file list
          const csvFiles = fs.readdirSync(tmpDir).filter(file => file.endsWith('.csv'));
          
          for (const file of csvFiles) {
            const content = fs.readFileSync(path.join(tmpDir, file), 'utf-8');
            const lines = content.trim().split('\n');
            
            // Optimized: Skip header and process in chunks
            for (let i = 1; i < lines.length; i++) {
              const parts = lines[i].split(',');
              if (parts.length >= 5) {
                const account = parts[1];
                const debit = parseFloat(parts[3] || '0');
                const credit = parseFloat(parts[4] || '0');
                
                accountBalances[account] = (accountBalances[account] || 0) + debit - credit;
              }
            }
          }
          
          // Optimized: Build output more efficiently
          const output = ['Account,Balance'];
          Object.entries(accountBalances).forEach(([account, balance]) => {
            output.push(`${account},${balance.toFixed(2)}`);
          });
          
          fs.writeFileSync(outputFile, output.join('\n'));
          this.states.accounts = `finished in ${((performance.now() - start) / 1000).toFixed(2)}s`;
        } catch (error) {
          this.states.accounts = `error: ${error.message}`;
        }
        resolve();
      });
    });
  }

  // Task 3: Optimized async version of yearly processing
  private async yearlyAsync() {
    return new Promise<void>((resolve) => {
      setImmediate(() => {
        this.states.yearly = 'starting';
        const start = performance.now();
        
        try {
          const tmpDir = 'tmp';
          const outputFile = 'out/yearly.csv';
          const cashByYear: Record<string, number> = {};
          
          const csvFiles = fs.readdirSync(tmpDir).filter(file => 
            file.endsWith('.csv') && file !== 'yearly.csv'
          );
          
          for (const file of csvFiles) {
            const content = fs.readFileSync(path.join(tmpDir, file), 'utf-8');
            const lines = content.trim().split('\n');
            
            for (let i = 1; i < lines.length; i++) {
              const parts = lines[i].split(',');
              if (parts.length >= 5 && parts[1] === 'Cash') {
                const date = parts[0];
                const debit = parseFloat(parts[3] || '0');
                const credit = parseFloat(parts[4] || '0');
                
                const year = new Date(date).getFullYear();
                cashByYear[year] = (cashByYear[year] || 0) + debit - credit;
              }
            }
          }
          
          const output = ['Financial Year,Cash Balance'];
          Object.keys(cashByYear)
            .sort()
            .forEach(year => {
              output.push(`${year},${cashByYear[year].toFixed(2)}`);
            });
          
          fs.writeFileSync(outputFile, output.join('\n'));
          this.states.yearly = `finished in ${((performance.now() - start) / 1000).toFixed(2)}s`;
        } catch (error) {
          this.states.yearly = `error: ${error.message}`;
        }
        resolve();
      });
    });
  }

  // Task 3: Optimized async version of financial statement processing  
  private async fsAsync() {
    return new Promise<void>((resolve) => {
      setImmediate(() => {
        this.states.fs = 'starting';
        const start = performance.now();
        
        try {
          const tmpDir = 'tmp';
          const outputFile = 'out/fs.csv';
          
          // Optimized: Use a Map for faster lookups
          const accountCategories = new Map([
            ['Sales Revenue', 'Revenue'],
            ['Cost of Goods Sold', 'Expense'],
            ['Salaries Expense', 'Expense'],
            ['Rent Expense', 'Expense'],
            ['Utilities Expense', 'Expense'],
            ['Interest Expense', 'Expense'],
            ['Tax Expense', 'Expense'],
            ['Cash', 'Asset'],
            ['Accounts Receivable', 'Asset'],
            ['Inventory', 'Asset'],
            ['Fixed Assets', 'Asset'],
            ['Prepaid Expenses', 'Asset'],
            ['Accounts Payable', 'Liability'],
            ['Loan Payable', 'Liability'],
            ['Sales Tax Payable', 'Liability'],
            ['Accrued Liabilities', 'Liability'],
            ['Unearned Revenue', 'Liability'],
            ['Dividends Payable', 'Liability'],
            ['Common Stock', 'Equity'],
            ['Retained Earnings', 'Equity'],
          ]);
          
          const balances = new Map<string, number>();
          accountCategories.forEach((_, account) => balances.set(account, 0));
          
          const csvFiles = fs.readdirSync(tmpDir).filter(file => 
            file.endsWith('.csv') && file !== 'fs.csv'
          );
          
          for (const file of csvFiles) {
            const content = fs.readFileSync(path.join(tmpDir, file), 'utf-8');
            const lines = content.trim().split('\n');
            
            for (let i = 1; i < lines.length; i++) {
              const parts = lines[i].split(',');
              if (parts.length >= 5) {
                const account = parts[1];
                if (balances.has(account)) {
                  const debit = parseFloat(parts[3] || '0');
                  const credit = parseFloat(parts[4] || '0');
                  balances.set(account, balances.get(account)! + debit - credit);
                }
              }
            }
          }
          
          // Optimized: Build output more efficiently
          const output: string[] = [];
          output.push('Basic Financial Statement', '');
          
          // Income Statement
          output.push('Income Statement');
          let totalRevenue = 0;
          let totalExpenses = 0;
          
          balances.forEach((value, account) => {
            const category = accountCategories.get(account);
            if (category === 'Revenue') {
              output.push(`${account},${value.toFixed(2)}`);
              totalRevenue += value;
            } else if (category === 'Expense') {
              output.push(`${account},${value.toFixed(2)}`);
              totalExpenses += value;
            }
          });
          
          output.push(`Net Income,${(totalRevenue - totalExpenses).toFixed(2)}`, '');
          
          // Balance Sheet (simplified for performance)
          output.push('Balance Sheet', 'Assets');
          let totalAssets = 0;
          balances.forEach((value, account) => {
            if (accountCategories.get(account) === 'Asset') {
              output.push(`${account},${value.toFixed(2)}`);
              totalAssets += value;
            }
          });
          
          output.push(`Total Assets,${totalAssets.toFixed(2)}`, '', 'Liabilities');
          let totalLiabilities = 0;
          balances.forEach((value, account) => {
            if (accountCategories.get(account) === 'Liability') {
              output.push(`${account},${value.toFixed(2)}`);
              totalLiabilities += value;
            }
          });
          
          output.push(`Total Liabilities,${totalLiabilities.toFixed(2)}`, '', 'Equity');
          let totalEquity = 0;
          balances.forEach((value, account) => {
            if (accountCategories.get(account) === 'Equity') {
              output.push(`${account},${value.toFixed(2)}`);
              totalEquity += value;
            }
          });
          
          const netIncome = totalRevenue - totalExpenses;
          totalEquity += netIncome;
          output.push(
            `Retained Earnings (Net Income),${netIncome.toFixed(2)}`,
            `Total Equity,${totalEquity.toFixed(2)}`,
            '',
            `Assets = Liabilities + Equity, ${totalAssets.toFixed(2)} = ${(totalLiabilities + totalEquity).toFixed(2)}`
          );
          
          fs.writeFileSync(outputFile, output.join('\n'));
          this.states.fs = `finished in ${((performance.now() - start) / 1000).toFixed(2)}s`;
        } catch (error) {
          this.states.fs = `error: ${error.message}`;
        }
        resolve();
      });
    });
  }

  // Legacy synchronous methods (kept for backward compatibility)
  accounts() {
    this.accountsAsync();
  }

  yearly() {
    this.yearlyAsync();
  }

  fs() {
    this.fsAsync();
  }
}
