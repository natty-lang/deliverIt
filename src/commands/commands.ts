/**
 # Registering scheduled commands
 # each command should be placed in the commands array and have the following structure:
 # {
 #  name // Unique command identifier
 #  cron // A valid cron string (example below)
 #  task // The function that will be executed on every cron invocation
 #  options // scheduled: boolean to turn off a scheduled task, timezone: string
 # }
 # 
 # cron string format
 # ┌────────────── second (optional)
 # │ ┌──────────── minute
 # │ │ ┌────────── hour
 # │ │ │ ┌──────── day of month
 # │ │ │ │ ┌────── month
 # │ │ │ │ │ ┌──── day of week
 # │ │ │ │ │ │
 # │ │ │ │ │ │
 # * * * * * *
 # You can use 'every' with the '/' key for example
 # *\/5 * * * * * (without the escape \ key) mean every 5 seconds
 # docs: https://github.com/node-cron/node-cron
 */

export type Command = {
	name: string;
	cron: string;
	task: ((now?: Date | 'manual' | 'init') => Promise<void> | void) | string;
	options?: {
		scheduled?: boolean;
		recoverMissedExecutions?: boolean;
		timezone: string;
	};
};
const commands: Command[] = [];

export default commands;
