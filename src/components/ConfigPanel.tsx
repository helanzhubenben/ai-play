import React, { useState } from 'react';
import { useGameStore } from '@/lib/store';
import { Plus, Trash2, User, ScrollText, Package, Settings } from 'lucide-react';

export default function ConfigPanel() {
    const {
        rules, addRule, removeRule,
        agents, addAgent, removeAgent,
        items, addItem, removeItem
    } = useGameStore();

    const [newRule, setNewRule] = useState('');
    const [newAgentName, setNewAgentName] = useState('');
    const [newAgentPersona, setNewAgentPersona] = useState('');
    const [newAgentSkill, setNewAgentSkill] = useState('');
    const [newItemName, setNewItemName] = useState('');
    const [isAddingRule, setIsAddingRule] = useState(false);

    // LLM State
    const [llmProvider, setLlmProvider] = useState<'mock' | 'openai' | 'gemini' | 'deepseek' | 'moonshot' | 'doubao' | 'claude' | 'grok' | 'qwen'>('mock');
    const [apiKey, setApiKey] = useState('');

    const handleAddRule = () => {
        if (newRule.trim()) {
            addRule(newRule);
            setNewRule('');
            setIsAddingRule(false);
        }
    };

    const handleAddAgent = () => {
        if (newAgentName.trim()) {
            addAgent({
                name: newAgentName,
                personality: newAgentPersona || 'Neutral',
                skill: newAgentSkill || 'None',
                avatar: '🤖',
                color: `hsl(${Math.random() * 360}, 70%, 50%)`,
                llmConfig: {
                    provider: llmProvider,
                    model: llmProvider === 'openai' ? 'gpt-4'
                        : llmProvider === 'gemini' ? 'gemini-2.5-pro'
                            : llmProvider === 'deepseek' ? 'deepseek-chat'
                                : llmProvider === 'moonshot' ? 'kimi-k2-thinking'
                                    : llmProvider === 'doubao' ? 'doubao-seed-1-6-251015'
                                        : llmProvider === 'claude' ? 'claude-4-sonnet'
                                            : llmProvider === 'grok' ? 'grok-4'
                                                : llmProvider === 'qwen' ? 'qwen3-max'
                                                    : 'mock',
                    apiKey: apiKey
                }
            });
            setNewAgentName('');
            setNewAgentPersona('');
            setNewAgentSkill('');
            setApiKey('');
        }
    };

    const handleAddItem = () => {
        if (newItemName.trim()) {
            addItem({
                name: newItemName,
                description: 'A mysterious item',
                icon: '📦'
            });
            setNewItemName('');
        }
    };

    return (
        <div className="h-full overflow-y-auto custom-scrollbar p-3 bg-slate-900 text-slate-100 border-r border-slate-700 w-60 min-w-[15rem] max-w-[15rem] flex-shrink-0 overflow-x-hidden">
            <h2 className="text-lg font-bold mb-4 text-purple-400">Game Setup</h2>

            {/* Rules Section */}
            <section className="mb-8">
                <h3 className="flex items-center gap-2 font-semibold mb-3 text-slate-300">
                    <ScrollText size={18} /> Rules
                </h3>
                <div
                    className="flex flex-col gap-2 mb-3 overflow-y-auto pr-1 bg-slate-950/50 p-2 rounded border border-slate-800"
                    style={{ maxHeight: '200px' }}
                >
                    {rules.length === 0 && <div className="text-xs text-slate-500 text-center py-2">No rules added yet.</div>}
                    {rules.map(rule => (
                        <div key={rule.id} className="flex items-center justify-between bg-slate-800 p-2 rounded text-sm border border-slate-700/50">
                            <span className="flex-1 w-0 min-w-0 whitespace-pre-wrap break-all pr-2 text-xs leading-relaxed">{rule.content}</span>
                            <button onClick={() => removeRule(rule.id)} className="text-red-400 hover:text-red-300 flex-shrink-0">
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}
                </div>
                <div className="relative">
                    {!isAddingRule ? (
                        <button
                            onClick={() => setIsAddingRule(true)}
                            className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 border-dashed rounded py-2 text-sm text-slate-400 flex items-center justify-center gap-2 transition-colors"
                        >
                            <Plus size={16} /> Add New Rule
                        </button>
                    ) : (
                        <div className="bg-slate-800 border border-slate-600 rounded p-2 animate-in fade-in slide-in-from-top-2 duration-200">
                            <textarea
                                value={newRule}
                                onChange={(e) => setNewRule(e.target.value)}
                                placeholder="Enter rule content..."
                                className="w-full bg-slate-900 text-slate-100 border border-slate-700 rounded px-2 py-1 text-xs focus:outline-none focus:border-purple-500 placeholder-slate-600 resize-none h-20 mb-2"
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleAddRule();
                                    }
                                    if (e.key === 'Escape') {
                                        setIsAddingRule(false);
                                    }
                                }}
                            />
                            <div className="flex gap-2">
                                <button
                                    onClick={handleAddRule}
                                    className="flex-1 bg-purple-600 hover:bg-purple-500 py-1 rounded text-xs text-white font-medium"
                                >
                                    Confirm
                                </button>
                                <button
                                    onClick={() => setIsAddingRule(false)}
                                    className="flex-1 bg-slate-700 hover:bg-slate-600 py-1 rounded text-xs text-slate-300"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* Agents Section */}
            <section className="mb-8">
                <h3 className="flex items-center gap-2 font-semibold mb-3 text-slate-300">
                    <User size={18} /> Agents
                </h3>
                <div className="space-y-2 mb-3">
                    {agents.map(agent => (
                        <div key={agent.id} className="flex items-center justify-between bg-slate-800 p-2 rounded text-sm border-l-4" style={{ borderLeftColor: agent.color }}>
                            <div>
                                <div className="font-medium">{agent.name}</div>
                                <div className="text-xs text-slate-400">{agent.personality}</div>
                                <div className="text-[10px] text-purple-400">Skill: {agent.skill}</div>
                            </div>
                            <button onClick={() => removeAgent(agent.id)} className="text-red-400 hover:text-red-300">
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}
                </div>
                <div className="space-y-2">
                    <input
                        type="text"
                        value={newAgentName}
                        onChange={(e) => setNewAgentName(e.target.value)}
                        placeholder="Agent Name"
                        autoComplete="off"
                        className="w-full bg-slate-800 text-slate-100 border border-slate-600 rounded px-2 py-1 text-sm focus:outline-none focus:border-purple-500 placeholder-slate-500"
                    />
                    <input
                        type="text"
                        value={newAgentPersona}
                        onChange={(e) => setNewAgentPersona(e.target.value)}
                        placeholder="Personality"
                        autoComplete="off"
                        className="w-full bg-slate-800 text-slate-100 border border-slate-600 rounded px-2 py-1 text-sm focus:outline-none focus:border-purple-500 placeholder-slate-500"
                    />
                    <input
                        type="text"
                        value={newAgentSkill}
                        onChange={(e) => setNewAgentSkill(e.target.value)}
                        placeholder="Skill (e.g. 'Steal Item', 'Heal')"
                        autoComplete="off"
                        className="w-full bg-slate-800 text-slate-100 border border-slate-600 rounded px-2 py-1 text-sm focus:outline-none focus:border-purple-500 placeholder-slate-500"
                    />

                    {/* LLM Configuration */}
                    <div className="space-y-2 pt-2 border-t border-slate-800">
                        <select
                            className="w-full bg-slate-800 text-slate-100 border border-slate-600 rounded px-2 py-1 text-sm focus:outline-none focus:border-purple-500"
                            value={llmProvider}
                            onChange={(e) => setLlmProvider(e.target.value as any)}
                        >
                            <option value="mock">Mock AI</option>
                            <option value="openai">OpenAI (GPT-4)</option>
                            <option value="gemini">Google Gemini</option>
                            <option value="deepseek">DeepSeek V3.2</option>
                            <option value="moonshot">Moonshot Kimi K2 Thinking</option>
                            <option value="doubao">Doubao (ByteDance)</option>
                            <option value="claude">Anthropic Claude 3</option>
                            <option value="grok">xAI Grok</option>
                            <option value="qwen">Qwen (Alibaba)</option>
                        </select>
                        {llmProvider !== 'mock' && (
                            <input
                                type="password"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="API Key (Optional - uses Global if empty)"
                                autoComplete="off"
                                className="w-full bg-slate-800 text-slate-100 border border-slate-600 rounded px-2 py-1 text-sm focus:outline-none focus:border-purple-500 placeholder-slate-500"
                            />
                        )}
                    </div>

                    <button onClick={handleAddAgent} className="w-full bg-purple-600 hover:bg-purple-500 py-1 rounded text-sm flex items-center justify-center gap-1">
                        <Plus size={14} /> Add Agent
                    </button>
                </div>
            </section>

            {/* Items Section */}
            <section className="mb-8">
                <h3 className="flex items-center gap-2 font-semibold mb-3 text-slate-300">
                    <Package size={18} /> Items
                </h3>
                <div className="space-y-2 mb-3">
                    {items.map(item => (
                        <div key={item.id} className="flex items-center justify-between bg-slate-800 p-2 rounded text-sm">
                            <span>{item.icon} {item.name}</span>
                            <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-300">
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}
                </div>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        placeholder="Item Name"
                        autoComplete="off"
                        className="flex-1 bg-slate-800 text-slate-100 border border-slate-600 rounded px-2 py-1 text-sm focus:outline-none focus:border-purple-500 placeholder-slate-500"
                        onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                    />
                    <button onClick={handleAddItem} className="bg-purple-600 hover:bg-purple-500 p-1 rounded">
                        <Plus size={18} />
                    </button>
                </div>
            </section>

            {/* Global Settings Section */}
            <section className="mt-8 border-t border-slate-800 pt-4">
                <h3 className="flex items-center gap-2 font-semibold mb-3 text-slate-300">
                    <Settings size={18} /> Global API Keys
                </h3>
                <div className="space-y-2">
                    {['openai', 'gemini', 'deepseek', 'moonshot', 'doubao', 'claude', 'grok', 'qwen'].map(provider => (
                        <div key={provider} className="flex flex-col gap-1">
                            <label className="text-xs text-slate-500 uppercase">{provider}</label>
                            <input
                                type="password"
                                placeholder={`Global ${provider} Key`}
                                className="w-full bg-slate-800 text-slate-100 border border-slate-600 rounded px-2 py-1 text-xs focus:outline-none focus:border-purple-500 placeholder-slate-600"
                                onChange={(e) => useGameStore.getState().setGlobalApiKey(provider, e.target.value)}
                            />
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
