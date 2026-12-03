<script lang="ts" module>
	import { type VariantProps, tv } from "tailwind-variants";
	import { cn, type WithElementRef } from "$lib/utils.js";
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";

	export const buttonVariants = tv({
		base: "group/button inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-key)] font-display font-bold select-none outline-none transition-[transform,box-shadow,background-color,border-color] duration-[70ms] ease-[var(--ease-press)] [-webkit-tap-highlight-color:transparent] [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:pointer-events-none disabled:opacity-55",
		variants: {
			variant: {
				default:
					"border-[1.5px] border-[var(--signal-stem)] bg-[var(--signal)] text-[var(--signal-fg)] shadow-[0_4px_0_0_var(--signal-stem)] [@media(hover:hover)]:hover:-translate-y-[1px] [@media(hover:hover)]:hover:shadow-[0_5px_0_0_var(--signal-stem)] active:translate-y-[3px] active:shadow-[0_1px_0_0_var(--signal-stem)]",
				mastery:
					"border-[1.5px] border-[var(--core-mastery-stem)] bg-[var(--core-mastery)] text-[var(--core-mastery-fg)] shadow-[0_4px_0_0_var(--core-mastery-stem)] [@media(hover:hover)]:hover:-translate-y-[1px] [@media(hover:hover)]:hover:shadow-[0_5px_0_0_var(--core-mastery-stem)] active:translate-y-[3px] active:shadow-[0_1px_0_0_var(--core-mastery-stem)]",
				outline:
					"border-[1.5px] border-[var(--border-control)] bg-[var(--surface-elevated)] text-[var(--ink)] shadow-[0_3px_0_0_var(--border-control)] [@media(hover:hover)]:hover:-translate-y-[1px] [@media(hover:hover)]:hover:shadow-[0_4px_0_0_var(--border-control)] active:translate-y-[2px] active:shadow-[0_1px_0_0_var(--border-control)]",
				secondary:
					"border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--ink)] [@media(hover:hover)]:hover:border-[var(--border-control)] active:translate-y-[1px]",
				ghost:
					"bg-transparent text-[var(--ink-muted)] [@media(hover:hover)]:hover:bg-[var(--surface)] [@media(hover:hover)]:hover:text-[var(--ink)] active:translate-y-[1px]",
				destructive:
					"border-[1.5px] border-[var(--core-error-stem)] bg-[var(--core-error)] text-[var(--core-error-fg)] shadow-[0_4px_0_0_var(--core-error-stem)] [@media(hover:hover)]:hover:-translate-y-[1px] [@media(hover:hover)]:hover:shadow-[0_5px_0_0_var(--core-error-stem)] active:translate-y-[3px] active:shadow-[0_1px_0_0_var(--core-error-stem)]",
				link:
					"h-auto min-h-0 px-0 py-0 text-[var(--ink-muted)] underline-offset-4 [@media(hover:hover)]:hover:text-[var(--ink)] [@media(hover:hover)]:hover:underline",
			},
			size: {
				default: "min-h-11 px-4 py-2 text-sm",
				xs: "min-h-8 px-2.5 py-1 text-xs [&_svg:not([class*='size-'])]:size-3.5",
				sm: "min-h-9 px-3 py-1.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
				lg: "min-h-12 px-6 py-2.5 text-sm sm:text-base",
				icon: "size-11 sm:size-10",
				"icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
				"icon-sm": "size-9",
				"icon-lg": "size-11",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	});

	export type ButtonVariant = VariantProps<typeof buttonVariants>["variant"];
	export type ButtonSize = VariantProps<typeof buttonVariants>["size"];

	export type ButtonProps = WithElementRef<HTMLButtonAttributes> &
		WithElementRef<HTMLAnchorAttributes> & {
			variant?: ButtonVariant;
			size?: ButtonSize;
		};
</script>

<script lang="ts">
	let {
		class: className,
		variant = "default",
		size = "default",
		ref = $bindable(null),
		href = undefined,
		type = "button",
		disabled,
		children,
		...restProps
	}: ButtonProps = $props();
</script>

{#if href}
	<a
		bind:this={ref}
		data-slot="button"
		class={cn(buttonVariants({ variant, size }), className)}
		href={disabled ? undefined : href}
		aria-disabled={disabled}
		role={disabled ? "link" : undefined}
		tabindex={disabled ? -1 : undefined}
		{...restProps}
	>
		{@render children?.()}
	</a>
{:else}
	<button
		bind:this={ref}
		data-slot="button"
		class={cn(buttonVariants({ variant, size }), className)}
		{type}
		{disabled}
		{...restProps}
	>
		{@render children?.()}
	</button>
{/if}
