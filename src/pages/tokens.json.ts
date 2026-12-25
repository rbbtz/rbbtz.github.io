import tokens from '../../tokens/portfolio.tokens.json';
export const GET = () => new Response(JSON.stringify(tokens, null, 2));
