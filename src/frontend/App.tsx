import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import Routes from './Routes.jsx';
import { PolarisProvider, QueryProvider } from './components/index.js';
// import { NavMenu } from '@shopify/app-bridge-react';

export default function App() {
	// Any .tsx or .jsx files in /pages will become a route
	// See documentation for <Routes /> for more info
	const pages = import.meta.glob('./pages/**/!(*.test.[jt]sx)*.([jt]sx)', {
		eager: true,
	});
	return (
		<PolarisProvider>
			<BrowserRouter>
				<QueryProvider>
					{/* <NavMenu>
						<a href="/" rel="home" />
						<a href="/pagename">Page name</a>
					</NavMenu> */}
					<Routes pages={pages} />
				</QueryProvider>
			</BrowserRouter>
		</PolarisProvider>
	);
}
