import React, { useEffect } from 'react';
import { useGameStore } from '@/lib/store';
import { AIService } from '@/lib/aiService';
import { Play, Pause, SkipForward, RefreshCw } from 'lucide-react';

export default function ControlBar() {
    const {
        isPlaying, setPlaying, resetGame,
        agents, rules, addMessage, turnCount, items,
        selectedAgentId
    } = useGameStore();

    const handleNextTurn = async () => {
        if (agents.length === 0) return;

        // Pick selected agent or random agent
        let activeAgent = agents.find(a => a.id === selectedAgentId);
        if (!activeAgent) {
            activeAgent = agents[Math.floor(Math.random() * agents.length)];
        }

        // Generate action
        const action = await AIService.processTurn(activeAgent, {
            rules,
            agents,
            items: items,
            messages: useGameStore.getState().messages, // Get latest messages
            isPlaying: true,
            turnCount
        });

        // Apply action to state (log message)
        addMessage({
            source: activeAgent.id,
            content: action.type === 'TALK' ? action.payload.text : action.description,
            action: action
        });
    };

    // useEffect(() => {
    //     let interval: NodeJS.Timeout;
    //     if (isPlaying) {
    //         interval = setInterval(() => {
    //             handleNextTurn();
    //         }, 3000); // 3 seconds per turn
    //     }
    //     return () => clearInterval(interval);
    // }, [isPlaying, agents, rules]);

    return (
        <div className="h-16 bg-slate-900 border-t border-slate-800 flex items-center justify-between px-6 flex-shrink-0">
            <div className="flex items-center gap-4">
                {/* <button
                    onClick={() => setPlaying(!isPlaying)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold transition-all ${isPlaying
                        ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                        : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                        }`}
                >
                    {isPlaying ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Start Game</>}
                </button> */}

                <button
                    onClick={handleNextTurn}
                    // disabled={isPlaying} 
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600 text-white hover:bg-purple-500"
                >
                    <SkipForward size={18} /> Trigger Agent Action
                </button>
            </div>

            <div className="flex items-center gap-4">
                <div className="text-slate-500 text-sm font-mono">
                    Turn: <span className="text-slate-300">{turnCount}</span>
                </div>
                <button
                    onClick={() => { setPlaying(false); resetGame(); }}
                    className="p-2 text-slate-500 hover:text-slate-300 transition-colors"
                    title="Reset Game"
                >
                    <RefreshCw size={18} />
                </button>
            </div>
        </div>
    );
}
