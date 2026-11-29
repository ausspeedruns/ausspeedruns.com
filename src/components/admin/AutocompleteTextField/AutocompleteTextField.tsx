"use client";

import {
	FieldDescription,
	FieldError,
	FieldLabel,
	RenderCustomComponent,
	useField,
	useTranslation,
} from "@payloadcms/ui";
import type { TextFieldClientProps, Validate } from "payload";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

import styles from "./AutocompleteTextField.module.css";
import { filterSuggestions } from "./filterSuggestions.ts";

function resolveText(value: Record<string, string> | string | undefined, language: string): string | undefined {
	if (!value) return undefined;
	if (typeof value === "string") return value;
	return value[language] ?? value.en ?? Object.values(value)[0];
}

export type AutocompleteTextFieldProps = TextFieldClientProps & {
	suggestions?: readonly string[];
};

/** Text field with Payload-styled combobox suggestions that still allows arbitrary freeform values. */
export const AutocompleteTextField = ({
	field,
	path: pathFromProps,
	readOnly,
	suggestions = [],
	validate,
}: AutocompleteTextFieldProps) => {
	const { label, required, localized, admin } = field;
	const { i18n } = useTranslation();
	const listboxId = useId();
	const inputRef = useRef<HTMLInputElement>(null);
	const blurTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
		};
	}, []);

	const memoizedValidate: Validate = useCallback(
		(value, options) =>
			typeof validate === "function" ? validate(value, { ...options, required } as never) : true,
		[validate, required],
	);

	const {
		customComponents: { AfterInput, BeforeInput, Description, Error, Label } = {},
		disabled,
		path,
		setValue,
		showError,
		value,
	} = useField<string>({ potentiallyStalePath: pathFromProps, validate: memoizedValidate });

	const isReadOnly = Boolean(readOnly || disabled);
	const stringValue = value ?? "";

	const [isOpen, setIsOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(-1);

	const filtered = useMemo(() => filterSuggestions(suggestions, stringValue), [suggestions, stringValue]);
	const showMenu = !isReadOnly && isOpen && filtered.length > 0;
	const clampedActiveIndex = activeIndex >= filtered.length ? -1 : activeIndex;

	const selectSuggestion = useCallback(
		(suggestion: string) => {
			setValue(suggestion);
			setIsOpen(false);
			setActiveIndex(-1);
		},
		[setValue],
	);

	const handleFocus = useCallback(() => {
		if (blurTimeoutRef.current) {
			clearTimeout(blurTimeoutRef.current);
			blurTimeoutRef.current = null;
		}
		if (!isReadOnly) {
			setIsOpen(true);
		}
	}, [isReadOnly]);

	const handleBlur = useCallback(() => {
		// Delay close slightly so mouse click on an option registers cleanly
		blurTimeoutRef.current = setTimeout(() => {
			setIsOpen(false);
			setActiveIndex(-1);
		}, 100);
	}, []);

	const handleChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			setValue(e.target.value);
			setIsOpen(true);
			setActiveIndex(-1);
		},
		[setValue],
	);

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent<HTMLInputElement>) => {
			if (isReadOnly) return;

			if (e.key === "ArrowDown") {
				e.preventDefault();
				if (!isOpen) {
					setIsOpen(true);
					setActiveIndex(filtered.length > 0 ? 0 : -1);
				} else if (filtered.length > 0) {
					setActiveIndex((prev) => (prev + 1) % filtered.length);
				}
				return;
			}

			if (e.key === "ArrowUp") {
				e.preventDefault();
				if (!isOpen) {
					setIsOpen(true);
					setActiveIndex(filtered.length > 0 ? filtered.length - 1 : -1);
				} else if (filtered.length > 0) {
					setActiveIndex((prev) => (prev <= 0 ? filtered.length - 1 : prev - 1));
				}
				return;
			}

			if (e.key === "Enter" && showMenu && clampedActiveIndex >= 0) {
				e.preventDefault();
				selectSuggestion(filtered[clampedActiveIndex]!);
				return;
			}

			if (e.key === "Escape" && isOpen) {
				e.preventDefault();
				setIsOpen(false);
				setActiveIndex(-1);
			}
		},
		[clampedActiveIndex, filtered, isOpen, isReadOnly, selectSuggestion, showMenu],
	);

	const toggleMenu = useCallback(() => {
		if (isReadOnly) return;
		setIsOpen((prev) => {
			const next = !prev;
			if (next) inputRef.current?.focus();
			return next;
		});
		setActiveIndex(-1);
	}, [isReadOnly]);

	const placeholder = resolveText(admin?.placeholder, i18n.language);
	const fieldClasses = [
		"field-type",
		"text",
		styles.field,
		admin?.className,
		showError && "error",
		isReadOnly && "read-only",
	]
		.filter(Boolean)
		.join(" ");

	const activeDescendant = showMenu && clampedActiveIndex >= 0 ? `${listboxId}-opt-${clampedActiveIndex}` : undefined;

	return (
		<div
			className={fieldClasses}
			style={
				{
					...admin?.style,
					...(admin?.width ? { "--field-width": admin.width } : { flex: "1 1 auto" }),
				} as React.CSSProperties
			}
		>
			<RenderCustomComponent
				CustomComponent={Label}
				Fallback={<FieldLabel label={label} localized={localized} path={path} required={required} />}
			/>
			<div className="field-type__wrap">
				<RenderCustomComponent CustomComponent={Error} Fallback={<FieldError path={path} showError={showError} />} />
				{BeforeInput}
				<div className={styles.inputWrap}>
					<input
						ref={inputRef}
						id={`field-${path.replace(/\./g, "__")}`}
						name={path}
						type="text"
						role="combobox"
						autoComplete="off"
						aria-autocomplete="list"
						aria-expanded={showMenu}
						aria-controls={listboxId}
						aria-activedescendant={activeDescendant}
						disabled={isReadOnly}
						placeholder={placeholder}
						value={stringValue}
						onChange={handleChange}
						onFocus={handleFocus}
						onBlur={handleBlur}
						onKeyDown={handleKeyDown}
					/>
					{suggestions.length > 0 && (
						<button
							type="button"
							tabIndex={-1}
							className={styles.chevron}
							data-open={showMenu}
							disabled={isReadOnly}
							aria-label={showMenu ? "Hide suggestions" : "Show suggestions"}
							onMouseDown={(e) => {
								e.preventDefault();
								toggleMenu();
							}}
						>
							<svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
								<path
									d="M6 8l4 4 4-4"
									stroke="currentColor"
									strokeWidth="1.5"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</button>
					)}
					{showMenu && (
						<ul id={listboxId} role="listbox" className={styles.menu}>
							{filtered.map((item, index) => {
								const isSelected = item === stringValue;
								const isActive = index === clampedActiveIndex;
								return (
									<li
										key={item}
										id={`${listboxId}-opt-${index}`}
										role="option"
										aria-selected={isSelected}
										data-active={isActive}
										className={styles.option}
										onMouseEnter={() => setActiveIndex(index)}
										onMouseDown={(e) => {
											e.preventDefault();
											selectSuggestion(item);
										}}
									>
										{item}
									</li>
								);
							})}
						</ul>
					)}
				</div>
				{AfterInput}
				<RenderCustomComponent
					CustomComponent={Description}
					Fallback={<FieldDescription description={admin?.description} path={path} />}
				/>
			</div>
		</div>
	);
};

export default AutocompleteTextField;
