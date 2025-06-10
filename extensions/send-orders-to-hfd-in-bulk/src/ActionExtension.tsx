import {
	AdminAction,
	BlockStack,
	Button,
	Text,
	reactExtension,
} from '@shopify/ui-extensions-react/admin';
import { useSendToHFD } from './hooks/useSendToHFD.js';

// The target used here must match the target used in the extension's toml file (./shopify.extension.toml)
const TARGET = 'admin.order-index.selection-action.render';

export default reactExtension(TARGET, () => <App />);

function App() {
	const { isLoading, isSuccess, error, sendOrdersInBulk } = useSendToHFD();

	return (
		<AdminAction
			primaryAction={
				!isSuccess && (
					<Button onPress={sendOrdersInBulk}>Send orders to HFD</Button>
				)
			}
			secondaryAction={
				!isSuccess && (
					<Button onPress={() => sendOrdersInBulk(true)}>
						Send orders to HFD and fulfill
					</Button>
				)
			}
		>
			<BlockStack>
				{error ? (
					<Text>Error: {error}</Text>
				) : isLoading ? (
					<Text>Sending orders to HFD...</Text>
				) : isSuccess ? (
					<Text>Orders started to send to HFD. You can close this window.</Text>
				) : (
					<Text>Submit sending orders</Text>
				)}
			</BlockStack>
		</AdminAction>
	);
}
