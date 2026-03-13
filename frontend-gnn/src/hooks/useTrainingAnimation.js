import { useState, useCallback, useEffect, useRef } from 'react';

/**
 * Hook quản lý animation state cho training visualization
 * 
 * @param {Array} frames - Array of training frames (delta format)
 * @param {number} totalEpochs - Total number of epochs
 */
const useTrainingAnimation = (frames = [], totalEpochs = 100) => {
    const [currentEpoch, setCurrentEpoch] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(1); // 1x, 2x, 5x, 10x
    const [currentState, setCurrentState] = useState(null);
    const intervalRef = useRef(null);

    // Speed presets (ms per frame)
    const speedToInterval = {
        1: 500,   // 1x = 500ms per frame
        2: 250,   // 2x
        5: 100,   // 5x
        10: 50    // 10x
    };

    // Apply delta to current state
    const applyDelta = useCallback((baseState, delta) => {
        if (!baseState || !delta) return baseState;
        if (delta.type === 'full') return delta;

        const newState = { ...baseState, metrics: delta.metrics };

        // Apply node changes
        if (delta.node_changes) {
            newState.nodes = baseState.nodes.map(node => {
                const change = delta.node_changes.find(c => c.id === node.id);
                return change ? { ...node, ...change } : node;
            });
        }

        // Apply edge changes
        if (delta.edge_changes) {
            newState.edges = baseState.edges.map(edge => {
                const change = delta.edge_changes.find(c =>
                    c.s === edge.s && c.t === edge.t
                );
                return change ? { ...edge, ...change } : edge;
            });
        }

        // Mark changed nodes for highlighting
        newState.changedNodes = delta.changed_nodes || [];

        return newState;
    }, []);

    // Build state up to epoch
    const buildStateToEpoch = useCallback((targetEpoch) => {
        if (!frames.length) return null;

        let state = frames[0]; // Start with full frame
        for (let i = 1; i <= targetEpoch && i < frames.length; i++) {
            state = applyDelta(state, frames[i]);
        }
        return state;
    }, [frames, applyDelta]);

    // Go to specific epoch
    const goToEpoch = useCallback((epoch) => {
        const clampedEpoch = Math.max(0, Math.min(epoch, totalEpochs - 1));
        setCurrentEpoch(clampedEpoch);
        setCurrentState(buildStateToEpoch(clampedEpoch));
    }, [totalEpochs, buildStateToEpoch]);

    // Playback controls
    const play = useCallback(() => setIsPlaying(true), []);
    const pause = useCallback(() => setIsPlaying(false), []);
    const togglePlay = useCallback(() => setIsPlaying(p => !p), []);

    const first = useCallback(() => {
        pause();
        goToEpoch(0);
    }, [pause, goToEpoch]);

    const last = useCallback(() => {
        pause();
        goToEpoch(totalEpochs - 1);
    }, [pause, goToEpoch, totalEpochs]);

    const next = useCallback(() => {
        goToEpoch(currentEpoch + 1);
    }, [currentEpoch, goToEpoch]);

    const prev = useCallback(() => {
        goToEpoch(currentEpoch - 1);
    }, [currentEpoch, goToEpoch]);

    // Auto-play interval
    useEffect(() => {
        if (isPlaying) {
            intervalRef.current = setInterval(() => {
                setCurrentEpoch(prev => {
                    const next = prev + 1;
                    if (next >= totalEpochs) {
                        setIsPlaying(false);
                        return prev;
                    }
                    return next;
                });
            }, speedToInterval[speed]);
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isPlaying, speed, totalEpochs]);

    // Update state when epoch changes
    useEffect(() => {
        setCurrentState(buildStateToEpoch(currentEpoch));
    }, [currentEpoch, buildStateToEpoch]);

    return {
        // State
        currentEpoch,
        totalEpochs,
        isPlaying,
        speed,
        currentState,
        progress: (currentEpoch / (totalEpochs - 1)) * 100,

        // Controls
        play,
        pause,
        togglePlay,
        first,
        last,
        next,
        prev,
        goToEpoch,
        setSpeed
    };
};

export default useTrainingAnimation;
