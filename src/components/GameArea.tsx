import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/lib/store';
import { MessageSquare, User, Zap, RotateCcw } from 'lucide-react';
import clsx from 'clsx';

export default function GameArea() {
    const { messages, agents, addMessage, resetGame, selectedAgentId, setSelectedAgentId } = useGameStore();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [whisperText, setWhisperText] = useState('');
    const [systemMessage, setSystemMessage] = useState('');

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSystemBroadcast = () => {
        if (!systemMessage.trim()) return;

        addMessage({
            source: 'System',
            content: systemMessage,
            action: {
                type: 'CUSTOM',
                payload: { text: systemMessage },
                description: 'System Broadcast'
            }
        });
        setSystemMessage('');
    };

    const handleWhisper = () => {
        if (!selectedAgentId || !whisperText.trim()) return;

        const targetAgent = agents.find(a => a.id === selectedAgentId);
        if (!targetAgent) return;

        addMessage({
            source: 'User',
            targetAgentId: selectedAgentId,
            content: whisperText,
            isWhisper: true,
            action: {
                type: 'TALK',
                payload: { text: whisperText },
                description: `You whisper to ${targetAgent.name}`
            }
        });
        setWhisperText('');
    };

    return (
        <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden">
            {/* Main Content Area - Split View */}
            <div className="flex-1 flex overflow-hidden">

                {/* Chat Log */}
                <div className="flex-1 flex flex-col border-r border-slate-800 min-w-[400px]">
                    <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
                        <h2 className="font-bold text-slate-200 flex items-center gap-2">
                            <MessageSquare size={18} /> Game Log
                        </h2>
                        <button
                            onClick={resetGame}
                            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
                            title="Restart Game"
                        >
                            <RotateCcw size={16} />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                        {messages.length === 0 && (
                            <div className="text-slate-500 text-center mt-10 italic">
                                Game hasn't started yet...
                            </div>
                        )}
                        {messages.map(msg => {
                            const agent = agents.find(a => a.id === msg.source);
                            const isSystem = msg.source === 'System';
                            const isUser = msg.source === 'User';

                            return (
                                <div key={msg.id} className={clsx(
                                    "p-3 rounded-lg max-w-[85%]",
                                    isSystem ? "bg-slate-800 text-slate-400 self-center text-sm" :
                                        isUser ? "bg-blue-900/30 text-blue-100 self-end border border-blue-800" :
                                            "bg-slate-900 border border-slate-800 self-start"
                                )}>
                                    <div className="flex items-center gap-2 mb-1">
                                        {!isSystem && !isUser && (
                                            <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-slate-800" style={{ color: agent?.color }}>
                                                {agent?.name}
                                            </span>
                                        )}
                                        {isUser && <span className="text-xs font-bold text-blue-400">You</span>}
                                        <span className="text-[10px] text-slate-500">
                                            {new Date(msg.timestamp).toLocaleTimeString()}
                                        </span>
                                        {msg.isWhisper && (
                                            <span className="text-[10px] bg-purple-900/50 text-purple-300 px-1 rounded border border-purple-800">
                                                Whisper
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                                        {msg.content}
                                    </div>
                                    {msg.action && msg.action.type === 'USE_ITEM' && (
                                        <div className="mt-2 text-xs text-yellow-500 flex items-center gap-1 bg-yellow-900/20 p-1 rounded">
                                            <Zap size={12} /> Action: {msg.action.description}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* System Broadcast Input */}
                    <div className="p-3 border-t border-slate-800 bg-slate-900/50">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={systemMessage}
                                onChange={(e) => setSystemMessage(e.target.value)}
                                placeholder="Broadcast system message (visible to all agents)..."
                                className="flex-1 bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-slate-500 text-slate-200 placeholder-slate-600"
                                onKeyDown={(e) => e.key === 'Enter' && handleSystemBroadcast()}
                            />
                            <button
                                onClick={handleSystemBroadcast}
                                className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 py-2 rounded text-sm font-medium transition-colors"
                            >
                                Broadcast
                            </button>
                        </div>
                    </div>
                </div>

                {/* Agents Grid */}
                <div className="w-[350px] bg-slate-900/30 flex flex-col border-l border-slate-800">
                    <div className="p-4 border-b border-slate-800 bg-slate-900/50">
                        <h2 className="font-bold text-slate-200 flex items-center gap-2">
                            <User size={18} /> Agents
                        </h2>
                    </div>

                    <div className="p-4 grid grid-cols-1 gap-4 overflow-y-auto">
                        {agents.map(agent => (
                            <div
                                key={agent.id}
                                onClick={() => setSelectedAgentId(agent.id)}
                                className={clsx(
                                    "p-3 rounded-xl border transition-all cursor-pointer hover:bg-slate-800/50",
                                    selectedAgentId === agent.id
                                        ? "bg-slate-800 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.2)]"
                                        : "bg-slate-900 border-slate-700"
                                )}
                            >
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl bg-slate-800 border border-slate-600">
                                        {agent.avatar}
                                    </div>
                                    <div>
                                        <div className="font-bold text-slate-200">{agent.name}</div>
                                        <div className="text-xs text-slate-400">{agent.personality}</div>
                                        <div className="text-[10px] text-purple-400 mt-0.5">✨ {agent.skill}</div>
                                    </div>
                                </div>

                                {agent.inventory.length > 0 && (
                                    <div className="mt-2 pt-2 border-t border-slate-800">
                                        <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Inventory</div>
                                        <div className="flex gap-1 flex-wrap">
                                            {agent.inventory.map(item => (
                                                <span key={item.id} className="text-xs bg-slate-950 px-1.5 py-0.5 rounded text-slate-300 border border-slate-800" title={item.name}>
                                                    {item.icon}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Interaction Panel */}
                    {selectedAgentId && (
                        <div className="p-4 border-t border-slate-800 bg-slate-900">
                            <div className="text-xs text-purple-400 mb-2 font-medium">
                                Talk to {agents.find(a => a.id === selectedAgentId)?.name}
                            </div>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={whisperText}
                                    onChange={(e) => setWhisperText(e.target.value)}
                                    placeholder="Send a message..."
                                    className="flex-1 bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
                                    onKeyDown={(e) => e.key === 'Enter' && handleWhisper()}
                                />
                                <button
                                    onClick={handleWhisper}
                                    className="bg-purple-600 hover:bg-purple-500 text-white px-3 py-2 rounded text-sm font-medium"
                                >
                                    Send
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
