import { GROQ_API_KEY } from '$app/env/private';
import { createGroq } from '@ai-sdk/groq';
import {
	streamText,
	convertToModelMessages,
	createUIMessageStreamResponse,
	toUIMessageStream
} from 'ai';
import type { RequestHandler } from './$types';

// Initialize the Groq client with your server-side API key
const groq = createGroq({
	apiKey: GROQ_API_KEY
});

// Handle incoming POST requests to this chat API route
export const POST: RequestHandler = async ({ request }: Parameters<RequestHandler>[0]) => {
	try {
		// Extract the chat history array from the request body
		const { messages } = await request.json();

		// Stream a text response from the Groq model using formatted messages
		// NB: openai/gpt-oss-120b & openai/gpt-oss-20b: 30 requests/min, 1,000 requests/day,
		// 8,000 tokens/min, and 200,000 tokens/day.
		const result = streamText({
			model: groq('openai/gpt-oss-120b'),
			messages: await convertToModelMessages(messages)
		});

		// Convert the raw AI stream into an HTTP response compatible with frontend UI hooks
		return createUIMessageStreamResponse({
			stream: toUIMessageStream({ stream: result.stream })
		});
	} catch (error) {
		// Log server errors and return a 500 JSON response to the client
		console.error('Error in chat API:', error);
		return new Response(JSON.stringify({ error: 'Failed to process request' }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' }
		});
	}
};

// import { GROQ_API_KEY } from '$app/env/private';
// import { groq } from '@ai-sdk/groq';
// import { streamText } from 'ai';
// import type { RequestHandler } from './$types';

// // Log the API key for debugging (remove in production)
// console.log('GROQ_API_KEY loaded:', !!GROQ_API_KEY);

// export const POST: RequestHandler = async ({ request }) => {
// 	try {
// 		const { messages } = await request.json();

// 		const result = streamText({
// 			model: groq('llama-3.3-70b-versatile'),
// 			messages
// 		});

// 		console.log('Streaming result:', result); // Log the result for debugging

// 		return result.toDataStreamResponse();
// 		// return result.toDataStreamResponse();
// 	} catch (error) {
// 		console.error('Error in chat API:', error);
// 		return new Response(JSON.stringify({ error: 'Failed to process request' }), {
// 			status: 500,
// 			headers: { 'Content-Type': 'application/json' }
// 		});
// 	}
// };
