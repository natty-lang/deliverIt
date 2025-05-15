import fs from 'node:fs';
const paths = [
	'./types/generated/admin/admin.generated.d.ts',
	'./types/generated/storefront/storefront.generated.d.ts',
];

for (const path of paths) {
	fs.readFile(path, 'utf8', (err, data) => {
		if (err) {
			throw err;
		} // Replace the import line to include .js
		const result = data
			.replace(
				/import\s+type\s+\*\s+as\s+AdminTypes\s+from\s+'\.\/admin\.types';/g,
				"import type * as AdminTypes from './admin.types.js';"
			)
			.replace(
				/import\s+type\s+\*\s+as\s+StorefrontTypes\s+from\s+['"]\.\/storefront\.types['"];/g,
				"import type * as StorefrontTypes from './storefront.types.js';"
			);

		fs.writeFile(path, result, 'utf8', (err) => {
			if (err) {
				throw err;
			}
			console.log(`Import paths at ${path} updated to include .js.`);
		});
	});
}
