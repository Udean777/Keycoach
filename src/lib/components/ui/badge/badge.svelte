<script lang="ts" module>
	import { type VariantProps, tv } from "tailwind-variants";

	export const badgeVariants = tv({
		base: "inline-flex min-h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-[var(--radius-badge)] border px-2 py-0.5 font-mono text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] [&>svg]:pointer-events-none [&>svg]:size-3.5",
		variants: {
			variant: {
				default: "border-[var(--border-control)] bg-[var(--surface)] text-[var(--ink)]",
				mastery: "border-[var(--core-mastery)]/40 bg-[var(--core-mastery-soft)] text-[var(--core-mastery)]",
				signal: "border-[var(--signal-stem)]/40 bg-[var(--signal-soft)] text-[var(--signal-text)]",
				secondary: "border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--ink-muted)]",
				destructive: "border-[var(--core-error)]/40 bg-[var(--core-error-soft)] text-[var(--core-error)]",
				outline: "border-[var(--border-control)] bg-transparent text-[var(--ink-muted)]",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	});

	export type BadgeVariant = VariantProps<typeof badgeVariants>["variant"];
</script>

<script lang="ts">
	import { cn, type WithElementRef } from "$lib/utils.js";
	import type { HTMLAnchorAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		href,
		class: className,
		variant = "default",
		children,
		...restProps
	}: WithElementRef<HTMLAnchorAttributes> & {
		variant?: BadgeVariant;
	} = $props();
</script>

<svelte:element
	this={href ? "a" : "span"}
	bind:this={ref}
	data-slot="badge"
	{href}
	class={cn(badgeVariants({ variant }), className)}
	{...restProps}
>
	{@render children?.()}
</svelte:element>
