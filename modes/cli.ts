import chalk from 'chalk';
import {select, isCancel} from '@clack/prompts';
import { runAgentMode } from './agent/orchestrator';
import { runAskMode } from './ask/orchestrator';
import { runPlanMode } from './plan/orchestrator';

export async function runCliMode() {
    while (true) {
        const mode = await select({
            message : "What would you like to do?",
            options : [
                {value : "agent", label : "Run Agent"},
                {value : "plan", label : "Run Planner"},
                {value : "ask", label : "Ask a question"},
                {value : "back", label : "Go back to main menu"},
            ]
        });

        if (isCancel(mode) || mode === "back") {
            console.log(chalk.red("Returning to main menu..."));
            return;
        }
        if (mode === "agent") {
            await runAgentMode();
        }
        if (mode === "plan") {
            await runPlanMode();
        }
        if ( mode === "ask") {
            await runAskMode();
        }
        if (mode !== "agent" && mode !== "plan" && mode !== "ask" && mode !== "back") {
            console.log(chalk.red("Invalid selection. Please try again."));
        }
    }
}