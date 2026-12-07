<script lang="ts">
	// The API surface (messages, sendMessage, status, etc.) is largely the same as React's useChat,
	// just wrapped in a class that leverages Svelte 5's $state runes for automatic reactivity.

	// // @ts-expect-error The installed package declaration is not recognized as a module.
	// import { Chat } from '@ai-sdk/svelte';

	// let input = $state('');

	// const chat = new Chat({});

	// let messageContainer;

	import { tick } from 'svelte';
	// @ts-expect-error The installed package declaration is not recognized as a module.
	import { Chat } from '@ai-sdk/svelte';

	let input = $state('');
	const chat = new Chat({});

	let messageContainer: HTMLDivElement | undefined = $state();

	const NEAR_BOTTOM = 80; // px from the bottom that still counts as "reading the latest text"

	function scrollToBottom() {
		messageContainer?.scrollTo({ top: messageContainer.scrollHeight });
	}

	// Streaming edits the last message's text in place, so the effect has to read that text
	// (not just chat.messages) for Svelte to re-run it on every chunk.
	const streamedSize = $derived(
		chat.messages
			.at(-1)
			?.parts.reduce((n, part) => n + (part.type === 'text' ? part.text.length : 0), 0) ?? 0
	);

	// $effect.pre runs BEFORE Svelte updates the DOM, so it sees where the reader was before this
	// chunk arrived. At the bottom: follow the new text. Scrolled up: leave them alone.
	$effect.pre(() => {
		const el = messageContainer;
		if (!el) return;
		chat.messages.length; // a new message was added
		streamedSize; // the last message grew
		const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM;
		if (atBottom) void tick().then(scrollToBottom);
	});
</script>

<!-- <main class="mx-auto h-full max-w-2xl border bg-white p-6"> -->
<main class="mx-auto flex h-dvh max-w-2xl flex-col border bg-white p-6">
	<div class="mt-6 text-center">
		<h1 class="mb-4 text-3xl font-bold text-blue-500">WQ-AI ChatBot</h1>
	</div>

	<div class="mb-4 h-[85%] overflow-y-auto border-b pb-4" bind:this={messageContainer}>
		<ul class="min-h-0 flex-1 space-y-4 overflow-y-auto">
			<!-- <ul class="min-h-0 flex-1 space-y-4 overflow-y-auto"> -->
			{#each chat.messages as message (message.id)}
				<div class="flex items-end {message.role === 'user' ? 'flex-row-reverse' : ''}">
					<div
						class="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-gray-100 text-xs font-bold {message.role ===
						'user'
							? 'ml-2'
							: 'mr-2'}"
					>
						{message.role === 'user' ? 'Me' : 'WQAI'}
					</div>

					<li
						class="rounded-lg p-4 shadow-md transition-colors duration-300 ease-in-out
				            {message.role === 'user'
							? 'self-end bg-blue-500 text-white'
							: 'self-start bg-gray-100 text-gray-800'}"
					>
						<div class="flex items-center">
							<!-- <span>{message.content}</span> -->
							{#each message.parts as part}
								{#if part.type === 'text'}
									{part.text}
								{/if}
							{/each}
						</div>
					</li>
				</div>
			{/each}
		</ul>
	</div>

	<form
		class="flex items-center space-x-2"
		// onsubmit={(e) => {
		// 	e.preventDefault();
		// 	// prefix with `void` to signal intentional fire-and-forget
		// 	void chat.sendMessage({ text: input });
		// 	input = '';
		// }}
		onsubmit={(e) => {
			e.preventDefault();
			void chat.sendMessage({ text: input });
			input = '';
			void tick().then(scrollToBottom); // always jump down when you send, even if scrolled up
		}}
	>
		<input
			bind:value={input}
			class="grow rounded-full border p-3 shadow focus:border-blue-300 focus:ring focus:outline-none"
			placeholder="Type your message..."
		/>

		<button
			type="submit"
			class="cursor-pointer rounded-full bg-blue-600 px-5 py-2 text-white shadow-md transition-colors duration-300 ease-in-out hover:bg-blue-700"
		>
			Send
		</button>
	</form>
</main>
