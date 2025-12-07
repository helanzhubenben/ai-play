import { Agent, GameAction, GameState, Item } from './types';
import { useGameStore } from './store';

const SYSTEM_PROMPT_TEMPLATE = `
You are an AI agent in a multi-agent game.
Your Name: {name}
Your Personality: {personality}
Your Special Skill: {skill}

Game Rules:
{rules}

Your Inventory:
{inventory}

Other Agents:
{agents}

Full Game History:
{history}

Instructions:
Decide on your next move (optional: based on your personality if defined), the current situation, and the game rules.
If you decide the next move, you must clearly declare what's your next move.
You can perform one of the following actions:
1. TALK: Say something to the group or a specific agent.
2. USE_ITEM: Use an item from your inventory if defined.
3. CUSTOM: Perform a custom action, especially if it relates to your Skill.
4. THINK: Think about your next move.
5. REPLY: Reply to a message sent to you.


Output Format:
You MUST respond with a valid JSON object in the following format. Do not include markdown formatting like \`\`\`json.
{
    "type": "TALK" | "USE_ITEM" | "CUSTOM",
    "payload": {
        "text": "Your message here" // For TALK
        "itemId": "Item ID" // For USE_ITEM
        "details": "Action details" // For CUSTOM
    },
    "description": "A third-person description of what you are doing (e.g., '{name} shouts loudly.')"
}
`;

export class AIService {
    private static getApiKey(agent: Agent): string | undefined {
        if (agent.llmConfig?.apiKey) {
            return agent.llmConfig.apiKey;
        }
        const globalKeys = useGameStore.getState().apiKeys;
        return globalKeys[agent.llmConfig?.provider || ''];
    }

    private static buildPrompt(agent: Agent, gameState: GameState): string {
        const rules = gameState.rules.filter(r => r.isActive).map(r => `- ${r.content}`).join('\n') || "No specific rules.";

        const inventory = agent.inventory.length > 0
            ? agent.inventory.map(i => `- ${i.name} (ID: ${i.id}): ${i.description}`).join('\n')
            : "Empty";

        const otherAgents = gameState.agents
            .filter(a => a.id !== agent.id)
            .map(a => `- ${a.name} (${a.personality})`)
            .join('\n') || "None";

        const relevantMessages = gameState.messages.filter(msg => {
            const isSystem = msg.source === 'System';
            const isMe = msg.source === agent.id;
            const isToMe = msg.targetAgentId === agent.id;
            // Only include System messages, messages from myself, or messages directed to me.
            // This isolates conversations so agents don't see each other's chats with the user.
            return isSystem || isMe || isToMe;
        });

        const recentHistory = relevantMessages.map(m => {
            const sourceName = gameState.agents.find(a => a.id === m.source)?.name || m.source;
            return `${sourceName}: ${m.content}`;
        }).join('\n') || "Game just started.";

        return SYSTEM_PROMPT_TEMPLATE
            .replace('{name}', agent.name)
            .replace('{personality}', agent.personality)
            .replace('{skill}', agent.skill)
            .replace('{rules}', rules)
            .replace('{inventory}', inventory)
            .replace('{agents}', otherAgents)
            .replace('{history}', recentHistory);
    }

