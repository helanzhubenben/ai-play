import { create } from 'zustand';
import { GameState, GameRule, Agent, Item, Message } from './types';

interface GameStore extends GameState {
    // Actions
    addRule: (rule: string) => void;
    removeRule: (id: string) => void;
    toggleRule: (id: string) => void;

    addAgent: (agent: Omit<Agent, 'id' | 'inventory'>) => void;
    removeAgent: (id: string) => void;
    updateAgentInventory: (agentId: string, item: Item) => void;

    addItem: (item: Omit<Item, 'id'>) => void;
    removeItem: (id: string) => void;

    addMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;

    setPlaying: (isPlaying: boolean) => void;
    resetGame: () => void;

    // Global Settings
    apiKeys: Record<string, string>;
    setGlobalApiKey: (provider: string, key: string) => void;

    selectedAgentId: string | null;
    setSelectedAgentId: (id: string | null) => void;
}

export const useGameStore = create<GameStore>((set) => ({
    rules: [],
    agents: [],
    items: [],
    messages: [],
    isPlaying: false,
    turnCount: 0,
    apiKeys: {},

    addRule: (content) => set((state) => ({
        rules: [...state.rules, { id: crypto.randomUUID(), content, isActive: true }]
    })),

    removeRule: (id) => set((state) => ({
        rules: state.rules.filter(r => r.id !== id)
    })),

    toggleRule: (id) => set((state) => ({
        rules: state.rules.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r)
    })),

    addAgent: (agentData) => set((state) => ({
        agents: [...state.agents, {
            ...agentData,
            id: crypto.randomUUID(),
            inventory: []
        }]
    })),

    removeAgent: (id) => set((state) => ({
        agents: state.agents.filter(a => a.id !== id)
    })),

    updateAgentInventory: (agentId, item) => set((state) => ({
        agents: state.agents.map(a =>
            a.id === agentId
                ? { ...a, inventory: [...a.inventory, item] }
                : a
        )
    })),

    addItem: (itemData) => set((state) => ({
        items: [...state.items, { ...itemData, id: crypto.randomUUID() }]
    })),

    removeItem: (id) => set((state) => ({
        items: state.items.filter(i => i.id !== id)
    })),

    addMessage: (msg) => set((state) => ({
        messages: [...state.messages, {
            ...msg,
            id: crypto.randomUUID(),
            timestamp: Date.now()
        }]
    })),

    setPlaying: (isPlaying) => set({ isPlaying }),

    resetGame: () => set({
        messages: [],
        turnCount: 0,
        isPlaying: false
    }),

    setGlobalApiKey: (provider, key) => set((state) => ({
        apiKeys: { ...state.apiKeys, [provider]: key }
    })),

    selectedAgentId: null,
    setSelectedAgentId: (id) => set({ selectedAgentId: id })
}));
