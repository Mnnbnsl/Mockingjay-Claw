import { select, isCancel } from '@clack/prompts';
import chalk from 'chalk';
import figlet from 'figlet';
import gradient from 'gradient-string';
import { runCliMode } from '../modes/cli';

const BANNER_FONT = 'ansi_shadow'; 

function printBanner(ascii: string) {
  const coolGradient = gradient('#ff4400', '#ff6843');
  console.log(coolGradient(ascii));
}

export async function runWakeup() {
    let ascii: string;
    try {
        ascii = figlet.textSync('MOCKINGJAY', { font: BANNER_FONT });
    } catch (error) {
        ascii = figlet.textSync('MOCKINGJAY', { font: 'Standard' });
    }

    printBanner(ascii);
    
    const mode = await select({
        message: "Select mode",
        options: [
            { value: 'cli', label: 'CLI' },
            {value : 'exit', label: 'Exit'}
        ]
    });

    if (isCancel(mode)  || mode === 'exit') {
        console.log(chalk.red('Operation cancelled.'));
       return;
    }

    if (mode === 'cli') {
        await runCliMode();
    } 
}