    static async processTurn(agent: Agent, gameState: GameState): Promise<GameAction> {
        const provider = agent.llmConfig?.provider;
        const apiKey = this.getApiKey(agent);

        if (!apiKey && provider !== 'mock') {
            return {
                type: 'TALK',
                payload: { text: "I need an API key to think!" },
                description: `${agent.name} looks confused (Missing API Key).`
            };
        }

        try {
            let responseJson: any;

            if (provider === 'openai') {
                responseJson = await this.callOpenAI(agent, apiKey!, gameState);
            } else if (provider === 'deepseek') {
                responseJson = await this.callDeepSeek(agent, apiKey!, gameState);
            } else if (provider === 'moonshot') {
                responseJson = await this.callMoonshot(agent, apiKey!, gameState);
            } else if (provider === 'doubao') {
                responseJson = await this.callDoubao(agent, apiKey!, gameState);
            } else if (provider === 'qwen') {
                responseJson = await this.callQwen(agent, apiKey!, gameState);
            } else if (provider === 'gemini') {
                responseJson = await this.callGemini(agent, apiKey!, gameState);
            } else if (provider === 'claude') {
                responseJson = await this.callClaude(agent, apiKey!, gameState);
            } else if (provider === 'grok') {
                responseJson = await this.callGrok(agent, apiKey!, gameState);
            } else {
                // Fallback to mock for others or explicit mock
                return this.generateMockAction(agent);
            }

            // Validate and sanitize response
            if (!responseJson.type || !responseJson.payload || !responseJson.description) {
                throw new Error("Invalid JSON structure from LLM");
            }

            return {
                type: responseJson.type,
                payload: responseJson.payload,
                description: responseJson.description
            };

        } catch (error) {
            console.error(`Error processing turn for ${agent.name}:`, error);
            return {
                type: 'TALK',
                payload: { text: "..." },
                description: `${agent.name} seems lost in thought (Error: ${error instanceof Error ? error.message : 'Unknown'}).`
            };
        }
    }

