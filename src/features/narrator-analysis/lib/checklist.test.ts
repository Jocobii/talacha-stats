import { describe, it, expect } from "vitest";
import { checklistStorageKey, messageId, parseChecked, toggleId } from "./checklist";

describe("checklistStorageKey", () => {
	it("no depende del orden de los equipos", () => {
		expect(checklistStorageKey("l", "x", "y")).toBe(checklistStorageKey("l", "y", "x"));
	});
	it("distingue ligas y cruces", () => {
		expect(checklistStorageKey("l1", "x", "y")).not.toBe(checklistStorageKey("l2", "x", "y"));
		expect(checklistStorageKey("l", "x", "y")).not.toBe(checklistStorageKey("l", "x", "z"));
	});
});

describe("messageId", () => {
	it("es estable sin importar el orden de los valores", () => {
		const one = messageId({ key: "k", values: { a: 1, z: "t" } });
		const two = messageId({ key: "k", values: { z: "t", a: 1 } });
		expect(one).toBe(two);
	});
	it("cambia si cambia un dato", () => {
		expect(messageId({ key: "k", values: { n: 1 } })).not.toBe(
			messageId({ key: "k", values: { n: 2 } }),
		);
	});
	it("distingue llaves distintas con los mismos valores", () => {
		expect(messageId({ key: "a", values: {} })).not.toBe(messageId({ key: "b", values: {} }));
	});
});

describe("parseChecked", () => {
	it("null, vacío o JSON roto → []", () => {
		expect(parseChecked(null)).toEqual([]);
		expect(parseChecked("")).toEqual([]);
		expect(parseChecked("{no")).toEqual([]);
	});
	it("ignora lo que no sea lista de textos", () => {
		expect(parseChecked('{"a":1}')).toEqual([]);
		expect(parseChecked('["a",2,null,"b"]')).toEqual(["a", "b"]);
	});
});

describe("toggleId", () => {
	it("agrega y quita sin mutar", () => {
		const base = ["a"];
		expect(toggleId(base, "b")).toEqual(["a", "b"]);
		expect(toggleId(base, "a")).toEqual([]);
		expect(base).toEqual(["a"]);
	});
});
