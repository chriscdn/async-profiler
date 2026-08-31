import { isNumber } from "@chriscdn/to-number";
import { createContext } from "@chriscdn/with-context";
import fs from "fs/promises";
import path from "path";
//#region src/profile-context.ts
const { withContext, inject, injectOrThrow } = createContext();
//#endregion
//#region src/index.ts
const ProfileRoot = (cb, { enabled, onCompletion }) => {
	if (enabled) return async (...args) => {
		console.warn("@chriscdn/async-profiler enabled");
		const name = "root";
		const children = [];
		const start = performance.now();
		const data = await withContext({
			children,
			rootStart: start
		}, () => cb(...args));
		const end = performance.now();
		const profileContext = {
			name,
			duration: end - start,
			start: start - start,
			end: end - start,
			children,
			context: {}
		};
		onCompletion?.(profileContext);
		return data;
	};
	else return cb;
};
const ProfileAsync = (cb, { name, meta }) => {
	return async (...args) => {
		const injectedValues = inject();
		const parentChildren = injectedValues?.children;
		const rootStart = injectedValues?.rootStart;
		if (Array.isArray(parentChildren) && isNumber(rootStart)) {
			const children = [];
			const start = performance.now() - rootStart;
			const data = await withContext({
				children,
				rootStart
			}, () => cb(...args));
			const end = performance.now() - rootStart;
			parentChildren.push({
				name,
				duration: end - start,
				start,
				end,
				context: {
					args,
					meta
				},
				children
			});
			return data;
		} else return cb(...args);
	};
};
const GenerateHTML = async (profile, filePath) => {
	const templateFilePath = path.resolve(import.meta.dirname, "./html-template/index.html");
	const output = (await fs.readFile(templateFilePath, "utf-8")).replace("/* __BENCHMARK_DATA__ */", JSON.stringify(profile));
	await fs.writeFile(filePath, output, "utf-8");
};
//#endregion
export { GenerateHTML, ProfileAsync, ProfileRoot };

//# sourceMappingURL=index.mjs.map