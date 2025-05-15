/*
 * Uncomment the file, add the config keys and install the mailgun.js package to use
 */

// import formData from 'form-data';
// import Mailgun from 'mailgun.js';
// import type { MailgunMessageData } from 'mailgun.js/definitions';
// import { dd } from '../../../datadog.js';
// import { config } from '../../../utils/index.js';

// const mailgunDomain = config('mailgunDomain');
// const mailgunUserName = config('mailgunUserName');
// const mailgunApiKey = config('mailgunApiKey');
// const mailgunEmailFrom = config('mailgunEmailFrom');
// const mailgunInventoryEmailTo = config('mailgunInventoryEmailTo');

// const mailgun = new Mailgun(formData);
// const mg = mailgun.client({
// 	username: mailgunUserName,
// 	key: mailgunApiKey,
// });

// export async function sendMail(messageData: MailgunMessageData) {
// 	try {
// 		messageData.from = messageData.from ?? mailgunEmailFrom;
// 		messageData.to = messageData.to ?? mailgunInventoryEmailTo;
// 		const response = await mg.messages.create(mailgunDomain, messageData);
// 		dd({
// 			message: 'Mailgun email',
// 			request: messageData,
// 			response,
// 		});
// 		return response;
// 	} catch (e) {
// 		dd({
// 			message: 'Mailgun error',
// 			request: messageData,
// 			error: (e as Error).message,
// 			stack: (e as Error).stack,
// 			status: 'error',
// 		});
// 		throw e;
// 	}
// }
