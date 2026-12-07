import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	OPENAI_API_KEY: {
		schema: (value) => {
			if (!value) throw new Error('OPENAI_API_KEY is required');
			return value;
		}
	},
	GROQ_API_KEY: {
		schema: (value) => {
			if (!value) throw new Error('GROQ_API_KEY is required');
			return value;
		}
	}
});