    private static async callDeepSeek(agent: Agent, apiKey: string, gameState: GameState): Promise<any> {
        const prompt = this.buildPrompt(agent, gameState);

        const response = await fetch('https://api.deepseek.com/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: agent.llmConfig?.model || 'deepseek-chat',
                messages: [
                    { role: 'system', content: prompt },
                    { role: 'user', content: "Think about your next action. reply your action and Confirm your next move if requested." }
                ],
                temperature: 1.0,
                response_format: { type: 'json_object' }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`DeepSeek API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        const content = data.choices[0].message.content;
        return JSON.parse(content);
    }

    private static async callMoonshot(agent: Agent, apiKey: string, gameState: GameState): Promise<any> {
        const prompt = this.buildPrompt(agent, gameState);

        // Moonshot (Kimi) API is OpenAI compatible
        const response = await fetch('https://api.moonshot.cn/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: agent.llmConfig?.model || 'kimi-k2-thinking',
                messages: [
                    { role: 'system', content: prompt },
                    { role: 'user', content: "Think about your next action. reply your action and Confirm your next move if requested." }
                ],
                temperature: 1.0,
                // Moonshot might not support response_format: { type: 'json_object' } explicitly in all models, 
                // but we instructed it in the prompt.
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Moonshot API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        let content = data.choices[0].message.content;

        // Clean up markdown code blocks if present
        content = content.replace(/```json\n?|\n?```/g, '').trim();

        return JSON.parse(content);
    }

    private static async callDoubao(agent: Agent, apiKey: string, gameState: GameState): Promise<any> {
        const prompt = this.buildPrompt(agent, gameState);

        // Doubao API (Volcengine Ark)
        const response = await fetch('https://ark.cn-beijing.volces.com/api/v3/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: agent.llmConfig?.model || 'doubao-seed-1-6-251015',
                messages: [
                    { role: 'system', content: prompt },
                    { role: 'user', content: "Think about your next action. reply your action and Confirm your next move if requested." }
                ],
                // Doubao specific parameters can be added here if needed
                // reasoning_effort: "medium", // Optional based on model
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Doubao API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        let content = data.choices[0].message.content;

        // Clean up markdown code blocks if present
        content = content.replace(/```json\n?|\n?```/g, '').trim();

        return JSON.parse(content);
    }

    private static async callQwen(agent: Agent, apiKey: string, gameState: GameState): Promise<any> {
        const prompt = this.buildPrompt(agent, gameState);

        // Alibaba Cloud Bailian (DashScope) - OpenAI Compatible
        const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: agent.llmConfig?.model || 'qwen3-max',
                messages: [
                    { role: 'system', content: prompt },
                    { role: 'user', content: "Think about your next action. reply your action and Confirm your next move if requested." }
                ],
                temperature: 1.0,
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Qwen API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        let content = data.choices[0].message.content;

        // Clean up markdown code blocks if present
        content = content.replace(/```json\n?|\n?```/g, '').trim();

        return JSON.parse(content);
    }

    private static async callGemini(agent: Agent, apiKey: string, gameState: GameState): Promise<any> {
        const prompt = this.buildPrompt(agent, gameState);
        const model = agent.llmConfig?.model || 'gemini-2.5-pro';

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{ text: prompt }]
                },
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: "Think about your next action. reply your action and Confirm your next move if requested." }]
                    }
                ],
                generationConfig: {
                    responseMimeType: "application/json"
                }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Gemini API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        let content = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!content) {
            throw new Error("Gemini API returned no content");
        }

        // Clean up markdown code blocks if present
        content = content.replace(/```json\n?|\n?```/g, '').trim();

        return JSON.parse(content);
    }

    private static async callClaude(agent: Agent, apiKey: string, gameState: GameState): Promise<any> {
        const prompt = this.buildPrompt(agent, gameState);

        // Claude API (via yibuapi.com proxy)
        // Using Anthropic /messages format as requested
        const response = await fetch('https://yibuapi.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: agent.llmConfig?.model || 'claude-4-sonnet',
                max_tokens: 4000,
                system: prompt,
                messages: [
                    { role: 'user', content: "Think about your next action. reply your action and Confirm your next move if requested." }
                ]
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Claude API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        let content = data.content[0].text;

        // Clean up markdown code blocks if present
        content = content.replace(/```json\n?|\n?```/g, '').trim();

        return JSON.parse(content);
    }

    private static async callGrok(agent: Agent, apiKey: string, gameState: GameState): Promise<any> {
        const prompt = this.buildPrompt(agent, gameState);

        // Grok API (via yibuapi.com proxy)
        // User reports using /v1/messages endpoint which implies Anthropic format response,
        // but we also support OpenAI format just in case.
        const response = await fetch('https://yibuapi.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'anthropic-version': '2023-06-01' // Add this just in case it's needed for /v1/messages
            },
            body: JSON.stringify({
                model: agent.llmConfig?.model || 'grok-4',
                max_tokens: 4000, // Anthropic usually requires this
                messages: [
                    { role: 'system', content: prompt },
                    { role: 'user', content: "Think about your next action. reply your action and Confirm your next move if requested." }
                ],
                temperature: 1.0,
                // response_format: { type: 'json_object' } // Removed as it caused 500 errors
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Grok API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        console.log("Grok API Response:", JSON.stringify(data, null, 2));

        let content: string;

        if (data.choices && data.choices.length > 0 && data.choices[0].message) {
            // OpenAI Format
            content = data.choices[0].message.content;
        } else if (data.content && Array.isArray(data.content) && data.content.length > 0) {
            // Anthropic Format
            content = data.content[0].text;
        } else if (data.error) {
            throw new Error(`Grok API Returned Error: ${data.error.message || JSON.stringify(data.error)}`);
        } else {
            throw new Error(`Unknown Grok API Response format: ${JSON.stringify(data)}`);
        }

        // Clean up markdown code blocks if present
        content = content.replace(/```json\n?|\n?```/g, '').trim();

        return JSON.parse(content);
    }

    private static async callOpenAI(agent: Agent, apiKey: string, gameState: GameState): Promise<any> {
        const prompt = this.buildPrompt(agent, gameState);

        // OpenAI API (via yibu.pro proxy - fallback domain)
        const response = await fetch('https://yibu.pro/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: agent.llmConfig?.model || 'gpt-4',
                messages: [
                    { role: 'system', content: prompt },
                    { role: 'user', content: "Think about your next action. reply your action and Confirm your next move if requested." }
                ],
                temperature: 1.0,
                response_format: { type: 'json_object' }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`OpenAI API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        const content = data.choices[0].message.content;
        return JSON.parse(content);
    }

    private static generateMockAction(agent: Agent): GameAction {
        const templates = [
            "I am just a simulation.",
            "Thinking... (Mock Mode)",
            "Waiting for real intelligence."
        ];
        const content = templates[Math.floor(Math.random() * templates.length)];
        return {
            type: 'TALK',
            payload: { text: content },
            description: `${agent.name} says something generic.`
        };
    }
}
