import { useEffect, useRef } from 'react';

// Dark-themed animated nodes with neon glow effects
const AnimatedNodesDark = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let animationId;
        let nodes = [];
        let time = 0;

        // Neon colors
        const colors = {
            violet: '#8B5CF6',
            cyan: '#22D3EE',
            fuchsia: '#D946EF',
            purple: '#A855F7'
        };
        const colorArray = [colors.violet, colors.cyan, colors.fuchsia, colors.purple];

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        const createNodes = () => {
            nodes = [];
            const nodeCount = Math.floor((canvas.width * canvas.height) / 20000);

            for (let i = 0; i < nodeCount; i++) {
                nodes.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.4,
                    vy: (Math.random() - 0.5) * 0.4,
                    radius: Math.random() * 4 + 2,
                    color: colorArray[Math.floor(Math.random() * colorArray.length)],
                    pulseOffset: Math.random() * Math.PI * 2
                });
            }
        };

        const hexToRgb = (hex) => {
            const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            return result ? {
                r: parseInt(result[1], 16),
                g: parseInt(result[2], 16),
                b: parseInt(result[3], 16)
            } : { r: 139, g: 92, b: 246 };
        };

        const draw = () => {
            time += 0.02;
            
            // Clear with slight trail effect
            ctx.fillStyle = 'rgba(10, 10, 15, 0.15)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw connections with neon glow
            nodes.forEach((node, i) => {
                nodes.slice(i + 1).forEach(other => {
                    const dx = other.x - node.x;
                    const dy = other.y - node.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 200) {
                        const opacity = 0.6 * (1 - dist / 200);
                        const rgb = hexToRgb(node.color);
                        
                        // Glow effect for edges
                        ctx.beginPath();
                        ctx.moveTo(node.x, node.y);
                        ctx.lineTo(other.x, other.y);
                        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity * 0.3})`;
                        ctx.lineWidth = 3;
                        ctx.stroke();
                        
                        // Core edge
                        ctx.beginPath();
                        ctx.moveTo(node.x, node.y);
                        ctx.lineTo(other.x, other.y);
                        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                });
            });

            // Draw nodes with neon glow
            nodes.forEach(node => {
                // Update position
                node.x += node.vx;
                node.y += node.vy;

                // Bounce off edges
                if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
                if (node.y < 0 || node.y > canvas.height) node.vy *= -1;

                // Pulse effect
                const pulse = Math.sin(time * 2 + node.pulseOffset) * 0.3 + 1;
                const rgb = hexToRgb(node.color);

                // Outer glow (large blur)
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.radius * 4 * pulse, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.05)`;
                ctx.fill();

                // Medium glow
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.radius * 2.5 * pulse, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`;
                ctx.fill();

                // Inner glow
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.radius * 1.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`;
                ctx.fill();

                // Core (bright)
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.radius * 0.8, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.9)`;
                ctx.fill();

                // Center dot (white hot)
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.radius * 0.3, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.fill();
            });

            animationId = requestAnimationFrame(draw);
        };

        resize();
        createNodes();
        
        // Initial clear
        ctx.fillStyle = 'rgba(10, 10, 15, 1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        draw();

        const handleResize = () => {
            resize();
            createNodes();
        };

        window.addEventListener('resize', handleResize);

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-0"
            style={{ opacity: 1 }}
        />
    );
};

export default AnimatedNodesDark;
