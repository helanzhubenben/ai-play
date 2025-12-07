export interface GameRule {
    id: string;
    content: string;
    isActive: boolean;
}

export interface Agent {
    id: string;
    name: string;
    avatar: string; // Emoji or URL
    personality: string;
    skill: string; // Special ability description
    inventory: Item[];
    color: string; // For UI distinction
    llmConfig?: {
        provider: 'openai' | 'gemini' | 'deepseek' | 'moonshot' | 'doubao' | 'claude' | 'grok' | 'qwen' | 'mock';
        model: string;
        apiKey?: string; // Optional, can use global key if not set
    };
}

export interface Item {
    id: string;
    name: string;
    description: string;
    icon: string; // Emoji
    effect?: string; // Description of effect
}

export type ActionType = 'TALK' | 'USE_ITEM' | 'CUSTOM';

export interface GameAction {
    type: ActionType;
    payload: any; // Flexible payload based on type
    description: string; // Human readable description of the action
}

export interface Message {
    id: string;
    source: string; // Agent ID or 'System' or 'User'
    targetAgentId?: string; // For whispers/private messages
    content: string; // Display text
    action?: GameAction; // The structured action that caused this message
    timestamp: number;
    isWhisper?: boolean;
}

export interface GameState {
    rules: GameRule[];
    agents: Agent[];
    items: Item[];
    messages: Message[];
    isPlaying: boolean;
    turnCount: number;
}
