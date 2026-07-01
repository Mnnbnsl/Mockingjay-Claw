#!/usr/bin/env bun  --> shebang

import {Command} from "commander";
import {runWakeup} from "./tui/wakeup.ts";

const program = new Command();

program
    .name("mockingjay")
    .description("A CLI tool for Mockingjay")
    .version("0.0.1");

program
    .command("wakeup")
    .description("Wake up, show the banner and pick mode (cli or telegram)")
    .action(async () => {
        await runWakeup();
    });

await program.parseAsync(process.argv);