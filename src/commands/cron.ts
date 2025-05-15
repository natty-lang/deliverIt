// import nodeCron, { type ScheduledTask } from 'node-cron';
// import { dd } from '../datadog.js';
// import { commandHandler } from './command-handler.js';
// import commands from './commands.js';
// type Tasks = {
// 	[key: string]: ScheduledTask;
// };

// export const tasks: Tasks = {};

export default function run() {
	// for (const command of commands) {
	// 	if (!nodeCron.validate(command.cron)) {
	// 		console.log(`Invalid cron string - ${command.name}`);
	// 		dd({
	// 			message: `Invalid cron string - ${command.name}`,
	// 			logKey: 'Cron',
	// 		});
	// 		continue;
	// 	}
	// 	tasks[command.name] = nodeCron.schedule(
	// 		command.cron,
	// 		commandHandler(command),
	// 		command.options
	// 	);
	// 	console.log(`Task ${command.name} scheduled`);
	// 	dd({
	// 		message: `Task ${command.name} scheduled`,
	// 		logKey: 'Cron',
	// 	});
	// }
}
